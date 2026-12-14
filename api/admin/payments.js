import { guard } from "../_lib/admin.js";
import { getPayment, getUser, listPayments, putPayment, putUser } from "../_lib/store.js";
import { PERIOD_DAYS, addDays } from "../_lib/users.js";

async function all() {
  const payments = await listPayments();
  payments.sort((a, b) => b.paidAt.localeCompare(a.paidAt));
  return { payments };
}

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  try {
    if (req.method === "GET") return res.status(200).json(await all());
    if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido." });

    // Anular un pago cargado por error: también le resta los días que había sumado.
    const { action, id } = req.body || {};
    if (action !== "void") return res.status(400).json({ error: "Acción inválida." });
    const payment = await getPayment(String(id || ""));
    if (!payment) return res.status(404).json({ error: "No se encontró el pago." });
    if (!payment.voided) {
      await putPayment({ ...payment, voided: true, voidedAt: new Date().toISOString() });
      const user = await getUser(payment.email);
      if (user) await putUser({ ...user, expiresAt: addDays(user.expiresAt, -PERIOD_DAYS) });
    }
    return res.status(200).json(await all());
  } catch {
    return res.status(500).json({ error: "Error del servidor." });
  }
}
