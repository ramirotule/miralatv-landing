import { useEffect, useState } from "react";
import { loadDashboard } from "../../lib/users.js";
import { formatMoney, methodLabel, monthLabel } from "../../lib/format.js";

function Stat({ label, value, hint, tone = "text-white" }) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-card p-5">
      <p className="text-sm font-bold text-muted">{label}</p>
      <p className={`mt-2 text-4xl font-extrabold tracking-[-0.03em] ${tone}`}>{value}</p>
      {hint ? <p className="mt-1.5 text-xs text-[#8d8d99]">{hint}</p> : null}
    </div>
  );
}

function Bars({ series }) {
  const max = Math.max(...series.map((item) => item.total), 1);
  return (
    <div className="flex h-44 items-end gap-3" role="img" aria-label="Ingresos de los últimos 6 meses">
      {series.map((item, index) => (
        <div key={item.month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
          <span className="text-xs font-bold text-muted">{item.total ? formatMoney(item.total) : "—"}</span>
          <div
            className={`w-full rounded-t-lg ${index === series.length - 1 ? "bg-lime" : "bg-lime/40"}`}
            style={{ height: `${Math.max(4, (item.total / max) * 100)}%` }}
          />
          <span className="text-xs font-bold capitalize">{monthLabel(item.month, "short")}</span>
        </div>
      ))}
    </div>
  );
}

export function Dashboard({ onPay, onError, refreshKey }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    loadDashboard().then(setData).catch(onError);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  if (!data) return <p className="text-muted">Cargando resumen…</p>;
  const { users, income, toCollect } = data;
  const delta = income.prevMonth ? Math.round(((income.thisMonth - income.prevMonth) / income.prevMonth) * 100) : null;

  return (
    <div className="grid gap-8">
      <section className="grid gap-3">
        <h2 className="text-xl font-extrabold">Usuarios</h2>
        <div className="grid gap-3 sm:grid-cols-2 desk:grid-cols-4">
          <Stat label="Usuarios totales" value={users.total} hint={`${users.neverPaid} sin ningún pago registrado`} />
          <Stat label="Activos" value={users.active} tone="text-lime" hint={`${users.expiringSoon} vencen en 5 días o menos`} />
          <Stat label="Vencidos" value={users.expired} tone="text-[#ff3347]" hint="Sin acceso: se bloquean solos al pasar los 30 días" />
          <Stat label="Bloqueados a mano" value={users.blocked} tone="text-[#ffb020]" />
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-xl font-extrabold">Ingresos</h2>
        <div className="grid gap-3 desk:grid-cols-[1fr_1.4fr]">
          <div className="grid gap-3">
            <Stat
              label={`Cobrado en ${monthLabel(income.series.at(-1).month)}`}
              value={formatMoney(income.thisMonth)}
              hint={`${income.count} ${income.count === 1 ? "pago" : "pagos"}${delta === null ? "" : ` · ${delta >= 0 ? "+" : ""}${delta}% vs. mes anterior`}`}
              tone="text-lime"
            />
            <div className="rounded-[24px] border border-white/10 bg-card p-5">
              <p className="text-sm font-bold text-muted">Por método este mes</p>
              {Object.keys(income.byMethod).length === 0 ? (
                <p className="mt-2 text-sm text-[#8d8d99]">Todavía no hay cobros este mes.</p>
              ) : (
                <ul className="mt-2 grid gap-1.5">
                  {Object.entries(income.byMethod).map(([method, total]) => (
                    <li key={method} className="flex justify-between text-sm font-bold">
                      <span>{methodLabel(method)}</span>
                      <span>{formatMoney(total)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-card p-5">
            <p className="mb-4 text-sm font-bold text-muted">Últimos 6 meses</p>
            <Bars series={income.series} />
          </div>
        </div>
      </section>

      <section className="grid gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-extrabold">Para cobrar</h2>
          <p className="text-sm text-muted">
            {toCollect.count} {toCollect.count === 1 ? "usuario" : "usuarios"} · {formatMoney(toCollect.amount)} estimados
          </p>
        </div>
        {toCollect.list.length === 0 ? (
          <p className="rounded-[24px] border border-white/10 bg-card px-6 py-8 text-muted">Nadie vencido ni por vencer. Todo al día.</p>
        ) : (
          <ul className="grid gap-2">
            {toCollect.list.map((user) => (
              <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-white/10 bg-card px-5 py-4">
                <div className="min-w-0">
                  <p className="font-extrabold">{user.name}</p>
                  <p className="truncate text-sm text-muted">
                    {user.email} · {user.plan}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <p className={`text-sm font-extrabold ${user.status === "expired" ? "text-[#ff3347]" : "text-[#ffb020]"}`}>
                    {user.status === "expired" ? "Vencido · sin acceso" : `Vence en ${user.daysLeft} ${user.daysLeft === 1 ? "día" : "días"}`}
                  </p>
                  <button
                    type="button"
                    onClick={() => onPay(user)}
                    className="inline-flex min-h-10 cursor-pointer items-center rounded-full bg-lime px-4 text-sm font-extrabold text-ink hover:bg-[#c6ff6a]"
                  >
                    Registrar pago
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
