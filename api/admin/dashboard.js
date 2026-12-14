import { guard, lastPaymentByEmail, livePayments } from "../_lib/admin.js";
import { listPayments, listUsers } from "../_lib/store.js";
import { EXPIRING_DAYS, daysLeft, monthKey, monthsBack, publicUser, statusOf } from "../_lib/users.js";

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  if (req.method !== "GET") return res.status(405).json({ error: "Método no permitido." });

  try {
    const [users, payments] = await Promise.all([listUsers(), listPayments()]);
    const live = livePayments(payments);
    const last = lastPaymentByEmail(payments);

    const counts = { total: users.length, active: 0, expiringSoon: 0, expired: 0, blocked: 0, neverPaid: 0 };
    const toCollect = [];
    for (const user of users) {
      const status = statusOf(user);
      if (status === "blocked") counts.blocked += 1;
      if (status === "expired") counts.expired += 1;
      if (status === "active") {
        counts.active += 1;
        if (daysLeft(user) <= EXPIRING_DAYS) counts.expiringSoon += 1;
      }
      if (!last.has(user.email)) counts.neverPaid += 1;
      if (status === "expired" || (status === "active" && daysLeft(user) <= EXPIRING_DAYS)) toCollect.push(publicUser(user, last.get(user.email)));
    }
    toCollect.sort((a, b) => a.daysLeft - b.daysLeft);

    const months = monthsBack(6).reverse();
    const byMonth = Object.fromEntries(months.map((month) => [month, 0]));
    const byMethod = {};
    const current = months[months.length - 1];
    let thisCount = 0;
    for (const payment of live) {
      const month = monthKey(payment.paidAt);
      if (month in byMonth) byMonth[month] += payment.amount;
      if (month === current) {
        byMethod[payment.method] = (byMethod[payment.method] || 0) + payment.amount;
        thisCount += 1;
      }
    }

    return res.status(200).json({
      users: counts,
      income: {
        thisMonth: byMonth[current],
        prevMonth: byMonth[months[months.length - 2]],
        count: thisCount,
        series: months.map((month) => ({ month, total: byMonth[month] })),
        byMethod,
      },
      toCollect: { count: toCollect.length, amount: toCollect.reduce((sum, user) => sum + user.price, 0), list: toCollect.slice(0, 30) },
    });
  } catch {
    return res.status(500).json({ error: "Error del servidor." });
  }
}
