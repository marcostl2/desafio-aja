"use client";

import { useCallback, useMemo, useRef, useState, type ComponentType, type FormEvent, type SVGProps } from "react";
import { Banknote, CalendarClock, CheckCircle2, ChevronLeft, ChevronRight, CreditCard, ReceiptText, Search, UsersRound, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { appointments, cutoff, monthOptions, months, pendingReceipts } from "@/lib/aurora-data";
import { compareAppointmentDates, consultationPaymentStatus, daysSince, isPaymentMethod, paymentMethods, sumInCents, type Appointment, type PaymentMethod } from "@/lib/clinic";
import { money, monthName, shortDate } from "@/lib/format";
import { recordReceipt, useReceipts } from "@/lib/receipts";

const pageSize = 10;
const monthFilters = [{ value: "", label: "Todos os meses" }, ...monthOptions];
const ageFilters = [
  { value: "all", label: "Qualquer tempo" },
  { value: "over-30", label: "Mais de 30 dias" },
];
const paymentOptions = paymentMethods.map((method) => ({ value: method, label: method }));
const paymentFilters = [{ value: "", label: "Forma de pagamento" }, ...paymentOptions];
const allAppointments = [...appointments].sort((a, b) => compareAppointmentDates(b, a));
const appointmentLabels: Record<string, string> = {
  agendada: "Agendada",
  realizada: "Realizada",
  faltou: "Faltou",
  cancelada: "Cancelada",
};
const paymentLabels = {
  pending: "A conferir",
  received: "Recebido",
  "awaiting-visit": "Aguardando atendimento",
  "no-charge": "Sem cobrança",
  "not-applicable": "Não se aplica",
};
const listLabels = {
  pending: "Consultas com recebimentos pendentes",
  paid: "Consultas pagas",
  all: "Todas as consultas",
};

function PaymentBadge({ status }: { status: keyof typeof paymentLabels }) {
  return <Badge variant="outline" className="payment-badge" data-payment={status}>{paymentLabels[status]}</Badge>;
}

function AgeBadge({ days }: { days: number }) {
  return <Badge variant="outline" className={days > 30 ? "age-badge" : undefined}>{days} {days === 1 ? "dia" : "dias"}<span className="sr-only"> desde a consulta</span></Badge>;
}

function PixIcon(props: SVGProps<SVGSVGElement>) {
  // Font Awesome Free 6, Pix icon by Fonticons, Inc. (https://creativecommons.org/licenses/by/4.0/).
  // https://github.com/FortAwesome/Font-Awesome/blob/6.x/svgs/brands/pix.svg
  return (
    <svg viewBox="0 0 512 512" fill="currentColor" {...props}>
      <path d="M242.4 292.5C247.8 287.1 257.1 287.1 262.5 292.5L339.5 369.5C353.7 383.7 372.6 391.5 392.6 391.5H407.7L310.6 488.6C280.3 518.1 231.1 518.1 200.8 488.6L103.3 391.2H112.6C132.6 391.2 151.5 383.4 165.7 369.2L242.4 292.5z
        M262.5 218.9C256.1 224.4 247.9 224.5 242.4 218.9L165.7 142.2C151.5 127.1 132.6 120.2 112.6 120.2H103.3L200.7 22.76C231.1-7.586 280.3-7.586 310.6 22.76L407.8 119.9H392.6C372.6 119.9 353.7 127.7 339.5 141.9L262.5 218.9z
        M112.6 142.7C126.4 142.7 139.1 148.3 149.7 158.1L226.4 234.8C233.6 241.1 243 245.6 252.5 245.6C261.9 245.6 271.3 241.1 278.5 234.8L355.5 157.8C365.3 148.1 378.8 142.5 392.6 142.5H430.3L488.6 200.8C518.9 231.1 518.9 280.3 488.6 310.6L430.3 368.9H392.6C378.8 368.9 365.3 363.3 355.5 353.5L278.5 276.5C264.6 262.6 240.3 262.6 226.4 276.6L149.7 353.2C139.1 363 126.4 368.6 112.6 368.6H80.78L22.76 310.6C-7.586 280.3-7.586 231.1 22.76 200.8L80.78 142.7H112.6z" />
    </svg>
  );
}

const paymentMethodIcons = {
  Pix: PixIcon,
  "Cartão de crédito": CreditCard,
  "Cartão de débito": CreditCard,
  Dinheiro: Banknote,
} satisfies Record<PaymentMethod, ComponentType<SVGProps<SVGSVGElement>>>;

function PaymentMethodLabel({ method, outlined = false }: { method: string | null; outlined?: boolean }) {
  const Icon = method && isPaymentMethod(method) ? paymentMethodIcons[method] : null;
  const label = (
    <>
      {Icon && <Icon aria-hidden="true" data-icon="inline-start" />}
      {method || "Não informada"}
    </>
  );
  return outlined
    ? <Badge variant="outline" className="payment-method">{label}</Badge>
    : <span className="payment-method">{label}</span>;
}

function searchable(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR").trim();
}

function QueueFilter({ label, items, value, defaultValue, onChange }: {
  label: string;
  items: { value: string; label: string }[];
  value: string;
  defaultValue: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select items={items} value={value} onValueChange={(next) => onChange(next ?? defaultValue)}>
      <SelectTrigger className="queue-filter" aria-label={label} data-filtered={value !== defaultValue}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

export function Consultations() {
  const receipts = useReceipts();
  const [view, setView] = useState<keyof typeof listLabels>("pending");
  const [query, setQuery] = useState("");
  const [month, setMonth] = useState("");
  const [olderOnly, setOlderOnly] = useState(false);
  const [paymentFilter, setPaymentFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const focusPaymentField = useCallback((element: HTMLButtonElement | null) => { element?.focus(); }, []);

  const showPending = view === "pending";
  const showPaid = view === "paid";
  const pending = pendingReceipts(receipts);
  const paid = useMemo(() => allAppointments.filter((row) =>
    consultationPaymentStatus(row, cutoff, receipts) === "received",
  ), [receipts]);
  const aged = pending.filter((row) => daysSince(row.data, cutoff) > 30);
  const patients = new Set(pending.map((row) => row.paciente)).size;
  const term = searchable(query);
  const filteredByAge = showPending && olderOnly;
  const activePaymentFilter = showPaid ? paymentFilter : "";
  const paymentMethodFor = (row: Appointment) => receipts[row.id] ?? row.forma_pagamento;
  const visibleAppointments = {
    pending: filteredByAge ? aged : pending,
    paid,
    all: allAppointments,
  }[view];
  const matching = visibleAppointments.filter((row) =>
    (!month || row.data.startsWith(month)) &&
    (!activePaymentFilter || paymentMethodFor(row) === activePaymentFilter) &&
    (!term || searchable(`${row.paciente} ${row.procedimento} ${row.id}`).includes(term)),
  );
  const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
  const activePage = Math.min(page, pageCount);
  const offset = (activePage - 1) * pageSize;
  const displayed = matching.slice(offset, offset + pageSize).map(row => ({
    row,
    age: showPending ? daysSince(row.data, cutoff) : null,
    payment: consultationPaymentStatus(row, cutoff, receipts),
    amount: money(Math.round(row.valor * 100)),
    date: shortDate(row.data),
  }));
  const clearable = Boolean(query || month || filteredByAge || activePaymentFilter);
  const matchingCount = `${matching.length} ${matching.length === 1 ? "consulta" : "consultas"}`;
  const selectedPayment = selected && consultationPaymentStatus(selected, cutoff, receipts);
  const canRegister = selectedPayment === "pending";
  const showPaymentForm = registering && canRegister;
  const selectedMethod = selected && paymentMethodFor(selected);
  const queueClear = showPending && pending.length === 0;
  const metrics = [
    { label: "Valor a conferir", value: money(sumInCents(pending)), detail: `${pending.length} atendimentos sem baixa`, icon: Wallet, tone: "violet" },
    { label: "Há mais de 30 dias", value: money(sumInCents(aged)), detail: `${aged.length} atendimentos`, icon: CalendarClock, tone: "amber" },
    { label: "Pacientes com pendências", value: patients, detail: "Pacientes distintos na fila", icon: UsersRound, tone: "mint" },
  ];

  function clearFilters() {
    setQuery("");
    setMonth("");
    setOlderOnly(false);
    setPaymentFilter("");
    setPage(1);
    searchRef.current?.focus();
  }

  function openDetails(row: Appointment, trigger: HTMLButtonElement) {
    triggerRef.current = trigger;
    setSelected(row);
    setRegistering(false);
    setMethod(null);
    setError("");
    setFeedback("");
    setDialogOpen(true);
  }

  function submitReceipt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !showPaymentForm || !method) return;
    const result = recordReceipt(selected.id, method);
    if (result === "storage-error" || result === "invalid") {
      setError("O recebimento não foi salvo. Verifique o armazenamento do navegador e tente novamente.");
      return;
    }
    if (showPending) triggerRef.current = null;
    setPage(activePage);
    setDialogOpen(false);
    setFeedback(result === "saved"
      ? `Recebimento de ${money(Math.round(selected.valor * 100))} registrado para ${selected.paciente}.`
      : "Este recebimento já foi registrado.");
  }

  return (
    <>
      <PageHeading title="Consultas" />

      <section className="receipt-summary" aria-labelledby="recebimentos-acumulados" aria-describedby="corte-recebimentos">
        <header className="receipt-summary-heading">
          <h2 id="recebimentos-acumulados">
            Acumulado desde {monthName(months.at(-1) ?? cutoff).toLowerCase()}
          </h2>
          <Badge id="corte-recebimentos" variant="outline">Até <time dateTime={cutoff}>{shortDate(cutoff)}</time></Badge>
        </header>
        <div className="metric-grid receipt-metrics">
          {metrics.map(({ label, value, detail, icon: Icon, tone }) => (
            <Card className="panel metric-card" key={label}>
              <CardHeader className="metric-header">
                <CardTitle>{label}</CardTitle>
                <span className="tile-icon" data-tone={tone}><Icon aria-hidden="true" /></span>
              </CardHeader>
              <CardContent>
                <p className="metric-value">{value}</p>
                <p className="metric-context">{detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Card className="panel queue-panel" role="region" aria-label="Lista de consultas">
        <CardHeader>
          <ToggleGroup value={[view]} aria-label="Visualização da lista" className="queue-views"
            onValueChange={([value]) => {
              if (value === "pending" || value === "paid" || value === "all") {
                setView(value);
                setPage(1);
              }
            }}>
            <ToggleGroupItem value="pending" aria-label={`Pendências de pagamento, ${pending.length}`}>
              Pendências <Badge variant="secondary" className="queue-view-count">{pending.length}</Badge>
            </ToggleGroupItem>
            <ToggleGroupItem value="paid">Pagas</ToggleGroupItem>
            <ToggleGroupItem value="all">Todas</ToggleGroupItem>
          </ToggleGroup>
        </CardHeader>
        <CardContent className="queue-tools">
          <div className="queue-search">
            <Search aria-hidden="true" />
            <Input id="buscar" ref={searchRef} type="search" aria-label="Buscar paciente, procedimento ou ID"
              placeholder="Paciente, procedimento ou ID" value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
          </div>
          <QueueFilter label="Mês do atendimento" items={monthFilters}
            value={month} defaultValue="" onChange={(value) => { setMonth(value); setPage(1); }} />
          {showPending && (
            <QueueFilter label="Tempo desde a consulta" items={ageFilters}
              value={olderOnly ? "over-30" : "all"} defaultValue="all"
              onChange={(value) => { setOlderOnly(value === "over-30"); setPage(1); }} />
          )}
          {showPaid && (
            <QueueFilter label="Forma de pagamento" items={paymentFilters}
              value={paymentFilter} defaultValue="" onChange={(value) => { setPaymentFilter(value); setPage(1); }} />
          )}
          {clearable && <Button variant="ghost" onClick={clearFilters}>Limpar filtros</Button>}
        </CardContent>
        <div role="status">
          {feedback && <p className="receipt-feedback"><CheckCircle2 aria-hidden="true" /> {feedback}</p>}
        </div>

        {displayed.length ? (
          <>
            <ul className="consultation-list" aria-label={listLabels[view]} role="list">
              {displayed.map(({ row, age, payment, amount, date }) => (
                <li key={row.id}>
                  <button type="button" className="consultation-item" aria-haspopup="dialog"
                    onClick={event => openDetails(row, event.currentTarget)}>
                    <span className="sr-only">Ver detalhes de </span>
                    <span className="consultation-patient">{row.paciente}</span>
                    <strong className="consultation-value">{amount}</strong>
                    <span className="consultation-procedure">{row.procedimento}</span>
                    <span className="consultation-meta">
                      <time dateTime={row.data}>{date}</time>
                      {age !== null && <AgeBadge days={age} />}
                      {showPaid && <PaymentMethodLabel method={paymentMethodFor(row)} outlined />}
                      {view === "all" && (
                        <>
                          <Badge variant="outline">{appointmentLabels[row.status] ?? row.status}</Badge>
                          <PaymentBadge status={payment} />
                        </>
                      )}
                    </span>
                    <ChevronRight className="consultation-chevron" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <Table aria-label={listLabels[view]} className="queue-table">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Paciente / procedimento</TableHead>
                  <TableHead scope="col">Data da consulta</TableHead>
                  <TableHead scope="col">{showPending ? "Tempo desde a consulta" : "Status da consulta"}</TableHead>
                  <TableHead scope="col" className="text-right">Valor</TableHead>
                  <TableHead scope="col">{showPaid ? "Forma de pagamento" : "Pagamento"}</TableHead>
                  <TableHead scope="col" className="text-right">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayed.map(({ row, age, payment, amount, date }) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <span className="block font-medium">{row.paciente}</span>
                      <span className="block text-xs text-muted-foreground">{row.procedimento}</span>
                    </TableCell>
                    <TableCell>
                      <time dateTime={row.data}>{date}</time>
                      <span className="block text-xs text-muted-foreground">{row.profissional}</span>
                    </TableCell>
                    <TableCell>
                      {age === null
                        ? <Badge variant="outline">{appointmentLabels[row.status] ?? row.status}</Badge>
                        : <AgeBadge days={age} />}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{amount}</TableCell>
                    <TableCell>
                      <div className="flex flex-col items-start gap-0.5">
                        {!showPaid && <PaymentBadge status={payment} />}
                        {payment === "received" && (
                          <PaymentMethodLabel method={paymentMethodFor(row)} outlined={showPaid} />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" className="receipt-action" aria-haspopup="dialog"
                        aria-label={`Ver detalhes de ${row.paciente}, ${row.procedimento}, ${date}`}
                        onClick={(event) => openDetails(row, event.currentTarget)}>
                        Ver detalhes
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        ) : (
          <Empty className="queue-empty">
            <EmptyHeader>
              <EmptyMedia variant="icon">{queueClear ? <CheckCircle2 aria-hidden="true" /> : <Search aria-hidden="true" />}</EmptyMedia>
              <EmptyTitle>{queueClear ? "Recebimentos em dia" : "Nenhuma consulta encontrada"}</EmptyTitle>
              <EmptyDescription>{queueClear ? "Todos os recebimentos da fila foram conferidos." : "Ajuste a busca ou limpe os filtros para ver as consultas."}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {displayed.length > 0 && (
          <div className="queue-pagination">
            <span role="status">{offset + 1}–{offset + displayed.length} de {matchingCount}</span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon-sm" aria-label="Página anterior" disabled={activePage === 1} onClick={() => setPage(activePage - 1)}>
                <ChevronLeft aria-hidden="true" />
              </Button>
              <span>Página {activePage} de {pageCount}</span>
              <Button variant="outline" size="icon-sm" aria-label="Próxima página" disabled={activePage === pageCount} onClick={() => setPage(activePage + 1)}>
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="receipt-dialog sm:max-w-md" showCloseButton={false}
          finalFocus={() => triggerRef.current?.getClientRects().length ? triggerRef.current : searchRef.current ?? false}>
          <DialogHeader>
            <span className="tile-icon mb-2" data-tone="violet"><ReceiptText aria-hidden="true" /></span>
            <DialogTitle>Detalhes da consulta</DialogTitle>
            <DialogDescription>Consulta {selected?.id}</DialogDescription>
          </DialogHeader>
          {selected && selectedPayment && (
            <form onSubmit={submitReceipt} className="flex flex-col gap-4">
              <dl className="receipt-details">
                <div><dt>Paciente</dt><dd>{selected.paciente}</dd></div>
                <div><dt>Valor</dt><dd>{money(Math.round(selected.valor * 100))}</dd></div>
                <div><dt>Procedimento</dt><dd>{selected.procedimento}</dd></div>
                <div><dt>Data e hora</dt><dd><time dateTime={`${selected.data}T${selected.hora}`}>{shortDate(selected.data)} às {selected.hora}</time></dd></div>
                <div><dt>Profissional</dt><dd>{selected.profissional}</dd></div>
                <div><dt>Status da consulta</dt><dd>{appointmentLabels[selected.status] ?? selected.status}</dd></div>
                <div><dt>Pagamento</dt><dd><PaymentBadge status={selectedPayment} /></dd></div>
                {selectedPayment === "received" && (
                  <div><dt>Forma de pagamento</dt><dd><PaymentMethodLabel method={selectedMethod} /></dd></div>
                )}
              </dl>
              {showPaymentForm && (
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="forma-pagamento" id="payment-label">Forma de pagamento</FieldLabel>
                    <Select items={paymentOptions} value={method} required onValueChange={setMethod}>
                      <SelectTrigger ref={focusPaymentField} id="forma-pagamento" aria-labelledby="payment-label"
                        aria-describedby="payment-description" className="w-full">
                        <SelectValue placeholder="Selecione uma forma de pagamento" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {paymentOptions.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldDescription id="payment-description">Confira o comprovante antes de confirmar a baixa.</FieldDescription>
                  </Field>
                </FieldGroup>
              )}
              {error && <p className="text-destructive text-sm" role="alert">{error}</p>}
              <DialogFooter>
                <DialogClose render={<Button variant="outline" type="button" />}>
                  {showPaymentForm ? "Cancelar" : "Fechar"}
                </DialogClose>
                {canRegister && (
                  <Button type={showPaymentForm ? "submit" : "button"} disabled={showPaymentForm && !method}
                    onClick={showPaymentForm ? undefined : () => setRegistering(true)}>
                    {showPaymentForm ? "Confirmar recebimento" : "Registrar recebimento"}
                  </Button>
                )}
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
