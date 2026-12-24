"use client";

// /crear-cuenta (Ricardo, 24-dic-2026): registro paso a paso para quien se implementa solo. Tres pasos en la web y termina
// abriendo la cuenta Gratis en app.clinera.io. El primer paso es a la vez la página de llegada de los anuncios.

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Wordmark } from "@/components/brand-v3/Brand";
import { ASISTENCIA_URL, useSearch } from "@/components/cta/CtaPar";
import { urlAlta } from "@/components/registro/RegistroModal";
import type { MotivoSinFicha, RespuestaLectura } from "@/app/api/leer-sitio/route";
import { EN_LA_APP, FAQ_CREAR_CUENTA, GRATIS, LUX, PASOS_WEB, TEN_A_MANO, VERTEX } from "@/content/crear-cuenta";
import { dispararEventoValor } from "@/lib/eventosValor";
import type { FichaClinica } from "@/lib/ficha-clinica";
import { shouldInitMetaPixel } from "@/lib/metaEvents";
import s from "./CrearCuenta.module.css";

type Paso = "sitio" | "hallazgo" | "activar";
const NUMERO: Record<Paso, number> = { sitio: 1, hallazgo: 2, activar: 3 };

const AVISO_LECTURA: Record<MotivoSinFicha, string> = {
  formato: "Escribe el sitio completo, por ejemplo www.tuclinica.cl.",
  red_social: "Eso es una red social. Escribe tu sitio web, o sigue sin sitio.",
  no_existe: "No pudimos abrir ese sitio. Revisa que esté bien escrito, o sigue sin sitio.",
  sin_leer: "Ese sitio no se dejó leer. No importa, seguimos igual.",
  tope: "Por hoy no podemos leer más sitios. No importa, seguimos igual.",
};
/** Espera máxima de la lectura antes de seguir sin ella. */
const ESPERA_MS = 35_000;
const ESPERA_MEDICION_MS = 900;

function medir(nombre: string, datos: Record<string, unknown> = {}) {
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    (w.dataLayer = w.dataLayer || []).push({ event: nombre, ...datos });
  } catch {
    /* El registro sigue aunque falle la medición. */
  }
}

/** Ayuda a la vista en cada paso. */
function Ayuda() {
  return (
    <a className={s.enlace} href={ASISTENCIA_URL} target="_blank" rel="noopener noreferrer" data-registro-ayuda>
      ¿Te trabaste? Escríbenos por WhatsApp
    </a>
  );
}

export default function CrearCuenta() {
  const search = useSearch();
  const [paso, setPaso] = useState<Paso>("sitio");
  const [sitio, setSitio] = useState("");
  const [leyendo, setLeyendo] = useState(false);
  const [aviso, setAviso] = useState("");
  const [ficha, setFicha] = useState<FichaClinica | null>(null);
  const [nombre, setNombre] = useState("");
  const [yendo, setYendo] = useState(false);
  const lectura = useRef<AbortController | null>(null);
  const raiz = useRef<HTMLDivElement>(null);

  // El botón Atrás del teléfono vuelve un paso, no se sale del registro. Volver desde la app también deja el botón vivo.
  useEffect(() => {
    const volver = (e: PopStateEvent) => {
      lectura.current?.abort();
      setLeyendo(false);
      setPaso((e.state as { registro?: Paso } | null)?.registro ?? "sitio");
    };
    const revivir = () => setYendo(false);
    window.addEventListener("popstate", volver);
    window.addEventListener("pageshow", revivir);
    return () => {
      window.removeEventListener("popstate", volver);
      window.removeEventListener("pageshow", revivir);
      lectura.current?.abort();
    };
  }, []);

  function ir(p: Paso) {
    history.pushState({ ...(history.state as object | null), registro: p }, "");
    setPaso(p);
    window.scrollTo({ top: 0 });
    raiz.current?.focus({ preventScroll: true });
    medir("registro_paso", { paso: NUMERO[p] });
  }

  async function leer(e: FormEvent) {
    e.preventDefault();
    if (leyendo) return;
    setAviso("");
    setLeyendo(true);
    const control = new AbortController();
    lectura.current = control;
    const reloj = setTimeout(() => control.abort("lento"), ESPERA_MS);
    let r: RespuestaLectura;
    try {
      const res = await fetch("/api/leer-sitio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sitio }),
        signal: control.signal,
      });
      r = (await res.json()) as RespuestaLectura;
    } catch {
      if (control.signal.aborted && control.signal.reason !== "lento") return;
      r = { ok: false, motivo: "sin_leer" };
    } finally {
      clearTimeout(reloj);
    }
    setLeyendo(false);
    medir("registro_sitio", { resultado: r.ok ? "leido" : r.motivo });
    if (r.ok) {
      setFicha(r.ficha);
      setNombre(r.ficha.nombre?.valor ?? "");
      ir("hallazgo");
      return;
    }
    setAviso(AVISO_LECTURA[r.motivo] ?? AVISO_LECTURA.sin_leer);
    if (r.motivo === "sin_leer" || r.motivo === "tope") {
      setFicha(null);
      ir("activar");
    }
  }

  function seguirSinSitio() {
    lectura.current?.abort();
    setLeyendo(false);
    setAviso("");
    setFicha(null);
    medir("registro_sitio", { resultado: "sin_sitio" });
    ir("activar");
  }

  /** Último paso: abre la cuenta Gratis en la app. */
  async function activar() {
    if (yendo) return;
    setYendo(true);
    const q = new URLSearchParams(search);
    const con_sitio = ficha ? "si" : "no";
    medir("registro_ir_app", {
      plan: "gratis",
      plan_interes: q.get("plan_interes") || "gratis",
      source_path: q.get("desde") || "/crear-cuenta",
      con_sitio,
    });
    // Se espera al evento, pero poco: el registro sigue aunque falle la medición.
    if (shouldInitMetaPixel(location.hostname)) {
      await Promise.race([dispararEventoValor("RegistroIniciado", { con_sitio }), new Promise((f) => setTimeout(f, ESPERA_MEDICION_MS))]);
    }
    location.assign(urlAlta(null, "gratis", "", (nombre.trim() || q.get("clinica") || "").slice(0, 120)));
  }

  const n = ficha?.tratamientos.length ?? 0;
  const equipo = ficha?.equipo.length ?? 0;

  return (
    <div className={s.page} data-registro={paso}>
      <header className={s.cab}>
        <Link href="/" aria-label="Clinera, inicio"><Wordmark size={24} /></Link>
        <a className={s.enlace} href="https://app.clinera.io/auth/login">Ya tengo cuenta</a>
      </header>
      <main className={s.main}>
        <div ref={raiz} tabIndex={-1} className={s.paso}>
          <div className={s.avance}>
            <p>Paso {NUMERO[paso]} de {PASOS_WEB}</p>
            <span role="presentation" className={s.barra}><i style={{ width: `${(NUMERO[paso] * 100) / PASOS_WEB}%` }} /></span>
            {paso !== "sitio" && <button type="button" className={s.enlace} onClick={() => history.back()}>Atrás</button>}
          </div>

          {paso === "sitio" && (
            <div className={s.angosto}>
              <h1 className={s.titulo}>Crea la cuenta gratis de tu clínica</h1>
              <p className={s.bajada}>Dinos tu sitio web. Lo leemos y te mostramos cómo te ayuda Clinera. Sin reunión y sin tarjeta.</p>
              {aviso && <p className={s.aviso} role="alert" data-registro-aviso>{aviso}</p>}
              <form className={s.formulario} onSubmit={leer}>
                <label className={s.campo}>El sitio de tu clínica
                  <input value={sitio} onChange={(e) => setSitio(e.target.value)} placeholder="www.tuclinica.cl" inputMode="url" autoCapitalize="none"
                    autoCorrect="off" spellCheck={false} autoComplete="url" required maxLength={300} readOnly={leyendo} />
                </label>
                <button type="submit" className={s.boton} disabled={leyendo}>{leyendo ? "Leyendo tu sitio…" : "Crear mi cuenta"}</button>
              </form>
              <button type="button" className={s.enlace} data-registro-sin-sitio onClick={seguirSinSitio}>{leyendo ? "No esperar" : "No tengo sitio web"}</button>
            </div>
          )}

          {paso === "hallazgo" && ficha && (
            <>
              <h1 className={s.titulo}>Esto encontramos en tu sitio</h1>
              <div className={s.dos}>
                <div className={s.caja}>
                  <label className={s.campo}>Nombre de la clínica
                    <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={120} autoComplete="organization" />
                  </label>
                  {n > 0 && (
                    <div className={s.leido}><b>{n === 1 ? "1 tratamiento" : `${n} tratamientos`}</b>
                      <ul className={s.fichas}>{ficha.tratamientos.map(({ valor }) => <li key={valor}>{valor}</li>)}</ul>
                    </div>
                  )}
                  {ficha.sedes.length > 0 && <p className={s.leido}><b>{ficha.sedes.length === 1 ? "Sede" : "Sedes"}</b>{ficha.sedes.map((x) => x.valor).join(" · ")}</p>}
                  {equipo > 0 && <p className={s.leido}><b>Atienden</b>{ficha.equipo.map((x) => x.valor).join(", ")}</p>}
                </div>
                <div className={s.caja}>
                  <h2 className={s.cajaTit}>Cómo te ayuda Clinera</h2>
                  <ul className={s.ayudas}>
                    <li>{ficha.whatsapp && <span>Tu sitio enlaza a WhatsApp.</span>}<b>Esos mensajes llegan a una bandeja, junto con Instagram y Facebook.</b></li>
                    {n > 0 && <li><span>Publicas {n === 1 ? "1 tratamiento" : `${n} tratamientos`}.</span><b>Cada cita sale con su recordatorio por WhatsApp.</b></li>}
                    {equipo > 1 && <li><span>Aparecen {equipo} personas que atienden.</span><b>Partes gratis con una agenda. Las demás se suman con {LUX.nombre} o {VERTEX.nombre}.</b></li>}
                  </ul>
                  <div className={s.chat} aria-label={`Ejemplo de conversación con el agente IA de ${VERTEX.nombre}`}>
                    <small>Ejemplo con el agente IA de {VERTEX.nombre}</small>
                    <p data-paciente>Hola, quiero hora{n > 0 ? ` para ${ficha.tratamientos[0].valor}` : ""}</p>
                    <p>Hola, te escribe el asistente de {nombre.trim() || "tu clínica"}. Tengo mañana a las 10:30 o a las 16:00. ¿Cuál te acomoda?</p>
                  </div>
                </div>
              </div>
              <div className={s.angosto}>
                <button type="button" className={s.boton} onClick={() => ir("activar")} data-registro-seguir>Siguiente</button>
              </div>
            </>
          )}

          {paso === "activar" && (
            <>
              {aviso && <p className={s.aviso} role="status" data-registro-aviso>{aviso}</p>}
              <h1 className={s.titulo}>Activa tu cuenta gratis</h1>
              <p className={s.bajada}>La configuras tú, paso a paso. Esto es lo que viene en la app.</p>
              <div className={s.dos}>
                <ol className={s.caja} data-registro-pasos>
                  {EN_LA_APP.map((p, i) => <li key={p.titulo} className={s.item}><i aria-hidden="true">{i + 1}</i><span><b>{p.titulo}</b>{p.texto}</span></li>)}
                </ol>
                <div className={s.caja}>
                  <h2 className={s.cajaTit}>Ten a mano</h2>
                  <ul className={s.lista}>{TEN_A_MANO.map((x) => <li key={x}>{x}</li>)}</ul>
                  <h2 className={s.cajaTit}>Tu plan {GRATIS.nombre}</h2>
                  <ul className={s.lista}>{GRATIS.suma.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              </div>
              <div className={s.angosto}>
                <button type="button" className={s.boton} onClick={() => void activar()} disabled={yendo} data-registro-activar>
                  {yendo ? "Abriendo tu cuenta…" : "Activar mi cuenta gratis"}
                </button>
                <p className={s.nota}>Sin tarjeta. No vence.</p>
              </div>
            </>
          )}
          <Ayuda />
        </div>

        {paso === "sitio" && (
          <>
            <section className={s.banda} aria-labelledby="cc-pasos">
              <h2 id="cc-pasos" className={s.h2}>La dejas andando tú</h2>
              <ol className={s.cuatro}>
                {EN_LA_APP.map((p, i) => <li key={p.titulo} className={s.item}><i aria-hidden="true">{i + 1}</i><span><b>{p.titulo}</b>{p.texto}</span></li>)}
              </ol>
            </section>
            <section className={s.banda} aria-labelledby="cc-video">
              <h2 id="cc-video" className={s.h2}>Míralo por dentro en 30 segundos</h2>
              <video className={s.video} src="/videos/clinera-30.mp4#t=0.1" controls playsInline preload="metadata" aria-label="Demo de Clinera con datos simulados. Inicio, mensajes, agenda, fichas, equipo, ventas e IA.">
                <track kind="captions" src="/videos/clinera-30.es.vtt" srcLang="es" label="Español" />
              </video>
            </section>
            <section className={s.banda} aria-labelledby="cc-planes">
              <h2 id="cc-planes" className={s.h2}>Parte gratis y crece cuando quieras</h2>
              <div className={s.tres}>
                {[GRATIS, LUX, VERTEX].map((p) => (
                  <div key={p.id} className={s.caja} data-plan-resumen={p.id}>
                    <h3 className={s.cajaTit}>{p.nombre}</h3>
                    <p className={s.precio}>{p.mensualUsd ? <>US$ {p.mensualUsd}<small> por profesional al mes</small></> : <>US$ 0<small> con 1 profesional</small></>}</p>
                    <ul className={s.lista}>{p.suma.filter((x) => x !== "Solo 1 profesional").map((x) => <li key={x}>{x}</li>)}</ul>
                  </div>
                ))}
              </div>
              <p className={s.nota}>Cada plan trae todo lo del anterior. <Link href="/planes">Ver todos los planes</Link></p>
            </section>
            <section className={s.banda} aria-labelledby="cc-faq">
              <h2 id="cc-faq" className={s.h2}>Preguntas</h2>
              <dl className={s.faq}>{FAQ_CREAR_CUENTA.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
              <button type="button" className={s.boton} data-registro-volver
                onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); raiz.current?.querySelector("input")?.focus({ preventScroll: true }); }}>
                Crear mi cuenta
              </button>
            </section>
          </>
        )}
      </main>
      <footer className={s.pie}><Link href="/privacidad">Privacidad</Link><Link href="/terminos">Términos</Link></footer>
    </div>
  );
}
