"use client";

// /conectar-whatsapp (Ricardo, 25-dic-2026): se resuelve el Facebook ANTES de abrir la ventana de Meta, que es donde se cae
// quien no tiene acceso total. Una pantalla por idea, sin scroll en el teléfono. No pide ni guarda datos.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand-v3/Brand";
import { AYUDA, ERRORES, LISTO, LISTO_NUEVO, MENSAJE, QUIEN, REVISA, type Pantalla } from "@/content/guia-whatsapp";
import s from "./GuiaWhatsApp.module.css";

const PANTALLAS: Pantalla[] = ["quien", "revisa", "pide", "nuevo", "listo", "error"];
/** En qué tramo va: elegir, resolver, conectar. */
const TRAMO: Record<Pantalla, number> = { quien: 1, revisa: 2, pide: 2, nuevo: 2, listo: 3, error: 3 };

function medir(datos: Record<string, unknown>) {
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    (w.dataLayer = w.dataLayer || []).push({ event: "guia_whatsapp", ...datos });
  } catch {
    /* La guía sigue aunque falle la medición. */
  }
}

function Lista({ pasos }: { pasos: readonly { titulo: string; texto: string }[] }) {
  return (
    <ol className={s.lista}>
      {pasos.map((p, i) => <li key={p.titulo}><i aria-hidden="true">{i + 1}</i><span><b>{p.titulo}</b>{p.texto}</span></li>)}
    </ol>
  );
}

export default function GuiaWhatsApp() {
  const [pantalla, setPantalla] = useState<Pantalla>("quien");
  const [sinPagina, setSinPagina] = useState(false);
  const [copiado, setCopiado] = useState<"" | "si" | "no">("");
  const titulo = useRef<HTMLHeadingElement>(null);
  const mensaje = useRef<HTMLTextAreaElement>(null);
  const primera = useRef(true);

  // El botón Atrás del teléfono vuelve una pantalla, no se sale de la guía.
  useEffect(() => {
    const leer = () => {
      const h = location.hash.slice(1) as Pantalla;
      setPantalla(PANTALLAS.includes(h) ? h : "quien");
    };
    leer();
    window.addEventListener("popstate", leer);
    return () => window.removeEventListener("popstate", leer);
  }, []);

  useEffect(() => {
    if (primera.current) { primera.current = false; return; }
    titulo.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pantalla]);

  function ir(p: Pantalla, quien?: string) {
    history.pushState(null, "", `#${p}`);
    setPantalla(p);
    setCopiado("");
    medir({ pantalla: p, ...(quien && { quien }) });
  }

  async function copiar() {
    const texto = mensaje.current?.value ?? MENSAJE;
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado("si");
      medir({ pantalla: "pide", copio: true });
    } catch {
      // El navegador de Instagram puede no dejar copiar: se deja seleccionado para copiarlo a mano.
      mensaje.current?.focus();
      mensaje.current?.select();
      setCopiado("no");
    }
  }

  const h1 = (antes: string, grad: string) => (
    <h1 className={s.titulo} ref={titulo} tabIndex={-1}>{antes} <span className={s.grad}>{grad}</span></h1>
  );

  return (
    <div className={s.page} data-guia-whatsapp={pantalla}>
      <header className={s.cab}><Link href="/" aria-label="Clinera, inicio"><Wordmark size={22} /></Link></header>
      <main id="contenido" className={s.centro} key={pantalla}>
        {pantalla === "quien" && (
          <>
            {h1("¿Quién administra", "el Facebook de tu clínica?")}
            <p className={s.bajada}>WhatsApp se conecta con un perfil de Facebook que tenga acceso a tu clínica en Meta.</p>
            <ul className={s.opciones}>
              {QUIEN.map((q) => (
                <li key={q.titulo}><button type="button" onClick={() => { setSinPagina(q.ir === "nuevo"); ir(q.ir, q.titulo); }}><b>{q.titulo}</b>{q.texto}</button></li>
              ))}
            </ul>
          </>
        )}

        {pantalla === "revisa" && (
          <>
            {h1("Revisa que tengas", "acceso total.")}
            <Lista pasos={REVISA} />
            <button type="button" className={s.boton} onClick={() => ir("listo")}>Sí, dice acceso total</button>
            <button type="button" className={s.enlace} onClick={() => ir("pide", "sin acceso")}>No aparezco, o no dice total</button>
          </>
        )}

        {pantalla === "pide" && (
          <>
            {h1("Pide que te", "den acceso total.")}
            <p className={s.bajada}>Mándale esto a quien administra. Cuando te llegue la invitación, acéptala con ese mismo Facebook.</p>
            <textarea ref={mensaje} className={s.mensaje} defaultValue={MENSAJE} aria-label="Mensaje para quien administra" rows={8} />
            <button type="button" className={s.boton} onClick={() => void copiar()}>{copiado === "si" ? "Copiado" : "Copiar mensaje"}</button>
            <p className={s.estado} role="status">{copiado === "no" ? "Quedó seleccionado: cópialo desde tu teléfono." : ""}</p>
            <button type="button" className={s.enlace} onClick={() => ir("listo")}>Ya tengo acceso total</button>
          </>
        )}

        {pantalla === "nuevo" && (
          <>
            {h1("No necesitas", "nada antes.")}
            <p className={s.bajada}>Al conectar, Meta te deja crear el portafolio de tu clínica ahí mismo.</p>
            <p className={s.ojo}><b>Usa un Facebook que ya tengas.</b> A uno recién creado, Meta puede pedirle esperar.</p>
            <button type="button" className={s.boton} onClick={() => ir("listo")}>Siguiente</button>
          </>
        )}

        {pantalla === "listo" && (
          <>
            {h1("Ahora sí,", "conéctalo.")}
            <Lista pasos={sinPagina ? [LISTO[0], LISTO[1], LISTO_NUEVO] : LISTO} />
            <a className={s.boton} href="https://app.clinera.io/auth/login" onClick={() => medir({ pantalla: "listo", salio: "app" })}>Ir a Clinera</a>
            <button type="button" className={s.enlace} onClick={() => ir("error")}>Meta no me dejó</button>
          </>
        )}

        {pantalla === "error" && (
          <>
            {h1("¿Qué te", "dijo Meta?")}
            <dl className={s.errores}>
              {ERRORES.map((e) => <div key={e.dice}><dt>{e.dice}</dt><dd>{e.haz}</dd></div>)}
            </dl>
            <a className={s.boton} href={AYUDA} onClick={() => medir({ pantalla: "error", salio: "ayuda" })}>Pide ayuda</a>
            <p className={s.estado}>Te respondemos por correo. No nos mandes claves ni códigos.</p>
          </>
        )}
      </main>
      <footer className={s.avance}>
        <p>{`Parte ${TRAMO[pantalla]} de 3`}</p>
        <span role="presentation">{[1, 2, 3].map((x) => <i key={x} data-on={x <= TRAMO[pantalla] || undefined} />)}</span>
        {pantalla !== "quien" && <button type="button" className={s.enlace} onClick={() => history.length > 1 ? history.back() : setPantalla("quien")}>Atrás</button>}
      </footer>
    </div>
  );
}
