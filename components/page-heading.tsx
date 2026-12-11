import type { ReactNode } from "react";
import { CalendarDays } from "lucide-react";
import { cutoff } from "@/lib/aurora-data";

const dateLabel = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
}).format(new Date(`${cutoff}T00:00:00Z`));

export function ReferenceDate() {
  return <span className="reference-date"><CalendarDays aria-hidden="true" /><time dateTime={cutoff}>{dateLabel}</time></span>;
}

export function PageHeading({ title, children }: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <h1>{title}</h1>
      {children}
    </div>
  );
}
