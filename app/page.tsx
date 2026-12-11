import { MonthDashboard } from "@/components/month-dashboard";
import { pageOpenGraph } from "@/lib/open-graph";

export const metadata = {
  openGraph: pageOpenGraph("Dashboard", "Entenda o faturamento do mês, veja a agenda e confira os pagamentos pendentes na demonstração da Clínica Aurora.", "/"),
};

export default function Home() {
  return <MonthDashboard />;
}
