"use client";

import Image from "next/image";
import { useState } from "react";
import CtaPar, { CtaAsistencia, CtaRegistro, estiloSecundario } from "@/components/cta/CtaPar";
import { CLINICAS_LOGOS, CLINICAS_LOGOS_TITULO } from "@/content/clinicas-logos";
import {
  ANUAL_DESCUENTO,
  CLINICO_TODOS,
  CREDITOS_VERTEX,
  INCLUYE_TODOS,
  PLANES_USUARIO,
  precioPorProfesional,
  textoExtraConversaciones,
  type PlanUsuario,
} from "@/content/planes-usuario";
import { etiquetaPackCreditosIA, precioPackCreditosIA, textoPackCreditosIA } from "@/content/pack-creditos-ia";
import s from "./PlanesUsuario.module.css";

// Rediseño (dic-2026): mismo contenido y mismas cifras de planes-usuario.ts; cambia la jerarquía.
// · Las tarjetas se alinean fila por fila con subgrid (regla «Tarjetas en fila: todo alineado»).
// · Solo el plan recomendado lleva el degradado; el resto va con el botón secundario.
// · Lo clínico sigue ARRIBA de las tarjetas (Ricardo, 4-dic-2026), pero como una banda compacta.

const DESCUENTO_PCT = Math.round(ANUAL_DESCUENTO * 100);
const UMBRAL_GRANDES = 15;
const CALC_MAX = 20;

function Check({ className }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={className ?? s.check}>
      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function usd(n: number): string {
  return `US$ ${n.toLocaleString("es-CL")}`;
}

function tituloSuma(p: PlanUsuario): string {
  const i = PLANES_USUARIO.findIndex((x) => x.id === p.id);
  return i === 0 ? "Incluye" : `Todo lo de ${PLANES_USUARIO[i - 1].nombre}, más`;
}

function Precio({ p, anual }: { p: PlanUsuario; anual: boolean }) {
  if (p.mensualUsd === null) {
    return (
      <div className={s.precio} data-precio>
        <span className={s.montoTexto}>A medida</span>
        <span className={s.unidad}>Cotización según volumen</span>
      </div>
    );
  }
  const valor = precioPorProfesional(p.mensualUsd, anual);
  return (
    <div className={s.precio} data-precio>
      <span className={s.montoFila}>
        <span className={s.moneda}>US$</span>
        <span className={s.monto}>{valor}</span>
      </span>
      <span className={s.unidad}>por profesional al mes</span>
    </div>
  );
}

function NotaPrecio({ p, anual }: { p: PlanUsuario; anual: boolean }) {
  if (p.mensualUsd === null) return <p className={s.nota}>Hablemos de tu clínica.</p>;
  if (p.mensualUsd === 0) return <p className={s.nota}>Gratis para siempre.</p>;
  if (anual) {
    return (
      <p className={s.nota}>
        <s>{usd(p.mensualUsd)}</s> · con pago anual
      </p>
    );
  }
  return <p className={s.nota}>Pago mensual · −{DESCUENTO_PCT}% al año</p>;
}

function CtaPlan({ p }: { p: PlanUsuario }) {
  const full = { width: "100%", justifyContent: "center" as const };
  if (p.cta === "asistencia") return <CtaAsistencia tam="md" style={full} />;
  // La cuenta que se abre es siempre la gratis. Vertex conserva el botón principal (degradado).
  const datos = { "data-plan-elegido": p.id };
  if (p.recomendado) return <CtaRegistro tam="md" texto="Empieza gratis" datos={datos} style={full} />;
  return (
    <CtaRegistro
      tam="md"
      texto="Empieza gratis"
      datos={datos}
      style={{ ...estiloSecundario("md"), ...full }}
    />
  );
}

export default function PlanesUsuario() {
  const [anual, setAnual] = useState(true);
  const [profesionales, setProfesionales] = useState(5);
  const vertex = PLANES_USUARIO.find((p) => p.id === "vertex")!;
  const lux = PLANES_USUARIO.find((p) => p.id === "lux")!;
  const unitLux = precioPorProfesional(lux.mensualUsd!, anual);
  const unitVertex = precioPorProfesional(vertex.mensualUsd!, anual);
  const totalLux = unitLux * profesionales;
  const totalVertex = unitVertex * profesionales;
  const convieneGrandes = profesionales >= UMBRAL_GRANDES;

  return (
    <div className={s.page}>
      <header className={s.hero}>
        <p className={s.kicker}>Planes · por profesional</p>
        <h1 className={s.titulo}>Paga por quien atiende. La recepción no paga.</h1>
        <p className={s.bajada}>
          Agenda, fichas clínicas y recetas en todos los planes, también en el Gratis, que es para siempre. Pagas por
          cada profesional con agenda y pasas a un plan de pago cuando necesites más.
        </p>
        <div className={s.toggle} role="group" aria-label="Forma de pago" data-toggle-anual>
          <button type="button" aria-pressed={!anual} className={!anual ? s.on : ""} onClick={() => setAnual(false)}>
            Mensual
          </button>
          <button type="button" aria-pressed={anual} className={anual ? s.on : ""} onClick={() => setAnual(true)}>
            Anual <span className={s.ahorro}>−{DESCUENTO_PCT}%</span>
          </button>
        </div>
      </header>

      <section className={s.clinico} data-clinico-todos aria-labelledby="clinico-tit">
        <div className={s.clinicoCabeza}>
          <p className={s.clinicoKicker}>Incluido en todos los planes</p>
          <h2 id="clinico-tit" className={s.clinicoTit}>
            Todo lo clínico, <span className={s.grad}>desde el plan Gratis</span>
          </h2>
        </div>
        <ul className={s.clinicoLista}>
          {CLINICO_TODOS.map((x) => (
            <li key={x}>
              <Check className={s.checkClinico} />
              {x}
            </li>
          ))}
        </ul>
        <ul className={s.incluyeLista} data-incluye-todos>
          {INCLUYE_TODOS.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </section>

      <section className={s.grid} aria-label="Planes">
        {PLANES_USUARIO.map((p) => (
          <article key={p.id} data-plan-card={p.id} className={`${s.card} ${p.recomendado ? s.recomendado : ""}`}>
            <div className={s.cardHead}>
              <h3 className={s.nombre}>{p.nombre}</h3>
              {p.recomendado && <span className={s.badge}>Recomendado</span>}
            </div>
            <p className={s.cardBajada}>{p.bajada}</p>
            <Precio p={p} anual={anual} />
            <NotaPrecio p={p} anual={anual} />
            <div className={s.cardCta}>
              <CtaPlan p={p} />
            </div>
            <p className={s.sumaTit}>{tituloSuma(p)}</p>
            <ul className={s.lista}>
              {p.suma.map((x) => (
                <li key={x}>
                  <Check />
                  {x}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
      <p className={s.piePlanes}>
        Precios en dólares, por profesional con agenda. Si ya eres cliente, mantienes tu plan y tu precio.
      </p>

      <section className={s.sumas} aria-labelledby="sumas-tit" data-adicionales>
        <h2 id="sumas-tit" className={s.sumasTit}>Puedes sumar</h2>
        <p className={s.sumasNota}>Se elige después, dentro de la plataforma.</p>
        <ul>
          <li>
            <b>{precioPackCreditosIA()}</b>
            <span>{etiquetaPackCreditosIA()}</span>
          </li>
        </ul>
      </section>

      <section className={s.logos} aria-label={CLINICAS_LOGOS_TITULO} data-clinicas-logos>
        <p className={s.logosMeta}>{CLINICAS_LOGOS_TITULO}</p>
        <ul className={s.logosGrid}>
          {CLINICAS_LOGOS.map((c) => (
            <li key={c.src}>
              <Image src={c.src} alt={c.alt} width={180} height={64} />
            </li>
          ))}
        </ul>
      </section>

      <section className={s.calc} aria-labelledby="calc-tit" data-calculadora>
        <div className={s.calcIzq}>
          <h2 id="calc-tit" className={s.secTit}>¿Cuánto pagaría tu clínica?</h2>
          <p className={s.calcTexto}>Mueve el control según los profesionales con agenda. Recepción y administración no suman.</p>
          <label className={s.calcLabel} htmlFor="calc-prof">
            Profesionales con agenda
          </label>
          <div className={s.calcN} aria-hidden="true">
            <strong data-calc-n>{profesionales}</strong>
          </div>
          <input
            id="calc-prof"
            type="range"
            min={1}
            max={CALC_MAX}
            value={profesionales}
            aria-valuetext={`${profesionales} ${profesionales === 1 ? "profesional" : "profesionales"}`}
            onChange={(e) => setProfesionales(Number(e.target.value))}
            className={s.rango}
          />
          <div className={s.rangoMarcas} aria-hidden="true">
            <span>1</span>
            <span>{CALC_MAX}</span>
          </div>
        </div>
        <div className={s.calcRes} aria-live="polite">
          <div className={s.calcTile}>
            <span className={s.calcPlan}>{lux.nombre}</span>
            <span className={s.calcMonto} data-calc-lux>{usd(totalLux)}</span>
            <span className={s.calcDetalle}>
              {profesionales} × {usd(unitLux)} · al mes{anual ? ", con pago anual" : ""}
            </span>
          </div>
          <div className={`${s.calcTile} ${s.calcTileRec}`}>
            <span className={s.calcPlan}>
              {vertex.nombre} <span className={s.calcRec}>Recomendado</span>
            </span>
            <span className={s.calcMonto} data-calc-vertex>{usd(totalVertex)}</span>
            <span className={s.calcDetalle}>
              {profesionales} × {usd(unitVertex)} · al mes{anual ? ", con pago anual" : ""}
            </span>
          </div>
          <p className={`${s.calcAviso} ${convieneGrandes ? s.calcAvisoOn : ""}`} data-calc-grandes>
            {convieneGrandes
              ? `Desde ${UMBRAL_GRANDES} profesionales conviene Clínicas grandes: precio por volumen y ejecutivo dedicado.`
              : `Desde ${UMBRAL_GRANDES} profesionales conviene Clínicas grandes.`}
          </p>
        </div>
      </section>

      <section className={s.faq} aria-labelledby="faq-tit">
        <h2 id="faq-tit" className={s.secTit}>Preguntas</h2>
        <dl className={s.faqLista}>
          <div>
            <dt>¿Quién cuenta como profesional?</dt>
            <dd>Quien tiene agenda propia y atiende pacientes. Recepción, administración y gerencia entran sin costo.</dd>
          </div>
          <div>
            <dt>¿Qué cambia entre pagar mensual o anual?</dt>
            <dd>
              Con pago anual cada profesional cuesta un {DESCUENTO_PCT}% menos al mes: {vertex.nombre} baja de{" "}
              {usd(vertex.mensualUsd!)} a {usd(precioPorProfesional(vertex.mensualUsd!, true))} y {lux.nombre} de{" "}
              {usd(lux.mensualUsd!)} a {usd(precioPorProfesional(lux.mensualUsd!, true))}.
            </dd>
          </div>
          <div>
            <dt>¿Qué pasa si se acaban los créditos de IA?</dt>
            <dd>
              En Vertex cada profesional trae {CREDITOS_VERTEX.porProfesional.toLocaleString("es-CL")} créditos IA, unas{" "}
              {CREDITOS_VERTEX.conversacionesMin} a {CREDITOS_VERTEX.conversacionesMax} conversaciones. {textoPackCreditosIA()}. {textoExtraConversaciones()}
            </dd>
          </div>
          <div>
            <dt>¿Puedo cambiar de plan?</dt>
            <dd>
              El plan Gratis es para siempre: te quedas con un profesional el tiempo que quieras. Cuando necesites más
              profesionales, pasas a un plan de pago. Si ya eres cliente, mantienes tu plan y tu precio.
            </dd>
          </div>
        </dl>
      </section>

      <section className={s.cierre} aria-labelledby="cierre-tit">
        <h2 id="cierre-tit" className={s.cierreTit}>¿No sabes qué plan te conviene?</h2>
        <p className={s.cierreTexto}>Empieza gratis con un profesional o escríbenos y lo vemos con tu clínica.</p>
        <CtaPar centrado registroDatos={{ "data-plan-elegido": "gratis" }} />
      </section>
    </div>
  );
}
