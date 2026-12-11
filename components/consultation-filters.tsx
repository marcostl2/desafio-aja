"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { ListFilter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectOptions, SelectTrigger, SelectValue } from "@/components/ui/select";
import { monthOptions, paymentOptions } from "@/lib/aurora-data";

type ConsultationView = "pending" | "paid" | "all";
export const emptyFilters = { month: "", olderOnly: false, paymentFilter: "" };
type Filters = typeof emptyFilters;
type FilterProps = { view: ConsultationView; filters: Filters; onChange: (filters: Filters) => void };

const mobileLayout = () => window.matchMedia("(max-width: 950px)");

function subscribeToLayout(notify: () => void) {
  const media = mobileLayout();
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export function useMobileConsultationLayout() {
  return useSyncExternalStore(subscribeToLayout, () => mobileLayout().matches, () => true);
}

const monthFilters = [{ value: "", label: "Todos os meses" }, ...monthOptions];
const ageFilters = [
  { value: "all", label: "Qualquer tempo" },
  { value: "over-30", label: "Mais de 30 dias" },
];
const paymentFilters = [
  { value: "", label: "Forma de pagamento" },
  ...paymentOptions,
];

export function activeFilterCount(filters: Filters, view: ConsultationView) {
  return [filters.month, view === "pending" && filters.olderOnly,
    view === "paid" && filters.paymentFilter].filter(Boolean).length;
}

function QueueFilter({ label, items, value, defaultValue, onChange, inSheet }: {
  label: string; items: { value: string; label: string }[]; value: string; defaultValue: string;
  onChange: (value: string) => void; inSheet: boolean;
}) {
  const select = (
    <Select items={items} value={value} onValueChange={next => onChange(next ?? defaultValue)}>
      <SelectTrigger className="queue-filter" aria-label={label} data-filtered={value !== defaultValue}>
        <SelectValue />
      </SelectTrigger>
      <SelectOptions items={items} />
    </Select>
  );
  return inSheet ? <div className="sheet-field"><span>{label}</span>{select}</div> : select;
}

export function ConsultationFilterFields({ view, filters, onChange, inSheet = false }: FilterProps & { inSheet?: boolean }) {
  return (
    <>
      <QueueFilter label="Mês do atendimento" items={monthFilters} inSheet={inSheet}
        value={filters.month} defaultValue="" onChange={month => onChange({ ...filters, month })} />
      {view === "pending" && (
        <QueueFilter label="Tempo desde a consulta" items={ageFilters} inSheet={inSheet}
          value={filters.olderOnly ? "over-30" : "all"} defaultValue="all"
          onChange={value => onChange({ ...filters, olderOnly: value === "over-30" })} />
      )}
      {view === "paid" && (
        <QueueFilter label="Forma de pagamento" items={paymentFilters} inSheet={inSheet}
          value={filters.paymentFilter} defaultValue="" onChange={paymentFilter => onChange({ ...filters, paymentFilter })} />
      )}
    </>
  );
}

export function MobileConsultationFilters({ view, filters, onChange, searchRef }: FilterProps & {
  searchRef: RefObject<HTMLInputElement | null>;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const count = activeFilterCount(filters, view);

  useEffect(() => {
    if (!open) return;
    const mobile = mobileLayout();
    const closeOnDesktop = () => { if (!mobile.matches) setOpen(false); };
    mobile.addEventListener("change", closeOnDesktop);
    return () => mobile.removeEventListener("change", closeOnDesktop);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={next => {
      if (next) setDraft(filters);
      setOpen(next);
    }}>
      <DialogTrigger render={<Button variant="outline" size="icon" ref={triggerRef} />}
        className="queue-filter-trigger" data-active={count > 0}
        aria-label={count ? `Filtros de consultas, ${count} ${count === 1 ? "ativo" : "ativos"}` : "Filtros de consultas"}
        title="Filtros de consultas">
        <ListFilter aria-hidden="true" />
        {count > 0 && <span className="queue-filter-count" aria-hidden="true">{count}</span>}
      </DialogTrigger>
      <DialogContent className="queue-filter-sheet translate-x-0 translate-y-0" overlayClassName="queue-filter-backdrop"
        showCloseButton={false} initialFocus={titleRef}
        finalFocus={() => triggerRef.current?.getClientRects().length ? triggerRef.current : searchRef.current}>
        <header className="sheet-heading">
          <DialogTitle ref={titleRef} tabIndex={-1}>Filtrar consultas</DialogTitle>
          <DialogClose render={<Button variant="ghost" size="icon" />} aria-label="Fechar filtros"><X aria-hidden="true" /></DialogClose>
        </header>
        <form onSubmit={event => {
          event.preventDefault();
          onChange(draft);
          setOpen(false);
        }}>
          <div className="sheet-fields">
            <ConsultationFilterFields view={view} filters={draft} onChange={setDraft} inSheet />
          </div>
          <footer className="sheet-actions">
            <Button type="button" variant="ghost" disabled={!activeFilterCount(draft, view)}
              onClick={() => setDraft(emptyFilters)}>Limpar filtros</Button>
            <Button type="submit">Aplicar filtros</Button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
