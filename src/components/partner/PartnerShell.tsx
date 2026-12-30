import type { CSSProperties } from "react";
import "@/app/p/partners.css";

// JetBrains Mono sale de src/app/fonts.css (self-hosted). No usar next/font/google: baja las fuentes de Google
// al compilar y, cuando no responde, el deploy de clinera.io falla y el sitio se queda en la versión anterior.
const ESTILO = {
  minHeight: "100dvh",
  lineHeight: 1.55,
  "--font-partner-mono": "'JetBrains Mono'",
} as CSSProperties;

export function PartnerShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="partner-page" style={ESTILO}>
      {children}
    </div>
  );
}
