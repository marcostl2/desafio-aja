import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";
import { agendaOutcome, consultationPaymentStatus, daysSince, leadingPaidProcedure, outstanding, revenueBuckets, revenueDriver, sumInCents, summarize, summarizePeriod } from "../lib/clinic.ts";

const { consultas, hoje } = JSON.parse(readFileSync(new URL("../dados.json", import.meta.url), "utf8"));

test("novembro destaca indicações e o aumento proporcional das faltas e cancelamentos", () => {
  const october = summarizePeriod(consultas, "2026-10", 31, {});
  const november = summarizePeriod(consultas, "2026-11", 30, {});
  const driver = revenueDriver(november, october);
  assert.equal(driver.field, "origem");
  assert.equal(driver.name, "Indicação");
  assert.equal(driver.change, -3209000);
  assert.deepEqual([driver.beforeCount, driver.nowCount], [42, 24]);
  assert.deepEqual(agendaOutcome(october), { missed: 55, resolved: 253, rate: 21.7 });
  assert.deepEqual(agendaOutcome(november), { missed: 50, resolved: 215, rate: 23.3 });
});

test("dezembro compara o mesmo corte e recalcula a contribuição após a baixa", () => {
  const previous = summarizePeriod(consultas, "2026-11", 11, {});
  const current = summarizePeriod(consultas, "2026-12", 11, {});
  const driver = revenueDriver(current, previous);
  assert.equal(driver.name, "Toxina botulínica");
  assert.equal(driver.change, 645000);
  assert.deepEqual([driver.beforeCount, driver.nowCount, Math.round(driver.share * 100)], [10, 15, 65]);
  const updated = summarizePeriod(consultas, "2026-12", 11, { c0491: "Pix" });
  assert.equal(Math.round(revenueDriver(updated, previous).share * 100), 51);
  assert.deepEqual(agendaOutcome(updated), { missed: 18, resolved: 78, rate: 23.1 });
  assert.equal(agendaOutcome(previous).rate, 32);
});

test("períodos sem desfechos ou sem variação de faturamento", () => {
  const empty = summarizePeriod(consultas, "2026-09", 30, {});
  const october = summarizePeriod(consultas, "2026-10", 31, {});
  assert.equal(leadingPaidProcedure(empty), null);
  assert.deepEqual(leadingPaidProcedure(october), { name: "Toxina botulínica", revenue: 5089050, count: 40 });
  assert.equal(agendaOutcome(empty).rate, null);
  assert.equal(revenueDriver(october, october), null);
});

test("dezembro inclui o dia 11 e compara novembro pelo mesmo corte", () => {
  const december = summarize(consultas, "2026-12", 11, {});
  assert.deepEqual(december, {
    revenue: 5639300, attended: 60, noShows: 9, canceled: 9, proceduresPaid: 38, average: 148403,
  });
  assert.equal(summarize(consultas, "2026-11", 11, {}).revenue, 4651700);
  const upcoming = consultas.filter((row) => row.data > hoje && row.status === "agendada");
  assert.equal(upcoming.length, 160);
  assert.equal(sumInCents(upcoming), 17081750);
});

test("comparação histórica inclui o dia 31 de outubro", () => {
  assert.equal(summarize(consultas, "2026-10", 31, {}).revenue, 15391050);
  assert.equal(summarize(consultas, "2026-11", 30, {}).revenue, 14391400);
  assert.equal(summarize(consultas, "2026-11", 30, {}).proceduresPaid, 111);
  const buckets = revenueBuckets(consultas, "2026-10", 31, {}, [7, 14, 21, 30]);
  assert.equal(buckets.reduce((sum, value) => sum + value, 0), 15391050);
});

test("só entram na fila realizadas com valor positivo e pagamento pendente", () => {
  const rows = outstanding(consultas, hoje, {});
  assert.equal(rows[0].id, "c0011");
  assert.equal(rows.length, 42);
  assert.equal(sumInCents(rows), 6410700);
  const older = rows.filter((row) => daysSince(row.data, hoje) > 30);
  assert.equal(older.length, 29);
  assert.equal(sumInCents(older), 4131400);
});

test("baixa de c0491 reflete uma vez na fila e no mês do atendimento", () => {
  const receipts = { c0491: "Pix" };
  const pending = outstanding(consultas, hoje, receipts);
  assert.equal(pending.length, 41);
  assert.equal(sumInCents(pending), 6141700);
  assert.equal(summarize(consultas, "2026-12", 11, receipts).revenue, 5908300);
  assert.equal(summarize(consultas, "2026-11", 30, receipts).revenue, 14391400);
});

test("consultas futuras, gratuitas e canceladas têm estados distintos de uma pendência", () => {
  const pending = consultas.find((row) => row.id === "c0491");
  const upcoming = consultas.find((row) => row.status === "agendada" && row.valor > 0 && !row.pago);
  const free = consultas.find((row) => row.status === "realizada" && row.valor === 0 && row.pago);
  const canceled = consultas.find((row) => row.status === "cancelada" && row.valor > 0);

  assert.equal(consultationPaymentStatus(pending, hoje, {}), "pending");
  assert.equal(consultationPaymentStatus(pending, hoje, { c0491: "Pix" }), "received");
  assert.equal(consultationPaymentStatus(upcoming, hoje, {}), "awaiting-visit");
  assert.equal(consultationPaymentStatus(free, hoje, {}), "no-charge");
  assert.equal(consultationPaymentStatus(canceled, hoje, {}), "not-applicable");
});
