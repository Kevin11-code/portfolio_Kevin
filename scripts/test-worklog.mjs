// Run: node scripts/test-worklog.mjs   (in-memory Redis mock; no network)
import assert from "node:assert/strict";
import { createHandler } from "../api/worklog.js";

const store = new Map();
const redis = {
  hlen: async () => store.size,
  hset: async (_k, obj) => { for (const [f, v] of Object.entries(obj)) store.set(f, v); return 1; },
  hgetall: async () => Object.fromEntries(store),
  hdel: async (_k, f) => (store.delete(f) ? 1 : 0),
};
const env = { WORKLOG_WRITE_TOKEN: "w".repeat(64), WORKLOG_READ_TOKEN: "r".repeat(64) };
const handler = createHandler(() => redis, env);
async function call(method, { token, body, query } = {}) {
  const res = { code: 0, body: null, headers: {},
    setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
  await handler({ method, headers: token ? { authorization: `Bearer ${token}` } : {}, body, query }, res);
  return res;
}
const ok = { date: "2026-11", title: "Fixed SUSE package install", contribution: "Rewrote the post-install script", status: "shipped", tech: ["bash", "rpm"] };

assert.equal((await call("POST", { body: ok })).code, 401, "no token");
assert.equal((await call("POST", { token: env.WORKLOG_READ_TOKEN, body: ok })).code, 401, "read token cannot write");
assert.equal((await call("POST", { token: env.WORKLOG_WRITE_TOKEN, body: { ...ok, secret: 1 } })).code, 400, "unknown field");
assert.equal((await call("POST", { token: env.WORKLOG_WRITE_TOKEN, body: { ...ok, date: "Nov 2026" } })).code, 400, "bad date");
assert.equal((await call("POST", { token: env.WORKLOG_WRITE_TOKEN, body: { ...ok, notes: "x".repeat(5000) } })).code, 413, "oversize");
assert.equal((await call("POST", { token: env.WORKLOG_WRITE_TOKEN, body: "{not json" })).code, 400, "bad json");
const created = await call("POST", { token: env.WORKLOG_WRITE_TOKEN, body: JSON.stringify(ok) });
assert.equal(created.code, 201); assert.equal(created.headers["Cache-Control"], "no-store");
assert.equal((await call("GET", { token: env.WORKLOG_WRITE_TOKEN })).code, 401, "write token cannot read");
const list = await call("GET", { token: env.WORKLOG_READ_TOKEN });
assert.equal(list.code, 200); assert.equal(list.body.count, 1); assert.equal(list.body.entries[0].title, ok.title);
assert.equal((await call("DELETE", { token: env.WORKLOG_WRITE_TOKEN, query: { id: created.body.id } })).code, 401, "write token cannot delete");
assert.equal((await call("DELETE", { token: env.WORKLOG_READ_TOKEN, query: { id: created.body.id } })).code, 200);
assert.equal((await call("GET", { token: env.WORKLOG_READ_TOKEN })).body.count, 0);
assert.equal((await call("PUT", { token: env.WORKLOG_READ_TOKEN })).code, 405);
for (let i = 0; i < 200; i++) store.set(`k${i}`, "{}");
assert.equal((await call("POST", { token: env.WORKLOG_WRITE_TOKEN, body: ok })).code, 507, "cap");
console.log("worklog API: all 15 checks passed");
