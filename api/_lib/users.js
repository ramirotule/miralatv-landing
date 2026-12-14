export const PERIOD_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

// Qué servicios habilita cada plan. La app decide qué mostrar según esta lista.
export const PLANS = {
  tv: { name: "TV argentina", price: 9999, services: ["live", "football"] },
  cine: { name: "Películas y series", price: 9999, services: ["vod"] },
  combo: { name: "Cine + canales", price: 16999, services: ["live", "football", "vod"] },
};

export function addDays(from, days) {
  return new Date(new Date(from).getTime() + days * DAY).toISOString();
}

export function daysLeft(user, now = Date.now()) {
  return Math.max(0, Math.ceil((new Date(user.expiresAt).getTime() - now) / DAY));
}

// blocked: bloqueo manual · expired: se acabaron los días · active: puede entrar
export function statusOf(user, now = Date.now()) {
  if (!user.active) return "blocked";
  return daysLeft(user, now) === 0 ? "expired" : "active";
}

// Nunca incluye el hash de la contraseña.
export function publicUser(user, lastPayment = null) {
  const status = statusOf(user);
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    planId: user.planId,
    plan: PLANS[user.planId]?.name || user.planId,
    price: PLANS[user.planId]?.price || 0,
    lastPayment: lastPayment ? { paidAt: lastPayment.paidAt, amount: lastPayment.amount } : null,
    services: status === "active" ? PLANS[user.planId]?.services || [] : [],
    active: user.active,
    status,
    daysLeft: daysLeft(user),
    createdAt: user.createdAt,
    expiresAt: user.expiresAt,
  };
}

export function validPassword(password) {
  return typeof password === "string" && password.length >= 8 && password.length <= 128;
}

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export const METHODS = ["efectivo", "transferencia", "mercadopago", "otro"];
export const EXPIRING_DAYS = 5;

// Los meses se cuentan en hora argentina, no en UTC.
export function monthKey(value) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires", year: "numeric", month: "2-digit" }).format(new Date(value));
}

export function monthsBack(count, from = Date.now()) {
  const [year, month] = monthKey(from).split("-").map(Number);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(year, month - 1 - i, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}
