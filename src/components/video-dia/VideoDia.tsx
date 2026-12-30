"use client";

// El día de una clínica, en 30 segundos y sin sonido (Ricardo, 30-dic-2026). La clínica se ve con volumen, desde arriba, y casi sin
// pantallas de la app, para que no quede vieja cuando cambie la interfaz. Va arriba en /planes: en la portada repetía el recorrido por el plano.
// Parte solo al llegar a él y se queda en el último cuadro. Con menos movimiento, ahorro de datos o batería baja queda la imagen con su botón.

import { useEffect, useRef, useState } from "react";
import s from "./VideoDia.module.css";

const CELULAR = "(max-width: 900px)";
const DESCRIPCION =
  "Animación sin sonido. A las 23:40 una paciente pregunta por una rinomodelación. El mensaje llega a la clínica junto a los de Instagram y Facebook, la IA del plan Vertex le ofrece hora, la cita cae en la agenda, queda pagada, sale el recordatorio, la atienden con su ficha lista y la clínica ve lo que vendió.";

type Estado = "imagen" | "anda" | "pausa" | "fin";

export default function VideoDia() {
  const video = useRef<HTMLVideoElement>(null);
  /** La persona lo pausó o ya terminó: no vuelve a partir solo. */
  const quieto = useRef(false);
  const [estado, setEstado] = useState<Estado>("imagen");

  function partir(v: HTMLVideoElement) {
    if (!v.getAttribute("src")) v.src = matchMedia(CELULAR).matches ? "/videos/dia-clinica-volumen-movil.mp4" : "/videos/dia-clinica-volumen.mp4";
    // React no escribe `muted` en el HTML, y sin eso el celular no lo deja partir.
    v.muted = true;
    v.play()?.catch(() => {});
  }

  useEffect(() => {
    const v = video.current;
    const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!v || ahorro || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (quieto.current) return;
      if (e.isIntersecting) partir(v);
      else v.pause();
    }, { threshold: 0.5 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  function alternar() {
    const v = video.current;
    if (!v) return;
    quieto.current = !v.paused;
    if (v.paused) partir(v);
    else v.pause();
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
      <button type="button" onClick={alternar}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={estado === "anda" ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} /></svg>
        {estado === "anda" ? "Pausar" : estado === "fin" ? "Ver de nuevo" : estado === "pausa" ? "Seguir" : "Ver el video"}
      </button>
    </div>
  );
}
