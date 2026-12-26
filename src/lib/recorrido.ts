// Hasta dónde llega cada visita al registro, cuánto se queda en cada pantalla y qué campo le da error (Ricardo, 25-dic-2026).
// Un id al azar por pestaña, en sessionStorage: sin cookie, sin nombre, correo, celular ni sitio web. Manda la foto completa cada
// vez, así un aviso perdido no deja un hueco. Si algo falla aquí, el registro sigue igual.

export const PASOS = ["portada", "sitio", "hallazgo", "datos", "demo", "vista1", "vista2", "vista3", "vista4", "activar", "app"] as const;
export type PasoRecorrido = (typeof PASOS)[number] | "asistencia";
export type CampoError = "clinica" | "nombre" | "correo" | "celular" | "motivo" | "sitio";

type Recorrido = {
  visita: string; inicio: string; n: number; paso: PasoRecorrido; hasta: (typeof PASOS)[number];
  segundos: Partial<Record<PasoRecorrido, number>>; errores: CampoError[]; sitio?: string; asistencia?: boolean; registro?: string; marcas: Record<string, string>;
};

const CLAVE = "clinera_recorrido";
/** Pasar rápido por dos pantallas manda un solo aviso. */
const JUNTAR_MS = 1_500;
const MAXIMO = 150;

let r: Recorrido | null = null;
let desde = 0;
let reloj: ReturnType<typeof setTimeout> | undefined;
let ultimo = "";
let escuchando = false;

/** De dónde llegó: el nombre del anuncio y su campaña. Los códigos de clic no salen de aquí, solo si eran de Meta o de Google. */
export function marcasDe(q: URLSearchParams): Record<string, string> {
  const fuente = (q.get("utm_source") ?? "").toLowerCase();
  const origen = fuente === "prueba" ? "prueba" : q.has("gclid") || q.has("gbraid") || q.has("wbraid") || fuente === "google" ? "google"
    : q.has("fbclid") || /meta|facebook|instagram|^ig$|^fb$/.test(fuente) ? "meta" : fuente ? "otro" : "";
  const m: Record<string, string> = origen ? { origen } : {};
  for (const k of ["utm_campaign", "utm_content", "utm_term"]) {
    const v = q.get(k);
    if (v) m[k] = v.slice(0, 120);
  }
  return m;
}

const nuevoId = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), (x) => (x % 36).toString(36)).join("");
const alaVista = () => document.visibilityState !== "hidden";

function guardar() {
  try { sessionStorage.setItem(CLAVE, JSON.stringify(r)); } catch { /* Sin almacenamiento se mide mientras la página esté abierta. */ }
}

function leer(): Recorrido | null {
  if (r) return r;
  try { r = JSON.parse(sessionStorage.getItem(CLAVE) || "null") as Recorrido | null; } catch { r = null; }
  if (r && (!r.visita || !r.segundos || !r.errores)) r = null;
  return r;
}

/** Suma lo que lleva en la pantalla. Con la pestaña escondida no corre. */
function sumar() {
  const ahora = performance.now();
  if (r && desde) r.segundos[r.paso] = (r.segundos[r.paso] ?? 0) + (ahora - desde) / 1_000;
  desde = alaVista() ? ahora : 0;
}

function mandar() {
  clearTimeout(reloj);
  reloj = undefined;
  if (!r || r.n >= MAXIMO) return;
  const { marcas, n, segundos, ...resto } = r;
  const foto = { ...resto, ...marcas, segundos: Object.fromEntries(Object.entries(segundos).map(([k, v]) => [k, Math.round(v)])) };
  const firma = JSON.stringify(foto);
  if (firma === ultimo) return;
  ultimo = firma;
  r.n = n + 1;
  guardar();
  const cuerpo = JSON.stringify({ ...foto, n: r.n });
  const salio = navigator.sendBeacon?.("/api/recorrido", new Blob([cuerpo], { type: "application/json" }));
  if (!salio) void fetch("/api/recorrido", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: cuerpo }).catch(() => {});
}

function escuchar() {
  if (escuchando) return;
  escuchando = true;
  // Salir, cambiar de pestaña o bloquear el teléfono: es el último momento seguro para avisar.
  document.addEventListener("visibilitychange", () => { sumar(); if (!alaVista()) mandar(); });
  window.addEventListener("pagehide", () => { sumar(); mandar(); });
}

function programar() {
  guardar();
  clearTimeout(reloj);
  reloj = setTimeout(() => { sumar(); mandar(); }, JUNTAR_MS);
}

/** La persona está en esta pantalla. */
export function recorrer(paso: PasoRecorrido) {
  try {
    const q = new URLSearchParams(location.search);
    if (!leer()) {
      const desdePagina = q.get("desde") ?? "";
      r = { visita: nuevoId(), inicio: new Date().toISOString(), n: 0, paso, hasta: "portada", segundos: {}, errores: [], marcas: marcasDe(q) };
      if (/^\/[\w/-]{0,80}$/.test(desdePagina)) r.marcas.desde = desdePagina;
      else if (paso === "portada") r.marcas.desde = location.pathname;
      ultimo = "";
    } else {
      // Llegó por otro anuncio en la misma pestaña: vale el último.
      const m = marcasDe(q);
      if (m.origen) r!.marcas = { ...m, ...(r!.marcas.desde && { desde: r!.marcas.desde }) };
    }
    escuchar();
    sumar();
    r!.paso = paso;
    if (paso === "asistencia") r!.asistencia = true;
    else if (PASOS.indexOf(paso) > PASOS.indexOf(r!.hasta)) r!.hasta = paso;
    programar();
  } catch { /* El registro sigue aunque falle la medición. */ }
}

/** Llegó al sitio por un anuncio, sin abrir todavía el registro. Quien navega por su cuenta no se mide. */
export function llegar() {
  try {
    if (location.pathname === "/crear-cuenta") return;
    if (marcasDe(new URLSearchParams(location.search)).origen && !leer()) recorrer("portada");
    else if (leer()?.hasta === "portada") recorrer("portada");
  } catch { /* Igual que arriba. */ }
}

/** Un campo no pasó la revisión. Se guarda cuál, nunca lo que escribió. */
export function tropiezo(campo: CampoError) {
  if (!r) return;
  if (!r.errores.includes(campo)) r.errores.push(campo);
  programar();
}

/** Cómo salió la lectura de su sitio, o el identificador con que quedó guardado su registro. */
export function anotar(dato: { sitio?: string; registro?: string }) {
  if (!r) return;
  Object.assign(r, dato);
  programar();
}

/** Lo que falta, ahora mismo: la página se va. */
export function despedir() {
  if (!r) return;
  sumar();
  mandar();
}

/** El id de esta visita, para saber de qué negocio es cuando la persona deja sus datos. */
export const visitaActual = () => r?.visita ?? "";
