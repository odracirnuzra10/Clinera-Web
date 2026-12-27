"use client";

// Después de dejar sus datos y antes de crear la cuenta: cómo funciona, en 20 segundos (Ricardo, 25-dic-2026). Parte en silencio, porque los navegadores no dejan otra cosa.
// «Activar sonido» lo muestra desde el principio con voz, y lo ya visto cuenta. «Siguiente» está siempre a la vista y se activa a los 20 segundos. El iPhone con batería baja no deja partir videos solos: ahí sigue la misma demo como imagen animada.
// Si tampoco se puede, o se queda pegada, «Siguiente» se activa igual: nadie se queda sin poder seguir.

import { useCallback, useEffect, useRef, useState } from "react";
import { DEMO_INICIO } from "@/content/crear-cuenta";
import s from "./CrearCuenta.module.css";

/** Sin avanzar este rato, se deja seguir. */
const PEGADO_MS = 4_000;
const CELULAR = "(max-width: 900px)";
/** Los mismos 20 segundos, sin video. Se pide solo si el video no parte. */
const IMAGEN = "/videos/demo-inicio-animada.webp";

export type FinDemo = { como: "completa" | "sin_video" | "antes"; segundos: number };

export default function DemoInicio({ vista, alPartir, alSeguir }: { vista: boolean; alPartir: () => void; alSeguir: (f: FinDemo) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const pausado = useRef(false);
  const completa = useRef(false);
  const partio = useRef(false);
  const [resta, setResta] = useState<number>(DEMO_INICIO.segundos);
  const [libre, setLibre] = useState(vista || !DEMO_INICIO.obligatoria);
  const [anda, setAnda] = useState(false);
  const [imagen, setImagen] = useState(false);
  const conImagen = useRef(false);
  /** Segundos vistos, con el video o con la imagen: volver al principio para oírlo no los borra. */
  const visto = useRef(0);
  /** Dónde iba el video la última vez que avanzó. */
  const iba = useRef(0);
  const [corre, setCorre] = useState(false);
  const [suena, setSuena] = useState(false);
  /** Con el primer toque parte de nuevo; después solo se calla o se vuelve a oír. */
  const sono = useRef(false);

  function cargar(v: HTMLVideoElement) {
    const src = matchMedia(CELULAR).matches ? "/videos/demo-inicio-movil.mp4" : "/videos/demo-inicio.mp4";
    if (v.getAttribute("src") === src) return;
    v.src = src;
    // React no escribe `muted` en el HTML, y sin eso el celular no lo deja partir.
    v.muted = true;
  }

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    // Con ahorro de datos o menos movimiento no parte solo: queda la imagen, el botón para verlo y se puede seguir.
    if (ahorro || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const ya = setTimeout(() => setLibre(true), 0);
      return () => clearTimeout(ya);
    }
    cargar(v);
    // «AbortError» es una pausa nuestra antes de que alcance a partir, no que el celular lo impida.
    v.play()?.catch((e) => { if (e?.name !== "AbortError") { conImagen.current = true; setImagen(true); } });
    let ultimo = -1;
    let desde = performance.now();
    const reloj = setInterval(() => {
      const ahora = performance.now();
      if (visto.current !== ultimo || document.hidden || pausado.current) {
        ultimo = visto.current;
        desde = ahora;
      } else if (ahora - desde > PEGADO_MS) setLibre(true);
    }, 500);
    // Fuera de la pantalla no sigue sonando. Al volver, si el celular no lo deja partir con sonido, sigue callado.
    const cambio = () => {
      if (conImagen.current || pausado.current || v.ended) return;
      if (document.hidden) return v.pause();
      v.play()?.catch(() => {
        v.muted = true;
        setSuena(false);
        v.play()?.catch(() => setLibre(true));
      });
    };
    document.addEventListener("visibilitychange", cambio);
    return () => { clearInterval(reloj); document.removeEventListener("visibilitychange", cambio); };
  }, []);

  // Al pasar al paso siguiente, o volver atrás, el sonido se corta.
  useEffect(() => {
    const v = video.current;
    return () => { if (v) { v.muted = true; v.pause(); } };
  }, []);

  // La pantalla va en negro: también lo que se asoma detrás de la barra del navegador.
  useEffect(() => {
    const partes = [document.documentElement, document.body];
    const antes = partes.map((e) => e.style.background);
    for (const e of partes) e.style.background = "#000";
    return () => partes.forEach((e, i) => { e.style.background = antes[i]; });
  }, []);

  const terminar = useCallback(() => { completa.current = true; setLibre(true); }, []);
  const contar = useCallback((segundos: number) => {
    visto.current += segundos;
    setResta(Math.max(0, Math.ceil(DEMO_INICIO.segundos - visto.current)));
    if (visto.current >= DEMO_INICIO.segundos) terminar();
  }, [terminar]);

  // Con la imagen no hay eventos de avance: se cuentan los segundos a la vista.
  useEffect(() => {
    if (!corre) return;
    let antes = performance.now();
    const reloj = setInterval(() => {
      const ahora = performance.now();
      if (!document.hidden) contar((ahora - antes) / 1000);
      antes = ahora;
      if (completa.current) clearInterval(reloj);
    }, 250);
    return () => clearInterval(reloj);
  }, [corre, contar]);

  function alternar() {
    const v = video.current;
    if (!v) return;
    pausado.current = !v.paused;
    if (!v.paused) return v.pause();
    cargar(v);
    v.play()?.catch(() => setLibre(true));
  }

  /** `play()` va en el mismo toque, sin esperas antes: si no, el iPhone no deja sonar. Con la imagen, vuelve el video. */
  function sonar() {
    const v = video.current;
    if (!v) return;
    if (suena) { v.muted = true; return setSuena(false); }
    cargar(v);
    if (!sono.current || v.ended) { v.currentTime = 0; iba.current = 0; }
    v.muted = false;
    pausado.current = false;
    conImagen.current = false;
    setImagen(false);
    setCorre(false);
    v.play()?.then(() => { sono.current = true; setSuena(true); }, () => {
      v.muted = true;
      v.play()?.catch(() => { conImagen.current = true; setImagen(true); });
    });
  }

  function seguir() {
    const segundos = Math.min(DEMO_INICIO.segundos, Math.round(visto.current));
    alSeguir({ como: completa.current ? "completa" : segundos ? "antes" : "sin_video", segundos });
  }

  return (
    <>
      <h1 className={s.titulo}>Así funciona, <span className={`${s.grad} ${s.junto}`}>en 20 segundos.</span></h1>
      <div className={`${s.medio} ${s.demo}`} data-imagen={imagen || undefined}>
        <video ref={video} muted playsInline preload="none" disablePictureInPicture aria-label={DEMO_INICIO.descripcion} data-registro-demo
          onTimeUpdate={({ currentTarget: { currentTime: t } }) => { if (t > iba.current) contar(t - iba.current); iba.current = t; }}
          onPlaying={() => { setAnda(true); if (!partio.current) { partio.current = true; alPartir(); } }} onPause={() => setAnda(false)} onError={() => setLibre(true)}
          onEnded={(e) => { e.currentTarget.muted = true; setSuena(false); setAnda(false); terminar(); }} />
        {imagen && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={IMAGEN} alt={DEMO_INICIO.descripcion} width={540} height={676} data-registro-demo-imagen
            onLoad={() => { setCorre(true); if (!partio.current) { partio.current = true; alPartir(); } }} onError={() => setLibre(true)} />
        )}
        <button type="button" onClick={alternar} aria-label={anda ? "Pausar la demo" : "Reproducir la demo"}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={anda ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} /></svg>
        </button>
        <button type="button" className={s.sonido} onClick={sonar} aria-label={suena ? "Silenciar" : undefined} data-suena={suena || undefined} data-registro-demo-sonido>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4.5v-15L8 9z" /><path d={suena ? "M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" : "M16.5 9.5l5 5M21.5 9.5l-5 5"} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          {!suena && "Activar sonido"}
        </button>
      </div>
      <div className={s.pie}>
        <button type="button" className={s.boton} disabled={!libre} onClick={seguir} data-registro-demo-seguir>{libre ? "Siguiente" : `Siguiente en ${resta} s`}</button>
      </div>
    </>
  );
}
