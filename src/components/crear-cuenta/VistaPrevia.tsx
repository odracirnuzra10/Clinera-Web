"use client";

// Vista previa de los cuatro pasos para empezar, antes de crear la cuenta (Ricardo, 25-dic-2026).
// Avanza sola en pocos segundos, se puede saltar y tocar un paso la deja quieta ahí. No pide datos ni guarda nada.

import { useCallback, useEffect, useState } from "react";
import { IconoCanal } from "@/components/portada/Escenas";
import { VISTA_PREVIA } from "@/content/crear-cuenta";
import s from "./CrearCuenta.module.css";

/** Lo que dura cada paso en pantalla. */
const PASO_MS = 2600;

export function useVista(activa: boolean, total: number) {
  const [actual, setActual] = useState(0);
  const [lista, setLista] = useState(false);
  const ultimo = total - 1;

  useEffect(() => {
    if (!activa || lista) return;
    // Quien pidió menos movimiento avanza a mano.
    const quieta = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reloj = setTimeout(() => {
      if (quieta || actual === ultimo) setLista(true);
      else setActual(actual + 1);
    }, quieta ? 0 : actual === ultimo ? PASO_MS / 2 : PASO_MS);
    return () => clearTimeout(reloj);
  }, [activa, lista, actual, ultimo]);

  const ver = useCallback((i: number) => { setLista(true); setActual(i); }, []);
  const terminar = useCallback(() => setLista(true), []);
  return { actual, lista, ver, terminar };
}

const DE_EJEMPLO = ["Evaluación", "Control", "Limpieza"];
const DURACIONES = ["30 min", "45 min", "60 min"];
const Listo = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>;

/** Una imagen simple por paso, con los tratamientos de la clínica si se leyeron de su sitio. */
export function EscenaVista({ id, texto, clinica, tratamientos }: { id: (typeof VISTA_PREVIA)[number]["id"]; texto: string; clinica: string; tratamientos: string[] }) {
  const tres = [...tratamientos, ...(tratamientos.length ? [] : DE_EJEMPLO)].slice(0, 3);
  return (
    <div className={s.escena} key={id} role="img" aria-label={texto} data-registro-escena={id}>
      <p className={s.agendaTit}><b>{clinica}</b><span>Ejemplo</span></p>
      {id === "canales" && (
        <ul className={s.filas}>
          {([["wa", "WhatsApp"], ["ig", "Instagram"], ["fb", "Facebook"]] as const).map(([c, n]) => <li key={c}><IconoCanal c={c} /><b>{n}</b><em><Listo />Conectado</em></li>)}
        </ul>
      )}
      {id === "tratamientos" && (
        <ul className={s.filas}>
          {tres.map((t, i) => <li key={t}><i><Listo /></i><b>{t}</b><span>{DURACIONES[i]}</span></li>)}
        </ul>
      )}
      {id === "agente" && (
        <div className={s.notas}>
          <p><small>Cómo saluda</small>Con un tono cercano y con el nombre de la clínica.</p>
          <p><small>Cómo ofrece una cita</small>Propone dos horarios y confirma el que elija.</p>
        </div>
      )}
      {id === "comienza" && (
        <div className={s.charla}>
          <p>Hola, ¿tienen hora esta semana?</p>
          <p>Sí. ¿Te acomoda el martes a las 11:30?</p>
          <p><i><Listo /></i><span><b>Cita agendada</b><small>Martes, 11:30 · {tres[0]}</small></span></p>
        </div>
      )}
    </div>
  );
}
