import type { Metadata } from "next";
import NavV3 from "@/components/brand-v3/Nav";
import FooterV3 from "@/components/brand-v3/Footer";
import MigracionV3 from "@/components/interior-v3/MigracionV3";

export const metadata: Metadata = {
  title: "Migra tu clínica estética a Clinera desde AgendaPro, Reservo o Medilink",
  description:
    "Migra desde AgendaPro, Reservo o Medilink + Vambe.ai a Clinera. Importación masiva de pacientes y tratamientos, agenda con agente IA, ficha clínica y atribución de campañas. Para clínicas estéticas de todos los tamaños.",
  keywords: [
    "migrar a clinera",
    "alternativa AgendaPro",
    "alternativa Reservo",
    "alternativa Medilink",
    "alternativa Vambe.ai",
    "importación masiva tratamientos",
    "importar pacientes clínica",
    "agenda para clínicas estéticas con IA",
    "agente IA WhatsApp clínicas",
    "migración software clínica estética",
  ],
  alternates: { canonical: "https://www.clinera.io/migracion" },
  openGraph: {
    type: "website",
    url: "https://www.clinera.io/migracion",
    siteName: "Clinera.io",
    title: "Migración a Clinera — una sola plataforma para todo el ciclo del paciente",
    description:
      "Cambia AgendaPro / Reservo / Medilink + Vambe.ai por Clinera. Una sola herramienta para tu clínica estética, con el agente IA en Vertex por US$ 29 por profesional al mes.",
    locale: "es_LA",
    images: [
      {
        url: "/images/og-banner.png",
        width: 1200,
        height: 630,
        alt: "Migración a Clinera — una sola plataforma con agente IA incluido",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Migración a Clinera — una sola plataforma para todo el ciclo",
    description:
      "Cambia AgendaPro / Reservo / Medilink + Vambe por Clinera. El agente IA viene en Vertex, US$ 29 por profesional al mes.",
    images: ["/images/og-banner.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.clinera.io/migracion#webpage",
      url: "https://www.clinera.io/migracion",
      name: "Migración a Clinera",
      description:
        "Migra desde AgendaPro, Reservo o Medilink + Vambe.ai a Clinera, un ecosistema único con agenda, agente IA, ficha clínica y atribución de campañas.",
      isPartOf: { "@id": "https://www.clinera.io/#website" },
      inLanguage: "es",
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.clinera.io/migracion#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "¿Tengo que parar de atender mientras me cambio?",
          acceptedAnswer: {
            "@type": "Answer",
            text:
              "No. Preparas Clinera en paralelo, sigues atendiendo con tu sistema actual y te cambias cuando estés listo.",
          },
        },
        {
          "@type": "Question",
          name: "¿Qué pasa con las citas futuras ya agendadas en AgendaPro / Reservo / Medilink?",
          acceptedAnswer: {
            "@type": "Answer",
            text:
              "Puedes cargarlas en tu agenda de Clinera antes de cambiarte. Si son muchas, solicita asistencia y vemos cómo traerlas.",
          },
        },
        {
          "@type": "Question",
          name: "¿Puedo seguir usando mi agenda actual y solo agregar Clinera?",
          acceptedAnswer: {
            "@type": "Answer",
            text:
              "Técnicamente sí, pero el agente IA solo verá la mitad del ciclo y no podrá atribuir campañas. Vas a estar pagando dos herramientas sin aprovechar ninguna al máximo. Por eso recomendamos migrar.",
          },
        },
        {
          "@type": "Question",
          name: "¿Hay costo de configuración?",
          acceptedAnswer: {
            "@type": "Answer",
            text:
              "No. Pagas solo la mensualidad de tu plan, y el plan Gratis no vence. Vertex incluye onboarding con un ejecutivo, y en clínicas grandes la migración de datos es asistida.",
          },
        },
        {
          "@type": "Question",
          name: "¿Cuánto tiempo toma la migración completa?",
          acceptedAnswer: {
            "@type": "Answer",
            text:
              "Depende de cuántos pacientes e historial traigas. Crear la cuenta e importar tu catálogo toma minutos; con mucho historial puede tomar una o dos semanas.",
          },
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: "https://www.clinera.io" },
        { "@type": "ListItem", position: 2, name: "Migración", item: "https://www.clinera.io/migracion" },
      ],
    },
  ],
};

export default function MigracionPage() {
  return (
    <>
      <NavV3 />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main>
        <MigracionV3 />
      </main>
      <FooterV3 />
    </>
  );
}
