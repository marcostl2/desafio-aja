import { Consultations } from "@/components/consultations";
import { ReceiptNotifications } from "@/components/receipt-notifications";
import { pageOpenGraph } from "@/lib/open-graph";

export const metadata = {
  title: "Consultas",
  openGraph: pageOpenGraph("Consultas", "Consulte os atendimentos da clínica fictícia, encontre pagamentos pendentes e registre um recebimento.", "/consultas"),
};

export default function ConsultationsPage() {
  return <ReceiptNotifications><Consultations /></ReceiptNotifications>;
}
