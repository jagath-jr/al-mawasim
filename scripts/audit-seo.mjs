// Integration audit of the HTML delivered to crawlers (no JavaScript needed).
// Usage: node scripts/audit-seo.mjs http://localhost:3000
// Optional third argument checks assets on a different origin (e.g. production
// when a recovered local database has no corresponding uploaded files).
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";

const base = new URL(process.argv[2] || "http://localhost:3000");
const assetBase = new URL(process.argv[3] || base);
const site = "https://almawasim.ae";
const paths = ["/", "/about", "/services", "/gallery", "/projects", "/sectors", "/catalog", "/contact", "/privacy-policy"];
const failures = [];
const pages = new Map();
const assets = new Set();
const check = (condition, message) => { if (!condition) failures.push(message); };
const decode = (text) => text.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
const attributes = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)\s*=\s*["']([^"']*)["']/g)].map((m) => [m[1].toLowerCase(), decode(m[2])]));
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map((m) => attributes(m[0]));
const text = (html) => decode(html.replace(/<[^>]*>/g, "")).trim();
const meta = (html, name) => tags(html, "meta").find((a) => a.name === name || a.property === name)?.content;
const canonical = (html) => tags(html, "link").filter((a) => a.rel === "canonical").map((a) => a.href);

for (const path of paths) {
  const response = await fetch(new URL(path, base));
  const html = await response.text();
  const title = text(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "");
  const expected = new URL(path, site).href;
  const clean = html.replace(/<script\b[\s\S]*?<\/script>/gi, "");
  const h1 = [...clean.matchAll(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/gi)];
  const canonicals = canonical(html);
  const ids = tags(clean, "[a-z][a-z0-9]*").map((a) => a.id).filter(Boolean);
  const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => {
    try { return JSON.parse(m[1]); } catch { failures.push(`${path}: invalid JSON-LD`); return {}; }
  });
  check(response.status === 200, `${path}: HTTP ${response.status}`);
  check(title && meta(html, "description"), `${path}: missing title/description`);
  check(canonicals.length === 1 && new URL(canonicals[0], site).href === expected, `${path}: canonical mismatch ${canonicals}`);
  check(!/noindex/i.test(meta(html, "robots") || ""), `${path}: unexpectedly noindex`);
  check(new URL(meta(html, "og:url") || "/missing-og-url", site).href === expected, `${path}: Open Graph URL mismatch`);
  check(meta(html, "og:title") === title && meta(html, "twitter:title") === title, `${path}: social title mismatch`);
  check(meta(html, "twitter:description") === meta(html, "description"), `${path}: social description mismatch`);
  check(h1.length === 1 && text(h1[0][2]), `${path}: expected one non-empty H1, got ${h1.length}`);
  check((clean.match(/<main\b/g) || []).length === 1, `${path}: expected one main landmark`);
  check(!h1.some((m) => /opacity:\s*0(?:[;"']|$)/.test(m[1])), `${path}: H1 hidden in server HTML`);
  check(ids.length === new Set(ids).size, `${path}: duplicate DOM IDs`);
  const footer = clean.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i)?.[1] || "";
  check(!tags(footer, "a").some((a) => new URL(a.href || "/", site).pathname === "/privacy-policy"), `${path}: privacy policy should remain direct-link only, not listed in the footer`);
  check(schemas.some((s) => s["@graph"]?.some((n) => n["@id"] === `${expected}#webpage`)), `${path}: missing page schema`);
  const images = tags(clean, "img");
  for (const img of images) {
    check("alt" in img, `${path}: image missing alt text`);
    if (img.src) assets.add(img.src);
  }
  if (meta(html, "og:image")) assets.add(meta(html, "og:image"));
  const row = { path, status: response.status, title, canonical: canonicals[0], h1: text(h1[0]?.[2] || ""), images: images.length, schemas: schemas.length };
  pages.set(path, { html: clean, ids, title, description: meta(html, "description"), schemas, row });
  console.log(JSON.stringify(row));
}

check(new Set([...pages.values()].map((p) => p.title)).size === paths.length, "Duplicate page titles");
check(new Set([...pages.values()].map((p) => p.description)).size === paths.length, "Duplicate descriptions");

for (const [path, page] of pages) {
  for (const link of tags(page.html, "a")) {
    if (!link.href) continue;
    const url = new URL(link.href, new URL(path, site));
    if (url.origin !== site || !pages.has(url.pathname)) continue;
    const fragment = decodeURIComponent(url.hash.slice(1));
    check(!fragment || pages.get(url.pathname).ids.includes(fragment), `${path}: broken fragment link ${link.href}`);
  }
  for (const schema of page.schemas) {
    if (schema["@type"] !== "ItemList") continue;
    for (const { item } of schema.itemListElement) {
      const url = new URL(item["@id"]);
      check(page.ids.includes(decodeURIComponent(url.hash.slice(1))), `${path}: schema target not in HTML: ${url.hash}`);
    }
  }
}

const missingAssets = [];
for (const asset of assets) {
  const url = new URL(asset, site);
  if (url.origin !== site) continue; // Do not probe third-party services.
  const local = new URL(`${url.pathname}${url.search}`, assetBase);
  try {
    const response = await fetch(local, { method: "HEAD", signal: AbortSignal.timeout(15000) });
    if (!response.ok) missingAssets.push({ asset: url.pathname, status: response.status });
  } catch { missingAssets.push({ asset: url.pathname, status: "unreachable" }); }
}

const sitemapResponse = await fetch(new URL("/sitemap.xml", base));
const sitemap = await sitemapResponse.text();
check(sitemapResponse.ok, "Sitemap unavailable");
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
check(listed.length === paths.length && paths.every((p) => listed.includes(new URL(p, site).href)), "Sitemap does not match canonical public pages");
const robotsResponse = await fetch(new URL("/robots.txt", base));
check(robotsResponse.ok && (await robotsResponse.text()).includes(`${site}/sitemap.xml`), "robots.txt missing sitemap");

const login = await fetch(new URL("/login", base));
check(/noindex/.test(meta(await login.text(), "robots") || ""), "Login must be noindex");
const missing = await fetch(new URL("/seo-audit-page-that-does-not-exist", base));
const missingHtml = await missing.text();
check(missing.status === 404 && /noindex/.test(meta(missingHtml, "robots") || ""), "Missing URL must return 404 and noindex");
check(canonical(missingHtml).length === 0, "Missing URL must not canonicalize to home");
const admin = await fetch(new URL("/admin", base), { redirect: "manual" });
check([307, 308].includes(admin.status) && new URL(admin.headers.get("location"), base).pathname === "/login", "Admin authentication redirect changed");

for (const path of paths) {
  // Node's fetch ignores a custom Host header; use the HTTP API to test host
  // routing locally without DNS changes or following the production redirect.
  const request = base.protocol === "https:" ? httpsRequest : httpRequest;
  const response = await new Promise((resolve, reject) => {
    const req = request(new URL(`${path}?seo_audit=1`, base), { headers: { host: "www.almawasim.ae" } }, (res) => {
      res.resume();
      resolve(res);
    });
    req.on("error", reject);
    req.end();
  });
  check(response.statusCode === 308 && new URL(response.headers.location || "/missing-redirect", site).href === new URL(`${path}?seo_audit=1`, site).href,
    `${path}: www redirect must be permanent, canonical, preserve queries, and omit local ports`);
}

console.log(JSON.stringify({ summary: { pages: pages.size, assetOrigin: assetBase.origin, assetsChecked: assets.size, failures, missingAssets } }));
if (failures.length || missingAssets.length) process.exitCode = 1;
