import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { test } from "node:test";
import { SignJWT } from "jose";
import { NextRequest } from "next/server.js";
import ts from "typescript";

const sample = {
  title: "Fixture", subtitle: "Fixture", name: "Fixture", location: "Fixture",
  description: "Fixture", image: "/uploads/replacement.png", isActive: true,
  imageUrl: "/uploads/replacement.png", category: "fixture", isPublished: true,
  pdfUrl: "https://drive.google.com/file/d/replacement/view",
  thumbnail: "/uploads/replacement.png", img: "/uploads/replacement.png",
  heroImage: "/uploads/replacement.png", officeImage: "/uploads/replacement.png",
};

const operations = {
  home: {
    getHomeSettings: [], getClientLogos: [], updateHomeSettings: [sample],
    addClientLogo: [sample], deleteClientLogo: ["current"],
  },
  about: { getAboutSettings: [], updateAboutSettings: [sample] },
  contact: { getContactSettings: [], updateContactSettings: [sample] },
  services: {
    createService: [sample], updateService: ["current", sample], deleteService: ["current"],
    addSubCard: ["current", sample], deleteSubCard: ["current", "service"],
  },
  gallery: {
    createGalleryImage: [sample], updateGalleryImage: ["current", sample], deleteGalleryImage: ["current"],
    moveImageUp: ["current"], moveImageDown: ["current"], fixImageOrdering: [],
  },
  projects: {
    createProject: [sample], updateProject: ["current", sample], deleteProject: ["current"],
    moveProjectUp: ["current"], moveProjectDown: ["current"],
  },
  sectors: {
    createSector: [sample], updateSector: ["current", sample], deleteSector: ["current"],
    moveSectorUp: ["current"], moveSectorDown: ["current"],
  },
  catalogs: {
    createCatalog: [sample], updateCatalog: ["current", sample], deleteCatalog: ["current"],
    moveCatalog: ["current", "down"],
  },
};

test("CMS and retired OAuth boundaries", async (t) => {
  const secret = randomUUID();
  process.env.JWT_SECRET = secret;
  process.env.GOOGLE_DRIVE_FOLDER_ID = "isolated-folder";
  let cookie;
  let modelMissing = false;
  let driveParent = "isolated-folder";
  let providerFailure = false;
  const calls = [];
  const contactUpserts = [];
  const previous = "/uploads/original.png";
  const record = {
    id: "current", order: 1, subCards: [{ img: previous }],
    image: previous, imageUrl: previous, img: previous, heroImage: previous,
    gridImage1: previous, gridImage2: previous, servicesImage: previous,
    officeImage: previous, aboutImage1: previous, aboutImage2: previous,
    thumbnail: previous, pdfUrl: "https://drive.google.com/file/d/fixture/view",
  };
  const neighbor = { id: "neighbor", order: 2 };
  const prisma = new Proxy({}, {
    get: (_, model) => model === "$transaction"
      ? async () => calls.push(["db", "$transaction"])
      : new Proxy({}, {
        get: (_, method) => async (...args) => {
          calls.push(["db", model, method]);
          if (model === "contactSettings" && method === "upsert") contactUpserts.push(args[0]);
          if (method === "count") return 1;
          if (method === "findMany") return [record, neighbor];
          if (method === "findFirst") return neighbor;
          return modelMissing ? null : record;
        },
      }),
  });
  const mocks = {
    "server-only": {},
    "next/headers": {
      cookies: async () => ({ get: () => cookie ? { value: cookie } : undefined }),
      headers: async () => new Headers(),
    },
    "next/cache": { revalidatePath: (...args) => calls.push(["cache", ...args]) },
    "@/lib/prisma": { prisma },
    "@/lib/uploads": { deleteUploadedFile: async (...args) => calls.push(["fs", ...args]) },
    nodemailer: {
      createTransport: () => ({
        async sendMail() {
          calls.push(["mail"]);
          if (providerFailure) throw new Error("synthetic SMTP secret");
        },
      }),
    },
    googleapis: {
      google: {
        auth: { OAuth2: class {
          constructor() { calls.push(["oauth"]); }
          setCredentials() {}
          generateAuthUrl() { throw new Error("Retired OAuth flow was invoked"); }
          getToken() { throw new Error("Retired OAuth flow was invoked"); }
        } },
        drive: () => ({
          files: {
            async get({ fileId }) {
              calls.push(["drive-get", fileId]);
              if (providerFailure) throw new Error("synthetic Drive secret");
              return { data: { parents: [driveParent], mimeType: "application/pdf" } };
            },
            async delete({ fileId }) { calls.push(["drive-delete", fileId]); },
          },
        }),
      },
    },
  };
  const loaded = new Map();
  function load(relativePath) {
    if (loaded.has(relativePath)) return loaded.get(relativePath);
    const filename = path.resolve(import.meta.dirname, "../src", relativePath + ".ts");
    const realRequire = createRequire(filename);
    const evaluated = { exports: {} };
    const code = ts.transpileModule(readFileSync(filename, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const isolatedRequire = (name) => {
      if (Object.hasOwn(mocks, name)) return mocks[name];
      if (name.startsWith("@/")) return load(name.slice(2));
      return realRequire(name);
    };
    new Function("require", "module", "exports", code)(isolatedRequire, evaluated, evaluated.exports);
    loaded.set(relativePath, evaluated.exports);
    return evaluated.exports;
  }

  const { encrypt, adminSessionCookie } = load("lib/auth");
  const admin = await encrypt({ user: "admin" });
  const nonAdmin = await encrypt({ user: "reader" });
  const expired = await new SignJWT({ user: "admin" }).setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(1).sign(new TextEncoder().encode(secret));
  const parts = admin.split(".");
  const tampered = [parts[0], parts[1], (parts[2][0] === "A" ? "B" : "A") + parts[2].slice(1)].join(".");
  const denied = [undefined, "malformed", expired, tampered, nonAdmin];
  const isRead = (name) => name.startsWith("get") && name === "getClientLogos";

  for (const [area, cases] of Object.entries(operations)) {
    const actions = load("actions/" + area);
    assert.deepEqual(Object.keys(actions).sort(), [
      ...Object.keys(cases), ...(area === "contact" ? ["sendContactEmail", "sendQuoteEmail"] : []),
    ].sort(), "Account for every exported operation in " + area);
    for (const [name, args] of Object.entries(cases)) {
      await t.test(area + "." + name, async () => {
        for (const value of denied) {
          cookie = value;
          calls.length = 0;
          await assert.rejects(actions[name](...args), {
            message: value === nonAdmin ? "Administrator access required." : "Authentication required.",
          });
          assert.deepEqual(calls, []);
        }
        cookie = admin;
        delete process.env.JWT_SECRET;
        try {
          await assert.rejects(actions[name](...args), { message: "Authentication required." });
          assert.deepEqual(calls, []);
        } finally {
          process.env.JWT_SECRET = secret;
        }
        await actions[name](...args);
        const expectedDB = name.startsWith("get")
          ? (isRead(name) ? ["findMany"] : ["upsert"])
          : ["create", "update", "delete", "upsert", "$transaction"];
        assert(calls.some(call => call[0] === "db" && expectedDB.includes(call.at(-1))));
        if (!name.startsWith("get")) assert(calls.some(([kind]) => kind === "cache"));
      });
    }
  }

  function request(url, token) {
    return new NextRequest("https://cms.example.test" + url, {
      headers: token ? { cookie: adminSessionCookie + "=" + token } : {},
    });
  }

  await t.test("contact initialization bypasses the obsolete database defaults", async () => {
    cookie = admin;
    const contact = load("actions/contact");
    await contact.getContactSettings();
    assert.deepEqual(contactUpserts.at(-1).update, {});
    await contact.updateContactSettings({ heroImage: previous, officeImage: previous });

    for (const { create } of contactUpserts.slice(-2)) {
      assert.equal(create.id, "default");
      assert.equal(create.email, "almawasimdecorcurtain@gmail.com");
      assert.equal(create.phone1, "+971 56 677 3793");
      assert.equal(create.phone2, "");
      assert.equal(create.whatsapp, "https://wa.me/971566773793");
      assert.equal(create.workingHours, "Monday–Sunday: 8:00 AM–10:00 PM");
      assert.match(create.address, /^Building 99, Shop 3, .* ME10, Abu Dhabi, UAE/);
      assert.match(create.address, /Behind Kallayi Palace Restaurant/);
    }
  });

  await t.test("CMS catalog lookup is private and public settings reads never write", async () => {
    const { GET } = load("app/api/catalog-data/route");
    for (const token of denied) {
      calls.length = 0;
      const response = await GET(request("/api/catalog-data?id=current", token));
      assert.equal(response.status, token === nonAdmin ? 403 : 401);
      assert.deepEqual(calls, []);
    }
    assert.equal((await GET(request("/api/catalog-data", admin))).status, 400);
    assert.equal((await GET(request("/api/catalog-data?id=current", admin))).status, 200);
    const reads = load("lib/public-settings");
    cookie = undefined;
    calls.length = 0;
    modelMissing = true;
    try {
      assert.equal((await reads.getHomeSettings()).heroTitle, "Premium Curtains & Blinds in Abu Dhabi");
      assert.equal((await reads.getAboutSettings()).heroTitle, "About Us");
      assert.equal((await reads.getContactSettings()).id, "default");
      assert.equal((await reads.getClientLogos()).length, 2);
      assert.deepEqual(calls.map(x => x[2]), ["findUnique", "findUnique", "findUnique", "findMany"]);
    } finally {
      modelMissing = false;
    }
  });

  await t.test("Drive cleanup is confined to the catalog folder; provider details are not logged", async () => {
    const { deleteCatalog } = load("actions/catalogs");
    const output = [];
    const log = t.mock.method(console, "error", (...args) => output.push(args));
    cookie = admin;
    try {
      calls.length = 0;
      driveParent = "other-folder";
      await deleteCatalog("current");
      assert(!calls.some(([kind]) => kind === "drive-delete"));
      calls.length = 0;
      driveParent = "isolated-folder";
      await deleteCatalog("current");
      assert.deepEqual(calls.filter(([kind]) => kind.startsWith("drive")), [
        ["drive-get", "fixture"], ["drive-delete", "fixture"],
      ]);
      providerFailure = true;
      await deleteCatalog("current");
      assert.deepEqual(output, [["CMS catalog file cleanup failed."]]);
    } finally {
      providerFailure = false;
      log.mock.restore();
    }
  });

  await t.test("contact and quote forms stay public; SMTP errors are redacted", async () => {
    const { sendContactEmail, sendQuoteEmail } = load("actions/contact");
    const log = t.mock.method(console, "error", (message) => {
      assert.equal(message, "Public enquiry delivery failed.");
    });
    const form = new FormData();
    for (const [key, value] of Object.entries({ name: "Fixture", email: "fixture@example.test", message: "Fixture", service: "Fixture" })) {
      form.set(key, value);
    }
    cookie = undefined;
    const clock = t.mock.method(Date, "now", () => 100_000);
    try {
      calls.length = 0;
      assert.deepEqual(await sendContactEmail(form), { success: true });
      clock.mock.mockImplementation(() => 200_000);
      assert.deepEqual(await sendQuoteEmail(form), { success: true });
      clock.mock.mockImplementation(() => 300_000);
      providerFailure = true;
      await assert.rejects(sendContactEmail(form), { message: "Unable to send enquiry." });
      assert.deepEqual(calls, [["mail"], ["mail"], ["mail"]]);
    } finally {
      providerFailure = false;
      log.mock.restore();
      clock.mock.restore();
    }
  });

  await t.test("retired OAuth routes never redirect, exchange codes or log data", async () => {
    const info = t.mock.method(console, "log", () => assert.fail("Retired route logged data"));
    const error = t.mock.method(console, "error", () => assert.fail("Retired route logged data"));
    try {
      calls.length = 0;
      for (const name of ["auth", "callback"]) {
        const { GET } = load("app/api/google/" + name + "/route");
        for (const token of [...denied, admin]) {
          // Retirement makes state age, replay and session binding irrelevant:
          // every request is rejected, including repeat and apparently valid callbacks.
          for (const query of ["", "?code=fixture", "?code=fixture&state=fixture",
            "?code=fixture&state=fixture", "?code=fixture&state=other&redirect_uri=https://other.example.test"]) {
            const response = await GET(request("/api/google/" + name + query, token));
            assert.equal(response.status, 404);
            assert.equal(response.headers.get("location"), null);
            assert.equal(response.headers.get("cache-control"), "no-store");
            assert.deepEqual(await response.json(), { message: "Not found" });
          }
        }
      }
      assert.deepEqual(calls, []);
    } finally {
      info.mock.restore();
      error.mock.restore();
    }
  });
});
