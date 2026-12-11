const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const month = new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" });
const date = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "UTC" });
const percentage = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 });

export function money(cents: number) {
  return currency.format(cents / 100);
}

export function monthName(value: string) {
  const name = month.format(new Date(`${value.slice(0, 7)}-01T00:00:00Z`));
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function shortDate(value: string) {
  return date.format(new Date(`${value}T00:00:00Z`));
}

export function pct(value: number) {
  return `${percentage.format(Math.abs(value))}%`;
}
