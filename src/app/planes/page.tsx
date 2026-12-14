import type { Metadata } from "next";
import NavV3 from "@/components/brand-v3/Nav";
import FooterV3 from "@/components/brand-v3/Footer";
import PlanesUsuario from "@/components/planes-usuario/PlanesUsuario";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageUpdated } from "@/components/seo/PageUpdated";
import { faqSchema, orgSchema, webPageSchema } from "@/components/seo/schemas";
import { SITE_URL } from "@/content/entidad";
import { faqPlanesUsuario, PLANES_USUARIO } from "@/content/planes-usuario";

// /planes (Ricardo, 14-dic-2026): el catálogo por profesional que estaba en /planes2.
// Gratis · Lux · Vertex · Clínicas grandes. /planes2 redirige acá. El home sigue con planes-trial.ts.
const lux = PLANES_USUARIO.find((p) => p.id === "lux")!;
const vertex = PLANES_USUARIO.find((p) => p.id === "vertex")!;
const TITLE = "Planes por profesional: Gratis, Lux y Vertex";
const DESCRIPTION = `Paga por cada profesional que atiende. La recepción no paga. El plan Gratis es para siempre, con 1 profesional. Lux US$ ${lux.mensualUsd} y Vertex US$ ${vertex.mensualUsd} por profesional al mes.`;

const planesSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE_URL}/#software`,
  offers: PLANES_USUARIO.filter((p) => p.mensualUsd !== null).map((p) => ({
    "@type": "Offer",
    name: p.nombre,
    price: String(p.mensualUsd),
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    url: `${SITE_URL}/planes`,
    description:
      p.mensualUsd === 0
        ? `${p.nombre}: gratis para siempre. ${p.bajada}`
        : `${p.nombre}: US$ ${p.mensualUsd} por profesional al mes. ${p.bajada}`,
  })),
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.clinera.io/planes" },
  openGraph: {
    url: "https://www.clinera.io/planes",
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
  },
};

export default function PlanesPage() {
  return (
    <>
      <NavV3 />
      <JsonLd
        data={[
          orgSchema,
          planesSchema,
          webPageSchema({ path: "/planes", name: TITLE, description: DESCRIPTION }),
          faqSchema(faqPlanesUsuario()),
        ]}
      />
      {/* Sin paddingTop: NavV3 es sticky y ocupa su alto en el flujo. */}
      <main style={{ background: "#fff" }}>
        <PlanesUsuario />
        <PageUpdated path="/planes" />
      </main>
      <FooterV3 />
    </>
  );
}
