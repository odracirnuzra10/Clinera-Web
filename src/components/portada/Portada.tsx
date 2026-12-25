"use client";

// Portada (Ricardo, 24-dic-2026): titular grande y un solo botón → recorrido de una cita por el plano de la clínica →
// pregúntale a tu clínica → video → planes → cierre con el sitio de la persona. Reemplaza a HomeNuevo.
// Todo el texto va en el HTML; el movimiento es solo mejora y respeta prefers-reduced-motion.

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CtaAsistencia, CtaRegistro, REGISTRO_PATH, estiloSecundario, registroHref, useSearch } from "@/components/cta/CtaPar";
import { Faq } from "@/components/home-v3/sections";
import { CLINICAS_LOGOS } from "@/content/clinicas-logos";
import { ANUAL_DESCUENTO, CLINICO_TODOS, INCLUYE_TODOS, PLANES_USUARIO, precioPorProfesional } from "@/content/planes-usuario";
import { CTA_PORTADA, PREGUNTAS_CLINICA, RECORRIDO, SITIOS_EJEMPLO } from "@/content/portada";
import { ESCENAS, IconoCanal } from "./Escenas";
import Plano, { MUNDO, PIEZAS } from "./Plano";
import s from "./Portada.module.css";

const quieto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Escribe los textos de a uno, como en un teclado. Sin movimiento, deja el primero fijo. */
function useTecleo(textos: readonly string[], activo = true): string {
  const [t, setT] = useState(textos[0]);
  useEffect(() => {
    if (!activo || quieto()) return;
    let i = 0, n = 0, reloj: ReturnType<typeof setTimeout>;
    const paso = () => {
      const x = textos[i];
      n += 1;
      setT(x.slice(0, n));
      if (n < x.length) { reloj = setTimeout(paso, 55); return; }
      if (textos.length === 1) return;
      reloj = setTimeout(() => { i = (i + 1) % textos.length; n = 0; paso(); }, 2200);
    };
    reloj = setTimeout(paso, 300);
    return () => clearTimeout(reloj);
  }, [textos, activo]);
  return t;
}

function useVisto<T extends Element>(): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    if (!ref.current || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, visto];
}

function Recorrido() {
  const escena = useRef<HTMLDivElement>(null);
  const pasos = useRef<HTMLOListElement>(null);
  const [n, setN] = useState(-1);
  const [caja, setCaja] = useState({ w: 700, h: 600 });

  useEffect(() => {
    let cuadro = 0;
    const medir = () => {
      cuadro = 0;
      const el = escena.current, lista = pasos.current;
      if (!el || !lista) return;
      const { width, height } = el.getBoundingClientRect();
      if (width) setCaja((c) => (Math.abs(c.w - width) + Math.abs(c.h - height) < 1 ? c : { w: width, h: height }));
      // En el celular el plano queda arriba, así que el paso que manda es el que está bajo él.
      const linea = innerHeight * (innerWidth <= 900 ? 0.8 : 0.62);
      let k = -1;
      [...lista.children].forEach((li, i) => { if (li.getBoundingClientRect().top < linea) k = i; });
      setN(k);
    };
    const pedir = () => { if (!cuadro) cuadro = requestAnimationFrame(medir); };
    medir();
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    return () => { removeEventListener("scroll", pedir); removeEventListener("resize", pedir); cancelAnimationFrame(cuadro); };
  }, []);

  const foco = n < 0 ? { x: MUNDO.ancho / 2, y: MUNDO.alto / 2 } : PIEZAS[RECORRIDO[n].id];
  const zoom = n < 0 ? Math.min(caja.w / (MUNDO.ancho - 40), caja.h / (MUNDO.alto - 40)) : Math.min(caja.w / 470, caja.h / 452);
  const camara = { transform: `translate(${caja.w / 2 - foco.x * zoom}px, ${caja.h / 2 - foco.y * zoom}px) scale(${zoom})` };

  return (
    <section className={s.recorrido} id="como" data-home2="relato" aria-labelledby="po-como">
      <h2 id="po-como" className={s.h2}>Este es el día de <span className={s.grad}>tu clínica.</span></h2>
      <div className={s.dos}>
        <div className={s.escena} ref={escena} aria-hidden="true">
          <div className={s.mundo} style={camara}>
            <Plano avance={n}>
              {RECORRIDO.map((p, i) => (
                <div key={p.id} className={s.pantalla} data-escena={p.id} data-on={i === n || undefined} style={{ left: PIEZAS[p.id].x, top: PIEZAS[p.id].y - 12 }}>{ESCENAS[p.id]}</div>
              ))}
            </Plano>
          </div>
        </div>
        <ol className={s.pasos} ref={pasos}>
          {RECORRIDO.map((p, i) => (
            <li key={p.id} className="paso" data-on={i === n || undefined}>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
              {p.vertex && <p className={s.vertex}>{p.vertex}</p>}
              {i === RECORRIDO.length - 1 && <CtaRegistro texto={CTA_PORTADA} datos={{ "data-plan-elegido": "gratis" }} style={{ marginTop: 24 }} />}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Pregunta({ p, i }: { p: (typeof PREGUNTAS_CLINICA)[number]; i: number }) {
  const [ref, visto] = useVisto<HTMLDivElement>();
  const [textos] = useState(() => [p.pregunta]);
  const t = useTecleo(textos, visto);
  return (
    <div ref={ref} className={s.oscura} data-n={i} data-lista={(visto && t === p.pregunta) || undefined}>
      <h3>{p.saludo}</h3>
      <p className={s.prompt}><span>{t}</span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6" /></svg></i></p>
      <p className={s.respuesta}>{p.respuesta}</p>
    </div>
  );
}

const usd = (n: number) => `US$ ${n}`;

function Planes() {
  const [anual, setAnual] = useState(true);
  const [gratis, lux, vertex, grandes] = PLANES_USUARIO;
  return (
    <section className={s.planes} id="planes" aria-labelledby="po-planes">
      <h2 id="po-planes" className={s.h2}>Paga solo por <span className={s.grad}>quien atiende.</span></h2>
      <p className={s.bajada}>Recepción y administración no pagan. Empieza gratis y suma profesionales cuando los necesites.</p>
      <div className={s.toggle} role="group" aria-label="Forma de pago">
        <button type="button" aria-pressed={!anual} onClick={() => setAnual(false)}>Mensual</button>
        <button type="button" aria-pressed={anual} onClick={() => setAnual(true)}>Anual <small>−{Math.round(ANUAL_DESCUENTO * 100)} %</small></button>
      </div>
      <div className={s.tarjetas}>
        {[gratis, lux, vertex].map((p) => (
          <article key={p.id} data-plan-card={p.id} className={s.plan} data-destacado={p.recomendado || undefined}>
            <h3>{p.nombre}</h3>
            <p className={s.para}>{p.bajada}</p>
            <p className={s.precio}><b data-precio>{usd(precioPorProfesional(p.mensualUsd!, anual))}</b>{p.mensualUsd ? "por profesional al mes" : "1 profesional"}</p>
            <p className={s.cobro}>{!p.mensualUsd ? "Sin tarjeta. No vence." : anual ? `Con pago anual. Mensual, ${usd(p.mensualUsd)}.` : `Mes a mes. Anual, ${usd(precioPorProfesional(p.mensualUsd, true))}.`}</p>
            <p className={s.trae}>{p.id === "gratis" ? "Incluye" : `Todo lo de ${p.id === "lux" ? gratis.nombre : lux.nombre}, más`}</p>
            <ul className={s.checks}>{p.suma.filter((x) => x !== "Solo 1 profesional").map((x) => <li key={x}>{x}</li>)}</ul>
            <CtaRegistro tam="md" texto={CTA_PORTADA} datos={{ "data-plan-elegido": p.id }} style={{ ...(p.recomendado ? {} : estiloSecundario("md")), width: "100%" }} />
          </article>
        ))}
      </div>
      <div className={s.todos}>
        <h3>En todos los planes</h3>
        <ul className={s.checks}>{[...CLINICO_TODOS, ...INCLUYE_TODOS].map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
      <p className={s.grandes} data-plan-card="grandes"><span><b>{grandes.nombre}.</b> {grandes.bajada} Precio a medida.</span><CtaAsistencia tam="sm" /></p>
      <Link className={s.mas} href="/planes">Ver el detalle y calcular lo que pagarías</Link>
    </section>
  );
}

function Cierre() {
  const search = useSearch();
  const [sitio, setSitio] = useState("");
  const [ref, visto] = useVisto<HTMLFormElement>();
  const ejemplo = useTecleo(SITIOS_EJEMPLO, visto);
  function partir(e: FormEvent) {
    e.preventDefault();
    const u = new URL(registroHref(search), location.origin);
    if (sitio.trim()) u.searchParams.set("sitio", sitio.trim());
    u.searchParams.set("desde", "/");
    location.assign(u.pathname + u.search);
  }
  return (
    <section className={s.cierre} aria-labelledby="po-cierre">
      <h2 id="po-cierre" className={s.h2}>Parte con el sitio <span className={s.grad}>de tu clínica.</span></h2>
      <p className={s.bajada}>Lo leemos y te mostramos cómo se vería en Clinera. Después creas tu cuenta gratis.</p>
      <form ref={ref} className={s.partida} action={REGISTRO_PATH} onSubmit={partir} data-cierre-sitio>
        <input name="sitio" value={sitio} onChange={(e) => setSitio(e.target.value)} placeholder={ejemplo} aria-label="El sitio de tu clínica" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={300} />
        <button type="submit">{CTA_PORTADA}</button>
      </form>
      <p className={s.nota}>Sin tarjeta. ¿Prefieres que te ayudemos? <a href="https://wa.me/56985581524?text=necesito%20asistencia" target="_blank" rel="noopener noreferrer" data-cta-asistencia data-home2-cta="cierre">Solicita asistencia</a></p>
    </section>
  );
}

export default function Portada() {
  return (
    <div className={s.page} data-portada>
      <section className={s.hero} data-home2="hero">
        <h1 className={s.h1}>De WhatsApp a <span className={s.subrayado}><span className={s.grad}>tu agenda.</span>
          <svg viewBox="0 0 300 22" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="po-t"><stop offset="0" stopColor="#3B82F6" /><stop offset=".5" stopColor="#7C3AED" /><stop offset="1" stopColor="#D946EF" /></linearGradient></defs><path pathLength={100} d="M4 15C60 7 150 3 296 8" stroke="url(#po-t)" /></svg></span>
        </h1>
        <p className={s.canales} role="img" aria-label="WhatsApp, Instagram y Facebook, directo a tu agenda">
          <i><IconoCanal c="wa" /></i><i><IconoCanal c="ig" /></i><i><IconoCanal c="fb" /></i>
          <svg className={s.flecha} viewBox="0 0 64 24" aria-hidden="true"><path d="M3 15C18 4 38 4 58 12M50 5l9 7-10 5" /></svg>
          <i><svg viewBox="0 0 24 24" aria-hidden="true" className={s.cal}><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4M8.5 15l2.3 2.2 4.4-4.6" /></svg></i>
        </p>
        <p className={s.sub}>Citas, fichas y mensajes en un solo lugar. Lo lleva tu equipo o, con Vertex, la IA responde y agenda.</p>
        <CtaRegistro texto={CTA_PORTADA} datos={{ "data-plan-elegido": "gratis", "data-home2-registro": "hero" }} className={s.boton} style={{ minHeight: 58, padding: "0 34px", fontSize: 18 }} />
      </section>

      <Recorrido />

      <section className={s.preguntas} aria-labelledby="po-preg">
        <h2 id="po-preg" className={s.h2}>Pregúntale a tu clínica. <span className={s.grad}>Te responde con tus datos.</span></h2>
        <p className={s.bajada}>Clinera Intelligence viene en todos los planes. Estas respuestas son de ejemplo.</p>
        <div className={s.oscuras}>{PREGUNTAS_CLINICA.map((p, i) => <Pregunta key={p.pregunta} p={p} i={i} />)}</div>
      </section>

      <section className={s.accion} aria-labelledby="po-video">
        <h2 id="po-video" className={s.h2}>Mira Clinera en acción</h2>
        <p className={s.bajada}>El recorrido por dentro en 30 segundos.</p>
        <video className={s.video} src="/videos/clinera-30.mp4#t=0.1" controls playsInline preload="metadata" aria-label="Demo de Clinera con datos simulados. Inicio, mensajes, agenda, fichas, equipo, ventas e IA.">
          <track kind="captions" src="/videos/clinera-30.es.vtt" srcLang="es" label="Español" />
        </video>
        <figure className={s.cita}>
          <Image src="/kimi/maria-del-valle.webp" alt="" width={64} height={64} />
          <blockquote>«Crecí de 1 a 3 sucursales sin pagar de más gracias al ecosistema Clinera»</blockquote>
          <figcaption>Dra. María del Valle. Concepción, Los Ángeles y Chillán</figcaption>
        </figure>
        <ul className={s.logos} data-home2="marcas" aria-label="Clínicas que usan Clinera">
          {CLINICAS_LOGOS.map((l) => (
            // eslint-disable-next-line @next/next/no-img-element
            <li key={l.src}><img src={l.src} alt={l.alt} loading="lazy" /></li>
          ))}
        </ul>
        <p className={s.nota}>También nos viste en CNN Chile. <a href="https://www.youtube.com/watch?v=Gskr4kELyx4" target="_blank" rel="noopener noreferrer">Ver la entrevista</a></p>
      </section>

      <Planes />
      <Faq />
      <Cierre />
    </div>
  );
}
