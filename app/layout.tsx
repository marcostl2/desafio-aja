import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { ThemeProvider } from "next-themes";
import { ClinicShell } from "@/components/clinic-shell";
import { siteOrigin } from "@/lib/open-graph";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteOrigin,
  title: { default: "Dashboard – Clínica Aurora", template: "%s – Clínica Aurora" },
  description: "Dashboard de faturamento, agenda e conferência de recebimentos da Clínica Aurora.",
  icons: { icon: { url: "/brand/aurora-brisa-simbolo.svg", type: "image/svg+xml", sizes: "any" } },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={GeistSans.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}
          storageKey="aurora-theme" disableTransitionOnChange>
          <ClinicShell>{children}</ClinicShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
