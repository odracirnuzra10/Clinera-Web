// Vista previa de los cuatro pasos para empezar, antes de crear la cuenta (Ricardo, 25-dic-2026).
// La persona pasa cada paso con «Siguiente»: no avanza sola ni se puede saltar. No pide datos ni guarda nada.

import { IconoCanal } from "@/components/portada/Escenas";
import { VISTA_PREVIA } from "@/content/crear-cuenta";
import s from "./CrearCuenta.module.css";

const DE_EJEMPLO = ["Rinomodelación", "HIFU", "Endoláser"];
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
