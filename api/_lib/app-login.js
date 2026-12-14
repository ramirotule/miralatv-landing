import { fingerprint, hashPassword, verifyHash } from "./auth.js";
import { publicUser, statusOf } from "./users.js";

// Hash de relleno: se verifica igual aunque el email no exista, para no revelar qué emails están dados de alta.
const DUMMY = hashPassword("relleno-sin-uso");

export function checkCredentials(user, password) {
  return verifyHash(password, user?.passwordHash || DUMMY) && Boolean(user);
}

export function fingerprintOf(user) {
  return fingerprint(user.passwordHash);
}

// Respuesta única para login y session: qué puede ver la persona o por qué no entra.
export function accessResponse(user) {
  const status = statusOf(user);
  if (status === "blocked") return { code: 403, body: { ok: false, reason: "blocked", error: "Tu acceso está bloqueado. Contactá a soporte." } };
  if (status === "expired") return { code: 403, body: { ok: false, reason: "expired", error: "Tu suscripción venció. Renovala para seguir viendo." } };
  const info = publicUser(user);
  return {
    code: 200,
    body: {
      ok: true,
      user: { name: info.name, email: info.email },
      plan: { id: info.planId, name: info.plan },
      services: info.services,
      expiresAt: info.expiresAt,
      daysLeft: info.daysLeft,
    },
  };
}
