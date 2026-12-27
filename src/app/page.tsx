import type { Metadata } from "next";
import { preload } from "react-dom";
import NavV3 from "@/components/brand-v3/Nav";
import FooterV3 from "@/components/brand-v3/Footer";
import Portada from "@/components/portada/Portada";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  definedTermSetSchema,
  faqSchema,
  orgSchema,
  softwareSchema,
  videoObjectSchema,
  webPageSchema,
} from "@/components/seo/schemas";
import { DEMO_VIDEO } from "@/content/demo-video";
import { PageUpdated } from "@/components/seo/PageUpdated";
import { HOME_FAQ } from "@/content/home-faq";
import {
  ENTITY_PHRASE,
  HOME_META_DESCRIPTION,
  PRODUCT_NAME,
} from "@/content/entidad";
import { VIEWPORT_MARCO } from "@/components/marco/viewport";

export const viewport = VIEWPORT_MARCO;

export const metadata: Metadata = {
  title: { absolute: `${PRODUCT_NAME} | Software para clínicas estéticas` },
  description: HOME_META_DESCRIPTION,
  alternates: { canonical: "https://www.clinera.io/" },
  openGraph: {
    url: "https://www.clinera.io/",
    title: `${PRODUCT_NAME} — la IA para clínicas estéticas`,
    description: HOME_META_DESCRIPTION,
  },
};

// La letra de los títulos se pide junto con la página, para que el titular no cambie de letra a la vista.
const LETRA = "/fonts/plusjakartasans-LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yygg_vb.woff2";

export default function Home() {
  preload(LETRA, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <>
      <JsonLd
        data={[
          orgSchema,
          softwareSchema,
          webPageSchema({
            path: "/",
            name: `${PRODUCT_NAME} | Software para clínicas estéticas`,
            description: HOME_META_DESCRIPTION,
          }),
          definedTermSetSchema,
          faqSchema(HOME_FAQ),
          videoObjectSchema({
            name: DEMO_VIDEO.title,
            description: HOME_META_DESCRIPTION,
            thumbnailUrl: "https://www.clinera.io/og-demo.png",
            uploadDate: "2026-05-01",
            embedUrl: DEMO_VIDEO.embedUrl,
          }),
        ]}
      />
      <p data-entity-phrase className="sr-only">
        {ENTITY_PHRASE}
      </p>
      <NavV3 simple />
      <main id="contenido" style={{ background: "#fff" }}>
        <Portada />
        <PageUpdated path="/" />
      </main>
      <FooterV3 />
    </>
  );
}
