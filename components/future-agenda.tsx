"use client";

import { useId, useState } from "react";
import { CalendarClock } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { appointments, currentMonth, cutoff } from "@/lib/aurora-data";
import { monthEnd, sumInCents } from "@/lib/clinic";
import { money, monthName } from "@/lib/format";

const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const month = monthName(currentMonth);
const year = currentMonth.slice(0, 4);
const daysInMonth = monthEnd(currentMonth);
const calendarDays = Array.from({ length: daysInMonth }, (_, index) =>
  `${currentMonth}-${String(index + 1).padStart(2, "0")}`,
);
const firstWeekday = new Date(`${calendarDays[0]}T00:00:00Z`).getUTCDay();
const weeks = Array.from({ length: Math.ceil((firstWeekday + daysInMonth) / 7) }, (_, week) =>
  weekdays.map((_, weekday) => calendarDays[week * 7 + weekday - firstWeekday]),
);

const future = appointments.filter((row) =>
  row.status === "agendada" && row.data > cutoff && row.data.startsWith(currentMonth),
);
const schedule = new Map<string, typeof future>();
for (const appointment of future) {
  const rows = schedule.get(appointment.data);
  if (rows) rows.push(appointment);
  else schedule.set(appointment.data, [appointment]);
}

function dayLabel(date: string) {
  return `${Number(date.slice(-2))} de ${month.toLowerCase()}`;
}

function dayDetail(rows: typeof future) {
  return {
    count: `${rows.length} ${rows.length === 1 ? "agendamento" : "agendamentos"}`,
    amount: `${money(sumInCents(rows))} em valor agendado`,
  };
}

export function FutureAgenda() {
  const titleId = useId();
  const detailId = useId();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const selectedRows = selectedDate ? schedule.get(selectedDate) : undefined;
  const selectedDetail = selectedRows ? dayDetail(selectedRows) : null;

  return (
    <Card className="panel future-agenda" role="region" aria-labelledby={titleId}>
      <CardHeader className="dashboard-aside-header">
        <h2 id={titleId}>Agenda futura</h2>
        <span className="tile-icon" data-tone="neutral"><CalendarClock aria-hidden="true" /></span>
      </CardHeader>
      <CardContent className="agenda-content">
        <Separator />
        <TooltipProvider delay={250}>
          <table className="agenda-calendar" aria-label={`Calendário de ${month.toLowerCase()} de ${year}`}>
            <thead>
              <tr>{weekdays.map((weekday) => <th key={weekday} scope="col">{weekday}</th>)}</tr>
            </thead>
            <tbody>
              {weeks.map((week, index) => (
                <tr key={index}>
                  {week.map((date, weekday) => {
                    if (!date) return <td key={weekday} />;

                    const day = Number(date.slice(-2));
                    const label = dayLabel(date);
                    const rows = schedule.get(date);
                    if (!rows) {
                      return (
                        <td key={weekday}>
                          <time
                            className="agenda-day"
                            dateTime={date}
                            data-past={date < cutoff || undefined}
                            aria-current={date === cutoff ? "date" : undefined}
                            aria-label={date === cutoff ? `Hoje, ${label}` : date > cutoff ? `${label}, sem agendamentos` : label}
                          >
                            {day}
                          </time>
                        </td>
                      );
                    }

                    const detail = dayDetail(rows);
                    return (
                      <td key={weekday}>
                        <Tooltip>
                          <TooltipTrigger
                            type="button"
                            className="agenda-day"
                            aria-label={`${label}, ${detail.count}, ${detail.amount}`}
                            aria-expanded={selectedDate === date}
                            aria-controls={detailId}
                            onClick={() => setSelectedDate(selectedDate === date ? null : date)}
                          >
                            {day}<span className="agenda-dot" aria-hidden="true" />
                          </TooltipTrigger>
                          <TooltipContent className="flex-col items-start gap-0.5" sideOffset={6}>
                            <strong>{label}</strong>
                            <span>{detail.count}</span>
                            <span>{detail.amount}</span>
                          </TooltipContent>
                        </Tooltip>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </TooltipProvider>
        <div id={detailId} className="agenda-day-detail" role="status">
          {selectedDate && selectedDetail && (
            <>
              <strong>{dayLabel(selectedDate)}</strong>
              <span>{selectedDetail.count}</span>
              <span>{selectedDetail.amount}</span>
            </>
          )}
        </div>
        <dl className="future-metrics">
          <div><dt>Agendamentos</dt><dd>{future.length}</dd></div>
          <div><dt>Valor agendado</dt><dd>{money(sumInCents(future))}</dd></div>
        </dl>
      </CardContent>
    </Card>
  );
}
