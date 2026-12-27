import type { Metadata } from "next";
import CrearCuenta from "@/components/crear-cuenta/CrearCuenta";
import { VIEWPORT_MARCO } from "@/components/marco/viewport";

// Registro paso a paso y página de llegada de sus anuncios (Ricardo, 24-dic-2026). Fuera de buscadores: los precios y las
// preguntas indexables viven en /planes.
export const viewport = VIEWPORT_MARCO;

export const metadata: Metadata = {
  title: "Crea tu cuenta gratis",
  description: "Dinos el sitio de tu clínica estética, mira cómo te ayuda Clinera y crea tu cuenta gratis. Sin tarjeta y sin reunión.",
  alternates: { canonical: "https://www.clinera.io/planes" },
  robots: { index: false, follow: true },
};

export default function CrearCuentaPage() {
  return <CrearCuenta />;
}
