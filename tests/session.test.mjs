import assert from "node:assert/strict";
import { test, afterEach } from "node:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
const require = createRequire(import.meta.url);
const { NextRequest } = require("next/server");
const base = "https://api.example.test";
const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
  delete globalThis.window;
});

// Load the actual TS modules with an isolated browser state per test.
function load(file, dependencies = {}) {
  const source = readFileSync(
    new URL("../src/" + file + ".ts", import.meta.url),
    "utf8",
  );
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const exports = {};
  new Function("require", "exports", code)(
    (key) => dependencies[key] ?? require(key),
    exports,
  );
  return exports;
}
function browser() {
  globalThis.window = {};
  return load("services/session", {
    "@/config": { appConfig: { apiBaseUrl: base } },
  });
}
const success = () =>
  Response.json({
    data: {
      user: { id: "example", role: "admin" },
      permissions: ["read"],
      menus: [],
      accessLifetimeSeconds: 900,
    },
  });
const failure = (status) => new Response(null, { status });
test("simultaneous and late 401s share renewal, retry once even on repeated 401", async () => {
  const { sessionFetch } = browser();
  let calls = 0,
    renews = 0;
  const late = Promise.withResolvers();
  globalThis.fetch = async (url, init) => {
    assert.equal(init.credentials, "include");
    if (url.endsWith("/auth/refresh")) {
      renews++;
      return success();
    }
    calls++;
    if (calls === 1) await late.promise;
    return failure(401);
  };
  const send = () => sessionFetch(base + "/users/profile");
  const first = send();
  await Promise.all([send(), send(), send()]);
  late.resolve();
  await first;
  assert.equal(calls, 8);
  assert.equal(renews, 1);
});
test("failed refresh stops retries, auth paths never recurse", async () => {
  const { sessionFetch } = browser();
  let count = 0;
  globalThis.fetch = async () => {
    count++;
    return failure(401);
  };
  for (const path of [
    "/auth/login",
    "/auth/logout",
    "/auth/refresh",
    "/users/profile",
    "/users/profile",
  ])
    await sessionFetch(base + path);
  assert.equal(count, 6);
});
test("guest session checks avoid protected profile requests", async () => {
  const { hasActiveSession } = browser();
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(url);
    return Response.json({ remainingMs: 0, renewable: false });
  };
  assert.equal(await hasActiveSession(), false);
  assert.deepEqual(calls, ["/api/session"]);
});
test("active session checks avoid protected profile requests", async () => {
  const { hasActiveSession } = browser();
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(url);
    return Response.json({ remainingMs: 30_000, renewable: true });
  };
  assert.equal(await hasActiveSession(), true);
  assert.deepEqual(calls, ["/api/session"]);
});
test("transient errors allow later recovery and retain request body", async () => {
  const { sessionFetch } = browser();
  let renewed = false,
    attempts = 0;
  globalThis.fetch = async (url, init) => {
    if (url.endsWith("/auth/refresh")) {
      if (++attempts === 1) return failure(503);
      renewed = true;
      return success();
    }
    assert.equal(init.body, "payload");
    return failure(renewed ? 200 : 401);
  };
  const send = () =>
    sessionFetch(base + "/orders", { method: "POST", body: "payload" });
  await assert.rejects(send(), { status: 503 });
  assert.equal((await send()).status, 200);
});
test("logout drains refresh and suppresses stale results and replay", async () => {
  const { refreshSession, stopSession } = browser();
  const deferred = Promise.withResolvers();
  globalThis.fetch = () => deferred.promise;
  const attempt = refreshSession();
  const stopped = stopSession();
  deferred.resolve(success());
  await stopped;
  await assert.rejects(attempt, { status: 401 });
  await assert.rejects(refreshSession(), { status: 401 });
});
test("optional-auth cart renews before guest fallback", async () => {
  const { sessionFetch } = browser();
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(url);
    if (url === "/api/session")
      return Response.json({ remainingMs: 0, renewable: true });
    if (url.endsWith("/auth/refresh")) return success();
    return failure(200);
  };
  await sessionFetch(base + "/cart");
  assert.deepEqual(calls, [
    "/api/session",
    base + "/auth/refresh",
    base + "/cart",
  ]);
});
const { proxy } = load("proxy", {
  "./config/env": { env: { apiBaseUrl: base } },
  "./services/access-claims": load("services/access-claims"),
});
const request = (path, cookie = "refresh_token=sample") =>
  new NextRequest("https://site.example.test" + path, { headers: { cookie } });
function renewed(role) {
  const token =
    "test." +
    Buffer.from(
      JSON.stringify({ role, exp: Math.floor(Date.now() / 1000) + 120 }),
    ).toString("base64url") +
    ".test";
  const res = success();
  for (const value of [
    "access_token=" + token + "; Max-Age=120",
    "refresh_token=fresh",
  ])
    res.headers.append(
      "set-cookie",
      value + "; Path=/; HttpOnly; Secure; SameSite=Lax",
    );
  return res;
}
test("protected reload coalesces refresh, forwards both cookies and rechecks roles", async () => {
  let count = 0;
  globalThis.fetch = async (url, init) => {
    assert.equal(url, base + "/auth/refresh");
    assert.equal(init.headers.cookie, "refresh_token=sample");
    count++;
    return renewed("Billing_User");
  };
  const [admin, customer, billing] = await Promise.all(
    ["/admin/products", "/profile", "/admin/billing"].map((path) =>
      proxy(request(path, "access_token=expired; refresh_token=sample")),
    ),
  );
  assert.equal(count, 1);
  for (const res of [admin, customer])
    assert.equal(
      new URL(res.headers.get("location")).pathname,
      "/admin/billing",
    );
  assert.equal(billing.status, 200);
  assert.match(
    billing.headers.get("x-middleware-request-cookie"),
    /refresh_token=fresh/,
  );
  assert.equal(billing.headers.getSetCookie().length, 2);
  assert.match(
    billing.headers.getSetCookie()[0],
    /Max-Age=120.*HttpOnly; Secure; SameSite=Lax/,
  );
});
test("temporary outage keeps cookies, invalid session redirects with query, guest wishlist stays public", async () => {
  globalThis.fetch = async () => failure(503);
  const temp = await proxy(request("/profile"));
  assert.equal(temp.status, 503);
  assert.equal(temp.headers.has("set-cookie"), false);
  globalThis.fetch = async () => failure(401);
  const invalid = await proxy(request("/admin/products?page=3"));
  const target = new URL(invalid.headers.get("location"));
  assert.equal(target.pathname, "/login");
  assert.equal(target.searchParams.get("redirect"), "/admin/products?page=3");
  assert.equal(invalid.headers.getSetCookie().length, 2);
  assert.equal((await proxy(request("/profile/wishlist", ""))).status, 200);
});

test("proactive refresh uses remaining lifetime and resumes on visibility", async (t) => {
  const { watchSession } = browser();
  const events = new EventTarget();
  globalThis.window = events;
  globalThis.document = Object.assign(new EventTarget(), {
    visibilityState: "visible",
  });
  t.mock.timers.enable({ apis: ["Date", "setTimeout"], now: 10000 });
  let renewals = 0;
  globalThis.fetch = async (url) => {
    if (url === "/api/session")
      return Response.json({ remainingMs: 5000, renewable: true });
    renewals++;
    return success();
  };
  const users = [];
  const unsubscribe = watchSession((user) => users.push(user));
  try {
    await new Promise((resolve) => setImmediate(resolve));
    t.mock.timers.tick(3999);
    assert.equal(renewals, 0);
    document.visibilityState = "hidden";
    t.mock.timers.tick(10001);
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(renewals, 0);
    document.visibilityState = "visible";
    document.dispatchEvent(new Event("visibilitychange"));
    events.dispatchEvent(new Event("focus"));
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(renewals, 1);
    assert.equal(users[0].role, "admin");
    assert.deepEqual(users[0].permissions, ["read"]);
  } finally {
    unsubscribe();
    delete globalThis.document;
    t.mock.timers.reset();
  }
});
