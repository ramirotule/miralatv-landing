import { readSession } from "./auth.js";
import { storageReady } from "./store.js";

// Corta la request si no hay sesión de admin o falta la base de datos. Devuelve true si puede seguir.
export function guard(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!readSession(req)) {
    res.status(401).json({ error: "Sesión vencida. Volvé a entrar." });
    return false;
  }
  if (!storageReady()) {
    res.status(503).json({ error: "Falta conectar la base de datos (Upstash Redis) en Vercel." });
    return false;
  }
  return true;
}

export function livePayments(payments) {
  return payments.filter((payment) => !payment.voided);
}

export function lastPaymentByEmail(payments) {
  const map = new Map();
  for (const payment of livePayments(payments)) {
    const current = map.get(payment.email);
    if (!current || payment.paidAt > current.paidAt) map.set(payment.email, payment);
  }
  return map;
}
