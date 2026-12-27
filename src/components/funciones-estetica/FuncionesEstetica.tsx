// «Funciones claves para clínicas estéticas»: ocho tarjetas con un dibujo y una línea. Textos en content/funciones-estetica.ts.
import type { ReactNode } from "react";
import { FUNCIONES_ESTETICA, type FuncionEsteticaId } from "@/content/funciones-estetica";
import s from "./FuncionesEstetica.module.css";

/** Rostro y torso de línea. Los trazos llevan su color en el propio dibujo. */
const LINEA = { fill: "none", stroke: "#7A74A6", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const AZUL = "#3B82F6";
const VIOLETA = "#7C3AED";
const MAGENTA = "#D946EF";

const Rostro = ({ antes = false }: { antes?: boolean }) => (
  <g {...LINEA}>
    <path fill="#fff" d="M32 40c0 26 11 48 28 48s28-22 28-48C88 22 76 14 60 14S32 22 32 40Z" />
    <path fill="#DDD8F3" d="M30 46C25 20 41 7 60 7s35 13 30 39c-3-10-9-17-17-21-12 7-27 8-37 7-3 4-5 9-6 14Z" />
    <path d="M50 86v12M70 86v12M41 46c3-2 8-2 11 0M68 46c3-2 8-2 11 0M42 53c3-2 6-2 9 0M69 53c3-2 6-2 9 0M60 52l-3 13c2 2 4 2 6 0M52 74c5-3 11-3 16 0-5 5-11 5-16 0Z" />
    {antes && <path strokeWidth={1.6} d="M52 36h16M54 31h12M48 66c-2 3-3 6-3 10M72 66c2 3 3 6 3 10" />}
  </g>
);
const Torso = ({ espalda = false }: { espalda?: boolean }) => (
  <g {...LINEA}>
    <path fill="#fff" d="M34 4c2 15 6 24 6 34 0 12-9 18-10 32-1 11 1 20 1 30h58c0-10 2-19 1-30-1-14-10-20-10-32 0-10 4-19 6-34" />
    {espalda
      ? <path d="M60 8v62M48 14c-3 6-3 12 0 18M72 14c3 6 3 12 0 18M60 78v22M38 96c6 5 15 5 22-2 7 7 16 7 22 2" />
      : <path d="M44 20c5 5 11 5 16 0 5 5 11 5 16 0M60 62v5M39 82c7 9 13 13 21 18 8-5 14-9 21-18" />}
  </g>
);
/** Las zonas que se marcan en la app: con color, las elegidas; en gris, las demás. */
const Zonas = ({ puntos }: { puntos: [number, number, string?][] }) => (
  <>{puntos.map(([x, y, color]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={color ? 5 : 3.6} fill={color ?? "#fff"} stroke={color ? "#fff" : "#A9A4CC"} strokeWidth={1.5} />)}</>
);

const DIBUJOS: Record<FuncionEsteticaId, ReactNode> = {
  sesiones: (
    <div className={s.papel}>
      <b>HIFU facial</b>
      <span>Sesión 3 de 6</span>
      <i className={s.puntos}>{[1, 1, 1, 0, 0, 0].map((x, i) => <i key={i} data-on={x || undefined} />)}</i>
    </div>
  ),
  evolucion: (
    <dl className={s.papel}>
      <div><dt>Zona</dt><dd>Pómulos</dd></div>
      <div><dt>Producto</dt><dd>Radiesse</dd></div>
      <div><dt>Dosis</dt><dd>1,5 ml</dd></div>
    </dl>
  ),
  ficha: (
    <dl className={s.papel}>
      <div><dt>Fototipo</dt><dd>III</dd></div>
      <div><dt>Alergias</dt><dd>Lidocaína</dd></div>
      <div><dt>Previo</dt><dd>Sculptra</dd></div>
    </dl>
  ),
  consentimiento: (
    <div className={s.papel}>
      <b>Endoláser</b>
      <svg viewBox="0 0 120 34" className={s.firma}><path fill="none" stroke="#1E1B4B" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" d="M6 24c8-18 15-20 14-8-1 9-6 12-7 6 0-8 16-14 19-8 2 5-5 10-3 11 4 1 9-12 12-11 2 1-3 10 0 10 5 0 8-14 13-13 4 1-3 12 2 12 9 0 16-6 30-9 8-2 14-2 24-3" /></svg>
      <span className={s.ok}>Firmado</span>
    </div>
  ),
  facial: (
    <svg viewBox="0 0 120 104">
      <Rostro />
      <Zonas puntos={[[60, 34, AZUL], [43, 65, VIOLETA], [77, 65, VIOLETA], [60, 74, MAGENTA], [60, 84], [41, 42], [79, 42]]} />
    </svg>
  ),
  corporal: (
    <svg viewBox="24 0 152 104">
      <Torso />
      <Zonas puntos={[[60, 52, VIOLETA], [45, 60, AZUL], [75, 60, AZUL], [60, 12], [46, 90], [74, 90]]} />
      <g transform="translate(80 0)">
        <Torso espalda />
        <Zonas puntos={[[46, 88, MAGENTA], [74, 88, MAGENTA], [60, 20], [60, 54]]} />
      </g>
    </svg>
  ),
  fotos: (
    <div className={s.par}>
      {["Sesión 1", "Sesión 6"].map((x, i) => <span key={x} data-n={i}><svg viewBox="24 4 72 96"><Rostro antes={i === 0} /></svg>{x}</span>)}
    </div>
  ),
  saldo: (
    <div className={s.papel}>
      <b>Radiofrecuencia</b>
      <span>Le quedan 4 de 10</span>
      <i className={s.barra} />
    </div>
  ),
};

export default function FuncionesEstetica() {
  const grupos = [
    { titulo: "Disponible hoy", lista: true },
    { titulo: "Muy pronto", lista: false },
  ];
  return (
    <div className={`banda-lavanda ${s.fondo}`} data-funciones-estetica>
      <div className="banda-panel">
        <h2 className={s.titulo}>Funciones claves para <span className={`titulo-grad ${s.nicho}`}>clínicas estéticas</span></h2>
        {grupos.map((g) => (
          <div key={g.titulo} className={s.grupo} data-pronto={!g.lista || undefined}>
            <h3>{g.titulo}</h3>
            <ul>
              {FUNCIONES_ESTETICA.filter((f) => f.lista === g.lista).map((f) => (
                <li key={f.id}>
                  <div className={s.dibujo} aria-hidden="true">{DIBUJOS[f.id]}</div>
                  <div className={s.texto}><h4>{f.titulo}</h4><p>{f.texto}</p></div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
