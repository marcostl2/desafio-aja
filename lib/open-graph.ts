import type { Metadata } from "next";

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
export const siteOrigin = new URL(
  process.env.SITE_URL || (vercelHost ? `https://${vercelHost}` : `http://localhost:${process.env.PORT || 3000}`),
);

export function pageOpenGraph(title: string, description: string, path: string): Metadata["openGraph"] {
  return {
    type: "website",
    siteName: "Clínica Aurora",
    locale: "pt_BR",
    title: `${title} – Clínica Aurora`,
    description,
    url: path,
    images: [{
      url: "/brand/aurora-open-graph.png",
      width: 1200,
      height: 630,
      type: "image/png",
      alt: "Clínica Aurora. Sua clínica em um minuto. Prévia do Dashboard com o faturamento e a comparação entre dezembro e novembro.",
    }],
  };
}
