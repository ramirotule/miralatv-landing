import fs from "node:fs";
import path from "node:path";

// Producción: Redis de Upstash (integración de Vercel). Desarrollo: archivos en .data/.
const KEYS = { users: "miralatv:users", payments: "miralatv:payments" };
const url = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const token = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const useRedis = () => Boolean(url() && token());

export function storageReady() {
  return useRedis() || !process.env.VERCEL;
}

async function redis(command) {
  const res = await fetch(url(), {
    method: "POST",
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
  });
  const data = await res.json();
  if (!res.ok || data.error) throw new Error("Error de almacenamiento");
  return data.result;
}

const file = (name) => path.resolve(process.env.MIRALATV_DATA_DIR || ".data", `${name}.json`);

function readFile(name) {
  try {
    return JSON.parse(fs.readFileSync(file(name), "utf8"));
  } catch {
    return {};
  }
}

function writeFile(name, map) {
  fs.mkdirSync(path.dirname(file(name)), { recursive: true });
  fs.writeFileSync(file(name), JSON.stringify(map, null, 2));
}

async function get(col, key) {
  if (useRedis()) {
    const raw = await redis(["HGET", KEYS[col], key]);
    return raw ? JSON.parse(raw) : null;
  }
  return readFile(col)[key] || null;
}

async function list(col) {
  if (useRedis()) {
    const flat = (await redis(["HGETALL", KEYS[col]])) || [];
    const out = [];
    for (let i = 1; i < flat.length; i += 2) out.push(JSON.parse(flat[i]));
    return out;
  }
  return Object.values(readFile(col));
}

async function put(col, key, value) {
  if (useRedis()) return void (await redis(["HSET", KEYS[col], key, JSON.stringify(value)]));
  const map = readFile(col);
  map[key] = value;
  writeFile(col, map);
}

async function del(col, key) {
  if (useRedis()) return void (await redis(["HDEL", KEYS[col], key]));
  const map = readFile(col);
  delete map[key];
  writeFile(col, map);
}

export const getUser = (email) => get("users", email);
export const listUsers = () => list("users");
export const putUser = (user) => put("users", user.email, user);
export const deleteUser = (email) => del("users", email);

export const getPayment = (id) => get("payments", id);
export const listPayments = () => list("payments");
export const putPayment = (payment) => put("payments", payment.id, payment);
