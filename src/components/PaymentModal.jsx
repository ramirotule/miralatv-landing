import { useEffect, useRef, useState } from "react";
import { PERIOD_DAYS, runAction } from "../lib/users.js";
import { METHODS, formatDate, formatMoney } from "../lib/format.js";

const field = "rounded-xl border border-white/15 bg-ink px-3.5 py-3 font-medium text-white outline-none placeholder:text-[#8d8d99] focus:border-lime";

export function PaymentModal({ user, onClose, onDone }) {
  const ref = useRef(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("transferencia");
  const [account, setAccount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (user && dialog && !dialog.open) {
      setAmount(String(user.price || ""));
      setMethod("transferencia");
      setAccount("");
      setNote("");
      setError("");
      dialog.showModal();
    }
    if (!user && dialog?.open) dialog.close();
  }, [user]);

  const base = user ? Math.max(Date.now(), new Date(user.expiresAt).getTime()) : 0;
  const nextExpiry = new Date(base + PERIOD_DAYS * 24 * 60 * 60 * 1000);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      onDone(await runAction("pay", { email: user.email, amount: Number(amount), method, account, note }));
      onClose();
    } catch (err) {
      if (err.code === 401) onDone(null, err);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="pay-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-auto w-[min(92vw,480px)] rounded-[28px] border border-white/15 bg-card p-0 text-white shadow-[0_24px_60px_rgba(0,0,0,0.6)] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      {user ? (
        <form onSubmit={submit} className="grid gap-4 p-7">
          <div>
            <p className="text-[13px] font-extrabold tracking-[0.14em] text-lime uppercase">Registrar pago</p>
            <h2 id="pay-title" className="mt-2 text-2xl font-extrabold tracking-[-0.02em]">
              {user.name}
            </h2>
            <p className="text-muted">
              {user.plan} · {user.email}
            </p>
          </div>

          <label className="grid gap-2 text-sm font-bold" htmlFor="pay-amount">
            Monto cobrado (ARS)
            <input id="pay-amount" type="number" min="0" step="1" required value={amount} onChange={(event) => setAmount(event.target.value)} className={field} />
          </label>

          <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm font-bold">Cómo pagó</legend>
            <div className="flex flex-wrap gap-2">
              {METHODS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={method === option.value}
                  onClick={() => setMethod(option.value)}
                  className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-extrabold ${
                    method === option.value ? "border-lime bg-lime text-ink" : "border-white/20 hover:bg-white/8"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="grid gap-2 text-sm font-bold" htmlFor="pay-account">
            Cuenta donde entró (opcional)
            <input id="pay-account" value={account} onChange={(event) => setAccount(event.target.value)} maxLength={80} placeholder="Ej: Mercado Pago de Ramiro, alias, banco…" className={field} />
          </label>
          <label className="grid gap-2 text-sm font-bold" htmlFor="pay-note">
            Nota (opcional)
            <input id="pay-note" value={note} onChange={(event) => setNote(event.target.value)} maxLength={200} className={field} />
          </label>

          <p className="rounded-xl bg-white/5 px-4 py-3 text-sm text-muted">
            Suma {PERIOD_DAYS} días: el acceso queda habilitado hasta el <span className="font-bold text-white">{formatDate(nextExpiry)}</span>.
            {amount !== "" && Number(amount) >= 0 ? <> Se registran <span className="font-bold text-white">{formatMoney(Number(amount))}</span>.</> : null}
          </p>

          {error ? <p className="text-sm font-bold text-[#ff3347]">{error}</p> : null}

          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={onClose} className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-white/20 px-5 text-sm font-extrabold hover:bg-white/8">
              Cancelar
            </button>
            <button type="submit" disabled={busy} className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-lime px-5 text-sm font-extrabold text-ink hover:bg-[#c6ff6a] disabled:opacity-60">
              {busy ? "Guardando…" : "Registrar pago"}
            </button>
          </div>
        </form>
      ) : null}
    </dialog>
  );
}
