// Private work-log inbox for Kevin's resume pipeline.
//   POST   /api/worklog          Bearer WORKLOG_WRITE_TOKEN  -> add one sanitized entry
//   GET    /api/worklog          Bearer WORKLOG_READ_TOKEN   -> list open entries
//   DELETE /api/worklog?id=<id>  Bearer WORKLOG_READ_TOKEN   -> remove a processed entry
// Storage: Upstash Redis hash "worklog" (id -> JSON). No secrets live in this file.
import { Redis } from "@upstash/redis";
import { randomUUID, timingSafeEqual, createHash } from "node:crypto";

const KEY = "worklog";
const MAX_BYTES = 4096;
const MAX_ENTRIES = 200;
const FIELDS = {
  date: /^\d{4}-(0[1-9]|1[0-2])$/,
  title: 160, product: 60, area: 40, contribution: 1200, teammates: 300,
  outcome: 600, measured: 300, status: ["shipped", "in-progress", "poc"],
  repo_evidence: 300, notes: 600, tech: "array",
};
const REQUIRED = ["date", "title", "contribution", "status"];

const digest = (s) => createHash("sha256").update(String(s)).digest();
function tokenMatches(header, expected) {
  if (!expected || typeof header !== "string" || !header.startsWith("Bearer ")) return false;
  return timingSafeEqual(digest(header.slice(7)), digest(expected));
}

export function validate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "body must be a JSON object";
  if (Buffer.byteLength(JSON.stringify(body)) > MAX_BYTES) return "too large";
  for (const k of Object.keys(body)) if (!(k in FIELDS)) return `unknown field: ${k}`;
  for (const k of REQUIRED) if (body[k] === undefined || body[k] === "") return `missing field: ${k}`;
  for (const [k, rule] of Object.entries(FIELDS)) {
    const v = body[k];
    if (v === undefined) continue;
    if (rule === "array") {
      if (!Array.isArray(v) || v.length > 25 || v.some((t) => typeof t !== "string" || t.length > 60))
        return "tech must be an array of up to 25 short strings";
    } else if (typeof v !== "string") return `${k} must be a string`;
    else if (rule instanceof RegExp && !rule.test(v)) return `${k} must look like YYYY-MM`;
    else if (Array.isArray(rule) && !rule.includes(v)) return `${k} must be one of ${rule.join(", ")}`;
    else if (typeof rule === "number" && v.length > rule) return `${k} longer than ${rule} chars`;
  }
  return null;
}

export function createHandler(getRedis, env = process.env) {
  return async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    const send = (code, obj) => res.status(code).json(obj);
    const auth = req.headers?.authorization;
    try {
      if (req.method === "POST") {
        if (!tokenMatches(auth, env.WORKLOG_WRITE_TOKEN)) return send(401, { error: "unauthorized" });
        let body = req.body;
        if (typeof body === "string") {
          if (Buffer.byteLength(body) > MAX_BYTES) return send(413, { error: "too large" });
          try { body = JSON.parse(body); } catch { return send(400, { error: "invalid JSON" }); }
        }
        const problem = validate(body);
        if (problem) return send(problem === "too large" ? 413 : 400, { error: problem });
        const redis = getRedis();
        if ((await redis.hlen(KEY)) >= MAX_ENTRIES) return send(507, { error: "inbox full; process entries first" });
        const id = randomUUID();
        await redis.hset(KEY, { [id]: JSON.stringify({ ...body, id, received_at: new Date().toISOString() }) });
        return send(201, { id });
      }
      if (req.method === "GET" || req.method === "DELETE") {
        if (!tokenMatches(auth, env.WORKLOG_READ_TOKEN)) return send(401, { error: "unauthorized" });
        const redis = getRedis();
        if (req.method === "GET") {
          const all = (await redis.hgetall(KEY)) || {};
          const entries = Object.values(all)
            .map((v) => (typeof v === "string" ? JSON.parse(v) : v))
            .sort((a, b) => a.received_at.localeCompare(b.received_at));
          return send(200, { count: entries.length, entries });
        }
        const id = req.query?.id;
        if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) return send(400, { error: "id required" });
        const removed = await redis.hdel(KEY, id);
        return send(removed ? 200 : 404, { removed });
      }
      res.setHeader("Allow", "GET, POST, DELETE");
      return send(405, { error: "method not allowed" });
    } catch (err) {
      console.error("worklog error", err?.message);
      return send(500, { error: "server error" });
    }
  };
}

let client;
function getRedis() {
  if (!client) {
    const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!url || !token) throw new Error("Redis env vars missing");
    client = new Redis({ url, token });
  }
  return client;
}

export default createHandler(getRedis);
