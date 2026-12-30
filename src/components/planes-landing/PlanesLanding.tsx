"use client";

// /planes como landing (Ricardo, 30-dic-2026: el video arriba, los planes abajo, «que sea como una landing prácticamente»).
// Orden: valor → video → lo que trae todo plan → planes → soporte dedicado → calculadora → clínicas → preguntas → cierre.
// Precios, planes y preguntas salen de planes-usuario.ts. PlanesUsuario sigue vivo para /demo y /plataforma.

import Image from "next/image";
import { useState } from "react";
import CtaPar, { CtaAsistencia, CtaRegistro, estiloSecundario } from "@/components/cta/CtaPar";
import VideoDia from "@/components/video-dia/VideoDia";
import { CLINICAS_LOGOS, CLINICAS_LOGOS_TITULO } from "@/content/clinicas-logos";
import {
  ANUAL_DESCUENTO,
  CLINICO_TODOS,
  INCLUYE_TODOS,
  PLANES_USUARIO,
  SOPORTE_DEDICADO,
  etiquetaPackCreditosUsuario,
  etiquetaSoporteDedicado,
  faqPlanesUsuario,
  precioPackCreditosUsuario,
  precioPorProfesional,
  precioSoporteDedicado,
  tituloSuma,
} from "@/content/planes-usuario";
import s from "./PlanesLanding.module.css";

const UMBRAL_GRANDES = 15;
const CALC_MAX = 20;
const usd = (n: number) => `US$ ${n.toLocaleString("es-CL")}`;
const [gratis, lux, vertex, grandes] = PLANES_USUARIO;
/** Los canales y los recordatorios son del Gratis, así que los trae todo plan. */
const MENSAJES = gratis.suma.filter((x) => /WhatsApp/.test(x));
const [INTELLIGENCE, ...RESTO] = INCLUYE_TODOS;

const VALOR = [
  { id: "mensajes", titulo: "Todos tus mensajes juntos", lista: MENSAJES, icono: "M4 5.5h16v10.5H11l-4.5 3.8V16H4zM8 9.2h8M8 12.3h5" },
  { id: "fichas", titulo: "Cada paciente con su ficha", lista: CLINICO_TODOS, icono: "M6 3.5h9l3.5 3.5v13.5H6zM9 10h6.5M9 13.2h6.5M9 16.4h4" },
  { id: "numeros", titulo: "Tus números al día", lista: [INTELLIGENCE, ...RESTO], icono: "M4 20h16M6.5 16.5v-4M12 16.5V6M17.5 16.5v-7.5" },
] as const;

function Periodo({ anual, setAnual }: { anual: boolean; setAnual: (v: boolean) => void }) {
  return (
    <div className={s.toggle} role="group" aria-label="Forma de pago" data-toggle-anual>
      <button type="button" aria-pressed={!anual} onClick={() => setAnual(false)}>Mensual</button>
      <button type="button" aria-pressed={anual} onClick={() => setAnual(true)}>Anual <small>−{Math.round(ANUAL_DESCUENTO * 100)}%</small></button>
    </div>
  );
}

function Calculadora({ anual }: { anual: boolean }) {
  const [n, setN] = useState(5);
  const muchos = n >= UMBRAL_GRANDES;
  return (
    <section className={s.calc} aria-labelledby="calc-tit" data-calculadora>
      <div>
        <h2 id="calc-tit" className={s.h2}>¿Cuánto pagaría <span className={s.grad}>tu clínica?</span></h2>
        <label className={s.calcLabel} htmlFor="calc-prof"><b data-calc-n>{n}</b> {n === 1 ? "profesional" : "profesionales"} con agenda</label>
        <input id="calc-prof" type="range" min={1} max={CALC_MAX} value={n} className={s.rango}
          aria-valuetext={`${n} ${n === 1 ? "profesional" : "profesionales"}`} onChange={(e) => setN(Number(e.target.value))} />
        <p className={s.calcNota} data-calc-grandes>
          {muchos ? `Desde ${UMBRAL_GRANDES} profesionales conviene Clínicas grandes: precio por volumen y ejecutivo dedicado.` : "Recepción y administración no suman."}
        </p>
      </div>
      <div className={s.calcRes} aria-live="polite">
        {[lux, vertex].map((p) => {
          const unidad = precioPorProfesional(p.mensualUsd!, anual);
          return (
            <p key={p.id} data-destacado={p.recomendado || undefined}>
              <span>{p.nombre}</span>
              <b data-calc-lux={p.id === "lux" || undefined} data-calc-vertex={p.id === "vertex" || undefined}>{usd(unidad * n)}</b>
              <small>{n} × {usd(unidad)} · al mes{anual ? ", con pago anual" : ""}</small>
            </p>
          );
        })}
        <div data-calc-cta>{muchos ? <CtaAsistencia boton /> : <CtaRegistro datos={{ "data-plan-elegido": "gratis" }} />}</div>
      </div>
    </section>
  );
}

export default function PlanesLanding() {
  const [anual, setAnual] = useState(true);
  return (
    <div className={s.page} data-planes-landing>
      <header className={s.hero}>
        <h1 className={s.h1}>Toda tu clínica estética <span className={s.grad}>en un solo lugar.</span></h1>
        <p className={s.bajada}>Mensajes, agenda, fichas y cobros. Empieza gratis y paga solo por quien atiende.</p>
        <div data-hero-registro><CtaRegistro datos={{ "data-plan-elegido": "gratis" }} style={{ minHeight: 56, padding: "0 32px", fontSize: 18 }} /></div>
        <p className={s.nota}>Sin tarjeta. No vence.</p>
      </header>

      <section className={s.video} aria-label="Una cita, de principio a fin, en 30 segundos"><VideoDia /></section>

      <section className={s.valor} aria-labelledby="valor-tit" data-clinico-todos>
        <h2 id="valor-tit" className={s.h2}>Todo esto viene <span className={s.grad}>desde el plan Gratis.</span></h2>
        <div className={s.columnas}>
          {VALOR.map((v) => (
            <div key={v.id} data-valor={v.id}>
              <h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d={v.icono} /></svg>{v.titulo}</h3>
              <ul className={s.checks} data-incluye-todos={v.id === "numeros" || undefined}>{v.lista.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className={s.planes} id="planes" aria-labelledby="planes-tit">
        {/* Vertex mensual, el más caro con precio: US$ 29 × 12 / 365 = US$ 0,95 al día. Lo cuida tests/planes2.spec.ts. */}
        <h2 id="planes-tit" className={s.h2}>Menos de US$ 1 al día <span className={s.grad}>por profesional.</span></h2>
        <p className={s.bajada}>Solo paga quien atiende. Recepción y administración no pagan.</p>
        <Periodo anual={anual} setAnual={setAnual} />
        <div className={s.tarjetas}>
          {[gratis, lux, vertex].map((p) => (
            <article key={p.id} className={s.plan} data-plan-card={p.id} data-destacado={p.recomendado || undefined}>
              <h3>{p.nombre}{p.recomendado && <small>Recomendado</small>}</h3>
              <p className={s.para}>{p.bajada}</p>
              <p className={s.precio} data-precio><b>{usd(precioPorProfesional(p.mensualUsd!, anual))}</b> {p.mensualUsd ? "por profesional al mes" : "1 profesional"}</p>
              <p className={s.cobro}>{!p.mensualUsd ? "Gratis para siempre, sin tarjeta." : anual ? <><s>{usd(p.mensualUsd)}</s> con pago anual</> : `Mes a mes. Anual, ${usd(precioPorProfesional(p.mensualUsd, true))}.`}</p>
              <CtaRegistro datos={{ "data-plan-elegido": p.id }} style={{ ...(p.recomendado ? {} : estiloSecundario("md")), width: "100%" }} />
              <p className={s.trae}>{tituloSuma(p.id)}</p>
              <ul className={s.checks}>{p.suma.map((x) => <li key={x}>{x}</li>)}</ul>
            </article>
          ))}
        </div>
        <article className={s.grandes} data-plan-card="grandes">
          <div>
            <h3>{grandes.nombre} <span data-precio>A medida</span></h3>
            <p>{grandes.bajada} {grandes.suma.join(" · ")}.</p>
          </div>
          <CtaAsistencia boton tam="sm" />
        </article>
        <p className={s.nota}>Precios en dólares. Si ya eres cliente, mantienes tu plan y tu precio.</p>
      </section>

      <section className={s.sumar} aria-labelledby="soporte-tit" data-adicionales>
        <div className={s.soporte} data-soporte-dedicado>
          <div>
            <p className={s.sello}>Recomendado con tu primera suscripción</p>
            <h2 id="soporte-tit">Parte acompañado por una persona.</h2>
            <p>{etiquetaSoporteDedicado()} con el equipo de Clinera.</p>
          </div>
          <div className={s.soportePrecio}>
            <b>{precioSoporteDedicado()}</b>
            <span>Se suma aparte del plan</span>
            {/* Enlace pelado con data-plan*: el clic lo cuenta Analytics.tsx. */}
            <a href={SOPORTE_DEDICADO.pagoUrl} data-plan="soporte_dedicado" data-plan-name="Soporte dedicado" data-plan-value={SOPORTE_DEDICADO.usd} suppressHydrationWarning>Contratar soporte dedicado</a>
          </div>
        </div>
        <p className={s.nota}>¿Necesitas más IA? <b>{precioPackCreditosUsuario()}</b> suman {etiquetaPackCreditosUsuario()}.</p>
      </section>

      <Calculadora anual={anual} />

      <section className={s.clinicas} aria-label={CLINICAS_LOGOS_TITULO} data-clinicas-logos>
        <figure className={s.cita}>
          <span><Image src="/kimi/maria-del-valle-grande.webp" alt="" width={880} height={1100} sizes="(max-width: 900px) 100vw, 420px" /></span>
          <div>
            <blockquote>«Crecí de 1 a 3 sucursales sin pagar de más gracias al ecosistema Clinera»</blockquote>
            <figcaption><b>Dra. María del Valle</b>Especialista en estética. Concepción, Los Ángeles y Chillán</figcaption>
          </div>
        </figure>
        <p className={s.logosTit}>{CLINICAS_LOGOS_TITULO}</p>
        <ul className={s.logos} data-logos>
          {CLINICAS_LOGOS.map((c) => (
            // eslint-disable-next-line @next/next/no-img-element
            <li key={c.src}><img src={c.src} alt={c.alt} loading="lazy" /></li>
          ))}
        </ul>
      </section>

      <section className={s.faq} aria-labelledby="faq-tit">
        <h2 id="faq-tit" className={s.h2}>Lo que siempre <span className={s.grad}>nos preguntan.</span></h2>
        <dl>{faqPlanesUsuario().map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
      </section>

      <div className="banda-lavanda"><div className="banda-panel">
        <section className={s.cierre} aria-labelledby="cierre-tit">
          <h2 id="cierre-tit" className={s.h2}>Abre tu cuenta <span className={s.grad}>gratis hoy.</span></h2>
          <p className={s.bajada}>El plan Gratis no vence. Pasas a uno de pago solo cuando te haga falta.</p>
          <CtaPar centrado registroDatos={{ "data-plan-elegido": "gratis" }} style={{ marginTop: 30 }} />
        </section>
      </div></div>
    </div>
  );
}
