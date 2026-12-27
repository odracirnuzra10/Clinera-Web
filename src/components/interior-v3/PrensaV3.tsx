"use client";

import CtaPar from "@/components/cta/CtaPar";

import Link from "next/link";
import { CnnLogo, CtaPrimary, GRAD } from "@/components/brand-v3/Brand";
import { useReveal } from "@/components/home-v3/sections";

/* ============================================================
   PRENSA — Clinera en los medios
   Hub de apariciones en prensa. Pieza destacada: entrevista CNN.
   ============================================================ */

type PressItem = {
  id: string;
  outlet: string;
  outletColor: string;
  date: string;
  title: string;
  description: string;
  vimeoId: string;
  ratio: number; // padding-top % para el wrapper responsive
};

const FEATURED: PressItem = {
  id: "cnn-entrevista",
  outlet: "CNN",
  outletColor: "#F23A30",
  date: "Junio 2026",
  title: "Un gran paso para Clinera.",
  description:
    "Ricardo Oyarzún, fundador de Clinera, fue entrevistado por CNN sobre cómo la inteligencia artificial está transformando la atención de las clínicas en LATAM: agendamiento por WhatsApp 24/7, reducción de no-shows y un empleado digital que nunca descansa. Un reconocimiento que confirma hacia dónde vamos.",
  vimeoId: "1205127087",
  ratio: 56.25,
};

type Clip = { title: string; vimeoId: string };

const CLIPS: Clip[] = [
  { title: "¿Qué ofrece Clinera?", vimeoId: "1205132765" },
  { title: "Integración total con la operación de la clínica", vimeoId: "1205136502" },
  { title: "Un flujo conversacional que se siente humano", vimeoId: "1205138381" },
];

export default function PrensaV3() {
  useReveal();
  return (
    <>
      <style jsx global>{`
        .reveal {
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .reveal.in {
          opacity: 1;
          transform: none;
        }
        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0ms !important;
            transition-duration: 0ms !important;
          }
        }
        .prensa-clips-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        @media (max-width: 900px) {
          .prensa-clips-grid {
            grid-template-columns: 1fr;
            gap: 20px;
            max-width: 460px;
            margin-left: auto;
            margin-right: auto;
          }
        }
        @media (max-width: 720px) {
          main > section {
            padding-left: 24px !important;
            padding-right: 24px !important;
          }
          .prensa-hero-title {
            font-size: 38px !important;
          }
        }
      `}</style>

      <PrensaHero />
      <FeaturedVideo item={FEATURED} />
      <Clips items={CLIPS} />
      <MasEnCamino />
      <PrensaCta />
    </>
  );
}

/* ---------- Hero ---------- */
function PrensaHero() {
  return (
    <section
      style={{
        padding: "84px 80px 40px",
        background: "#fff",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <div
          className="reveal"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            fontSize: 11,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#6B7280",
            marginBottom: 26,
          }}
        >
          <span
            style={{
              width: 24,
              height: 1,
              background: "linear-gradient(90deg,#3B82F6,#D946EF)",
            }}
          />
          Prensa
          <span
            style={{
              width: 24,
              height: 1,
              background: "linear-gradient(90deg,#D946EF,#3B82F6)",
            }}
          />
        </div>

        <h1
          className="reveal prensa-hero-title"
          style={{
            fontFamily: "Inter",
            fontSize: 54,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            lineHeight: 1.04,
            margin: "0 0 20px",
            color: "#0A0A0A",
          }}
        >
          Clinera en la{" "}
          <span
            style={{
              background: GRAD,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            prensa
          </span>
          .
        </h1>

        <p
          className="reveal"
          style={{
            fontFamily: "Inter",
            fontSize: 18,
            lineHeight: 1.6,
            color: "#4B5563",
            margin: "0 auto",
            maxWidth: 560,
          }}
        >
          Lo que dicen los medios sobre cómo Clinera está cambiando la forma en
          que operan las clínicas en LATAM.
        </p>
      </div>
    </section>
  );
}

/* ---------- Video destacado ---------- */
function FeaturedVideo({ item }: { item: PressItem }) {
  return (
    <section style={{ padding: "32px 80px 56px", background: "#fff" }}>
      <div className="reveal" style={{ maxWidth: 920, margin: "0 auto" }}>
        {/* meta línea: outlet + fecha */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            marginBottom: 22,
          }}
        >
          <CnnLogo height={30} color={item.outletColor} />
          <span
            style={{
              width: 1,
              height: 20,
              background: "#E5E7EB",
              display: "inline-block",
            }}
          />
          <span
            style={{
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 11.5,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#9CA3AF",
            }}
          >
            {item.date}
          </span>
        </div>

        {/* player */}
        <div
          style={{
            borderRadius: 20,
            overflow: "hidden",
            border: "1px solid rgba(0,0,0,.08)",
            boxShadow: "0 40px 90px -28px rgba(0,0,0,.35)",
            background: "#000",
          }}
        >
          <div style={{ padding: `${item.ratio}% 0 0 0`, position: "relative" }}>
            <iframe
              src={`https://player.vimeo.com/video/${item.vimeoId}?badge=0&autopause=0&player_id=0&app_id=58479`}
              allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              loading="lazy"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                border: 0,
              }}
              title={`${item.outlet} — ${item.title}`}
            />
          </div>
        </div>

        {/* link a la emisión original (prueba de autenticidad) */}
        <div style={{ textAlign: "center", marginTop: 16 }}>
          <a
            href="https://www.youtube.com/watch?v=Gskr4kELyx4"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 11.5,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: "#9CA3AF",
              textDecoration: "none",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#FF0000" aria-hidden>
              <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6Z" />
            </svg>
            Ver emisión original en YouTube ↗
          </a>
        </div>

        {/* contexto */}
        <div style={{ maxWidth: 680, margin: "26px auto 0", textAlign: "center" }}>
          <h2
            style={{
              fontFamily: "Inter",
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              lineHeight: 1.15,
              margin: "0 0 14px",
              color: "#0A0A0A",
            }}
          >
            {item.title}
          </h2>
          <p
            style={{
              fontFamily: "Inter",
              fontSize: 16.5,
              lineHeight: 1.65,
              color: "#4B5563",
              margin: 0,
            }}
          >
            {item.description}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Cortos / momentos destacados ---------- */
function Clips({ items }: { items: Clip[] }) {
  return (
    <section style={{ padding: "8px 80px 56px", background: "#fff" }}>
      <div style={{ maxWidth: 1080, margin: "0 auto" }}>
        <div
          className="reveal"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            fontSize: 11,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "#9CA3AF",
            marginBottom: 28,
          }}
        >
          <span style={{ width: 22, height: 1, background: "#E5E7EB" }} />
          Momentos de la entrevista
          <span style={{ width: 22, height: 1, background: "#E5E7EB" }} />
        </div>

        <div className="prensa-clips-grid">
          {items.map((clip) => (
            <div key={clip.vimeoId} className="reveal">
              <div
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  border: "1px solid rgba(0,0,0,.08)",
                  boxShadow: "0 24px 50px -28px rgba(0,0,0,.28)",
                  background: "#000",
                }}
              >
                <div style={{ padding: "56.25% 0 0 0", position: "relative" }}>
                  <iframe
                    src={`https://player.vimeo.com/video/${clip.vimeoId}?badge=0&autopause=0&player_id=0&app_id=58479`}
                    allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    loading="lazy"
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      border: 0,
                    }}
                    title={clip.title}
                  />
                </div>
              </div>
              <p
                style={{
                  fontFamily: "Inter",
                  fontSize: 15,
                  fontWeight: 600,
                  letterSpacing: "-0.01em",
                  lineHeight: 1.4,
                  color: "#0A0A0A",
                  margin: "14px 2px 0",
                }}
              >
                {clip.title}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Más en camino ---------- */
function MasEnCamino() {
  return (
    <section style={{ padding: "8px 80px 72px", background: "#fff" }}>
      <div
        className="reveal"
        style={{
          maxWidth: 920,
          margin: "0 auto",
          border: "1px dashed #D1D5DB",
          borderRadius: 18,
          padding: "30px 28px",
          textAlign: "center",
          background: "#FAFAFA",
        }}
      >
        <div
          style={{
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            fontSize: 11,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#10B981",
            marginBottom: 10,
          }}
        >
          Próximamente
        </div>
        <p
          style={{
            fontFamily: "Inter",
            fontSize: 16,
            lineHeight: 1.6,
            color: "#4B5563",
            margin: 0,
          }}
        >
          Estamos sumando más apariciones en medios. Pronto verás aquí nuevas
          entrevistas y reportajes sobre Clinera.
        </p>
      </div>
    </section>
  );
}

/* ---------- CTA ---------- */
function PrensaCta() {
  return (
    <section style={{ padding: "0 80px 96px", background: "#fff" }}>
      <div
        className="reveal"
        style={{
          maxWidth: 920,
          margin: "0 auto",
          position: "relative",
          overflow: "hidden",
          borderRadius: 24,
          background: "#0A0A0F",
          color: "#fff",
          padding: "52px 48px",
          textAlign: "center",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 60% 80% at 80% 0%, rgba(217,70,239,.22) 0%, transparent 70%),radial-gradient(ellipse 55% 65% at 10% 100%, rgba(59,130,246,.18) 0%, transparent 65%)",
            pointerEvents: "none",
          }}
        />
        <div style={{ position: "relative" }}>
          <h2
            style={{ color: "#fff",
              fontFamily: "Inter",
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              lineHeight: 1.12,
              margin: "0 0 14px",
            }}
          >
            ¿Quieres ver Clinera en acción?
          </h2>
          <p
            style={{
              fontFamily: "Inter",
              fontSize: 16.5,
              lineHeight: 1.6,
              color: "rgba(255,255,255,.72)",
              margin: "0 auto 26px",
              maxWidth: 460,
            }}
          >
            Crea tu cuenta gratis y mira cómo un empleado digital
            atiende, agenda y cobra por WhatsApp 24/7.
          </p>
          <div
            style={{
              display: "flex",
              gap: 12,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            {/* Ricardo, 4-nov-2026: los dos CTA del sitio. */}
            <CtaPar oscuro centrado />
          </div>
        </div>
      </div>
    </section>
  );
}
