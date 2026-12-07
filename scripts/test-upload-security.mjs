// Run with node --test scripts/test-upload-security.mjs (Node 22.17+).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import ts from "typescript";
import { NextRequest } from "next/server.js";
import { SignJWT } from "jose";
import sharp from "sharp";

test("CMS upload security", async (t) => {
  const secret = randomUUID();
  const storage = await fs.mkdtemp(path.join(os.tmpdir(), "cms-upload-test-"));
  process.env.JWT_SECRET = secret;
  process.env.UPLOAD_DIR = storage;
  process.env.GOOGLE_DRIVE_FOLDER_ID = "isolated-catalog-folder";
  process.env.ADMIN_USERNAME = "local-test-admin";
  process.env.ADMIN_PASSWORD = randomUUID();
  process.env.NODE_ENV = "production";
  t.after(() => fs.rm(storage, { recursive: true, force: true }));

  const jar = new Map();
  let pendingCookieOptions;
  const calls = [];
  let driveError = false;
  const mocks = {
    "server-only": {},
    "next/headers": {
      cookies: async () => ({
        set(name, value, options) {
          jar.set(name, value);
          pendingCookieOptions = options;
        },
        delete: (name) => jar.delete(name),
      }),
    },
    "next/navigation": { redirect: (target) => { throw new Error(target); } },
    googleapis: {
      google: {
        auth: {
          OAuth2: class {
            constructor() { calls.push(["oauth"]); }
            setCredentials() {}
          },
        },
        drive: () => ({
          files: {
            async create(options) {
              const chunks = [];
              for await (const chunk of options.media.body) chunks.push(chunk);
              calls.push(["create", options.requestBody, options.media.mimeType, Buffer.concat(chunks)]);
              if (driveError) throw new Error("synthetic upstream detail");
              return { data: { id: "fixture-id" } };
            },
          },
          permissions: { create: async (opts) => calls.push(["permission", opts]) },
        }),
      },
    },
  };

  // Compile the actual route modules in-process, with Google and Next's
  // request-scoped cookie/redirect adapters isolated from external services.
  const cache = new Map();
  function load(relativePath) {
    const filename = path.resolve(import.meta.dirname, "../src", relativePath + ".ts");
    if (cache.has(filename)) return cache.get(filename);
    const realRequire = createRequire(filename);
    const evaluated = { exports: {} };
    const code = ts.transpileModule(readFileSync(filename, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const isolatedRequire = (name) => {
      if (name === "pg" || name.includes("prisma")) throw new Error("Unexpected database dependency");
      if (Object.hasOwn(mocks, name)) return mocks[name];
      if (name.startsWith("@/")) return load(name.slice(2));
      return realRequire(name);
    };
    new Function("require", "module", "exports", code)(isolatedRequire, evaluated, evaluated.exports);
    cache.set(filename, evaluated.exports);
    return evaluated.exports;
  }

  const { adminSessionCookie, encrypt } = load("lib/auth");
  const { loginAction, logoutAction } = load("actions/auth");
  const { proxy } = load("proxy");
  const upload = load("app/api/upload/route").POST;
  const drive = load("app/api/upload-drive/route").POST;
  const origin = "https://cms.example.test";
  const makeToken = (key, user, expiration) => {
    const token = new SignJWT({ user }).setProtectedHeader({ alg: "HS256" });
    if (expiration !== undefined) token.setExpirationTime(expiration);
    return token.sign(new TextEncoder().encode(key));
  };
  const valid = await encrypt({ user: "admin" });
  const expired = await makeToken(secret, "admin", 1);
  const noExpiry = await makeToken(secret, "admin");
  const other = await makeToken(secret, "viewer", "5m");
  const [h, p, signature] = valid.split(".");
  const tampered = [h, p, (signature[0] === "A" ? "B" : "A") + signature.slice(1)].join(".");

  function request(endpoint, token, body, headerOverrides = {}) {
    const headers = new Headers({ origin, "sec-fetch-site": "same-origin" });
    for (const [key, value] of Object.entries(headerOverrides)) {
      if (value === null) headers.delete(key);
      else headers.set(key, value);
    }
    if (token) headers.set("cookie", adminSessionCookie + "=" + token);
    return new NextRequest(origin + endpoint, {
      method: "POST", headers, body,
      ...(body instanceof ReadableStream ? { duplex: "half" } : {}),
    });
  }

  const fileForm = (bytes, name, type) => {
    const form = new FormData();
    form.set("file", new File([bytes], name, { type }));
    return form;
  };
  const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: "green" } }).png().toBuffer();
  const pdf = Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n");
  const unaffected = async () => {
    assert.deepEqual(await fs.readdir(storage), []);
    assert.deepEqual(calls, []);
  };

  for (const [endpoint, handler] of [["/api/upload", upload], ["/api/upload-drive", drive]]) {
    await t.test(endpoint + " rejects before reading the body or any side effects", async () => {
      const cases = [
        [undefined, {}, 401],
        ["invalid", {}, 401],
        [expired, {}, 401],
        [tampered, {}, 401],
        [noExpiry, {}, 401],
        [other, {}, 403],
        [valid, { origin: "https://other.example.test", "sec-fetch-site": "same-site" }, 403],
        [valid, { "sec-fetch-site": "cross-site" }, 403],
        [valid, { origin: null, "sec-fetch-site": null }, 403],
      ];
      for (const [token, headers, expected] of cases) {
        const req = request(endpoint, token, fileForm(png, "photo.png", "image/png"), headers);
        const response = await handler(req);
        assert.equal(response.status, expected);
        assert.equal(typeof (await response.json()).error, "string");
        assert.equal(req.bodyUsed, false);
        await unaffected();
      }
      delete process.env.JWT_SECRET;
      try {
        const response = await handler(request(endpoint, valid, "bad"));
        assert.equal(response.status, 401);
        await unaffected();
      } finally {
        process.env.JWT_SECRET = secret;
      }
    });

    await t.test(endpoint + " validates and bounds authorized request bodies", async () => {
      assert.equal((await handler(request(endpoint, valid, "not multipart"))).status, 400);
      assert.equal((await handler(request(endpoint, valid, new FormData()))).status, 400);
      const empty = fileForm("", "empty", "application/octet-stream");
      assert.equal((await handler(request(endpoint, valid, empty))).status, 400);
      const invalid = fileForm("<svg/>", "fake.png", "image/png");
      assert.equal((await handler(request(endpoint, valid, invalid))).status, 415);
      const truncated = request(endpoint, valid, "--broken", {
        "content-type": "multipart/form-data; boundary=broken",
      });
      assert.equal((await handler(truncated)).status, 400);
      const declared = request(endpoint, valid, fileForm(png, "photo.png", "image/png"), {
        "content-length": String(20 * 1024 * 1024 + 1),
      });
      assert.equal((await handler(declared)).status, 413);
      assert.equal(declared.bodyUsed, false);
      const stream = new ReadableStream({
        start(controller) {
          const chunk = new Uint8Array(1024 * 1024);
          for (let i = 0; i < 21; i++) controller.enqueue(chunk);
          controller.close();
        },
      });
      assert.equal((await handler(request(endpoint, valid, stream, {
        "content-type": "multipart/form-data; boundary=test",
      }))).status, 413);
      await unaffected();
    });
  }

  await t.test("login and logout preserve the existing cookie contract and proxy", async () => {
    const form = new FormData();
    form.set("username", process.env.ADMIN_USERNAME);
    form.set("password", "wrong");
    assert.deepEqual(await loginAction(form), { error: "Invalid username or password" });
    assert.equal(jar.size, 0);
    form.set("password", process.env.ADMIN_PASSWORD);
    await assert.rejects(loginAction(form), { message: "/admin" });
    assert.deepEqual(pendingCookieOptions, { httpOnly: true, secure: true, sameSite: "lax" });
    const adminRequest = (token) => new NextRequest(origin + "/admin/home", {
      headers: token ? { cookie: adminSessionCookie + "=" + token } : {},
    });
    assert.equal((await proxy(adminRequest(jar.get(adminSessionCookie)))).status, 200);
    assert.equal((await proxy(adminRequest(other))).status, 307);
    const signedIn = await upload(request("/api/upload", jar.get(adminSessionCookie), new FormData()));
    assert.equal(signedIn.status, 400);
    await assert.rejects(logoutAction(), { message: "/login" });
    assert.equal((await proxy(adminRequest(jar.get(adminSessionCookie)))).headers.get("location"), origin + "/login");
    assert.equal((await upload(request("/api/upload", jar.get(adminSessionCookie), new FormData()))).status, 401);
  });

  await t.test("authorized raster is written intact with a server-generated name", async () => {
    const browserUpload = request("/api/upload", valid, fileForm(png, "../picture.html", "text/html"), {
      host: "cms.example.test",
      "x-forwarded-proto": "https",
    });
    const res = await upload(browserUpload);
    assert.equal(res.status, 200);
    const payload = await res.json();
    assert.match(payload.url, /^\/uploads\/[a-f0-9-]{36}\.png$/);
    assert.deepEqual(await fs.readFile(path.join(storage, path.basename(payload.url))), png);
    assert.equal((await fs.readdir(storage)).length, 1);
  });

  await t.test("authorized PDF uses only the configured folder; provider errors are redacted", async () => {
    const form = fileForm(pdf, "sample-catalog.pdf", "application/pdf");
    form.set("folder", "untrusted");
    const res = await drive(request("/api/upload-drive", valid, form));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      success: true, url: "https://drive.google.com/file/d/fixture-id/view", fileId: "fixture-id",
    });
    assert.deepEqual(calls, [
      ["oauth"],
      ["create", { name: "sample-catalog.pdf", parents: ["isolated-catalog-folder"] }, "application/pdf", pdf],
      ["permission", { fileId: "fixture-id", requestBody: { role: "reader", type: "anyone" } }],
    ]);
    delete process.env.GOOGLE_DRIVE_FOLDER_ID;
    assert.equal((await drive(request("/api/upload-drive", valid, form))).status, 503);
    assert.equal(calls.length, 3);
    process.env.GOOGLE_DRIVE_FOLDER_ID = "isolated-catalog-folder";
    driveError = true;
    const failed = await drive(request("/api/upload-drive", valid, form));
    assert.equal(failed.status, 500);
    assert.deepEqual(await failed.json(), { error: "Failed to upload file to Drive." });
  });
});
