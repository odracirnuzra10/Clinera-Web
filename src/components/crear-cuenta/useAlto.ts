"use client";

import { useEffect, type RefObject } from "react";

/** Un teclado abierto deja menos de esta parte de la pantalla. */
const CON_TECLADO = 0.75;

/** Con teclado, lo que hace falta para que la primera pantalla conserve su título. */
const CABE_TITULO = 380;

/** El teclado del celular no achica `100dvh`: se mide lo que de verdad queda a la vista, para que el botón no quede tapado. */
export function useAlto(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const vv = window.visualViewport;
    const el = ref.current;
    if (!vv || !el) return;
    // La página no se mueve ni rebota al arrastrar: cada paso es una pantalla (Ricardo, 25-dic-2026).
    const celular = window.matchMedia("(max-width:900px)");
    const fijar = (si = celular.matches) => {
      for (const { style } of [document.documentElement, document.body]) {
        style.overflow = si ? "hidden" : "";
        style.overscrollBehavior = si ? "none" : "";
      }
    };
    const cambia = () => fijar();
    fijar();
    celular.addEventListener("change", cambia);
    let mayor = 0;
    let ancho = 0;
    const medir = () => {
      // Con zoom de los dedos no se toca nada: la persona está leyendo de cerca.
      if (vv.scale > 1.01) return;
      if (vv.width !== ancho) { ancho = vv.width; mayor = 0; }
      mayor = Math.max(mayor, vv.height);
      el.style.setProperty("--alto", `${Math.round(vv.height)}px`);
      el.style.setProperty("--arriba", `${Math.round(vv.offsetTop)}px`);
      const escribe = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "");
      el.toggleAttribute("data-teclado", escribe && vv.height < mayor * CON_TECLADO);
      el.toggleAttribute("data-holgado", vv.height >= CABE_TITULO);
    };
    medir();
    vv.addEventListener("resize", medir);
    vv.addEventListener("scroll", medir);
    return () => { fijar(false); celular.removeEventListener("change", cambia); vv.removeEventListener("resize", medir); vv.removeEventListener("scroll", medir); };
  }, [ref]);
}
