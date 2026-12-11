import { ClinicModules } from "@/components/clinic-modules";
import { PageHeading } from "@/components/page-heading";
import { MenuAccountSettings } from "@/components/profile-menu";
import { pageOpenGraph } from "@/lib/open-graph";

export const metadata = {
  title: "Menu",
  openGraph: pageOpenGraph("Menu", "Acesse o perfil da Dra. Helena, os dados da Clínica Aurora e as preferências de tema da demonstração.", "/menu"),
};

export default function MenuPage() {
  return (
    <>
      <PageHeading title="Menu" />
      <div className="menu-sections">
        <section aria-labelledby="menu-modules">
          <div className="menu-section-heading">
            <h2 id="menu-modules">Módulos da clínica</h2>
            <span>Indisponíveis</span>
          </div>
          <div className="menu-group"><ClinicModules className="menu-module" /></div>
        </section>
        <section aria-labelledby="menu-account">
          <div className="menu-section-heading"><h2 id="menu-account">Conta e preferências</h2></div>
          <MenuAccountSettings />
        </section>
      </div>
    </>
  );
}
