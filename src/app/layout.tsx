import type { Metadata, Viewport } from "next";
import "./fonts.css";
import "./globals.css";
import "@/components/marco/Marco.css";
import Marco from "@/components/marco/Marco";
import Analytics from "@/components/Analytics";
import EventosValor from "@/components/EventosValor";
import StickyMobileCTA from "@/components/cro/StickyMobileCTA";
import RegistroModal from "@/components/registro/RegistroModal";
import GclidCapture from "@/components/GclidCapture";
import { PriceModalityProvider } from "@/components/pricing/PriceModalityProvider";
import SkipLink from "@/components/SkipLink";
import { JsonLd } from "@/components/seo/JsonLd";
import { entityGraph } from "@/components/seo/schemas";
const PRODUCT_DESCRIPTION = "La IA para clínicas estéticas: agenda, fichas y mensajes en un solo lugar. Prueba gratis sin tarjeta con un profesional. Con Vertex, la IA responde y agenda por WhatsApp.";

/* Las barras del navegador del celular toman el color del marco. */
export const viewport: Viewport = { themeColor: "#e9e7f1" };

export const metadata: Metadata = {
  metadataBase: new URL("https://www.clinera.io"),
  title: {
    default: "Clinera | La IA para clínicas estéticas",
    template: "%s | Clinera",
  },
  description:
    PRODUCT_DESCRIPTION,
  keywords: [
    "agendamiento con IA",
    "WhatsApp clinica",
    "gestion clinica",
    "inteligencia artificial clinica",
    "agenda medica",
    "ficha clinica digital",
    "software para clínicas estéticas",
    "IA para clínicas estéticas",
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
    title: "Clinera | La IA para clínicas estéticas",
    description:
      PRODUCT_DESCRIPTION,
    images: [
      {
        url: "/images/og-banner.png",
        width: 1200,
        height: 630,
        alt: "Clinera, la IA para clínicas estéticas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clinera | La IA para clínicas estéticas",
    description:
      PRODUCT_DESCRIPTION,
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

        <Marco />
        <StickyMobileCTA />
        <RegistroModal />

        <Analytics />
        <EventosValor />
      </body>
    </html>
  );
}
