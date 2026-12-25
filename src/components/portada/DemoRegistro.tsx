"use client";

// Demo de 20 s del registro (Ricardo, 25-dic-2026: «una demo del paso a paso en 20 segundos para que vean lo fácil que es»).
// Vertical en celular y horizontal en computador, sin audio. No pesa en la carga: el video se pide al acercarse; antes hay una imagen.

import { useEffect, useRef, useState } from "react";
import { CtaRegistro } from "@/components/cta/CtaPar";
import { CTA_PORTADA, DEMO_REGISTRO } from "@/content/portada";
import s from "./Portada.module.css";

const CELULAR = "(max-width: 700px)";

export default function DemoRegistro() {
  const ref = useRef<HTMLVideoElement>(null);
  /** La persona lo pausó: no vuelve a partir solo. */
  const pausado = useRef(false);
  const [anda, setAnda] = useState(false);
  const [listo, setListo] = useState(false);

  function cargar(v: HTMLVideoElement) {
    const src = matchMedia(CELULAR).matches ? "/videos/demo-registro-movil.mp4" : "/videos/demo-registro.mp4";
    if (v.getAttribute("src") !== src) v.src = src;
    // React no escribe `muted` en el HTML, y sin eso el celular no lo deja partir.
    v.muted = true;
  }

  useEffect(() => {
    const v = ref.current;
    if (!v || !("IntersectionObserver" in window)) return;
    const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (ahorro || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let aLaVista = false;
    const partir = () => {
      if (!aLaVista || pausado.current) return;
      cargar(v);
      v.play().catch(() => { /* El navegador no lo dejó partir: queda la imagen y el botón. */ });
    };
    const io = new IntersectionObserver(([e]) => {
      aLaVista = e.isIntersecting;
      if (aLaVista) partir();
      else v.pause();
    }, { threshold: 0.35 });
    io.observe(v);
    const mq = matchMedia(CELULAR);
    mq.addEventListener("change", partir);
    return () => { io.disconnect(); mq.removeEventListener("change", partir); };
  }, []);

  function alternar() {
    const v = ref.current;
    if (!v) return;
    pausado.current = !v.paused;
    if (!v.paused) return v.pause();
    cargar(v);
    v.play().catch(() => {});
  }

  return (
    <section className={s.demo} aria-labelledby="po-demo" data-home2="demo-registro">
      <h2 id="po-demo" className={s.h2}>{DEMO_REGISTRO.titulo} <span className={s.grad}>{DEMO_REGISTRO.destacado}</span></h2>
      <p className={s.bajada}>{DEMO_REGISTRO.bajada}</p>
      <div className={s.demoCaja} data-listo={listo || undefined}>
        <picture>
          <source media={CELULAR} srcSet="/videos/demo-registro-movil.webp" />
          <img src="/videos/demo-registro.webp" alt="" loading="lazy" decoding="async" />
        </picture>
        <video ref={ref} muted loop playsInline preload="none" disablePictureInPicture aria-label={DEMO_REGISTRO.descripcion}
          onPlaying={() => { setAnda(true); setListo(true); }} onPause={() => setAnda(false)} />
        <button type="button" onClick={alternar} aria-label={anda ? "Pausar la demo" : "Reproducir la demo"}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={anda ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} /></svg>
        </button>
      </div>
      <p className={s.demoCta}><CtaRegistro texto={CTA_PORTADA} datos={{ "data-plan-elegido": "gratis" }} /></p>
    </section>
  );
}
