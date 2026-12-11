import { CalendarDays, Handshake, Syringe, UsersRound, Wallet } from "lucide-react";

const modules = [
  { label: "Agenda", icon: CalendarDays },
  { label: "Pacientes", icon: UsersRound },
  { label: "Procedimentos", icon: Syringe },
  { label: "Financeiro", icon: Wallet },
  { label: "CRM", icon: Handshake },
];

export function ClinicModules({ className }: { className: string }) {
  return modules.map(({ label, icon: Icon }) => (
    <button key={label} type="button" className={className} disabled>
      <Icon aria-hidden="true" />{label}
    </button>
  ));
}
