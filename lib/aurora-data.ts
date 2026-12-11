import data from "@/dados.json";
import { outstanding, paymentMethods, type Receipts } from "@/lib/clinic";
import { monthName } from "@/lib/format";

export const appointments = data.consultas;
export const cutoff = data.hoje;
export const currentMonth = cutoff.slice(0, 7);
export const months = [...new Set(appointments.map((row) => row.data.slice(0, 7)))].sort().reverse();
export const monthOptions = months.map((month) => ({
  value: month,
  label: `${monthName(month)} ${month.slice(0, 4)}`,
}));
export const receiptCandidates = outstanding(appointments, cutoff, {});
export const paymentOptions = paymentMethods.map(method => ({ value: method, label: method }));

export function pendingReceipts(receipts: Receipts) {
  return receiptCandidates.filter(row => !receipts[row.id]);
}

const reportMonthParam = "mes-resumo";

export function reportMonth(params: Pick<URLSearchParams, "get">) {
  const month = params.get(reportMonthParam);
  return month && months.includes(month) ? month : currentMonth;
}

export function reportMonthHref(path: string, month: string) {
  if (month === currentMonth) return path;
  return `${path}?${new URLSearchParams({ [reportMonthParam]: month })}`;
}
