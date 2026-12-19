"use client";

import Link from "next/link";
import CtaPar from "@/components/cta/CtaPar";
import { Wordmark } from "./Brand";

type Col = { t: string; l: Array<[string, string, boolean?]> };

const cols: Col[] = [
  {
    t: "Producto",
    l: [
      ["Software médico", "/software-medico"],
      ["Software dental", "/software-dental"],
      ["Software estético", "/software-estetica"],
      ["Software para clínicas", "/software-para-clinicas"],
      ["Agendamiento por WhatsApp", "/agendamiento-whatsapp-ia"],
      ["Software", "/funciones"],
      ["Planes", "/planes"],
      ["App móvil", "/app"],
      ["Partners", "/partners"],
      ["Convenio doctores", "/convenio-doctores"],
      ["Integraciones", "/blog/clinera-api-webhooks-n8n-make-zapier"],
    ],
  },
  {
    t: "Recursos",
    l: [
      ["Estudio de efectividad", "/efectividad"],
      ["Equipo", "/equipo"],
      ["Caso Método Hebe", "/casos/metodo-hebe"],
      ["Caso Protocolo Lumina", "/casos/protocolo-lumina"],
      ["Caso Katherine Meza", "/casos/katherine-meza"],
      ["Estudio de confianza", "/blog/estudio-ia-respuesta-humana-confianza-pacientes"],
      ["Novedades Clinera", "/novedades"],
      ["Clinera Podcast", "/podcast"],
    ],
  },
  {
    t: "Soporte",
    l: [
      ["Centro de ayuda", "/ayuda"],
      ["Migrar a Clinera", "/migracion"],
      ["Solicita asistencia", "https://wa.me/56985581524?text=necesito%20asistencia"],
      // Ricardo, 20-oct-2026: se veían cruzados. /seguridad es la Ley 21.719 (datos
      // personales); /ley20584 es la seguridad de la ficha clínica (Ley 20.584).
      ["Ley 21.719 de datos personales", "/seguridad"],
      ["Ficha clínica y Ley 20.584", "/ley20584"],
      ["Normativa y acreditación", "/acreditacion"],
    ],
  },
  {
    t: "Comparativas",
    l: [
      ["Clinera vs Reservo", "/comparativas/reservo"],
      ["Clinera vs AgendaPro", "/comparativas/agendapro"],
      ["Clinera vs Medilink", "/comparativas/medilink"],
      ["Clinera vs Manual", "/comparativas/manual"],
      ["Ver todas →", "/comparativas", true],
    ],
  },
  {
    t: "Recursos LLM",
    l: [
      ["llms.txt", "/llms.txt"],
      ["llms-full.txt", "/llms-full.txt"],
      ["Robots.txt", "/robots.txt"],
    ],
  },
];

export default function FooterV3() {
  const linkEl = (label: string, href: string, highlight = false) => {
    const style = {
      fontFamily: "Inter",
      fontSize: 14,
      color: highlight ? "#2563EB" : "#0A0A0A",
      textDecoration: "none",
    } as const;
    const external =
      href.startsWith("http") || href.startsWith("mailto:") || href.endsWith(".txt");
    if (external) {
      return (
        <a key={label} href={href} style={style} className="footer-v3-link">
          {label}
        </a>
      );
    }
    return (
      <Link key={label} href={href} style={style} className="footer-v3-link">
        {label}
      </Link>
    );
  };

  return (
    <footer
      style={{
        background: "#FAFAFA",
        // Mismo margen lateral que el menú (Ricardo, 19-dic-2026): el pie y el menú miden 1200 px de contenido.
        padding: "72px 40px 32px",
        borderTop: "1px solid #F0F0F0",
      }}
    >
      {/* Ricardo, 4-nov-2026: sin el flotante «Ver demo»; el sitio invita a dos acciones, las del par. */}
      <div
        className="footer-v3-grid"
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1.6fr repeat(5, 1fr)",
          gap: 32,
        }}
      >
        <div>
          <Wordmark size={22} />
          <div
            style={{
              fontFamily: "Inter",
              fontSize: 14,
              color: "#4B5563",
              lineHeight: 1.55,
              maxWidth: 300,
              marginTop: 14,
            }}
          >
            Metodología PMFC: propuesta de valor, marketing, framework comercial y Clinera, el software con IA. Para clínicas que quieren más rentabilidad, no solo más pacientes.
          </div>
          <CtaPar tam="sm" apilado style={{ marginTop: 18, maxWidth: 260 }} />
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              marginTop: 18,
              background: "#ECFDF5",
              border: "1px solid #A7F3D0",
              padding: "6px 12px",
              borderRadius: 999,
            }}
          >
            <span
              className="live-dot"
              style={{
                display: "inline-block",
                width: 8,
                height: 8,
                borderRadius: 999,
                background: "#10B981",
              }}
            />
            <span
              style={{
                fontFamily: "Inter",
                fontSize: 13,
                color: "#065F46",
                fontWeight: 500,
              }}
            >
              +1.500 clínicas en 10 años
            </span>
          </div>
        </div>

        {cols.map((c) => (
          <div key={c.t}>
            <div
              style={{
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                fontSize: 11,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "#6B7280",
                fontWeight: 500,
                marginBottom: 16,
              }}
            >
              {c.t}
              {c.t === "Recursos LLM" && (
                <span style={{ marginLeft: 6, color: "#7C3AED" }}>✦</span>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {c.l.map(([label, href, highlight]) => linkEl(label, href, !!highlight))}
            </div>
          </div>
        ))}
      </div>

      <div
        className="footer-v3-legal"
        style={{
          maxWidth: 1200,
          margin: "56px auto 0",
          paddingTop: 24,
          borderTop: "1px solid #E5E7EB",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          fontFamily: "Inter",
          fontSize: 13,
          color: "#6B7280",
        }}
      >
        <div>
          © 2026 Clinera SpA ·{" "}
          <a href="https://oacg.cl" style={{ color: "inherit" }}>
            OACG Group
          </a>{" "}
          · Santiago, Chile · CDMX, México ·{" "}
          <Link href="/terminos" style={{ color: "inherit" }}>
            Términos
          </Link>{" "}
          ·{" "}
          <Link href="/privacidad" style={{ color: "inherit" }}>
            Privacidad
          </Link>{" "}
          ·{" "}
          <Link href="/cookies" style={{ color: "inherit" }}>
            Cookies
          </Link>
        </div>
        <div
          style={{
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            fontSize: 11,
          }}
        >
          USD · WhatsApp Business API · LATAM
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          :global(.footer-v3-grid) {
            grid-template-columns: 1fr 1fr !important;
            gap: 32px !important;
          }
          :global(.footer-v3-grid > div:first-child) {
            grid-column: 1 / -1;
          }
        }
        :global(.footer-v3-link:hover) { text-decoration: underline !important; text-underline-offset: 3px; }
        @media (max-width: 720px) {
          :global(footer) { padding-left: 20px !important; padding-right: 20px !important; }
          /* En el celular cada link del pie mide al menos 32 px de alto: con 14 px de letra eran blancos de ~19 px. */
          :global(.footer-v3-link) { display: inline-block; padding: 6px 0; }
        }
        @media (max-width: 520px) {
          :global(.footer-v3-grid) {
            grid-template-columns: minmax(0, 1fr) !important;
            text-align: center;
          }
          :global(.footer-v3-grid > div:first-child) {
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          :global(.footer-v3-grid [data-cta-par]) {
            width: 100%;
          }
          .footer-v3-legal {
            text-align: center;
            justify-content: center !important;
          }
        }
      `}</style>
    </footer>
  );
}
