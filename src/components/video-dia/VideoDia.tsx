"use client";

// El día de una clínica, en 30 segundos y narrado (30-dic-2026, voz elegida por Ricardo). La clínica se ve con volumen, desde arriba, y casi sin
// pantallas de la app, para que no quede vieja cuando cambie la interfaz. Va arriba en /planes: en la portada repetía el recorrido por el plano.
// Parte solo y en silencio al llegar a él, porque el navegador no deja otra cosa; «Activar sonido» lo muestra desde el principio con la voz. Se queda en el último cuadro. Con menos movimiento, ahorro de datos o batería baja queda la imagen con su botón.

import { useEffect, useRef, useState } from "react";
import s from "./VideoDia.module.css";

const CELULAR = "(max-width: 900px)";
const DESCRIPCION =
  "Animación de 30 segundos, con narración si activas el sonido. A las 23:40 una paciente pregunta por una rinomodelación. El mensaje llega a la clínica junto a los de Instagram y Facebook, la IA del plan Vertex le ofrece hora, la cita cae en la agenda, queda pagada, sale el recordatorio, la atienden con su ficha lista y la clínica ve lo que vendió.";

type Estado = "imagen" | "anda" | "pausa" | "fin";

export default function VideoDia() {
  const video = useRef<HTMLVideoElement>(null);
  /** La persona lo pausó o ya terminó: no vuelve a partir solo. */
  const quieto = useRef(false);
  /** La primera vez con sonido parte desde el principio; después sigue donde iba. */
  const sono = useRef(false);
  const [estado, setEstado] = useState<Estado>("imagen");
  const [suena, setSuena] = useState(false);

  function partir(v: HTMLVideoElement, conSonido = false) {
    if (!v.getAttribute("src")) v.src = matchMedia(CELULAR).matches ? "/videos/dia-clinica-voz-movil.mp4" : "/videos/dia-clinica-voz.mp4";
    // React no escribe `muted` en el HTML, y sin eso el celular no lo deja partir.
    v.muted = !conSonido;
    v.play()?.catch(() => {});
  }

  useEffect(() => {
    const v = video.current;
    const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!v || ahorro || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (quieto.current) return;
      // Si ya activó el sonido, al volver sigue con la voz: `muted` queda como la persona lo dejó.
      if (e.isIntersecting) partir(v, Boolean(v.getAttribute("src")) && !v.muted);
      else v.pause();
    }, { threshold: 0.5 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  function alternar() {
    const v = video.current;
    if (!v) return;
    quieto.current = !v.paused;
    if (v.paused) partir(v, suena);
    else v.pause();
  }

  function sonar() {
    const v = video.current;
    if (!v) return;
    setSuena(!suena);
    if (suena) { v.muted = true; return; }
    // Todo dentro del toque: el iPhone solo deja sonar si `play()` sale del mismo gesto.
    quieto.current = false;
    if (v.getAttribute("src") && !sono.current) v.currentTime = 0;
    sono.current = true;
    partir(v, true);
  }

  return (
    <div className={s.dia} data-video-dia data-estado={estado}>
      <picture>
        <source media={CELULAR} srcSet="/videos/dia-clinica-volumen-movil.webp" width={864} height={1080} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/videos/dia-clinica-volumen.webp" alt="" width={1600} height={900} decoding="async" />
      </picture>
      <video ref={video} muted playsInline preload="none" disablePictureInPicture aria-label={DESCRIPCION}
        onPlaying={() => setEstado("anda")} onPause={(e) => setEstado(e.currentTarget.ended ? "fin" : "pausa")}
        onEnded={() => { quieto.current = true; setEstado("fin"); }} />
      <div className={s.botones}>
      <button type="button" onClick={alternar}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={estado === "anda" ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} /></svg>
        {estado === "anda" ? "Pausar" : estado === "fin" ? "Ver de nuevo" : estado === "pausa" ? "Seguir" : "Ver el video"}
      </button>
      <button type="button" className={suena ? undefined : s.sonido} onClick={sonar}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={suena ? "M4 9v6h4l5 4V5L8 9zM16 9.5l5 5M21 9.5l-5 5" : "M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.6 6.4a8 8 0 0 1 0 11.2"} /></svg>
        {suena ? "Silenciar" : "Activar sonido"}
      </button>
      </div>
    </div>
  );
}
