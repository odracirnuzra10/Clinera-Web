"use client";

import CtaPar from "@/components/cta/CtaPar";

import Link from "next/link";
import styles from "@/app/empleado-digital/empleado-digital.module.css";
import { VERTEX_IA_MODELS_PROSE } from "@/content/ia-stack";
import { CREDITOS_VERTEX, PLANES_USUARIO } from "@/content/planes-usuario";

// Cierre de /empleado-digital con los
// planes por profesional (planes-usuario.ts).
const BULLETS = [
  `${CREDITOS_VERTEX.porProfesional.toLocaleString("es-CL")} créditos de IA al mes por profesional`,
  "Agente AURA: responde por WhatsApp, Instagram y Facebook y agenda sola dentro del chat",
  `Modelos orquestadores de tools: ${VERTEX_IA_MODELS_PROSE} (Vertex AI)`,
  "Módulo clínico completo (agenda + fichas + Vault)",
  "Webhooks + API pública (integraciones a medida)",
  "Onboarding asistido por una persona",
];

const VERTEX = PLANES_USUARIO.find((p) => p.id === "vertex")!;

export default function AdvancedCTA() {
  return (
    <section className={styles.ctaSection} aria-labelledby="cta-h2">
      <div className={styles.ctaCard}>
        <span className={styles.ctaBadge}>Recomendado · {VERTEX.nombre}</span>

        <h2 id="cta-h2" className={styles.ctaH2}>
          Pon a tu clínica estética a trabajar con IA
        </h2>

        <div className={styles.ctaPriceRow}>
          <span className={styles.ctaPrice}>US$ {VERTEX.mensualUsd}</span>
          <span className={styles.ctaPriceUnit}>por profesional al mes · {VERTEX.nombre}</span>
        </div>
        <p className={styles.ctaTrust}>
          Recepción y administración no pagan. También puedes empezar con el plan Gratis, sin tarjeta.
        </p>

        <ul className={styles.ctaBullets}>
          {BULLETS.map((b) => (
            <li key={b} className={styles.ctaBullet}>
              {b}
            </li>
          ))}
        </ul>

        {/* Ricardo, 4-nov-2026: los dos CTA del sitio. */}
        <CtaPar centrado />



        <div className={styles.ctaSecondaryLinks}>
          <Link href="/planes" className={styles.ctaSecondaryLink}>
            Ver los planes →
          </Link>
        </div>
      </div>
    </section>
  );
}
