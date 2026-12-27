// Las pantallas del recorrido: datos de ejemplo. Los tratamientos los dio Ricardo (27-dic-2026). Radiesse y Sculptra son marcas
// de terceros: solo como dato dentro de una agenda o ficha, sin logos ni dar a entender un convenio.
// Lo que solo hace la IA va rotulado «Con Vertex».
import type { EscenaId } from "@/content/portada";
import s from "./Portada.module.css";

export const IconoCanal = ({ c }: { c: "wa" | "ig" | "fb" }) =>
  c === "wa" ? (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#25D366" d="M12 2C6.5 2 2 6.3 2 11.6c0 1.9.5 3.7 1.5 5.3L2 22l5.3-1.4c1.5.8 3.2 1.3 4.7 1.3 5.5 0 10-4.3 10-9.6S17.5 2 12 2zm5.7 13.6c-.2.7-1.2 1.2-1.9 1.4-.5.1-1.1.2-3.6-.8-3.1-1.3-5.1-4.5-5.2-4.7-.2-.2-1.3-1.7-1.3-3.3s.8-2.3 1.1-2.6c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.6.8 2 .8 2.1.1.2.1.3 0 .5-.1.2-.2.3-.3.5-.2.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.2 1.4 2.5 1.5.3.1.5.1.7-.1.2-.2.7-.8.9-1.1.2-.3.4-.2.7-.1.3.1 1.9.9 2.2 1.1.3.1.5.2.6.3.1.2.1.8-.1 1.5z" /></svg>
  ) : c === "ig" ? (
    <svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="#D62976" strokeWidth="2.2"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /></g><circle cx="17.3" cy="6.7" r="1.3" fill="#D62976" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1877F2" /><path fill="#fff" d="M13.4 21v-7.6h2.5l.4-3h-2.9V8.5c0-.9.3-1.4 1.5-1.4h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8v3h2.5V21z" /></svg>
  );

const Fila = ({ c, n, m, h, on }: { c: "wa" | "ig" | "fb"; n: string; m: string; h: string; on?: boolean }) => (
  <li data-on={on || undefined}><IconoCanal c={c} /><span><b>{n}</b>{m}</span><time>{h}</time></li>
);

export const ESCENAS: Record<EscenaId, React.ReactNode> = {
  mensaje: (
    <div className={s.fono}>
      <p className={s.fonoHora}>23:40</p>
      <p className={s.burbuja} data-de="paciente">Hola! ¿Cuánto vale la rinomodelación? ¿Tienen hora esta semana?</p>
    </div>
  ),
  respuesta: (
    <>
      <p className={s.barra}><b>Mensajes</b><span>3 canales</span></p>
      <ul className={s.bandeja}>
        <Fila c="wa" n="Valentina R." m="¿Tienen hora esta semana?" h="23:40" on />
        <Fila c="ig" n="Pablo M." m="Hola, quiero agendar" h="22:58" />
        <Fila c="fb" n="Inés T." m="¿Atienden los sábados?" h="22:10" />
      </ul>
      <p className={s.burbuja}>Hola, Valentina. Tengo jueves 16:30 o viernes 11:00 con la Dra. Paz.</p>
      <p className={s.firma}><i>Ana, recepción</i><i data-vertex>o la IA, con Vertex</i></p>
    </>
  ),
  agenda: (
    <>
      <p className={s.barra}><b>Agenda</b><span>Dra. Paz</span></p>
      <div className={s.semana}>
        {["Mié 13", "Jue 14", "Vie 15"].map((d) => <b key={d}>{d}</b>)}
        <i style={{ gridArea: "2/1" }} data-c="azul">10:00 HIFU</i><i style={{ gridArea: "3/3" }} data-c="rosa">12:00 Sculptra</i>
        <i style={{ gridArea: "4/1" }} data-c="rosa">15:00 Endoláser</i><i style={{ gridArea: "2/3" }} data-c="azul">10:30 Radiesse</i>
        <i style={{ gridArea: "4/2" }} data-nueva>16:30 Valentina R.<small>Rinomodelación</small></i>
      </div>
    </>
  ),
  pago: (
    <>
      <p className={s.barra}><b>Link de pago</b><span>Evaluación</span></p>
      <dl className={s.boleta}><div><dt>Paciente</dt><dd>Valentina R.</dd></div><div><dt>Cita</dt><dd>Jueves 16:30</dd></div><div><dt>Monto</dt><dd>$20.000</dd></div></dl>
      <p className={s.pagada}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>Pagada</p>
    </>
  ),
  recordatorio: (
    <div className={s.fono}>
      <p className={s.fonoHora}>09:00</p>
      <p className={s.burbuja} data-de="paciente">Hola, Valentina. Te esperamos mañana jueves a las 16:30 con la Dra. Paz. ¿Confirmas?</p>
      <p className={s.burbuja}>Sí, ahí estaré</p>
    </div>
  ),
  ficha: (
    <>
      <p className={s.barra}><b>Ficha clínica</b><span>Valentina R.</span></p>
      <dl className={s.ficha}><div><dt>Antecedentes</dt><dd>Sin alergias. Radiesse hace 8 meses.</dd></div><div><dt>Consentimiento</dt><dd>Firmado</dd></div><div><dt>Hoy</dt><dd>Evaluación para rinomodelación. Control en 15 días.</dd></div></dl>
    </>
  ),
  numeros: (
    <>
      <p className={s.barra}><b>Tu semana</b><span>Clinera Intelligence</span></p>
      <dl className={s.kpis}><div><dt>Vendido</dt><dd>$4,8 M</dd></div><div><dt>Citas</dt><dd>126</dd></div><div><dt>No llegaron</dt><dd>4 %</dd></div></dl>
      <div className={s.barras}>{[42, 58, 47, 74, 92, 38].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div>
    </>
  ),
};
