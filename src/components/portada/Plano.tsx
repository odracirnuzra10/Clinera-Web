// Plano de una clínica visto desde arriba (Ricardo, 24-dic-2026). Dibujo propio: siete piezas y el camino de una cita.
// En computador la cámara de Portada.tsx se mueve por él; en celular cada paso muestra su pieza. Coordenadas del mundo: 1880 × 1100.
import type { ReactNode } from "react";
import type { EscenaId } from "@/content/portada";
import s from "./Portada.module.css";

export const MUNDO = { ancho: 1880, alto: 1100 };
/** Centro de cada pieza, en coordenadas del mundo. */
export const PIEZAS: Record<EscenaId, { x: number; y: number; nombre: string }> = {
  mensaje: { x: 230, y: 300, nombre: "En su casa, 23:40" },
  respuesta: { x: 730, y: 300, nombre: "Recepción" },
  agenda: { x: 1190, y: 300, nombre: "Agenda" },
  pago: { x: 1650, y: 300, nombre: "Caja" },
  recordatorio: { x: 1650, y: 800, nombre: "Sala de espera" },
  ficha: { x: 1190, y: 800, nombre: "Box 1" },
  numeros: { x: 730, y: 800, nombre: "Tu oficina" },
};
const CAMINO = "M230 470 C 300 540, 420 520, 500 505 L 1650 505 C 1720 505, 1730 545, 1660 552 L 560 552 C 500 552, 480 600, 520 650";

const Planta = ({ x, y, r = 24 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#DDF3E7" />
    {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} rx={r * 0.24} ry={r * 0.5} cy={-r * 0.42} transform={`rotate(${a})`} fill="#7CC9A0" />)}
    <circle r={r * 0.2} fill="#4FA97B" />
  </g>
);
const Silla = ({ x, y, g = 0, c = "#C4B5FD" }: { x: number; y: number; g?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${g})`}><rect x="-19" y="-17" width="38" height="34" rx="10" fill={c} /><rect x="-21" y="-23" width="42" height="11" rx="5.5" fill="#8B5CF6" opacity=".75" /></g>
);
/** Persona vista desde arriba: hombros, cabeza y pelo. */
const Persona = ({ x, y, g = 0, ropa, pelo }: { x: number; y: number; g?: number; ropa: string; pelo: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${g})`}><ellipse rx="27" ry="15" fill={ropa} /><circle r="13" fill={pelo} /><path d="M-9 -8 A12 12 0 0 1 9 -8 Q0 -3 -9 -8Z" fill="#F3C9A8" /></g>
);
const Muro = ({ d }: { d: string }) => <path d={d} fill="none" stroke="#2A2440" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />;

const MUEBLES: Record<EscenaId, ReactNode> = {
  mensaje: (
    <>
        <rect x="30" y="80" width="400" height="420" rx="34" fill="#1E1B3A" />
        <rect x="52" y="102" width="356" height="376" rx="20" fill="#2B2752" />
        <rect x="92" y="404" width="276" height="62" rx="22" fill="#6D5BD0" /><rect x="104" y="392" width="118" height="42" rx="14" fill="#8576E0" /><rect x="238" y="392" width="118" height="42" rx="14" fill="#8576E0" />
        <Persona x={166} y={428} ropa="#F0ABFC" pelo="#3B2417" />
        <circle cx="342" cy="430" r="13" fill="#FDE68A" /><circle cx="342" cy="430" r="34" fill="#FDE68A" opacity=".16" />
    </>
  ),
  respuesta: (
    <>
        <path d="M560 416 H846 Q872 416 872 390 V360 H908 V410 Q908 452 866 452 H560Z" fill="#fff" stroke="#D6D0F2" strokeWidth="3" />
        <rect x="640" y="424" width="58" height="9" rx="4" fill="#2A2440" /><Silla x={672} y={388} g={0} /><Persona x={672} y={390} g={180} ropa="#3B82F6" pelo="#5B3420" />
        <Planta x={552} y={130} /><Planta x={908} y={128} r={20} />
    </>
  ),
  agenda: (
    <>
        <rect x="1040" y="404" width="300" height="56" rx="26" fill="#fff" stroke="#D6D0F2" strokeWidth="3" />
        <Silla x={1100} y={384} /><Silla x={1190} y={384} /><Silla x={1280} y={384} /><Persona x={1190} y={386} g={180} ropa="#A78BFA" pelo="#1F1B2E" /><Planta x={990} y={438} r={22} />
    </>
  ),
  pago: (
    <>
        <rect x="1500" y="404" width="230" height="54" rx="12" fill="#fff" stroke="#EBCBF0" strokeWidth="3" /><rect x="1532" y="415" width="50" height="32" rx="7" fill="#2A2440" /><rect x="1540" y="421" width="34" height="13" rx="3" fill="#A7F3D0" />
        <Silla x={1660} y={384} c="#F5C2FA" /><Persona x={1660} y={386} g={180} ropa="#D946EF" pelo="#7A4A21" /><Planta x={1826} y={432} />
    </>
  ),
  recordatorio: (
    <>
        <Silla x={1480} y={980} g={180} /><Silla x={1540} y={980} g={180} /><Silla x={1600} y={980} g={180} /><Silla x={1660} y={980} g={180} /><Persona x={1540} y={976} ropa="#60A5FA" pelo="#2E2A26" /><Persona x={1660} y={976} ropa="#F0ABFC" pelo="#3B2417" /><Planta x={1826} y={972} />
        <circle cx="1748" cy="972" r="26" fill="#fff" stroke="#CFE0FB" strokeWidth="3" /><rect x="1736" y="962" width="24" height="18" rx="3" fill="#93C5FD" />
    </>
  ),
  ficha: (
    <>
        <rect x="1060" y="946" width="210" height="58" rx="24" fill="#fff" stroke="#BFE5D4" strokeWidth="3" /><rect x="1072" y="954" width="44" height="42" rx="14" fill="#CDEFE0" /><Persona x={1330} y={972} g={-90} ropa="#fff" pelo="#1F1B2E" /><circle cx="1010" cy="972" r="20" fill="#fff" stroke="#BFE5D4" strokeWidth="3" /><path d="M1010 962v20M1000 972h20" stroke="#4FA97B" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  numeros: (
    <>
        <rect x="620" y="946" width="230" height="52" rx="12" fill="#fff" stroke="#F3D3B4" strokeWidth="3" /><rect x="700" y="962" width="66" height="9" rx="4" fill="#2A2440" /><Silla x={734} y={930} c="#FBCFA4" /><Persona x={734} y={932} g={180} ropa="#0F172A" pelo="#3A2A20" /><Planta x={562} y={966} r={26} />
    </>
  ),
};

/** Piso de cada pieza: x, y, ancho, alto y color. */
export const PISOS: Record<EscenaId, [number, number, number, number, string]> = {
  mensaje: [30, 80, 400, 420, "#1E1B3A"],
  respuesta: [510, 84, 440, 400, "#EAF2FF"],
  agenda: [950, 84, 460, 400, "#F1ECFF"],
  pago: [1410, 84, 462, 400, "#FCEBFD"],
  recordatorio: [1410, 574, 462, 442, "#EAF2FF"],
  ficha: [950, 574, 460, 442, "#E8F7F1"],
  numeros: [510, 574, 440, 442, "#FFF3E8"],
};

/** Una sola pieza del plano, para el celular: el piso llena el cuadro y los muebles quedan abajo. */
export function Pieza({ id }: { id: EscenaId }) {
  const [x, y, ancho, alto] = PISOS[id];
  const abajo = 130;
  return (
    <span className={s.pieza}>
      <svg viewBox={`${x} ${y + alto - abajo} ${ancho} ${abajo}`} aria-hidden="true">{MUEBLES[id]}</svg>
    </span>
  );
}

export default function Plano({ avance, children }: { /** 0 a 6; −1 = vista completa */ avance: number; children: ReactNode }) {
  return (
    <>
      <svg className={s.plano} viewBox={`0 0 ${MUNDO.ancho} ${MUNDO.alto}`} aria-hidden="true">
        <defs>
          <linearGradient id="pl-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3B82F6" /><stop offset=".5" stopColor="#7C3AED" /><stop offset="1" stopColor="#D946EF" /></linearGradient>
          <pattern id="pl-piso" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M46 0H0V46" fill="none" stroke="#fff" strokeWidth="2" opacity=".7" /></pattern>
        </defs>

        {MUEBLES.mensaje}

        {/* Calle */}
        <rect x="444" y="40" width="44" height="1020" rx="22" fill="#F1F1F6" /><path d="M466 70V1030" stroke="#fff" strokeWidth="5" strokeDasharray="22 20" />

        {/* Pisos de la clínica */}
        <rect x="506" y="80" width="1370" height="940" rx="26" fill="#FAFAFF" />
        {(Object.keys(PISOS) as EscenaId[]).filter((id) => id !== "mensaje").map((id) => { const [x, y, w, h, c] = PISOS[id]; return <rect key={id} x={x} y={y} width={w} height={h} fill={c} />; })}
        <rect x="510" y="84" width="1362" height="932" fill="url(#pl-piso)" />

        {MUEBLES.respuesta}{MUEBLES.agenda}{MUEBLES.pago}{MUEBLES.recordatorio}{MUEBLES.ficha}{MUEBLES.numeros}

        {/* Muros, con sus puertas hacia el pasillo */}
        <Muro d="M506 505 V80 H1876 V1020 H506 V560" />
        <Muro d="M950 80 V484 M1410 80 V484 M950 574 V1020 M1410 574 V1020" />
        <Muro d="M510 484 H690 M770 484 H1150 M1230 484 H1610 M1690 484 H1872" />
        <Muro d="M510 574 H690 M770 574 H1150 M1230 574 H1610 M1690 574 H1872" />

        <path d={CAMINO} className={s.camino} pathLength={100} stroke="url(#pl-g)" style={{ strokeDashoffset: 100 - [8, 24, 40, 56, 63, 80, 100][Math.max(0, avance)] * (avance < 0 ? 0 : 1) }} />
      </svg>
      {(Object.keys(PIEZAS) as EscenaId[]).map((id) => (
        <span key={id} className={s.letrero} data-noche={id === "mensaje" || undefined} style={{ left: PIEZAS[id].x, top: PIEZAS[id].y > 500 ? 594 : 100 }}>{PIEZAS[id].nombre}</span>
      ))}
      {children}
    </>
  );
}
