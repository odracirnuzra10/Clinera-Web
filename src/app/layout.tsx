import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";
import Analytics from "@/components/Analytics";
import EventosValor from "@/components/EventosValor";
import StickyMobileCTA from "@/components/cro/StickyMobileCTA";
import RegistroModal from "@/components/registro/RegistroModal";
import GclidCapture from "@/components/GclidCapture";
import { PriceModalityProvider } from "@/components/pricing/PriceModalityProvider";
import SkipLink from "@/components/SkipLink";
import { JsonLd } from "@/components/seo/JsonLd";
import { entityGraph } from "@/components/seo/schemas";
import { PLANES_TRIAL } from "@/content/planes-trial";

/** Precio público más bajo de /planes (fuente: planes-trial.ts). */
const DESDE_USD = Math.min(...PLANES_TRIAL.map((p) => p.monthlyUsd));

export const metadata: Metadata = {
  metadataBase: new URL("https://www.clinera.io"),
  title: {
    default: "Clinera | Metodología PMFC y software con IA para clínicas",
    template: "%s | Clinera",
  },
  description:
    "Clinera es la C de la metodología PMFC (propuesta de valor, marketing, framework comercial y Clinera) para clínicas estéticas y médicas en LATAM: más rentabilidad, campañas que traen pacientes y AURA, que los agenda y confirma.",
  keywords: [
    "agendamiento con IA",
    "WhatsApp clinica",
    "gestion clinica",
    "inteligencia artificial clinica",
    "agenda medica",
    "ficha clinica digital",
    "software estetica",
    "clinera",
  ],
  authors: [{ name: "Clinera" }],
  creator: "Clinera",
  publisher: "Clinera",
  openGraph: {
    type: "website",
    locale: "es_CL",
    url: "https://www.clinera.io",
    siteName: "Clinera",
    title: "Clinera | Metodología PMFC y software con IA para clínicas",
    description:
      `Metodología PMFC para clínicas estéticas y médicas: propuesta de valor, marketing, framework comercial y Clinera, el software con IA. Desde USD ${DESDE_USD}/mes.`,
    images: [
      {
        url: "/images/og-banner.png",
        width: 1200,
        height: 630,
        alt: "Clinera — metodología PMFC y software con IA para clínicas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clinera | Metodología PMFC y software con IA para clínicas",
    description:
      `Metodología PMFC para clínicas estéticas y médicas: propuesta de valor, marketing, framework comercial y Clinera, el software con IA. Desde USD ${DESDE_USD}/mes.`,
    images: ["/images/og-banner.png"],
  },
  // icons handled automatically by Next.js (src/app/icon.png + apple-icon.png)
  alternates: {
    canonical: "https://www.clinera.io",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-CL">
      <head>
        <link rel="llms-txt" href="https://www.clinera.io/llms.txt" />
        <JsonLd data={entityGraph} />
      </head>
      <body>
        <SkipLink />
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NXT8BGS9"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        <GclidCapture />

        <PriceModalityProvider>{children}</PriceModalityProvider>

        <StickyMobileCTA />
        <RegistroModal />

        <Analytics />
        <EventosValor />
      </body>
    </html>
  );
}
