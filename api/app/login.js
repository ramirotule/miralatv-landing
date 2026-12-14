import { clearFails, clientIp, createAppToken, hasSecret, isLocked, recordFail, sleep } from "../_lib/auth.js";
import { accessResponse, checkCredentials, fingerprintOf } from "../_lib/app-login.js";
import { getUser, storageReady } from "../_lib/store.js";
import { normalizeEmail } from "../_lib/users.js";

const TOKEN_SECONDS = 60 * 60 * 24 * 30;

// POST /api/app/login  { email, password }
// 200 → { ok, token, user, plan, services, expiresAt, daysLeft } · 401 credenciales · 403 bloqueado/vencido
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Método no permitido." });
  if (!hasSecret() || !storageReady()) return res.status(503).json({ ok: false, error: "Servicio no disponible." });

  const email = normalizeEmail(req.body?.email);
  const password = String(req.body?.password || "");
  const ipKey = `app:${clientIp(req)}`;
  const mailKey = `app-email:${email}`;
  if (isLocked(ipKey) || isLocked(mailKey)) {
    return res.status(429).json({ ok: false, error: "Demasiados intentos. Probá de nuevo en 15 minutos." });
  }

  try {
    const user = email ? await getUser(email) : null;
    if (!checkCredentials(user, password)) {
      recordFail(ipKey);
      recordFail(mailKey);
      await sleep(600);
      return res.status(401).json({ ok: false, reason: "invalid", error: "Email o contraseña incorrectos." });
    }
    clearFails(ipKey);
    clearFails(mailKey);

    const result = accessResponse(user);
    if (result.code !== 200) return res.status(result.code).json(result.body);
    const token = createAppToken({ t: "app", e: user.email, v: fingerprintOf(user) }, TOKEN_SECONDS);
    return res.status(200).json({ ...result.body, token });
  } catch {
    return res.status(500).json({ ok: false, error: "Error del servidor." });
  }
}
