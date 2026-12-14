import crypto from "node:crypto";

const COOKIE = "miralatv_admin";
const SESSION_SECONDS = 60 * 60 * 8;

export function env(name) {
  return process.env[name] || "";
}

export function isConfigured() {
  return Boolean(env("ADMIN_USER") && env("ADMIN_PASSWORD_HASH") && env("ADMIN_TOTP_SECRET") && env("SESSION_SECRET").length >= 32);
}

function safeEqual(a, b) {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

export function checkUser(input) {
  return safeEqual(String(input || "").trim().toLowerCase(), env("ADMIN_USER").toLowerCase());
}

// Formato del hash: scrypt$<saltHex>$<hashHex>
export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyHash(password, stored) {
  const [kind, saltHex, hashHex] = String(stored || "").split("$");
  if (kind !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = crypto.scryptSync(String(password || ""), Buffer.from(saltHex, "hex"), expected.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(actual, expected);
}

export function checkPassword(password) {
  return verifyHash(password, env("ADMIN_PASSWORD_HASH"));
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buffer) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

function base32Decode(text) {
  let bits = 0;
  let value = 0;
  const out = [];
  for (const char of text.replace(/=+$/, "").replace(/\s+/g, "").toUpperCase()) {
    const index = ALPHABET.indexOf(char);
    if (index === -1) continue;
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

function hotp(secret, counter) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const hmac = crypto.createHmac("sha1", secret).update(msg).digest();
  const offset = hmac[hmac.length - 1] & 15;
  const code = (hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return String(code).padStart(6, "0");
}

// Devuelve el contador TOTP que coincide (ventana ±1 paso de 30s) o null.
export function verifyTotp(code) {
  const clean = String(code || "").replace(/\s+/g, "");
  if (!/^\d{6}$/.test(clean)) return null;
  const secret = base32Decode(env("ADMIN_TOTP_SECRET"));
  const now = Math.floor(Date.now() / 1000 / 30);
  let match = null;
  for (const drift of [-1, 0, 1]) {
    const counter = now + drift;
    if (safeEqual(hotp(secret, counter), clean)) match = counter;
  }
  return match;
}

const b64 = (value) => Buffer.from(value).toString("base64url");

function sign(payload) {
  return crypto.createHmac("sha256", env("SESSION_SECRET")).update(payload).digest("base64url");
}

export function createSessionCookie() {
  const payload = b64(JSON.stringify({ u: env("ADMIN_USER"), exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS }));
  return cookie(`${payload}.${sign(payload)}`, SESSION_SECONDS);
}

export function clearSessionCookie() {
  return cookie("", 0);
}

function cookie(value, maxAge) {
  const secure = process.env.DEV_INSECURE_COOKIE ? "" : " Secure;";
  return `${COOKIE}=${value}; Path=/; HttpOnly;${secure} SameSite=Strict; Max-Age=${maxAge}`;
}

export function readSession(req) {
  if (!isConfigured()) return null;
  const header = req.headers.cookie || "";
  const raw = header.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE}=`));
  if (!raw) return null;
  const [payload, signature] = raw.slice(COOKIE.length + 1).split(".");
  if (!payload || !signature || !safeEqual(sign(payload), signature)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (data.exp < Math.floor(Date.now() / 1000) || !safeEqual(data.u, env("ADMIN_USER"))) return null;
    return data;
  } catch {
    return null;
  }
}

// Tokens de la app (APK): firmados con otro dominio para que nunca valgan como sesión de admin.
function signApp(payload) {
  return crypto.createHmac("sha256", env("SESSION_SECRET")).update(`app.${payload}`).digest("base64url");
}

export function hasSecret() {
  return env("SESSION_SECRET").length >= 32;
}

export function createAppToken(data, seconds) {
  const payload = b64(JSON.stringify({ ...data, exp: Math.floor(Date.now() / 1000) + seconds }));
  return `${payload}.${signApp(payload)}`;
}

export function readAppToken(req) {
  const match = String(req.headers.authorization || "").match(/^Bearer (.+)$/);
  if (!match || !hasSecret()) return null;
  const [payload, signature] = match[1].split(".");
  if (!payload || !signature || !safeEqual(signApp(payload), signature)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return data.exp >= Math.floor(Date.now() / 1000) ? data : null;
  } catch {
    return null;
  }
}

export function fingerprint(passwordHash) {
  return crypto.createHash("sha256").update(String(passwordHash)).digest("hex").slice(0, 12);
}

// Límite de intentos por IP. En memoria: se reinicia con cada instancia fría,
// así que es una defensa adicional, no la única (la barrera real es 2FA + hash lento).
const attempts = new Map();
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const usedCounters = new Set();

export function clientIp(req) {
  return String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
}

export function isLocked(ip) {
  const entry = attempts.get(ip);
  if (!entry) return false;
  if (Date.now() - entry.first > WINDOW_MS) {
    attempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILS;
}

export function recordFail(ip) {
  const entry = attempts.get(ip);
  if (!entry || Date.now() - entry.first > WINDOW_MS) attempts.set(ip, { count: 1, first: Date.now() });
  else entry.count += 1;
}

export function clearFails(ip) {
  attempts.delete(ip);
}

// Un código TOTP sirve una sola vez.
export function consumeCounter(counter) {
  if (usedCounters.has(counter)) return false;
  usedCounters.add(counter);
  if (usedCounters.size > 50) usedCounters.delete(usedCounters.values().next().value);
  return true;
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
