export const METHODS = [
  { value: "efectivo", label: "Efectivo" },
  { value: "transferencia", label: "Transferencia" },
  { value: "mercadopago", label: "Mercado Pago" },
  { value: "otro", label: "Otro" },
];

export const methodLabel = (value) => METHODS.find((method) => method.value === value)?.label || value;

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
export const formatMoney = (value) => money.format(value || 0);

export function formatDate(value) {
  return new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

// Mismo criterio que el servidor: los meses se cuentan en hora argentina.
export function monthKey(value) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires", year: "numeric", month: "2-digit" }).format(new Date(value));
}

export function monthLabel(key, style = "long") {
  const [year, month] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("es-AR", { month: style, year: style === "long" ? "numeric" : undefined, timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, 1)));
}
