export const PERIOD_DAYS = 30;

async function call(url, method, body) {
  const res = await fetch(url, {
    method,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) throw Object.assign(new Error(data.error || "Sesión vencida."), { code: 401 });
  if (!res.ok) throw new Error(data.error || "No se pudo completar la acción.");
  return data;
}

export const listUsers = () => call("/api/admin/users", "GET").then((data) => data.users);

// action: create | pay | setAccess | remove | resetPassword. Devuelve la lista de usuarios actualizada.
export const runAction = (action, payload) => call("/api/admin/users", "POST", { action, ...payload }).then((data) => data.users);

export const loadDashboard = () => call("/api/admin/dashboard", "GET");
export const listPayments = () => call("/api/admin/payments", "GET").then((data) => data.payments);
export const voidPayment = (id) => call("/api/admin/payments", "POST", { action: "void", id }).then((data) => data.payments);

export function generatePassword() {
  const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}
