import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Dashboard } from "../components/admin/Dashboard.jsx";
import { PaymentsPanel } from "../components/admin/PaymentsPanel.jsx";
import { ConfirmModal } from "../components/ConfirmModal.jsx";
import { PaymentModal } from "../components/PaymentModal.jsx";
import { Dropdown } from "../components/Dropdown.jsx";
import { Logo } from "../components/Logo.jsx";
import { plans } from "../content.js";
import { formatDate, formatMoney } from "../lib/format.js";
import { PERIOD_DAYS, generatePassword, listUsers, runAction } from "../lib/users.js";

function useAdminTitle() {
  useEffect(() => {
    document.title = "Accesos — miralaTV";
    return () => {
      document.title = "miralaTV — Todo lo que querés ver";
    };
  }, []);
}

function planName(id) {
  return plans.find((plan) => plan.id === id)?.name || id;
}

function StatusLine({ user }) {
  const { status } = user;
  const left = user.daysLeft;
  if (status === "blocked") return <p className="text-sm font-extrabold text-[#ff3347]">Acceso bloqueado</p>;
  if (status === "expired") return <p className="text-sm font-extrabold text-[#ff3347]">Vencido · debe volver a pagar</p>;
  return (
    <>
      <p className="text-sm font-extrabold text-lime">
        Quedan {left} {left === 1 ? "día" : "días"}
      </p>
      <div className="mt-1.5 h-1.5 w-40 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <div className={`h-full rounded-full ${left <= 5 ? "bg-[#ffb020]" : "bg-lime"}`} style={{ width: `${Math.min(100, (left / PERIOD_DAYS) * 100)}%` }} />
      </div>
      <p className="mt-1 text-xs text-[#8d8d99]">Vence el {formatDate(user.expiresAt)}</p>
    </>
  );
}

export function AdminPage() {
  useAdminTitle();
  const [status, setStatus] = useState("loading"); // loading | out | in | unconfigured
  const [creds, setCreds] = useState({ username: "", password: "", code: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const authed = status === "in";
  const [users, setUsers] = useState([]);
  const [notice, setNotice] = useState(null); // credenciales recién creadas o reseteadas
  const [actionError, setActionError] = useState("");
  const [tab, setTab] = useState("resumen");
  const [payFor, setPayFor] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [confirm, setConfirm] = useState(null); // { title, message, confirmLabel, danger, onConfirm }
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({ name: "", email: "", planId: "tv", password: "" });
  const [formError, setFormError] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return users;
    return users.filter((user) => user.name.toLowerCase().includes(needle) || user.email.includes(needle));
  }, [query, users]);

  useEffect(() => {
    fetch("/api/session", { credentials: "same-origin" })
      .then((res) => res.json())
      .then((data) => setStatus(!data.configured ? "unconfigured" : data.authenticated ? "in" : "out"))
      .catch(() => setStatus("unconfigured"));
  }, []);

  useEffect(() => {
    if (status !== "in") return;
    listUsers().then(setUsers).catch(handleError);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  function handleError(error) {
    if (error.code === 401) setStatus("out");
    else setActionError(error.message);
  }

  async function run(action, payload) {
    setActionError("");
    try {
      setUsers(await runAction(action, payload));
      return true;
    } catch (error) {
      handleError(error);
      return false;
    }
  }

  function resetPassword(user) {
    const password = generatePassword();
    run("resetPassword", { email: user.email, password }).then((ok) => ok && setNotice({ email: user.email, password, title: "Nueva contraseña" }));
  }

  async function login(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(creds),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "No se pudo iniciar sesión.");
        setCreds((current) => ({ ...current, code: "" }));
      } else {
        setCreds({ username: "", password: "", code: "" });
        setStatus("in");
      }
    } catch {
      setError("No se pudo conectar. Probá de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
    setStatus("out");
  }

  async function onAdd(event) {
    event.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    if (!name || !email.includes("@")) {
      setFormError("Completá nombre y un email válido.");
      return;
    }
    if (form.password.length < 8) {
      setFormError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    setFormError("");
    setActionError("");
    try {
      setUsers(await runAction("create", { name, email, planId: form.planId, password: form.password }));
      setNotice({ email, password: form.password, title: "Usuario creado" });
      setForm({ name: "", email: "", planId: "tv", password: "" });
    } catch (error) {
      if (error.code === 401) setStatus("out");
      else setFormError(error.message);
    }
  }

  return (
    <div className="min-h-svh bg-ink text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex min-h-[76px] max-w-[1180px] items-center justify-between gap-4 px-5">
          <Logo />
          <div className="flex items-center gap-4">
            <Link to="/" className="text-sm font-bold text-muted">
              Volver al sitio
            </Link>
            {authed ? (
              <button type="button" className="cursor-pointer text-sm font-bold text-lime" onClick={logout}>
                Salir
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-5 py-12">
        {status === "loading" ? (
          <p className="text-center text-muted">Cargando…</p>
        ) : status === "unconfigured" ? (
          <section className="mx-auto max-w-xl rounded-[28px] border border-white/10 bg-card p-8">
            <p className="text-[13px] font-extrabold tracking-[0.14em] text-lime uppercase">Panel</p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.03em]">Acceso no disponible</h1>
            <p className="mt-4 text-muted">
              El acceso de administración no está configurado en el servidor. Ejecutá{" "}
              <span className="font-bold text-white">node scripts/setup-admin.mjs</span>, cargá las variables que genera y,
              en desarrollo, usá <span className="font-bold text-white">vercel dev</span>.
            </p>
          </section>
        ) : status === "out" ? (
          <form onSubmit={login} className="mx-auto grid max-w-md gap-4 rounded-[28px] border border-white/10 bg-card p-8">
            <p className="text-[13px] font-extrabold tracking-[0.14em] text-lime uppercase">Panel</p>
            <h1 className="text-4xl font-extrabold tracking-[-0.03em]">Entrar</h1>
            <p className="text-muted">Acá se habilita o se bloquea el acceso de cada usuario.</p>
            {[
              ["username", "Usuario", "text", "username", undefined],
              ["password", "Contraseña", "password", "current-password", undefined],
              ["code", "Código de verificación (2FA)", "text", "one-time-code", 6],
            ].map(([key, label, type, auto, max]) => (
              <label key={key} className="grid gap-2 text-sm font-bold" htmlFor={`admin-${key}`}>
                {label}
                <input
                  id={`admin-${key}`}
                  type={type}
                  value={creds[key]}
                  onChange={(event) => setCreds({ ...creds, [key]: event.target.value })}
                  className="rounded-xl border border-white/15 bg-ink px-3.5 py-3 font-medium text-white outline-none focus:border-lime"
                  autoComplete={auto}
                  maxLength={max}
                  inputMode={key === "code" ? "numeric" : undefined}
                  required
                />
              </label>
            ))}
            {error ? <p className="text-sm font-bold text-[#ff3347]">{error}</p> : null}
            <button
              type="submit"
              disabled={busy}
              className="mt-2 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-lime px-[22px] font-extrabold text-ink hover:bg-[#c6ff6a] disabled:opacity-60"
            >
              {busy ? "Verificando…" : "Entrar"}
            </button>
          </form>
        ) : (
          <div className="grid gap-8">
            <nav className="flex flex-wrap gap-2" aria-label="Secciones">
              {[
                ["resumen", "Resumen"],
                ["usuarios", "Usuarios"],
                ["pagos", "Pagos"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-current={tab === key ? "page" : undefined}
                  onClick={() => setTab(key)}
                  className={`cursor-pointer rounded-full border px-5 py-2.5 text-sm font-extrabold ${tab === key ? "border-lime bg-lime text-ink" : "border-white/20 hover:bg-white/8"}`}
                >
                  {label}
                </button>
              ))}
            </nav>

            {tab === "resumen" ? (
              <Dashboard onPay={setPayFor} onError={handleError} refreshKey={refreshKey} />
            ) : tab === "pagos" ? (
              <PaymentsPanel onError={handleError} refreshKey={refreshKey} />
            ) : (
          <>
            <div className="max-w-[680px]">
              <p className="text-[13px] font-extrabold tracking-[0.14em] text-lime uppercase">Administración</p>
              <h1 className="mt-3 text-[clamp(32px,4.2vw,48px)] leading-[1.08] font-extrabold tracking-[-0.03em]">Accesos</h1>
              <p className="mt-3.5 text-muted">
                Cada alta tiene {PERIOD_DAYS} días de servicio que se van descontando solos. Cuando llegan a 0 el acceso vence y la persona
                tiene que volver a pagar: ahí le registrás el cobro y se suman otros {PERIOD_DAYS} días. Pasados los {PERIOD_DAYS} días sin pagar, el acceso se bloquea solo. También podés bloquearlo a mano.
                Cada usuario tiene su contraseña para entrar a la app.
              </p>
            </div>

            <form onSubmit={onAdd} className="grid gap-4 rounded-[28px] border border-white/10 bg-card p-6 desk:grid-cols-[1fr_1fr_180px_1fr_auto] desk:items-end">
              <label className="grid gap-2 text-sm font-bold" htmlFor="user-name">
                Nombre
                <input
                  id="user-name"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  className="rounded-xl border border-white/15 bg-ink px-3.5 py-3 font-medium outline-none focus:border-lime"
                />
              </label>
              <label className="grid gap-2 text-sm font-bold" htmlFor="user-email">
                Email
                <input
                  id="user-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  className="rounded-xl border border-white/15 bg-ink px-3.5 py-3 font-medium outline-none focus:border-lime"
                />
              </label>
              <div className="grid gap-2 text-sm font-bold">
                <label htmlFor="user-plan">Plan</label>
                <Dropdown
                  id="user-plan"
                  value={form.planId}
                  onChange={(planId) => setForm({ ...form, planId })}
                  options={plans.map((plan) => ({ value: plan.id, label: plan.name }))}
                />
              </div>
              <div className="grid gap-2 text-sm font-bold">
                <label htmlFor="user-password">Contraseña de la app</label>
                <div className="flex gap-2">
                  <input
                    id="user-password"
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    autoComplete="off"
                    placeholder="Mín. 8 caracteres"
                    className="min-w-0 flex-1 rounded-xl border border-white/15 bg-ink px-3.5 py-3 font-medium outline-none placeholder:text-[#8d8d99] focus:border-lime"
                  />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, password: generatePassword() })}
                    className="cursor-pointer rounded-xl border border-white/20 px-3 text-xs font-extrabold hover:bg-white/8"
                  >
                    Generar
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-lime px-5 font-extrabold text-ink hover:bg-[#c6ff6a]"
              >
                Agregar
              </button>
              {formError ? <p className="text-sm font-bold text-[#ff3347] desk:col-span-5">{formError}</p> : null}
            </form>

            {notice ? (
              <div className="rounded-[28px] border border-lime/40 bg-card p-6">
                <p className="text-sm font-extrabold text-lime">{notice.title}</p>
                <p className="mt-2 text-muted">
                  Datos para ingresar a la app. Copialos ahora: la contraseña no se vuelve a mostrar.
                </p>
                <p className="mt-3 font-bold break-all">Email: <span className="font-medium">{notice.email}</span></p>
                <p className="font-bold break-all">Contraseña: <span className="font-mono font-medium text-lime">{notice.password}</span></p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    className="cursor-pointer rounded-full bg-lime px-4 py-2 text-sm font-extrabold text-ink hover:bg-[#c6ff6a]"
                    onClick={() => navigator.clipboard?.writeText(`Email: ${notice.email}\nContraseña: ${notice.password}`)}
                  >
                    Copiar
                  </button>
                  <button type="button" className="cursor-pointer rounded-full border border-white/20 px-4 py-2 text-sm font-extrabold hover:bg-white/8" onClick={() => setNotice(null)}>
                    Listo
                  </button>
                </div>
              </div>
            ) : null}
            {actionError ? <p className="text-sm font-bold text-[#ff3347]">{actionError}</p> : null}

            <div className="grid gap-4">
              <label className="grid max-w-sm gap-2 text-sm font-bold" htmlFor="user-search">
                Buscar
                <input
                  id="user-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Nombre o email"
                  className="rounded-xl border border-white/15 bg-card px-3.5 py-3 font-medium outline-none placeholder:text-[#8d8d99] focus:border-lime"
                />
              </label>

              {visible.length === 0 ? (
                <p className="rounded-[28px] border border-white/10 bg-card px-6 py-10 text-muted">
                  {users.length === 0 ? "Todavía no hay usuarios." : "Ningún usuario coincide con la búsqueda."}
                </p>
              ) : (
                <ul className="grid gap-3">
                  {visible.map((user) => (
                    <li key={user.id} className="grid gap-4 rounded-[28px] border border-white/10 bg-card p-5 desk:grid-cols-[1.4fr_0.8fr_auto] desk:items-center">
                      <div>
                        <p className="text-lg font-extrabold">{user.name}</p>
                        <p className="text-muted">{user.email}</p>
                        <p className="mt-1 text-sm text-[#8d8d99]">Alta {formatDate(user.createdAt)}</p>
                      </div>
                      <div>
                        <p className="font-bold">{planName(user.planId)}</p>
                        <StatusLine user={user} />
                        <p className="mt-1 text-xs text-[#8d8d99]">
                          {user.lastPayment ? `Último pago: ${formatMoney(user.lastPayment.amount)} · ${formatDate(user.lastPayment.paidAt)}` : "Sin pagos registrados"}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-lime px-4 text-sm font-extrabold text-ink hover:bg-[#c6ff6a]"
                          onClick={() => setPayFor(user)}
                        >
                          Registrar pago
                        </button>
                        <button
                          type="button"
                          className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-white/20 px-4 text-sm font-extrabold hover:bg-white/8"
                          onClick={() => run("setAccess", { email: user.email, active: !user.active })}
                        >
                          {user.active ? "Bloquear" : "Habilitar"}
                        </button>
                        <button
                          type="button"
                          className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-white/20 px-4 text-sm font-extrabold hover:bg-white/8"
                          onClick={() =>
                            setConfirm({
                              title: "¿Generar una contraseña nueva?",
                              message: `${user.name} va a tener que usar la nueva para entrar a la app. La anterior deja de funcionar y se cierran sus sesiones.`,
                              confirmLabel: "Generar contraseña",
                              onConfirm: () => resetPassword(user),
                            })
                          }
                        >
                          Nueva contraseña
                        </button>
                        <button
                          type="button"
                          className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-white/20 px-4 text-sm font-extrabold hover:bg-white/8"
                          onClick={() =>
                            setConfirm({
                              title: `¿Quitar a ${user.name}?`,
                              message: `Se elimina a ${user.email} de la lista y pierde el acceso a la app. Esta acción no se puede deshacer.`,
                              confirmLabel: "Sí, quitar",
                              danger: true,
                              onConfirm: () => run("remove", { email: user.email }),
                            })
                          }
                        >
                          Quitar
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
            )}
          </div>
        )}
      </main>
      <PaymentModal
        user={payFor}
        onClose={() => setPayFor(null)}
        onDone={(list, err) => {
          if (err) return handleError(err);
          setUsers(list);
          setRefreshKey((key) => key + 1);
        }}
      />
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
