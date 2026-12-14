import crypto from "node:crypto";
import { hashPassword } from "../_lib/auth.js";
import { guard, lastPaymentByEmail } from "../_lib/admin.js";
import { deleteUser, getUser, listPayments, listUsers, putPayment, putUser } from "../_lib/store.js";
import { METHODS, PERIOD_DAYS, PLANS, addDays, normalizeEmail, publicUser, validPassword } from "../_lib/users.js";

async function all() {
  const [users, payments] = await Promise.all([listUsers(), listPayments()]);
  const last = lastPaymentByEmail(payments);
  users.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { users: users.map((user) => publicUser(user, last.get(user.email))) };
}

export default async function handler(req, res) {
  if (!guard(req, res)) return;

  try {
    if (req.method === "GET") return res.status(200).json(await all());
    if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido." });

    const { action, ...input } = req.body || {};
    const email = normalizeEmail(input.email);
    const user = email ? await getUser(email) : null;

    if (action === "create") {
      const name = String(input.name || "").trim();
      if (!name || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: "Completá nombre y un email válido." });
      if (!PLANS[input.planId]) return res.status(400).json({ error: "Plan inválido." });
      if (!validPassword(input.password)) return res.status(400).json({ error: "La contraseña debe tener entre 8 y 128 caracteres." });
      if (user) return res.status(409).json({ error: "Ese email ya está en la lista." });
      await putUser({
        id: crypto.randomUUID(),
        name,
        email,
        planId: input.planId,
        active: true,
        createdAt: new Date().toISOString(),
        expiresAt: addDays(Date.now(), PERIOD_DAYS),
        passwordHash: hashPassword(input.password),
      });
      return res.status(200).json(await all());
    }

    if (!user) return res.status(404).json({ error: "No se encontró el usuario." });

    if (action === "pay") {
      // Registra el cobro y suma 30 días al vencimiento (o desde hoy si ya venció). También habilita el acceso.
      const amount = Math.round(Number(input.amount));
      if (!Number.isFinite(amount) || amount < 0 || amount > 100_000_000) return res.status(400).json({ error: "Monto inválido." });
      if (!METHODS.includes(input.method)) return res.status(400).json({ error: "Método de pago inválido." });
      const base = Math.max(Date.now(), new Date(user.expiresAt).getTime());
      const expiresAt = addDays(base, PERIOD_DAYS);
      await putPayment({
        id: crypto.randomUUID(),
        email: user.email,
        userName: user.name,
        planId: user.planId,
        amount,
        method: input.method,
        account: String(input.account || "").trim().slice(0, 80),
        note: String(input.note || "").trim().slice(0, 200),
        paidAt: new Date().toISOString(),
        periodStart: new Date(base).toISOString(),
        periodEnd: expiresAt,
        voided: false,
      });
      await putUser({ ...user, active: true, expiresAt });
    } else if (action === "setAccess") {
      await putUser({ ...user, active: Boolean(input.active) });
    } else if (action === "resetPassword") {
      if (!validPassword(input.password)) return res.status(400).json({ error: "La contraseña debe tener entre 8 y 128 caracteres." });
      await putUser({ ...user, passwordHash: hashPassword(input.password) });
    } else if (action === "remove") {
      await deleteUser(email); // los pagos quedan en el historial
    } else {
      return res.status(400).json({ error: "Acción inválida." });
    }
    return res.status(200).json(await all());
  } catch {
    return res.status(500).json({ error: "Error del servidor." });
  }
}
