import type { Metadata } from "next";
import GuiaWhatsApp from "@/components/guia-whatsapp/GuiaWhatsApp";

// Guía corta del Facebook que se necesita para conectar WhatsApp (Ricardo, 25-dic-2026). Se llega desde /crear-cuenta y
// desde el correo a quien no ha conectado: fuera de buscadores.
export const metadata: Metadata = {
  title: "Antes de conectar tu WhatsApp",
  description: "Revisa en tres pantallas si tu Facebook puede conectar el WhatsApp de tu clínica a Clinera.",
  alternates: { canonical: "https://www.clinera.io/conectar-whatsapp" },
  robots: { index: false, follow: true },
};

export default function ConectarWhatsAppPage() {
  return <GuiaWhatsApp />;
}
