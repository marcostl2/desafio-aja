export type Appointment = {
  id: string;
  data: string;
  hora: string;
  paciente: string;
  procedimento: string;
  profissional: string;
  valor: number;
  status: string;
  pago: boolean;
  forma_pagamento: string | null;
  origem: string;
};

export const paymentMethods = ["Pix", "Cartão de crédito", "Cartão de débito", "Dinheiro"] as const;
export type PaymentMethod = (typeof paymentMethods)[number];
export type PaymentStatus = "pending" | "received" | "awaiting-visit" | "no-charge" | "not-applicable";
export type Receipts = Partial<Record<string, PaymentMethod>>;

export function isPaymentMethod(value: string): value is PaymentMethod {
  return paymentMethods.some((method) => method === value);
}

export function toCents(value: number) {
  return Math.round(value * 100);
}

export function sumInCents(rows: Appointment[]) {
  return rows.reduce((total, row) => total + toCents(row.valor), 0);
}

export function consultationPaymentStatus(row: Appointment, cutoff: string, receipts: Receipts): PaymentStatus {
  if (row.status !== "realizada" && row.status !== "agendada") return "not-applicable";
  if (row.valor <= 0) return "no-charge";
  if (row.status === "agendada" || row.data > cutoff) return "awaiting-visit";
  return row.pago || receipts[row.id] ? "received" : "pending";
}

export function compareAppointmentDates(a: Appointment, b: Appointment) {
  return a.data.localeCompare(b.data) || a.hora.localeCompare(b.hora) || a.id.localeCompare(b.id);
}

export function outstanding(rows: Appointment[], cutoff: string, receipts: Receipts) {
  return rows
    .filter((row) => consultationPaymentStatus(row, cutoff, receipts) === "pending")
    .sort(compareAppointmentDates);
}

export function daysSince(date: string, cutoff: string) {
  return (Date.parse(cutoff) - Date.parse(date)) / 86_400_000;
}

export function monthEnd(month: string) {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index, 0)).getUTCDate();
}

export function previousMonth(month: string) {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 2, 1)).toISOString().slice(0, 7);
}

export function summarizePeriod(rows: Appointment[], month: string, lastDay: number, receipts: Receipts) {
  const resolved = rows.filter((row) => row.data.startsWith(month) && Number(row.data.slice(-2)) <= lastDay);
  const attended = resolved.filter((row) => row.status === "realizada");
  const paid = attended.filter((row) => row.pago || receipts[row.id]);
  const paidWithValue = paid.filter((row) => row.valor > 0);
  const revenue = sumInCents(paid);
  return {
    paidProcedures: paidWithValue,
    totals: {
      revenue,
      attended: attended.length,
      noShows: resolved.filter((row) => row.status === "faltou").length,
      canceled: resolved.filter((row) => row.status === "cancelada").length,
      proceduresPaid: paidWithValue.length,
      average: paidWithValue.length ? Math.round(revenue / paidWithValue.length) : 0,
    },
  };
}

export type MonthPeriod = ReturnType<typeof summarizePeriod>;

export function summarize(rows: Appointment[], month: string, lastDay: number, receipts: Receipts) {
  return summarizePeriod(rows, month, lastDay, receipts).totals;
}

function revenueGroups(rows: Appointment[], field: "procedimento" | "origem") {
  const groups = new Map<string, { revenue: number; count: number }>();
  for (const row of rows) {
    const key = row[field];
    const group = groups.get(key) ?? { revenue: 0, count: 0 };
    group.revenue += toCents(row.valor);
    group.count += 1;
    groups.set(key, group);
  }
  return groups;
}

export function leadingPaidProcedure(period: MonthPeriod) {
  const groups = revenueGroups(period.paidProcedures, "procedimento");
  const [leader] = [...groups].sort(([, a], [, b]) => b.revenue - a.revenue);
  return leader ? { name: leader[0], ...leader[1] } : null;
}

export function revenueDriver(current: MonthPeriod, previous: MonthPeriod) {
  const net = current.totals.revenue - previous.totals.revenue;
  if (!net) return null;

  const candidates = (["procedimento", "origem"] as const).flatMap(field => {
    const now = revenueGroups(current.paidProcedures, field);
    const before = revenueGroups(previous.paidProcedures, field);
    return Array.from(new Set([...now.keys(), ...before.keys()]), name => {
      const a = before.get(name);
      const b = now.get(name);
      const change = (b?.revenue ?? 0) - (a?.revenue ?? 0);
      return { field, name, change, share: change / net, beforeCount: a?.count ?? 0, nowCount: b?.count ?? 0 };
    });
  }).filter(group => group.share > 0).sort((a, b) => b.share - a.share);

  // Prefer a group explaining most of the net change. Larger shares involve offsets elsewhere.
  return candidates.find(group => group.share >= 0.5 && group.share <= 1) ?? candidates[0] ?? null;
}

export function agendaOutcome(period: MonthPeriod) {
  const missed = period.totals.noShows + period.totals.canceled;
  const resolved = period.totals.attended + missed;
  return { missed, resolved, rate: resolved ? Math.round(1000 * missed / resolved) / 10 : null };
}

export function revenueBuckets(rows: Appointment[], month: string, lastDay: number, receipts: Receipts, ranges: number[]) {
  let previousTotal = 0;
  return ranges.map((end, index) => {
    const total = summarize(rows, month, index === ranges.length - 1 ? lastDay : end, receipts).revenue;
    const revenue = total - previousTotal;
    previousTotal = total;
    return revenue;
  });
}
