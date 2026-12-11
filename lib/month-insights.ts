import { agendaOutcome, leadingPaidProcedure, revenueDriver, type MonthPeriod } from "@/lib/clinic";
import { money, pct } from "@/lib/format";

function paidCount(count: number) {
  return count === 1 ? "1 procedimento pago" : `${count} procedimentos pagos`;
}

export function revenueInsight(current: MonthPeriod, previous: MonthPeriod | null) {
  const totals = current.totals;
  if (!previous) {
    const leader = leadingPaidProcedure(current);
    if (!leader) return { title: "Faturamento do mês", detail: "Nenhum procedimento pago com valor positivo no período." };
    return {
      title: `Maior faturamento do mês em ${leader.name.charAt(0).toLocaleLowerCase("pt-BR") + leader.name.slice(1)}`,
      detail: `${money(leader.revenue)} em ${paidCount(leader.count)}, de um total de ${money(totals.revenue)} na clínica.`,
    };
  }

  const change = totals.revenue - previous.totals.revenue;
  const driver = revenueDriver(current, previous);
  if (!driver) {
    return {
      title: change === 0 ? "Faturamento estável" : "Variação do faturamento",
      detail: `O faturamento passou de ${money(previous.totals.revenue)} para ${money(totals.revenue)}.`,
    };
  }

  const direction = change > 0 ? "alta" : "queda";
  const moreOrLess = change > 0 ? "a mais" : "a menos";
  const source = driver.field === "origem";
  const topic = source
    ? (driver.name === "Indicação" ? "consultas por indicação" : `consultas via ${driver.name}`)
    : driver.name.charAt(0).toLocaleLowerCase("pt-BR") + driver.name.slice(1);
  const counts = `Nesse grupo, os procedimentos pagos passaram de ${driver.beforeCount} para ${driver.nowCount}`;
  const amount = money(Math.abs(driver.change));
  const smallChange = Math.abs(change) < previous.totals.revenue * 0.01;
  const singleCase = Math.max(driver.beforeCount, driver.nowCount) === 1 || Math.abs(driver.nowCount - driver.beforeCount) === 1;

  if (smallChange || singleCase) {
    return {
      title: `Faturamento ${change > 0 ? "subiu" : "caiu"} ${money(Math.abs(change))}`,
      detail: `Em ${topic}, os procedimentos pagos passaram de ${driver.beforeCount} para ${driver.nowCount}, com ${amount} ${moreOrLess}.`,
    };
  }

  if (driver.share >= 0.5 && driver.share <= 1) {
    return {
      title: `Faturamento com ${topic} respondeu por ${Math.round(driver.share * 100)}% da ${direction}`,
      detail: `${counts}, com ${amount} ${moreOrLess} em faturamento.`,
    };
  }

  const volume = totals.proceduresPaid - previous.totals.proceduresPaid;
  const volumeText = volume
    ? `A clínica teve ${paidCount(Math.abs(volume))} ${volume > 0 ? "a mais" : "a menos"} no total.`
    : `A clínica manteve ${paidCount(totals.proceduresPaid)} no total.`;
  return {
    title: `Maior ${direction} de faturamento em ${topic}`,
    detail: `${counts} (${amount} ${moreOrLess}). ${volumeText}`,
  };
}

export function agendaInsight(current: MonthPeriod, previous: MonthPeriod | null) {
  const now = agendaOutcome(current);
  if (now.rate === null) return null;

  const before = previous && agendaOutcome(previous);
  if (before?.rate == null) {
    return {
      title: "Faltas e cancelamentos na agenda",
      detail: `${pct(now.rate)} das consultas com desfecho registrado terminaram em falta ou cancelamento.`,
    };
  }
  const direction = now.rate > before.rate ? "pesaram mais" : "pesaram menos";
  return {
    title: now.rate === before.rate ? "A taxa de faltas e cancelamentos ficou estável" : `Faltas e cancelamentos ${direction} na agenda`,
    detail: now.rate === before.rate
      ? `Nos dois períodos, ${pct(now.rate)} das consultas com desfecho registrado terminaram em falta ou cancelamento.`
      : `A taxa passou de ${pct(before.rate)} para ${pct(now.rate)} das consultas com desfecho registrado.`,
  };
}
