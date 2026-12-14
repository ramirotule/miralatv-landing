import { useEffect, useMemo, useState } from "react";
import { ConfirmModal } from "../ConfirmModal.jsx";
import { listPayments, listUsers, voidPayment } from "../../lib/users.js";
import { formatDate, formatMoney, methodLabel, monthKey, monthLabel } from "../../lib/format.js";

export function PaymentsPanel({ onError, refreshKey }) {
  const [payments, setPayments] = useState(null);
  const [users, setUsers] = useState([]);
  const [month, setMonth] = useState(() => monthKey(Date.now()));
  const [confirm, setConfirm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([listPayments(), listUsers()])
      .then(([paymentList, userList]) => {
        setPayments(paymentList);
        setUsers(userList);
      })
      .catch(onError);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const months = useMemo(() => {
    const set = new Set([monthKey(Date.now()), ...(payments || []).map((payment) => monthKey(payment.paidAt))]);
    return [...set].sort().reverse();
  }, [payments]);

  const inMonth = useMemo(() => (payments || []).filter((payment) => monthKey(payment.paidAt) === month), [payments, month]);
  const valid = inMonth.filter((payment) => !payment.voided);
  const total = valid.reduce((sum, payment) => sum + payment.amount, 0);
  const paidEmails = new Set(valid.map((payment) => payment.email));
  const unpaid = users.filter((user) => !paidEmails.has(user.email));

  async function onVoid(id) {
    setError("");
    try {
      setPayments(await voidPayment(id));
      setUsers(await listUsers());
    } catch (err) {
      if (err.code === 401) onError(err);
      else setError(err.message);
    }
  }

  if (!payments) return <p className="text-muted">Cargando pagos…</p>;

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-muted">Cobrado en {monthLabel(month)}</p>
          <p className="mt-1 text-4xl font-extrabold tracking-[-0.03em] text-lime">{formatMoney(total)}</p>
          <p className="mt-1 text-sm text-[#8d8d99]">
            {valid.length} {valid.length === 1 ? "pago" : "pagos"} · pagaron {paidEmails.size} de {users.length} usuarios
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Mes">
          {months.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === month}
              onClick={() => setMonth(key)}
              className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-extrabold capitalize ${key === month ? "border-lime bg-lime text-ink" : "border-white/20 hover:bg-white/8"}`}
            >
              {monthLabel(key, "short")} {key.slice(0, 4)}
            </button>
          ))}
        </div>
      </div>

      {error ? <p className="text-sm font-bold text-[#ff3347]">{error}</p> : null}

      <section className="grid gap-3">
        <h2 className="text-xl font-extrabold">Pagos del mes</h2>
        {inMonth.length === 0 ? (
          <p className="rounded-[24px] border border-white/10 bg-card px-6 py-8 text-muted">No hay pagos en este mes.</p>
        ) : (
          <ul className="grid gap-2">
            {inMonth.map((payment) => (
              <li key={payment.id} className={`grid gap-3 rounded-[24px] border border-white/10 bg-card px-5 py-4 desk:grid-cols-[1.3fr_0.9fr_1fr_auto] desk:items-center ${payment.voided ? "opacity-50" : ""}`}>
                <div className="min-w-0">
                  <p className="font-extrabold">{payment.userName}</p>
                  <p className="truncate text-sm text-muted">{payment.email}</p>
                </div>
                <div>
                  <p className={`font-extrabold ${payment.voided ? "line-through" : "text-lime"}`}>{formatMoney(payment.amount)}</p>
                  <p className="text-xs text-[#8d8d99]">{formatDate(payment.paidAt)}</p>
                </div>
                <div className="min-w-0 text-sm">
                  <p className="font-bold">{methodLabel(payment.method)}</p>
                  <p className="truncate text-[#8d8d99]">{[payment.account, payment.note].filter(Boolean).join(" · ") || "—"}</p>
                </div>
                {payment.voided ? (
                  <span className="text-sm font-extrabold text-[#ff3347]">Anulado</span>
                ) : (
                  <button
                    type="button"
                    className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-white/20 px-4 text-sm font-extrabold hover:bg-white/8"
                    onClick={() =>
                      setConfirm({
                        title: "¿Anular este pago?",
                        message: `Se anulan ${formatMoney(payment.amount)} de ${payment.userName} y se le restan los 30 días que había sumado.`,
                        confirmLabel: "Sí, anular",
                        danger: true,
                        onConfirm: () => onVoid(payment.id),
                      })
                    }
                  >
                    Anular
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-3">
        <h2 className="text-xl font-extrabold">Sin pago en {monthLabel(month)}</h2>
        {unpaid.length === 0 ? (
          <p className="rounded-[24px] border border-white/10 bg-card px-6 py-8 text-muted">Todos los usuarios tienen un pago este mes.</p>
        ) : (
          <ul className="grid gap-2">
            {unpaid.map((user) => (
              <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-white/10 bg-card px-5 py-4">
                <div className="min-w-0">
                  <p className="font-extrabold">{user.name}</p>
                  <p className="truncate text-sm text-muted">
                    {user.email} · {user.plan}
                  </p>
                </div>
                <p className="text-sm text-[#8d8d99]">
                  {user.lastPayment ? `Último pago: ${formatDate(user.lastPayment.paidAt)}` : "Sin pagos registrados"}
                  {" · "}
                  <span className={user.status === "active" ? "text-lime" : "text-[#ff3347]"}>
                    {user.status === "active" ? `Activo, ${user.daysLeft} d` : user.status === "expired" ? "Vencido" : "Bloqueado"}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmModal
        open={Boolean(confirm)}
        title={confirm?.title}
        message={confirm?.message}
        confirmLabel={confirm?.confirmLabel}
        danger={confirm?.danger}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const action = confirm?.onConfirm;
          setConfirm(null);
          action?.();
        }}
      />
    </div>
  );
}
