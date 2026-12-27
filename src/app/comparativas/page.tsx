import type { Metadata } from "next";
import Link from "next/link";
import NavV3 from "@/components/brand-v3/Nav";
import FooterV3 from "@/components/brand-v3/Footer";
import { allCruzadas } from "@/content/comparativas-cross";
import { PLANES_USUARIO } from "@/content/planes-usuario";
import FichaClineraBloque from "@/components/ficha/FichaClineraBloque";

/** Precio público más bajo de /planes (fuente: planes-usuario.ts). */
const DESDE_USD = PLANES_USUARIO.find((p) => p.id === "lux")!.mensualUsd!;

// SEO (Ricardo, 3-dic-2026): esta es la landing «Clinera vs la competencia». Apunta a
// «agenda médica» y «sistema de agendamiento» (210 búsquedas/mes c/u en Chile) y a las
// marcas: reservo, agendapro, medilink, dentalink.
export const metadata: Metadata = {
  title: "Agenda médica y estética: Clinera vs Reservo, AgendaPro y Medilink",
  description:
    "Compara sistemas de agendamiento y agenda para clínicas estéticas en Chile: Clinera vs Reservo, AgendaPro, Medilink y Dentalink. IA en WhatsApp, ficha clínica, precios y migración.",
  alternates: { canonical: "https://www.clinera.io/comparativas" },
};

/** Resumen de las comparativas directas. Cada celda sale de la tabla de su comparativa
 *  (src/app/comparativas/[slug]/page.tsx, materiales públicos revisados en abril 2026). */
const RESUMEN_COLUMNAS = ["Clinera", "Reservo", "AgendaPro", "Medilink", "Dentalink"] as const;
const RESUMEN_FILAS: { fila: string; valores: readonly string[] }[] = [
  {
    fila: "Agente IA que responde y agenda por WhatsApp",
    valores: ["Sí, en producción", "No", "Parcial (Julia, WhatsApp no documentado)", "Anunciado, no generalizado", "Sí"],
  },
  { fila: "Agenda multi-profesional y reserva online", valores: ["Sí", "Sí", "Sí", "Sí", "Sí"] },
  { fila: "Ficha clínica digital", valores: ["Sí, 100% personalizable", "Sí", "Sí", "Sí", "Sí (foco dental)"] },
  { fila: "Precios publicados en la web", valores: ["Sí", "No", "Parcial", "No", "No"] },
  { fila: "Plan desde", valores: [`Gratis; pagado, US$ ${DESDE_USD} por profesional`, "Cotización", "USD 19/usuario", "Cotización", "Cotización"] },
];

const FAQ_HUB = [
  {
    q: "¿Cuál es el mejor sistema de agendamiento para una clínica en Chile?",
    a: "Depende de lo que te frena hoy. Si pierdes pacientes porque nadie contesta el WhatsApp a tiempo, Clinera agenda sola por WhatsApp 24/7. Si tu clínica es 100% dental, Dentalink tiene más profundidad en odontograma; si mezclas spa o peluquería, AgendaPro cubre esos rubros. Cada comparativa explica cuándo conviene cada uno.",
  },
  {
    q: "¿Qué es una agenda médica online?",
    a: "Es el sistema donde la clínica organiza las horas de cada profesional y donde el paciente reserva sin llamar. Una agenda médica completa suma recordatorios, confirmación de citas, ficha clínica y cobros en el mismo lugar.",
  },
  {
    q: "¿Clinera se conecta con Reservo, AgendaPro o Medilink?",
    a: "No. Clinera opera sobre su propia agenda, ficha clínica y pagos, e importas tus pacientes y tratamientos desde una planilla. Para conectar otras herramientas tiene Webhooks y API pública (n8n, Make, Zapier).",
  },
];

const faqHubLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_HUB.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Inicio", item: "https://www.clinera.io/" },
    { "@type": "ListItem", position: 2, name: "Comparativas", item: "https://www.clinera.io/comparativas" },
  ],
};

const items = [
  {
    slug: "reservo",
    competitor: "Reservo",
    headline: "¿Reservo o Clinera?",
    bullets: [
      "Reservo: fuerte en ficha clínica y agendamiento manual clásico, 500+ clínicas en Chile.",
      "Clinera: IA conversacional (AURA) que responde WhatsApp 24/7 con memoria contextual.",
      "Precios públicos vs cotización privada de Reservo.",
    ],
  },
  {
    slug: "agendapro",
    competitor: "AgendaPro",
    headline: "¿AgendaPro o Clinera?",
    bullets: [
      "AgendaPro: la más grande en LATAM (20.000+ negocios), horizontal (salud + spa + gym).",
      "Clinera: 100% clínica, IA con LangChain + MCP, memoria contextual real.",
      `Plan Gratis y planes desde US$ ${DESDE_USD} por profesional al mes vs USD 19/usuario de AgendaPro.`,
    ],
  },
  {
    slug: "medilink",
    competitor: "Medilink",
    headline: "¿Medilink o Clinera?",
    bullets: [
      "Medilink: Contact Center IA que cubre llamadas + WhatsApp, fuerte en ficha clínica.",
      "Clinera: WhatsApp IA con memoria contextual, MCP, precios públicos y prueba instantánea.",
      "Ambos referentes IA — la diferencia está en canal (voz vs chat) y transparencia comercial.",
    ],
  },
  {
    slug: "manual",
    competitor: "hacerlo manual",
    headline: "¿Seguir manual o Clinera?",
    bullets: [
      "Manual: 2-4h diarias de recepción, 30% no-shows y 40-60% de mensajes fuera de horario sin responder.",
      "Clinera: AURA contesta 24/7 y reduce no-shows a 5-10%.",
      `Payback en semanas: recuperas ~USD 2.000/mes en no-shows evitados, con planes desde US$ ${DESDE_USD} por profesional al mes.`,
    ],
  },
  {
    slug: "dentalink",
    competitor: "Dentalink",
    headline: "¿Dentalink o Clinera?",
    bullets: [
      "Dentalink: líder dental LATAM (15.000+ clientes), 100% odontología con odontograma + ortodoncia + IA dental.",
      "Clinera: para clínicas estéticas, AURA WhatsApp 24/7 sobre su propia agenda y ficha; importas tus pacientes y tratamientos desde una planilla.",
      "Si tu clínica también atiende otra vertical, Clinera la cubre sin pagar dos sistemas.",
    ],
  },
  {
    slug: "sacmed",
    competitor: "Sacmed",
    headline: "¿Sacmed o Clinera?",
    bullets: [
      "Sacmed: chileno, telemedicina certificada por Fonasa con receta QR, desde $26.000 CLP/mes.",
      "Clinera: AURA WhatsApp 24/7 con memoria contextual, atribución Meta/Google, cobertura LATAM.",
      "Combinable: Sacmed para telemedicina Fonasa + Clinera para WhatsApp y marketing.",
    ],
  },
];

export default function ComparativasHub() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqHubLd) }}
      />
      <NavV3 />
      <main>
        <section className="hero-v2">
          <div className="hero-v2__halo" aria-hidden />
          <div className="container" style={{ position: "relative", zIndex: 1 }}>
            <div style={{ maxWidth: 780, margin: "0 auto", textAlign: "center" }}>
              <span className="hero-v2__eyebrow" style={{ background: "rgba(0,159,227,0.08)", borderColor: "rgba(0,159,227,0.2)", color: "var(--brand-cyan)" }}>
                COMPARATIVAS · 2026
              </span>
              <h1 className="hero-v2__title" style={{ fontSize: "clamp(2rem, 5vw, 3rem)" }}>
                Agenda y ficha para clínicas estéticas:{" "}
                <span className="gt">Clinera vs Reservo, AgendaPro y Medilink</span>
              </h1>
              <p className="hero-v2__sub" style={{ margin: "0 auto" }}>
                Clinera es un sistema para clínicas estéticas con agenda,
                ficha clínica personalizable y un agente de IA que
                responde y agenda por WhatsApp 24/7. Aquí lo comparamos con
                Reservo, AgendaPro, Medilink y Dentalink: qué hace cada uno,
                cuánto cuesta y cuándo conviene cada uno.
              </p>
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: 24,
              }}
            >
              {items.map((item) => (
                <article
                  key={item.slug}
                  style={{
                    background: "#fff",
                    border: "1px solid var(--divider-subtle)",
                    borderRadius: 16,
                    padding: 32,
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                    transition: "border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-tech)",
                      fontSize: "0.72rem",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--brand-cyan)",
                    }}
                  >
                    Clinera vs {item.competitor}
                  </div>
                  <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--ink-primary)", margin: 0 }}>
                    {item.headline}
                  </h2>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                    {item.bullets.map((b) => (
                      <li
                        key={b}
                        style={{
                          fontSize: "0.95rem",
                          color: "var(--ink-secondary)",
                          paddingLeft: 18,
                          position: "relative",
                          lineHeight: 1.5,
                        }}
                      >
                        <span
                          style={{
                            position: "absolute",
                            left: 0,
                            top: 8,
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background: "linear-gradient(135deg,#009FE3,#C850C0)",
                          }}
                        />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/comparativas/${item.slug}`}
                    style={{
                      marginTop: "auto",
                      color: "var(--brand-cyan)",
                      fontWeight: 600,
                      fontSize: "0.95rem",
                    }}
                  >
                    Ver comparativa completa →
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Resumen comparativo (Ricardo, 3-dic-2026) */}
        <section className="section" style={{ paddingTop: 0 }} id="resumen">
          <div className="container">
            <div style={{ maxWidth: 1100, margin: "0 auto" }}>
              <h2 style={{ fontSize: "1.7rem", margin: "0 0 8px", color: "var(--ink-primary)" }}>
                Resumen: qué trae cada agenda
              </h2>
              <p style={{ fontSize: "0.95rem", color: "var(--ink-secondary)", margin: "0 0 20px", maxWidth: 760 }}>
                Según los materiales públicos de cada empresa, revisados para cada comparativa (abril 2026).
                El detalle y las fuentes están en cada comparativa.
              </p>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem", minWidth: 720 }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", padding: "12px", borderBottom: "1px solid var(--divider-subtle)" }} />
                      {RESUMEN_COLUMNAS.map((c) => (
                        <th
                          key={c}
                          scope="col"
                          style={{
                            textAlign: "left",
                            padding: "12px",
                            borderBottom: "1px solid var(--divider-subtle)",
                            color: "var(--ink-primary)",
                          }}
                        >
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {RESUMEN_FILAS.map((r) => (
                      <tr key={r.fila}>
                        <th
                          scope="row"
                          style={{
                            textAlign: "left",
                            padding: "12px",
                            borderBottom: "1px solid var(--divider-subtle)",
                            color: "var(--ink-primary)",
                            fontWeight: 600,
                          }}
                        >
                          {r.fila}
                        </th>
                        {r.valores.map((v, i) => (
                          <td
                            key={RESUMEN_COLUMNAS[i]}
                            style={{
                              padding: "12px",
                              borderBottom: "1px solid var(--divider-subtle)",
                              color: i === 0 ? "var(--ink-primary)" : "var(--ink-secondary)",
                              fontWeight: i === 0 ? 600 : 400,
                            }}
                          >
                            {v}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <FichaClineraBloque />

        <section className="section" style={{ paddingTop: 20 }} id="preguntas">
          <div className="container">
            <div style={{ maxWidth: 820, margin: "0 auto" }}>
              <h2 style={{ fontSize: "1.6rem", marginBottom: 20, color: "var(--ink-primary)" }}>
                Preguntas frecuentes
              </h2>
              {FAQ_HUB.map((f) => (
                <details
                  key={f.q}
                  style={{ borderBottom: "1px solid var(--divider-subtle)", padding: "16px 0" }}
                >
                  <summary style={{ cursor: "pointer", fontWeight: 600, color: "var(--ink-primary)" }}>{f.q}</summary>
                  <p style={{ marginTop: 10, lineHeight: 1.6, color: "var(--ink-secondary)" }}>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Rankings por país — mejor software para clínicas */}
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div style={{ maxWidth: 1100, margin: "0 auto" }}>
              <div style={{ marginBottom: 28 }}>
                <span
                  style={{
                    fontFamily: "var(--font-tech)",
                    fontSize: "0.72rem",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "var(--ink-tertiary)",
                  }}
                >
                  MEJOR SOFTWARE PARA CLÍNICAS
                </span>
                <h2
                  style={{
                    fontSize: "1.7rem",
                    margin: "8px 0 8px",
                    color: "var(--ink-primary)",
                  }}
                >
                  Rankings honestos por país
                </h2>
                <p
                  style={{
                    fontSize: "1rem",
                    color: "var(--ink-secondary)",
                    margin: 0,
                    maxWidth: 720,
                  }}
                >
                  Comparativas con fortalezas y debilidades reales de cada
                  competidor — LATAM, Chile, México y Colombia.
                </p>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 14,
                }}
              >
                {[
                  { href: "/mejor-software-clinicas", label: "LATAM", desc: "Ranking regional completo" },
                  { href: "/mejor-software-clinicas/chile", label: "Chile", desc: "Ley 21.719, SII, datos en Chile" },
                  { href: "/mejor-software-clinicas/mexico", label: "México", desc: "NOM-024, CFDI, WhatsApp" },
                  { href: "/mejor-software-clinicas/colombia", label: "Colombia", desc: "RIPS, DIAN, habeas data" },
                  { href: "/mejor-software-clinicas/peru", label: "Perú", desc: "SUNAT, Ley 29733, historia clínica" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    style={{
                      display: "block",
                      background: "#fff",
                      border: "1px solid var(--divider-subtle)",
                      borderRadius: 14,
                      padding: "20px 22px",
                      textDecoration: "none",
                      color: "inherit",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "var(--font-tech)",
                        fontSize: "0.7rem",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        color: "var(--ink-tertiary)",
                        marginBottom: 6,
                      }}
                    >
                      Ranking 2026
                    </div>
                    <h3
                      style={{
                        fontSize: "1.05rem",
                        fontWeight: 700,
                        letterSpacing: "-0.015em",
                        color: "var(--ink-primary)",
                        margin: "0 0 8px",
                        lineHeight: 1.25,
                      }}
                    >
                      Mejor software — {item.label}
                    </h3>
                    <p
                      style={{
                        fontSize: "0.9rem",
                        color: "var(--ink-secondary)",
                        margin: 0,
                        lineHeight: 1.45,
                      }}
                    >
                      {item.desc}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Otras comparativas útiles — cruzadas */}
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div style={{ maxWidth: 1100, margin: "0 auto" }}>
              <div style={{ marginBottom: 28 }}>
                <span
                  style={{
                    fontFamily: "var(--font-tech)",
                    fontSize: "0.72rem",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "var(--ink-tertiary)",
                  }}
                >
                  COMPARATIVAS CRUZADAS
                </span>
                <h2
                  style={{
                    fontSize: "1.7rem",
                    margin: "8px 0 8px",
                    color: "var(--ink-primary)",
                  }}
                >
                  Otras comparativas útiles
                </h2>
                <p
                  style={{
                    fontSize: "1rem",
                    color: "var(--ink-secondary)",
                    margin: 0,
                    maxWidth: 720,
                  }}
                >
                  Si ya estás comparando entre dos alternativas que no incluyen
                  a Clinera, dejamos el análisis honesto y agregamos a Clinera
                  como tercera opción.
                </p>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(280px, 1fr))",
                  gap: 14,
                }}
              >
                {allCruzadas.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/comparativas/${c.slug}`}
                    style={{
                      display: "block",
                      background: "#fff",
                      border: "1px solid var(--divider-subtle)",
                      borderRadius: 14,
                      padding: "20px 22px",
                      textDecoration: "none",
                      color: "inherit",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "var(--font-tech)",
                        fontSize: "0.7rem",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        color: "var(--ink-tertiary)",
                        marginBottom: 6,
                      }}
                    >
                      {c.competitorA.name} vs {c.competitorB.name}
                    </div>
                    <h3
                      style={{
                        fontSize: "1.05rem",
                        fontWeight: 700,
                        letterSpacing: "-0.015em",
                        color: "var(--ink-primary)",
                        margin: "0 0 8px",
                        lineHeight: 1.25,
                      }}
                    >
                      {c.h1}
                    </h3>
                    <span
                      style={{
                        color: "var(--brand-cyan)",
                        fontWeight: 600,
                        fontSize: "0.9rem",
                      }}
                    >
                      Ver comparativa →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <FooterV3 />
    </>
  );
}
