"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, CalendarCheck, CalendarDays, CalendarX2,
  ChartNoAxesColumnIncreasing, CircleDollarSign, ReceiptText, UserRoundX,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { FutureAgenda } from "@/components/future-agenda";
import { MetricCard } from "@/components/metric-card";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectOptions, SelectTrigger, SelectValue } from "@/components/ui/select";
import { appointments, currentMonth, cutoff, monthOptions, months, pendingReceipts, reportMonth, reportMonthHref } from "@/lib/aurora-data";
import { monthEnd, previousMonth, revenueBuckets, sumInCents, summarizePeriod } from "@/lib/clinic";
import { agendaInsight, revenueInsight } from "@/lib/month-insights";
import { money, monthName, pct } from "@/lib/format";
import { useReceipts } from "@/lib/receipts";
import { cn } from "@/lib/utils";

export function MonthDashboard() {
  return (
    <Suspense fallback={<MonthSummary selected={currentMonth} />}>
      <SelectedMonthSummary />
    </Suspense>
  );
}

function SelectedMonthSummary() {
  const params = useSearchParams();
  return <MonthSummary selected={reportMonth(params)} />;
}

function MonthSummary({ selected }: { selected: string }) {
  const receipts = useReceipts();
  const partial = selected === currentMonth;
  const end = partial ? Number(cutoff.slice(-2)) : monthEnd(selected);
  const previous = previousMonth(selected);
  const previousEnd = partial ? Math.min(end, monthEnd(previous)) : monthEnd(previous);
  const currentPeriod = summarizePeriod(appointments, selected, end, receipts);
  const comparison = months.includes(previous)
    ? summarizePeriod(appointments, previous, previousEnd, receipts)
    : null;
  const current = currentPeriod.totals;
  const previousRevenue = comparison?.totals.revenue ?? 0;
  const delta = previousRevenue ? ((current.revenue - previousRevenue) / previousRevenue) * 100 : null;
  const insights = [revenueInsight(currentPeriod, comparison), agendaInsight(currentPeriod, comparison)];
  const periods = partial ? [3, 6, 9, end] : [7, 14, 21, end];
  const series = revenueBuckets(appointments, selected, end, receipts, periods);
  const prevSeries = comparison ? revenueBuckets(appointments, previous, previousEnd, receipts, periods) : [];
  const pending = pendingReceipts(receipts);
  const monthPending = pending.filter((row) => row.data.startsWith(selected));
  const periodLabel = `1 a ${end} de ${monthName(selected).toLowerCase()}`;
  const compareLabel = partial ? `1 a ${previousEnd} de ${monthName(previous).toLowerCase()}` : monthName(previous).toLowerCase();
  const kpis = [
    { label: "Consultas realizadas", value: current.attended, icon: CalendarCheck, tone: "mint" },
    { label: "Faltas", value: current.noShows, icon: UserRoundX, tone: "amber" },
    { label: "Cancelamentos", value: current.canceled, icon: CalendarX2, tone: "rose" },
  ] as const;
  const max = Math.max(1, ...series, ...prevSeries);
  const tick = Math.ceil(max / 4 / 500_000) * 500_000;
  const ceiling = 4 * tick;

  return (
    <>
      <PageHeading title="Dashboard">
        <Select items={monthOptions} value={selected}
          onValueChange={(month) => { if (month) window.history.replaceState(null, "", reportMonthHref("/", month)); }}>
          <SelectTrigger aria-label="Mês de referência" className="min-w-44">
            <CalendarDays aria-hidden="true" />
            <SelectValue />
          </SelectTrigger>
          <SelectOptions items={monthOptions} />
        </Select>
      </PageHeading>

      <section className="metric-grid dashboard-metrics" aria-label={`Indicadores de ${periodLabel} de ${selected.slice(0, 4)}`}>
        <MetricCard label="Faturamento" value={money(current.revenue)} icon={CircleDollarSign} tone="violet" primary>
          {delta !== null ? (
            <>
              <span className="metric-delta" data-negative={delta < 0}>
                {delta < 0 ? <ArrowDownRight aria-hidden="true" /> : <ArrowUpRight aria-hidden="true" />}
                {delta < 0 ? "−" : delta > 0 ? "+" : ""}{pct(delta)}
              </span>
              <span>vs. {compareLabel}</span>
            </>
          ) : null}
        </MetricCard>
        {kpis.map(metric => <MetricCard key={metric.label} {...metric} />)}
      </section>

      <div className="dashboard-detail">
        <Card className="panel attention-card pending-card"
          role="region" aria-labelledby="dashboard-receipts-title">
          <CardHeader className="dashboard-aside-header">
            <h2 id="dashboard-receipts-title">Pagamentos pendentes</h2>
            <span className="tile-icon"><ReceiptText aria-hidden="true" /></span>
          </CardHeader>
          <CardContent className="attention-details">
            <div className="attention-balance">
              <p className="metric-value attention-total"><span className="sr-only">Total a conferir: </span>{money(sumInCents(pending))}</p>
              <p className="attention-period"><strong>{money(sumInCents(monthPending))}</strong> em {monthName(selected).toLowerCase()}</p>
            </div>
            <Link href={reportMonthHref("/consultas", selected)}
              data-slot="button" data-variant="secondary"
              className={cn(buttonVariants({ variant: "secondary" }), "attention-action h-auto w-full justify-between gap-2 whitespace-normal py-2")}>
              Conferir recebimentos <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>

        <div className="dashboard-main">
          <Card className="panel month-insight" role="region" aria-labelledby="dashboard-insight-title">
            <CardHeader className="insight-header">
              <span className="tile-icon" data-tone="violet"><ChartNoAxesColumnIncreasing aria-hidden="true" /></span>
              <div>
                <h2 id="dashboard-insight-title" className="panel-title">Insights do mês</h2>
                <p>{comparison ? `${partial ? periodLabel : monthName(selected)} vs. ${compareLabel}` : monthName(selected)}</p>
              </div>
            </CardHeader>
            <CardContent className="insight-grid">
              {insights.map(insight => insight && (
                <article key={insight.title}>
                  <h3 className="insight-title">{insight.title}</h3>
                  <p>{insight.detail}</p>
                </article>
              ))}
            </CardContent>
          </Card>

          <Card className="panel chart-panel">
            <CardHeader className="chart-header">
              <div>
                <CardTitle className="panel-title">Faturamento por período</CardTitle>
                <CardDescription className="mt-1">
                  {partial && comparison
                    ? `Dias 1 a ${end} em ${monthName(selected).toLowerCase()} e ${monthName(previous).toLowerCase()}`
                    : "Consultas realizadas e pagas"}
                </CardDescription>
              </div>
              <div className="chart-legend">
                <span><i />{monthName(selected)} <strong>{money(current.revenue)}</strong></span>
                {comparison && <span><i />{monthName(previous)} <strong>{money(previousRevenue)}</strong></span>}
              </div>
            </CardHeader>
            <CardContent>
              <figure>
                <figcaption className="sr-only">Faturamento por intervalo em {monthName(selected)}{comparison ? ` e ${monthName(previous)}` : ""}</figcaption>
                <ul className="sr-only">
                  {periods.map((to, index) => (
                    <li key={to}>
                      Dias {index === 0 ? 1 : periods[index - 1] + 1}{index === periods.length - 1 && !partial ? " ao fim do mês" : ` a ${to}`}, {money(series[index])}
                      {comparison && ` em ${monthName(selected)} e ${money(prevSeries[index])} em ${monthName(previous)}`}
                    </li>
                  ))}
                </ul>
                <div className="chart" aria-hidden="true">
                  <div className="chart-lines">
                    {[4, 3, 2, 1, 0].map((step) => (
                      <div key={step}><span>{step === 0 ? "R$ 0" : `R$ ${step * tick / 100_000} mil`}</span><i /></div>
                    ))}
                  </div>
                  <div className="chart-groups">
                    {periods.map((endDay, index) => {
                      const startDay = index === 0 ? 1 : periods[index - 1] + 1;
                      const lastGroup = index === periods.length - 1;
                      return (
                        <div className="chart-group" key={endDay}>
                          <div className="chart-bars">
                            <span className="chart-bar" title={`${monthName(selected)} – ${money(series[index])}`} style={{ height: `${series[index] / ceiling * 100}%` }} />
                            {comparison && <span className="chart-bar previous" title={`${monthName(previous)} – ${money(prevSeries[index])}`} style={{ height: `${prevSeries[index] / ceiling * 100}%` }} />}
                          </div>
                          <span className="chart-label">{
                            lastGroup && !partial ? `${startDay} ao fim` : `${startDay} a ${endDay}`
                          }</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </figure>
            </CardContent>
          </Card>
        </div>

        {partial && <FutureAgenda />}
      </div>
    </>
  );
}
