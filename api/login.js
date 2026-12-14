import {
  checkPassword, checkUser, clearFails, clientIp, consumeCounter, createSessionCookie,
  isConfigured, isLocked, recordFail, sleep, verifyTotp,
} from "./_lib/auth.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido." });
  if (!isConfigured()) return res.status(503).json({ error: "El acceso de administración no está configurado." });

  const ip = clientIp(req);
  if (isLocked(ip)) return res.status(429).json({ error: "Demasiados intentos. Probá de nuevo en 15 minutos." });

  const { username, password, code } = req.body || {};
  // Se evalúan los tres factores siempre, para no revelar cuál falló.
  const userOk = checkUser(username);
  const passOk = checkPassword(password);
  const counter = verifyTotp(code);
  const totpOk = counter !== null && consumeCounter(counter);

  if (!(userOk && passOk && totpOk)) {
    recordFail(ip);
    await sleep(800);
    return res.status(401).json({ error: "Usuario, contraseña o código incorrectos." });
  }

  clearFails(ip);
  res.setHeader("Set-Cookie", createSessionCookie());
  return res.status(200).json({ ok: true });
}
