"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CalendarDays, ChevronRight, ClipboardList, LayoutGrid, Menu, UsersRound } from "lucide-react";
import { ClinicModules } from "@/components/clinic-modules";
import { ReferenceDate } from "@/components/page-heading";
import { ProfileMenu } from "@/components/profile-menu";
import { Badge } from "@/components/ui/badge";
import { currentMonth, pendingReceipts, reportMonth, reportMonthHref } from "@/lib/aurora-data";
import { useReceipts } from "@/lib/receipts";

const dashboard = { href: "/", label: "Dashboard", icon: LayoutGrid };
const consultations = { href: "/consultas", label: "Consultas", icon: ClipboardList };
const menu = { href: "/menu", label: "Menu", icon: Menu };
const navigation = [dashboard, consultations];

const bottomNavigation = [
  { label: "Agenda", icon: CalendarDays },
  consultations,
  dashboard,
  { label: "Pacientes", icon: UsersRound },
  menu,
] as const;

function SidebarLinks({ pathname, month, pendingCount }: { pathname: string; month: string; pendingCount: number }) {
  function navLink({ href, label, icon: Icon }: (typeof navigation)[number], bottom = false) {
    const hasPending = href === "/consultas" && pendingCount > 0;
    const badge = hasPending && <Badge variant="outline" className="pending-badge nav-pending" aria-hidden="true">{pendingCount}</Badge>;
    return (
      <Link key={href} href={reportMonthHref(href, month)} aria-current={pathname === href ? "page" : undefined}
        className={bottom ? "bottom-nav-item" : "nav-item"} data-home={href === "/" || undefined}
        aria-label={hasPending ? `${label}, ${pendingCount} ${pendingCount === 1 ? "pendência" : "pendências"} de pagamento` : undefined}>
        {bottom ? <span className="bottom-nav-icon"><Icon aria-hidden="true" />{badge}</span> : <Icon aria-hidden="true" />}
        {label}{!bottom && badge}
      </Link>
    );
  }

  return (
    <>
      <Link href={reportMonthHref("/", month)} className="clinic-brand" aria-label="Clínica Aurora, Dashboard">
        <Image src="/brand/aurora-brisa.svg" alt="" width={164} height={21} className="clinic-logo dark:hidden" />
        <Image src="/brand/aurora-brisa-dark.svg" alt="" width={164} height={21} className="clinic-logo hidden dark:block" />
      </Link>
      <nav className="sidebar-nav" aria-label="Navegação principal">
        <span className="sidebar-label">Gestão da clínica</span>
        {navigation.map(item => navLink(item))}
        <ClinicModules className="nav-item" />
      </nav>
      <nav className="bottom-nav" aria-label="Navegação principal">
        {bottomNavigation.map(item => "href" in item ? navLink(item, true) : (
          <button key={item.label} type="button" className="bottom-nav-item" disabled>
            <span className="bottom-nav-icon"><item.icon aria-hidden="true" /></span>{item.label}
          </button>
        ))}
      </nav>
    </>
  );
}

function SidebarLinksWithMonth({ pathname, pendingCount }: { pathname: string; pendingCount: number }) {
  const params = useSearchParams();
  return <SidebarLinks pathname={pathname} month={reportMonth(params)} pendingCount={pendingCount} />;
}

export function ClinicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const pendingCount = pendingReceipts(useReceipts()).length;
  const active = [dashboard, consultations, menu].find((item) => item.href === pathname);

  return (
    <div className="clinic-shell">
      <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
      <aside className="sidebar">
        <Suspense fallback={<SidebarLinks pathname={pathname} month={currentMonth} pendingCount={pendingCount} />}>
          <SidebarLinksWithMonth pathname={pathname} pendingCount={pendingCount} />
        </Suspense>
        <ProfileMenu />
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Gestão</span><ChevronRight aria-hidden="true" />
            <span className="text-foreground font-medium">{active?.label}</span>
          </div>
          <ReferenceDate />
        </header>
        <main key={pathname} id="conteudo" className="page-content" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
