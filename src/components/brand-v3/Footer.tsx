"use client";

import Link from "next/link";
import { useState } from "react";
import CtaPar from "@/components/cta/CtaPar";
import { Wordmark } from "./Brand";
import "./Footer.css";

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

const externo = (href: string) => href.startsWith("http") || href.endsWith(".txt");

/** Pie del sitio. En el celular cada grupo se abre con un toque; los enlaces van siempre en el HTML. */
export default function FooterV3() {
  const [abierto, setAbierto] = useState<number | null>(null);

  return (
    <footer className="footer-v3">
      {/* Ricardo, 4-nov-2026: sin el flotante «Ver demo»; el sitio invita a dos acciones, las del par. */}
      <div className="footer-v3-grid">
        <div className="footer-v3-marca">
          <Wordmark size={22} />
          <p className="footer-v3-frase">
            Metodología PMFC: propuesta de valor, marketing, framework comercial y Clinera, el software con IA. Para clínicas que quieren más rentabilidad, no solo más pacientes.
          </p>
          <div className="footer-v3-cta">
            <CtaPar tam="sm" apilado />
          </div>
          <p className="footer-v3-dato">
            <span className="live-dot" aria-hidden="true" />
            +1.500 clínicas en 10 años
          </p>
        </div>

        {cols.map((c, i) => (
          <div key={c.t} className="footer-v3-col" data-abierto={abierto === i || undefined}>
            <p className="footer-v3-tit">{c.t}</p>
            <button
              type="button"
              className="footer-v3-abre"
              aria-expanded={abierto === i}
              aria-controls={`pie-${i}`}
              onClick={() => setAbierto(abierto === i ? null : i)}
            >
              {c.t}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div className="footer-v3-pliegue" id={`pie-${i}`}>
              <ul>
                {c.l.map(([label, href, destacado]) => (
                  <li key={label}>
                    {externo(href) ? (
                      <a href={href} className="footer-v3-link">{label}</a>
                    ) : (
                      <Link href={href} className="footer-v3-link" data-destacado={destacado || undefined}>{label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <div className="footer-v3-legal">
        <p>
          © 2026 Clinera SpA ·{" "}
          <a href="https://oacg.cl">OACG Group</a>{" "}
          · Santiago, Chile · CDMX, México
        </p>
        <p className="footer-v3-leyes">
          <Link href="/terminos">Términos</Link>
          <Link href="/privacidad">Privacidad</Link>
          <Link href="/cookies">Cookies</Link>
        </p>
        <p className="footer-v3-nota">USD · WhatsApp Business API · LATAM</p>
      </div>
    </footer>
  );
}
