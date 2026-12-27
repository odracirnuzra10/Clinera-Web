import type { Metadata } from "next";
import NavV3 from "@/components/brand-v3/Nav";
import FooterV3 from "@/components/brand-v3/Footer";
import FuncionesV3 from "@/components/interior-v3/FuncionesV3";

export const metadata: Metadata = {
  title: "Agenda, fichas y WhatsApp con IA para clínicas estéticas",
  description:
    "Organiza las citas, fichas y mensajes de tu clínica estética con Clinera. Prueba gratis sin tarjeta para un profesional. Con Vertex, AURA responde y agenda por WhatsApp.",
  alternates: { canonical: "https://www.clinera.io/funciones" },
  openGraph: { url: "https://www.clinera.io/funciones" },
};

export default function FuncionesPage() {
  return (
    <>
      <NavV3 />
      <main>
        <FuncionesV3 />
      </main>
      <FooterV3 />
    </>
  );
}
