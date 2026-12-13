import type { Metadata } from "next";
import NavV3 from "@/components/brand-v3/Nav";
import FooterV3 from "@/components/brand-v3/Footer";
import PlanesUsuario from "@/components/planes-usuario/PlanesUsuario";

// /planes2 (Ricardo, 25-nov-2026): planes por profesional, al estilo Notion. Reemplaza a Hex · Flux · Vortex · Ecosistema.
// Vista previa: /planes no cambia; no se indexa ni va al sitemap. Fuente: src/content/planes-usuario.ts.
export const metadata: Metadata = {
  title: "Planes por profesional",
  description:
    "Paga por cada profesional que atiende. La recepción no paga. El plan Gratis es para siempre, con 1 profesional.",
  robots: { index: false, follow: false },
  alternates: { canonical: "https://www.clinera.io/planes" },
};

export default function Planes2Page() {
  return (
    <>
      <NavV3 />
      {/* Sin paddingTop: NavV3 es sticky y ocupa su alto en el flujo; el 72 px de antes era aire muerto. */}
      <main style={{ background: "#fff" }}>
        <PlanesUsuario />
      </main>
      <FooterV3 />
    </>
  );
}
