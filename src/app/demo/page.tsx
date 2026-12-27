import type { Metadata } from "next";
import Script from "next/script";
import NavV3 from "@/components/brand-v3/Nav";
import FooterV3 from "@/components/brand-v3/Footer";
import DemoV3 from "@/components/interior-v3/DemoV3";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  orgSchema,
  softwareSchema,
  videoObjectSchema,
  webPageSchema,
} from "@/components/seo/schemas";
import { DEMO_VIDEO } from "@/content/demo-video";

const TITLE = "Demo en vivo: la IA para clínicas estéticas";
const DESCRIPTION =
  "Ve en acción la IA de Clinera para clínicas estéticas: agenda, WhatsApp y fichas en un solo lugar. Alternativa a AgendaPro, Reservo y Medilink.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "agente IA para WhatsApp",
    "software para clínicas estéticas con IA",
    "software de agendamiento con IA",
    "Clinera",
    "alternativa AgendaPro",
    "alternativa Reservo",
    "alternativa Medilink",
    "IA para clínicas estéticas",
    "sistema de agendamiento inteligente",
    "CRM para clínicas estéticas",
  ],
  alternates: { canonical: "https://www.clinera.io/demo" },
  openGraph: {
    title: TITLE,
    description:
      "IA para clínicas estéticas: agendamiento automático y atención por WhatsApp. Demo interactiva.",
    url: "https://www.clinera.io/demo",
    siteName: "Clinera",
    type: "website",
    images: [{ url: "https://www.clinera.io/og-demo.png", width: 1200, height: 630, alt: "Demo de Clinera O.S." }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: "IA para clínicas estéticas: WhatsApp, agendamiento y gestión con IA. Ve la demo.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function DemoPage() {
  return (
    <>
      <NavV3 />
      <JsonLd
        data={[
          orgSchema,
          softwareSchema,
          webPageSchema({
            path: "/demo",
            name: TITLE,
            description: DESCRIPTION,
          }),
          videoObjectSchema({
            name: DEMO_VIDEO.title,
            description:
              "Demostración en vivo del agente IA de Clinera para clínicas estéticas: agendamiento automático por WhatsApp, gestión de pacientes y fichas.",
            thumbnailUrl: "https://www.clinera.io/og-demo.png",
            uploadDate: "2026-05-01",
            embedUrl: DEMO_VIDEO.embedUrl,
          }),
        ]}
      />
      <main>
        <DemoV3 />
      </main>
      <FooterV3 />
      <Script src="https://player.vimeo.com/api/player.js" strategy="afterInteractive" />
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function(){
              window.dataLayer = window.dataLayer || [];
              document.addEventListener('click', function(ev){
                var a = ev.target.closest('a[data-plan]');
                if (!a) return;
                var plan = a.getAttribute('data-plan');
                var name = a.getAttribute('data-plan-name') || (plan + ' signup');
                var value = parseFloat(a.getAttribute('data-plan-value') || '0');
                window.dataLayer.push({
                  event: 'initiate_checkout',
                  lead_source: 'demo_landing',
                  plan: plan,
                  content_name: name,
                  value: value,
                  currency: 'USD',
                  page_path: '/demo'
                });
                if (typeof fbq === 'function') {
                  fbq('track', 'InitiateCheckout', {
                    content_name: name,
                    content_category: 'landing_register',
                    content_type: 'product',
                    currency: 'USD',
                    value: value
                  });
                }
              }, { capture: true });
            })();
          `,
        }}
      />
    </>
  );
}
