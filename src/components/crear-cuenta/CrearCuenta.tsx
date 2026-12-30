"use client";

// /crear-cuenta (Ricardo, 24-dic-2026): registro paso a paso para quien se implementa solo. Tres pasos en la web, una
// vista previa de cómo se empieza y dos salidas en el último (25-dic-2026): crear la cuenta Gratis en app.clinera.io, que es lo principal, o solicitar asistencia, un enlace que lleva al formulario y queda como lead. Pantalla partida en dos: a la izquierda lo que la persona hace, a la derecha
// cómo se ve Clinera con lo que ya sabemos de su clínica. El primer paso es la página de llegada de los anuncios.

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Wordmark } from "@/components/brand-v3/Brand";
import { useSearch } from "@/components/cta/CtaPar";
import { campaign, cookie, cuerpoLead, PREFIJOS, sha256, urlAlta, type Datos } from "@/components/registro/RegistroModal";
import type { MotivoSinFicha, RespuestaLectura } from "@/app/api/leer-sitio/route";
import { IconoCanal } from "@/components/portada/Escenas";
import { EN_LA_APP, LUX, OPCIONES, PASOS_WEB, TEN_A_MANO, VERTEX, VISTA_PREVIA } from "@/content/crear-cuenta";
import { dispararEventoValor } from "@/lib/eventosValor";
import type { FichaClinica } from "@/lib/ficha-clinica";
import { shouldInitMetaPixel } from "@/lib/metaEvents";
import { FONO, FONO_AYUDA, FONO_EJEMPLO, fonoOk, limitarFono } from "@/lib/registro-fono";
import { anotar, despedir, recorrer, tropiezo, visitaActual, type CampoError, type PasoRecorrido } from "@/lib/recorrido";
import { conPrefijo, PREFIJO_SITIO, restoSitio, sinWww, sitioOInstagram, sitioVacio } from "@/lib/verificar-sitio";
import DemoInicio, { type FinDemo } from "./DemoInicio";
import { useAlto } from "./useAlto";
import { EscenaVista } from "./VistaPrevia";
import s from "./CrearCuenta.module.css";

type Paso = "sitio" | "hallazgo" | "datos" | "demo" | "vista" | "activar" | "asistencia";
/** Ni la demo ni la vista previa cuentan como paso: no piden nada. */
const NUMERO: Record<Paso, number> = { sitio: 1, hallazgo: 2, datos: 3, demo: 3, vista: 3, activar: 3, asistencia: 3 };

const AVISO_LECTURA: Record<MotivoSinFicha, string> = {
  formato: "Escribe el sitio completo, por ejemplo www.tuclinica.cl.",
  red_social: "Escribe tu sitio web o tu Instagram. Otras redes no sirven aquí.",
  no_existe: "No pudimos abrir ese sitio. Revisa que esté bien escrito, o sigue sin sitio.",
  sin_leer: "No pudimos leer tu sitio. Sigue con tus datos.",
  tope: "Por hoy no podemos leer más sitios. Sigue con tus datos.",
};
/** Espera máxima de la lectura antes de seguir sin ella. */
const ESPERA_MS = 35_000;
const ESPERA_MEDICION_MS = 900;
const YA_AVISADO = "clinera_registro_meta";
/** Lo que se espera el código de precarga. Sin él la persona pasa igual a la app y escribe sus datos ahí. */
const ESPERA_CODIGO_MS = 2_500;
/** Un doble clic, o dejar Enter apretado, no se salta un paso de la vista previa. */
const ENTRE_PASOS_MS = 450;
const ULTIMO = VISTA_PREVIA.length - 1;
/** En el celular, cuánto del recorrido lleva: una pantalla por paso, contando las de la vista previa. */
/** Ricardo, 29-dic-2026: «exigir el sitio web o por defecto el Instagram». Con `true` se va «No tengo sitio ni Instagram» y uno
 *  de los dos es obligatorio. Con `false` sigue la salida sin sitio (7 de 11 cuentas del 26 al 29-dic vinieron por ahí). */
const SITIO_OBLIGATORIO = false;

const AVISO_INSTAGRAM = {
  vacio: "Escribe el usuario de Instagram de tu clínica.",
  formato: "Escribe tu usuario de Instagram, por ejemplo @tuclinica.",
};

/** Un Instagram no se deja leer sin iniciar sesión: se guarda como dirección y la persona sigue a sus datos. */
function instagramDe(escrito: string): string | null {
  const r = sitioOInstagram(restoSitio(escrito));
  return r.ok && r.tipo === "instagram" ? r.url : null;
}

const PANTALLA: Record<Paso, number> = { sitio: 1, hallazgo: 2, datos: 3, demo: 4, vista: 5, activar: 6 + ULTIMO, asistencia: 6 + ULTIMO };
const PANTALLAS = PANTALLA.activar;
/** Los tratamientos que caben en el celular sin bajar. El resto se cuenta. */
const CABEN = 5;

/** Lo que la persona cuenta en «Solicita asistencia». Ricardo, 25-dic-2026: «un campo extenso del porque quiere contactarse». */
const MOTIVO_MIN = 15;
const FALTA_MOTIVO = "Cuéntanos por qué quieres contactarnos. Con una o dos frases basta.";
/** El CRM guarda los primeros 2.000 caracteres: así llega completo a work y al correo. */
const MOTIVO_MAX = 2_000;

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Quién crea la cuenta. */
type Quien = { nombre: string; email: string; prefijo: string; celular: string };

/** El correo y el celular van a Meta solo como huella. */
async function huellas({ email, prefijo, celular }: { email: string; prefijo: string; celular: string }) {
  const [em, ph] = await Promise.all([sha256(email.toLowerCase()), sha256((prefijo + celular).replace(/\D/g, ""))]);
  return { ...(em && { em }), ...(ph && { ph }) };
}

function medir(nombre: string, datos: Record<string, unknown> = {}) {
  try {
    const w = window as unknown as { dataLayer?: unknown[]; clineraGa4?: (evento: string, datos: Record<string, unknown>) => void };
    (w.dataLayer = w.dataLayer || []).push({ event: nombre, ...datos });
    // Directo a Google Analytics, sin depender de una etiqueta por evento. Nunca lleva datos de la persona.
    if (shouldInitMetaPixel(location.hostname)) w.clineraGa4?.(nombre, { ...datos, page_path: location.pathname });
  } catch {
    /* El registro sigue aunque falle la medición. */
  }
}

const HORAS = ["10:00", "11:30", "15:00", "16:30"];
const TRAS_LOS_DATOS = "Después te mostramos en 20 segundos cómo funciona. Usa este mismo correo en la app: ahí te llega el código para entrar.";
const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie"];
/** Celda → color. Cinco días por cuatro horas, la mitad ocupada. */
const CITAS: [dia: number, hora: number][] = [[0, 0], [2, 0], [1, 1], [4, 1], [3, 1], [0, 2], [2, 3], [3, 3], [4, 2]];

/** La agenda de ejemplo del panel. Con la lectura del sitio, usa los tratamientos y el equipo de esa clínica. */
function Agenda({ nombre, tratamientos, equipo, leyendo }: { nombre: string; tratamientos: string[]; equipo: string[]; leyendo: boolean }) {
  return (
    <div className={s.agenda} data-leyendo={leyendo || undefined} data-registro-agenda>
      <p className={s.agendaTit}><b>{nombre}</b><span>{leyendo ? "Leyendo…" : "Ejemplo"}</span></p>
      <div className={s.rejilla}>
        {DIAS.map((d, i) => <b key={d} data-dia={i} style={{ gridArea: `1/${i + 2}` }}>{d}</b>)}
        {HORAS.map((h, i) => <time key={h} data-hora={i} style={{ gridArea: `${i + 2}/1` }}>{h}</time>)}
        {CITAS.map(([d, h], i) => (
          <i key={`${d}-${h}`} data-c={i % 3} data-dia={d} data-hora={h} style={{ gridArea: `${h + 2}/${d + 2}` }}><span>{tratamientos[i % tratamientos.length]}</span><small>{equipo[i % equipo.length]}</small></i>
        ))}
      </div>
    </div>
  );
}

/** Solo en el celular: lo que en el computador va en el panel ocupa el espacio entre el contenido y el botón, para no dejar
 *  un hueco (Ricardo, 26-dic-2026). Repite el panel, que es lo que oye quien usa lector de pantalla. */
function Muestra({ children }: { children: React.ReactNode }) {
  return <div className={s.muestra} aria-hidden="true" data-registro-muestra>{children}</div>;
}

function Globo({ children }: { children: React.ReactNode }) {
  return <p className={s.globo}><i aria-hidden="true">c</i><span>{children}</span></p>;
}

/** Ayuda a la vista, como enlace: lo principal es crear la cuenta (Ricardo, 25-dic-2026). */
function Ayuda({ pedir }: { pedir: () => void }) {
  return (
    <button type="button" className={s.enlace} onClick={pedir} data-registro-asistencia>
      ¿Prefieres que te ayudemos? {OPCIONES.asistencia.boton}
    </button>
  );
}

export default function CrearCuenta() {
  const search = useSearch();
  const [pedido, setPaso] = useState<Paso>("sitio");
  /** Lo que va después de «www.». */
  const [sitio, setSitio] = useState("");
  /** Ricardo, 30-dic-2026: «que sea mas facil como un boton instagram o web». */
  const [tipoSitio, setTipoSitio] = useState<"web" | "instagram">("web");
  const [leyendo, setLeyendo] = useState(false);
  const [aviso, setAviso] = useState("");
  const [ficha, setFicha] = useState<FichaClinica | null>(null);
  const [nombre, setNombre] = useState("");
  const [yendo, setYendo] = useState(false);
  /** El sitio que existe, aunque no se haya dejado leer. Uno mal escrito o una red social no se guarda. */
  const [sitioReal, setSitioReal] = useState("");
  const [persona, setPersona] = useState({ nombre: "", email: "", prefijo: "+56", celular: "", motivo: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  /** La solicitud ya guardada. Si después crea su cuenta, va con los mismos datos y no queda dos veces. */
  const [solicitud, setSolicitud] = useState<{ datos: Datos; eventId: string } | null>(null);
  const lectura = useRef<AbortController | null>(null);
  const partio = useRef(false);
  /** Un doble toque no avisa dos veces: el estado recién cambia en el próximo dibujo. */
  const saliendo = useRef(false);
  const mandando = useRef(false); // un doble toque no manda dos solicitudes: cada una dispara un correo
  const raiz = useRef<HTMLDivElement>(null);
  const campoSitio = useRef<HTMLInputElement>(null);
  /** El paso de la vista previa en pantalla, hasta dónde llegó y si ya los pasó todos. */
  const [vista, setVista] = useState(0);
  const visto = useRef({ hasta: 0, demo: false, completa: false, desde: 0 });
  /** La demo ya pasó: al volver a ella no se espera de nuevo. */
  const [demoVista, setDemoVista] = useState(false);
  /** Lo que dejó para crear su cuenta. Se guarda al enviarlo, antes de la demo: si se va, igual queda. */
  const inicio = useRef<{ clave: string; eventId: string; codigo: Promise<string>; huella: ReturnType<typeof huellas> } | null>(null);
  /** Se pregunta el nombre de la clínica solo si no salió de su sitio. */
  const [pideClinica, setPideClinica] = useState(true);
  /** En el celular la solicitud va en dos pantallas: qué necesita y quién es. */
  const [parte, setParte] = useState<1 | 2>(1);
  const pagina = useRef<HTMLDivElement>(null);
  useAlto(pagina);
  // Al recargar se pierde lo leído: sin eso no hay nada que mostrar en ese paso.
  const paso: Paso = pedido === "hallazgo" && !ficha ? "sitio" : pedido;

  // El botón Atrás del teléfono vuelve un paso, no se sale del registro. Volver desde la app también deja el botón vivo.
  useEffect(() => {
    const volver = (e: PopStateEvent) => {
      lectura.current?.abort();
      setLeyendo(false);
      const estado = e.state as { registro?: Paso; vista?: number; parte?: 1 | 2 } | null;
      const pedida = estado?.registro ?? "sitio";
      // Al recargar se pierde lo que dejó: sin eso no se adelanta. Con eso, la demo y los pasos se ven en orden.
      const destino = !["demo", "vista", "activar"].includes(pedida) ? pedida
        : !inicio.current ? "sitio" : pedida !== "demo" && !visto.current.demo ? "demo" : pedida === "activar" && !visto.current.completa ? "vista" : pedida;
      setParte(estado?.parte ?? 1);
      setVista(Math.min(estado?.vista ?? 0, visto.current.hasta));
      setPaso(destino);
    };
    const revivir = () => {
      saliendo.current = false;
      setYendo(false);
    };
    window.addEventListener("popstate", volver);
    window.addEventListener("pageshow", revivir);
    return () => {
      window.removeEventListener("popstate", volver);
      window.removeEventListener("pageshow", revivir);
      lectura.current?.abort();
    };
  }, []);

  // Hasta dónde llega cada visita, sin datos de la persona (Ricardo, 25-dic-2026). Los cuatro pasos de la vista previa cuentan por separado.
  useEffect(() => { recorrer((paso === "vista" ? `vista${vista + 1}` : paso) as PasoRecorrido); }, [paso, vista]);

  /** Muestra el error y anota qué campo fue, nunca lo escrito. */
  function fallo(campo: CampoError, texto: string) {
    tropiezo(campo);
    setError(texto);
  }

  function ir(p: Paso) {
    history.pushState({ ...(history.state as object | null), registro: p, vista: 0, parte: 1 }, "");
    setVista(0);
    setParte(1);
    visto.current.desde = performance.now();
    setPaso(p);
    window.scrollTo({ top: 0 });
    if (raiz.current?.parentElement) raiz.current.parentElement.scrollTop = 0;
    raiz.current?.focus({ preventScroll: true });
    if (p === "vista") medir("registro_vista_previa");
    else medir("registro_paso", { paso: NUMERO[p] });
  }

  /** Pasada la demo, los cuatro pasos de a uno. */
  function seguirDemo({ como, segundos }: FinDemo) {
    medir("registro_demo_fin", { como, segundos });
    setDemoVista(true);
    visto.current.demo = true;
    ir("vista");
  }

  /** Clínica, nombre, correo y celular, antes de mostrar la demo (Ricardo, 25-dic-2026). */
  function pedirDatos() {
    setError("");
    setPideClinica(!nombre.trim());
    ir("datos");
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (tipoSitio === "instagram") {
      const v = sitio.trim().replace(/^@+/, "");
      const r = sitioOInstagram(/instagram\.com/i.test(v) ? v : `@${v}`);
      if (r.ok && r.tipo === "instagram") return conInstagram(r.url);
      setAviso(v ? AVISO_INSTAGRAM.formato : AVISO_INSTAGRAM.vacio);
      tropiezo("sitio");
      campoSitio.current?.focus();
      return;
    }
    if (sitioVacio(conPrefijo(sitio))) {
      setAviso(AVISO_LECTURA.formato);
      tropiezo("sitio");
      campoSitio.current?.focus();
      return;
    }
    const ig = instagramDe(sitio);
    if (ig) return conInstagram(ig);
    void leer(conPrefijo(sitio));
  }

  function conInstagram(url: string) {
    setAviso("");
    setFicha(null);
    setSitioReal(url);
    medir("registro_sitio", { resultado: "instagram" });
    anotar({ sitio: "instagram" });
    pedirDatos();
  }

  async function leer(valor: string) {
    if (leyendo) return;
    setAviso("");
    setLeyendo(true);
    const control = new AbortController();
    lectura.current = control;
    const reloj = setTimeout(() => control.abort("lento"), ESPERA_MS);
    let r: RespuestaLectura;
    try {
      const res = await fetch("/api/leer-sitio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sitio: valor }),
        signal: control.signal,
      });
      r = (await res.json()) as RespuestaLectura;
    } catch {
      if (control.signal.aborted && control.signal.reason !== "lento") return;
      r = { ok: false, motivo: "sin_leer" };
    } finally {
      clearTimeout(reloj);
    }
    setLeyendo(false);
    medir("registro_sitio", { resultado: r.ok ? "leido" : r.motivo });
    anotar({ sitio: r.ok ? "leido" : r.motivo });
    // Si el sitio solo abrió sin «www.», se guarda sin él.
    const abierto = r.ok && r.ficha.paginas[0];
    const corto = abierto && !/^https?:\/\/www\./i.test(abierto) && sinWww(`https://${valor.trim().replace(/^https?:\/\//i, "")}`);
    setSitioReal(corto || (r.ok || r.motivo === "sin_leer" || r.motivo === "tope" ? valor.trim() : ""));
    if (r.ok) {
      setFicha(r.ficha);
      setNombre(r.ficha.nombre?.valor ?? "");
      ir("hallazgo");
      return;
    }
    setAviso(AVISO_LECTURA[r.motivo] ?? AVISO_LECTURA.sin_leer);
    if (r.motivo === "sin_leer" || r.motivo === "tope") {
      setFicha(null);
      pedirDatos();
    }
  }

  // La portada manda el sitio que la persona ya escribió: se lee sin pedírselo otra vez.
  useEffect(() => {
    const deLaPortada = new URLSearchParams(search).get("sitio")?.trim().slice(0, 300);
    if (!deLaPortada || sitioVacio(deLaPortada) || partio.current) return;
    partio.current = true;
     
    const ig = instagramDe(deLaPortada);
    if (ig) {
      // La portada trae un Instagram: el botón queda en «Instagram», como si lo hubiera elegido.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTipoSitio("instagram");
      setSitio(ig.replace(/^https:\/\/instagram\.com\//, ""));
      conInstagram(ig);
    } else {
      setSitio(restoSitio(deLaPortada));
      void leer(conPrefijo(deLaPortada));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // «Solicita asistencia» de cualquier página, y las que antes abrían un calendario, llegan directo al formulario.
  useEffect(() => {
    const q = new URLSearchParams(search);
    if (!q.has("asistencia") || partio.current) return;
    partio.current = true;
    setNombre((q.get("clinica") || "").slice(0, 120));
    history.replaceState({ ...(history.state as object | null), registro: "asistencia" }, "");
    setPaso("asistencia");
    medir("registro_elige", { opcion: "asistencia" });
    medir("registro_paso", { paso: NUMERO.asistencia });
  }, [search]);

  function seguirSinSitio() {
    lectura.current?.abort();
    setLeyendo(false);
    setAviso("");
    setFicha(null);
    setSitioReal("");
    medir("registro_sitio", { resultado: "sin_sitio" });
    anotar({ sitio: "sin_sitio" });
    pedirDatos();
  }

  /** «Siguiente» pasa de a un paso; recién en el último se sigue a crear la cuenta. */
  function avanzarVista() {
    const ahora = performance.now();
    if (ahora - visto.current.desde < ENTRE_PASOS_MS) return;
    visto.current.desde = ahora;
    if (vista < ULTIMO) {
      const proximo = vista + 1;
      visto.current.hasta = Math.max(visto.current.hasta, proximo);
      history.pushState({ ...(history.state as object | null), registro: "vista", vista: proximo }, "");
      setVista(proximo);
      return;
    }
    visto.current.completa = true;
    medir("registro_vista_fin", { como: "completa" });
    setAviso("");
    ir("activar");
  }

  function enviarDatos(e: FormEvent) {
    e.preventDefault();
    const quien = persona.nombre.trim(), email = persona.email.trim(), celular = fonoOk(persona.prefijo, persona.celular);
    if (!nombre.trim() || !quien) return fallo(nombre.trim() ? "nombre" : "clinica", nombre.trim() ? "Escribe tu nombre." : "Escribe el nombre de tu clínica.");
    if (!CORREO.test(email)) return fallo("correo", "Escribe tu correo completo, por ejemplo hola@tuclinica.cl.");
    if (!celular) return fallo("celular", `Revisa el celular. ${FONO_AYUDA[persona.prefijo] ?? ""}`);
    setError("");
    setAviso("");
    guardar({ nombre: quien, email, prefijo: persona.prefijo, celular });
    ir("demo");
  }

  /** Queda guardado una vez por cada dato distinto, aunque la persona vuelva atrás. No espera respuesta: sigue la demo. */
  function guardar(de: Quien) {
    const clinica = nombre.trim().slice(0, 120);
    const clave = JSON.stringify([de, clinica]);
    if (inicio.current?.clave === clave) return;
    const con_sitio = ficha ? "si" : "no";
    const eventId = inicio.current?.eventId ?? solicitud?.eventId ?? `registro_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    medir("registro_datos", { con_sitio });
    medir("registro_elige", { opcion: "cuenta" });
    anotar({ registro: eventId });
    // Meta no se entera todavía: solo de quien termina los pasos y sigue a crear su cuenta (avisarMeta).
    inicio.current = { clave, eventId, codigo: guardarInicio(de, eventId, clinica), huella: huellas(de).catch(() => ({})) };
  }

  /** Avisa que empezó su registro y devuelve el código con que la app precarga el correo y el celular ("" si no llega a tiempo). */
  async function guardarInicio(de: Quien, eventId: string, clinica: string): Promise<string> {
    const q = new URLSearchParams(search);
    return fetch("/api/registro-iniciado", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...Object.fromEntries(campaign()),
        nombre: de.nombre, correo: de.email, prefijo: de.prefijo, celular: de.celular, clinica, sitio_web: sitioReal, event_id: eventId, visita: visitaActual(),
        desde: q.get("desde") || "/crear-cuenta", plan_interes: q.get("plan_interes") || "gratis",
      }),
    }).then(async (r) => (r.ok ? String((await r.json()).codigo || "") : "")).catch(() => "");
  }

  /** La señal con que aprende la campaña: vio los pasos y sigue a crear su cuenta. Una vez por visita, aunque vuelva y repita. */
  async function avisarMeta({ eventId, huella }: { eventId: string; huella: ReturnType<typeof huellas> }) {
    // Quien pidió asistencia ya se midió como tal.
    if (solicitud || !shouldInitMetaPixel(location.hostname)) return;
    try {
      if (sessionStorage.getItem(YA_AVISADO)) return;
      sessionStorage.setItem(YA_AVISADO, eventId);
    } catch {
      /* Sin almacenamiento se avisa igual: Meta junta los repetidos por su identificador. */
    }
    // A esta altura el pixel ya cargó o está bloqueado: no se espera, porque la página se va.
    await dispararEventoValor("RegistroIniciado", { con_sitio: ficha ? "si" : "no" }, { eventId, userData: await huella, sinEspera: true });
  }

  /** Abre la cuenta Gratis en la app con lo que la persona ya dejó. */
  async function activar() {
    const de = inicio.current;
    if (!de || saliendo.current) return;
    saliendo.current = true;
    setYendo(true);
    const q = new URLSearchParams(search);
    medir("registro_ir_app", {
      plan: "gratis",
      plan_interes: q.get("plan_interes") || "gratis",
      source_path: q.get("desde") || "/crear-cuenta",
      con_sitio: ficha ? "si" : "no",
    });
    recorrer("app");
    despedir();
    // El código casi siempre ya está, porque se pidió antes de la demo. Se espera poco: el registro sigue igual.
    const [codigo] = await Promise.all([
      Promise.race([de.codigo, new Promise<string>((f) => setTimeout(f, ESPERA_CODIGO_MS, ""))]),
      Promise.race([avisarMeta(de), new Promise((f) => setTimeout(f, ESPERA_MEDICION_MS))]),
    ]);
    location.assign(urlAlta("gratis", de.eventId, nombre.trim().slice(0, 120), codigo));
  }

  /** Pidió asistencia y además quiere su cuenta: ya dejó los cuatro datos, así que sigue la demo. */
  function trasSolicitud() {
    guardar({ nombre: solicitud!.datos.nombre, email: solicitud!.datos.email, prefijo: solicitud!.datos.prefijo, celular: solicitud!.datos.celular });
    ir("demo");
  }

  function pedirAsistencia() {
    if (!nombre.trim()) setNombre((new URLSearchParams(search).get("clinica") || "").slice(0, 120));
    setError("");
    medir("registro_elige", { opcion: "asistencia" });
    ir("asistencia");
  }

  /** Desde el formulario se puede volver a lo principal, sin perder lo escrito. */
  function mejorCuenta() {
    setError("");
    ir(visto.current.completa ? "activar" : ficha ? "hallazgo" : "sitio");
  }

  /** Solo en el celular: del motivo a los datos de contacto. */
  function seguirMotivo() {
    if (persona.motivo.trim().length < MOTIVO_MIN) return fallo("motivo", FALTA_MOTIVO);
    setError("");
    // Ya dejó sus datos para crear la cuenta: no se le piden otra vez.
    if (inicio.current) return void enviarAsistencia();
    history.pushState({ ...(history.state as object | null), registro: "asistencia", parte: 2 }, "");
    setParte(2);
  }

  /** La otra salida: guarda la solicitud como lead, con lo que ya respondió y su campaña. */
  async function enviarAsistencia(e?: FormEvent) {
    e?.preventDefault();
    if (mandando.current) return;
    const { prefijo } = persona;
    const quien = persona.nombre.trim(), email = persona.email.trim(), clinica = nombre.trim(), motivo = persona.motivo.trim();
    const celular = fonoOk(prefijo, persona.celular);
    if (motivo.length < MOTIVO_MIN) return fallo("motivo", FALTA_MOTIVO);
    if (!quien || !clinica || !CORREO.test(email)) return setError("Completa tu nombre, tu correo y el nombre de la clínica.");
    if (!celular) return fallo("celular", `Revisa el celular. ${FONO_AYUDA[prefijo] ?? ""}`);
    setError("");
    mandando.current = true;
    setEnviando(true);
    const datos: Datos = { nombre: quien, email, clinica, prefijo, celular, telefono: prefijo + celular };
    const eventId = `asistencia_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    // La página desde donde llegó, para saber qué botón la trajo.
    const desde = new URLSearchParams(search).get("desde") || "";
    const origen = /^\/[\w/-]{0,80}$/.test(desde) ? desde : "";
    const leido = ficha && [
      n > 0 && `Tratamientos: ${ficha.tratamientos.slice(0, 12).map((x) => x.valor).join(", ")}`,
      ficha.sedes.length > 0 && `Sedes: ${ficha.sedes.map((x) => x.valor).join(", ")}`,
      equipo > 0 && `Personas que atienden: ${equipo}`,
    ].filter(Boolean).join(". ");
    let guardada = false;
    try {
      const res = await fetch("/api/wizard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...cuerpoLead(datos, "gratis", eventId, "asistencia"),
          ...(origen && { fuente: `Web ${origen} — asistencia`, source_path: origen }),
          ...Object.fromEntries(campaign()),
          fbp: cookie("_fbp"),
          fbc: cookie("_fbc"),
          sitio_web: sitioReal && (/^https?:\/\//i.test(sitioReal) ? sitioReal : `https://${sitioReal}`),
          motivo,
          // `motivo` es para el correo; `necesidad`, lo que se ve en Leads.
          necesidad: `${motivo}${leido ? `\n\nEn su sitio leímos: ${leido}.` : ""}`,
        }),
      });
      guardada = res.ok;
    } catch {
      /* Sin conexión: se muestra el error y lo escrito queda en el formulario. */
    }
    mandando.current = false;
    setEnviando(false);
    if (!guardada) return setError("No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo de nuevo.");
    setSolicitud({ datos, eventId });
    window.scrollTo({ top: 0 });
    raiz.current?.focus({ preventScroll: true });
    medir("registro_asistencia", { con_sitio: ficha ? "si" : "no" });
    if (shouldInitMetaPixel(location.hostname)) {
      const userData = await huellas(datos);
      void dispararEventoValor("SolicitaAsistencia", { con_sitio: ficha ? "si" : "no" }, { eventId, userData });
    }
  }

  const n = ficha?.tratamientos.length ?? 0;
  const equipo = ficha?.equipo.length ?? 0;
  const clinica = nombre.trim() || "Tu clínica";
  const campoCelular = (
    <div className={s.campo}><label htmlFor="cc-celular">Tu celular</label>
      <span className={s.fono}>
        <select name="prefijo" aria-label="Prefijo del país" value={persona.prefijo}
          onChange={(e) => setPersona({ ...persona, prefijo: e.target.value, celular: limitarFono(e.target.value, persona.celular) })}>
          {PREFIJOS.map((p) => <option key={p}>{p}</option>)}
        </select>
        <input id="cc-celular" name="celular" type="tel" inputMode="numeric" autoComplete="tel-national" required placeholder={FONO_EJEMPLO[persona.prefijo]}
          value={persona.celular} onChange={(e) => setPersona({ ...persona, celular: limitarFono(persona.prefijo, e.target.value) })} maxLength={FONO[persona.prefijo] ? undefined : 15} />
      </span>
    </div>
  );
  const campoNombre = (
    <label className={`${s.campo} ${s.medioAncho}`}>Tu nombre
      <input name="nombre" value={persona.nombre} onChange={(e) => setPersona({ ...persona, nombre: e.target.value })} autoComplete="name" required maxLength={80} />
    </label>
  );
  const campoClinica = (
    <label className={`${s.campo} ${s.medioAncho}`}>Nombre de la clínica
      <input name="clinica" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="organization" required maxLength={120} />
    </label>
  );
  const campoCorreo = (
    <label className={s.campo}>Tu correo
      <input name="email" type="email" inputMode="email" value={persona.email} onChange={(e) => setPersona({ ...persona, email: e.target.value })} autoComplete="email" autoCapitalize="none" required maxLength={120} />
    </label>
  );
  const agendaLeida = <Agenda nombre={clinica} leyendo={false} tratamientos={n ? ficha!.tratamientos.map((x) => x.valor) : ["Evaluación", "Control"]} equipo={equipo ? ficha!.equipo.map((x) => x.valor) : ["Tu equipo"]} />;
  const enLaApp = (
    <>
      <ol className={s.pasosApp} data-registro-pasos>
        {EN_LA_APP.map((p, i) => <li key={p.titulo}><i aria-hidden="true">{i + 1}</i><span><b>{p.titulo}</b>{p.texto}</span></li>)}
      </ol>
      <p className={s.mano}><b>Ten a mano:</b> {TEN_A_MANO}</p>
    </>
  );
  const escena = (
    <>
      <EscenaVista id={VISTA_PREVIA[vista].id} texto={VISTA_PREVIA[vista].texto} clinica={clinica} tratamientos={n ? ficha!.tratamientos.map((x) => x.valor) : []} />
      {VISTA_PREVIA[vista].app && (
        <p className={s.app} data-registro-app><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.8" /><path d="M10.5 18.5h3" /></svg><span>{VISTA_PREVIA[vista].app}</span></p>
      )}
    </>
  );

  return (
    <div ref={pagina} className={s.page} data-registro={paso}>
      <div className={s.partida} data-demo={paso === "demo" || undefined}>
        <main id="contenido" className={s.lado}>
          <header className={s.cab}>
            <Link href="/" aria-label="Clinera, inicio"><Wordmark size={22} /></Link>
            <a className={s.enlace} href="https://app.clinera.io/auth/login">Ya tengo cuenta</a>
            {paso !== "sitio" && <button type="button" className={`${s.enlace} ${s.atrasCel}`} onClick={() => history.back()}>Atrás</button>}
          </header>
          <i className={s.hilo} aria-hidden="true"><i style={{ width: `${Math.round(((PANTALLA[paso] + (paso === "vista" ? vista : 0)) / PANTALLAS) * 100)}%` }} /></i>
          <div ref={raiz} tabIndex={-1} className={s.paso} key={paso}>
            {paso === "sitio" && (
              <>
                <h1 className={s.titulo}>Crea la cuenta gratis <span className={s.grad}>de tu clínica estética.</span></h1>
                <p className={s.bajada}>{tipoSitio === "instagram" ? "Deja tu Instagram y sigue directo a tus datos. Sin reunión y sin tarjeta." : "Dinos tu sitio web y te mostramos cómo se vería en Clinera. Sin reunión y sin tarjeta."}</p>
                {aviso && <p className={s.aviso} role="alert" data-registro-aviso>{aviso}</p>}
                <form className={s.formulario} onSubmit={enviar} noValidate>
                  <div className={`${s.campos} ${s.medio}`}>
                  <div className={s.tipoSitio} role="group" aria-label="Qué tiene tu clínica" data-registro-tipo-sitio>
                    {([["web", "Sitio web"], ["instagram", "Instagram"]] as const).map(([t, n]) => (
                      <button key={t} type="button" aria-pressed={tipoSitio === t} disabled={leyendo}
                        onClick={() => { if (tipoSitio === t) return; setTipoSitio(t); setSitio(""); setAviso(""); campoSitio.current?.focus(); }}>
                        {t === "instagram" ? <IconoCanal c="ig" /> : <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5M12 3.5c-2.4 2.3-3.6 5.1-3.6 8.5s1.2 6.2 3.6 8.5" /></svg>}{n}
                      </button>
                    ))}
                  </div>
                  <label className={s.campo}>{tipoSitio === "instagram" ? "El Instagram de tu clínica" : "El sitio de tu clínica"}
                    <span className={s.sitio}><b>{tipoSitio === "instagram" ? "@" : PREFIJO_SITIO}</b>
                      {tipoSitio === "instagram" ? (
                        <input ref={campoSitio} value={sitio} onChange={(e) => setSitio(e.target.value.replace(/^\s*@+/, "").trimStart())} placeholder="tuclinica" inputMode="text" autoCapitalize="none"
                          autoCorrect="off" spellCheck={false} autoComplete="off" required maxLength={120} data-registro-instagram />
                      ) : (
                        <input ref={campoSitio} value={sitio} onChange={(e) => setSitio(restoSitio(e.target.value))} placeholder="tuclinica.cl" inputMode="url" autoCapitalize="none"
                          autoCorrect="off" spellCheck={false} autoComplete="url" required maxLength={290} readOnly={leyendo} />
                      )}
                    </span>
                  </label>
                  <Muestra><Agenda nombre="Tu clínica" tratamientos={["Radiesse", "HIFU", "Sculptra", "Endoláser"]} equipo={["Dra. Paz", "Enf. Soto"]} leyendo={leyendo} /></Muestra>
                  </div>
                  <button type="submit" className={s.boton} disabled={leyendo}>{leyendo ? "Leyendo tu sitio…" : "Crear mi cuenta"}</button>
                </form>
                {(leyendo || !SITIO_OBLIGATORIO) && <button type="button" className={s.enlace} data-registro-sin-sitio onClick={seguirSinSitio}>{leyendo ? "No esperar" : "No tengo sitio ni Instagram"}</button>}
              </>
            )}

            {paso === "hallazgo" && ficha && (
              <>
                <h1 className={s.titulo}>Esto encontramos <span className={s.grad}>en tu sitio.</span></h1>
                <div className={`${s.hallado} ${s.medio}`}>
                  <label className={s.campo}>Nombre de la clínica
                    <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={120} autoComplete="organization" />
                  </label>
                  {n > 0 && (
                    <div className={s.leido}><b>{n === 1 ? "1 tratamiento" : `${n} tratamientos`}</b>
                      <ul className={s.fichas}>{ficha.tratamientos.map(({ valor }) => <li key={valor}>{valor}</li>)}
                        {n > CABEN && <li className={s.mas} aria-hidden="true">y {n - CABEN} más</li>}</ul>
                    </div>
                  )}
                  {ficha.sedes.length > 0 && <p className={s.leido}><b>{ficha.sedes.length === 1 ? "Sede" : "Sedes"}</b>{ficha.sedes.map((x) => x.valor).join(" · ")}</p>}
                  {equipo > 0 && <p className={s.leido}><b>Atienden</b>{ficha.equipo.map((x) => x.valor).join(", ")}</p>}
                  <Muestra>{agendaLeida}</Muestra>
                </div>
                <button type="button" className={s.boton} onClick={pedirDatos} data-registro-seguir>Siguiente</button>
              </>
            )}

            {paso === "demo" && <DemoInicio vista={demoVista} alPartir={() => medir("registro_demo_inicio", { repetida: demoVista ? "si" : "no" })} alSeguir={seguirDemo} />}

            {paso === "vista" && (
              <>
                <p className={s.pasoCel}>Paso {vista + 1} de {VISTA_PREVIA.length}{VISTA_PREVIA[vista].plan && <b>{VISTA_PREVIA[vista].plan}</b>}</p>
                <h2 className={`${s.titulo} ${s.tituloCel}`} key={`t${vista}`}>{VISTA_PREVIA[vista].titulo}</h2>
                <p className={`${s.bajada} ${s.bajadaCel}`} key={`b${vista}`}>{VISTA_PREVIA[vista].texto}</p>
                <h1 className={`${s.titulo} ${s.tituloVista}`}>Así de fácil <span className={`${s.grad} ${s.junto}`}>es empezar.</span></h1>
                <ol className={s.vista} data-registro-vista>
                  {VISTA_PREVIA.map((p, i) => (
                    <li key={p.id} aria-current={i === vista ? "step" : undefined} data-hecho={i < vista || undefined}>
                      <i aria-hidden="true">{i + 1}</i><span><b>{p.titulo}</b>{p.plan && <small>{p.plan}</small>}</span>
                    </li>
                  ))}
                </ol>
                <div className={`${s.vistaCel} ${s.medio}`}>{escena}</div>
                <button type="button" className={s.boton} onClick={avanzarVista} data-registro-vista-seguir>{vista < ULTIMO ? "Siguiente" : "Comenzar"}</button>
                <p className="sr-only" role="status">{`${vista + 1} de ${VISTA_PREVIA.length}. ${VISTA_PREVIA[vista].titulo}. ${VISTA_PREVIA[vista].texto}`}</p>
              </>
            )}

            {paso === "activar" && (
              <>
                <h1 className={s.titulo}>Tu cuenta está <span className={s.grad}>a un paso.</span></h1>
                <p className={s.bajada}>{OPCIONES.cuenta.texto}</p>
                <div className={`${s.soloCel} ${s.medio}`}>{enLaApp}</div>
                <button type="button" className={`${s.boton} ${s.botonSolo}`} onClick={() => void activar()} disabled={yendo} data-registro-activar>{yendo ? "Abriendo tu cuenta…" : OPCIONES.cuenta.boton}</button>
              </>
            )}

            {paso === "datos" && (
              <>
                <h1 className={s.titulo}>¿A nombre de quién <span className={s.grad}>va la cuenta?</span></h1>
                {aviso && <p className={s.aviso} role="status" data-registro-aviso>{aviso}</p>}
                <form className={s.formulario} onSubmit={enviarDatos} noValidate data-registro-form-datos data-dos={pideClinica || undefined}>
                  <div className={`${s.campos} ${s.medio}`}>
                    {pideClinica && campoClinica}
                    {campoNombre}
                    {campoCorreo}
                    {campoCelular}
                    {error && <p className={s.error} role="alert" data-registro-error>{error}</p>}
                  </div>
                  <Muestra><Globo>{TRAS_LOS_DATOS}</Globo></Muestra>
                  <button type="submit" className={s.boton} data-registro-ir>Siguiente</button>
                  <p className={s.privacidad} data-registro-privacidad>Guardamos estos datos para crear tu cuenta y ayudarte si no alcanzas a terminarla. <a href="/privacidad" target="_blank" rel="noopener">Política de privacidad</a></p>
                </form>
              </>
            )}

            {paso === "asistencia" && !solicitud && (
              <>
                {parte === 1 ? (
                  <>
                    <h1 className={s.titulo}>Cuéntanos <span className={s.grad}>qué necesitas.</span></h1>
                    <p className={s.bajada}>Leemos lo que nos escribas y te respondemos por correo.</p>
                  </>
                ) : <h1 className={s.titulo}>¿A quién <span className={s.grad}>le respondemos?</span></h1>}
                <form className={s.formulario} onSubmit={(e) => void enviarAsistencia(e)} noValidate data-registro-form-asistencia data-parte={parte}>
                  <div className={`${s.campos} ${s.medio}`}>
                  <label className={`${s.campo} ${s.motivo}`}>¿Por qué quieres contactarnos?
                    <textarea name="motivo" rows={5} value={persona.motivo} onChange={(e) => setPersona({ ...persona, motivo: e.target.value })} required maxLength={MOTIVO_MAX}
                      placeholder="Cuéntanos de tu clínica, qué quieres resolver y en qué necesitas ayuda." />
                  </label>
                  {campoNombre}
                  {campoClinica}
                  {campoCorreo}
                  {campoCelular}
                  {error && <p className={s.error} role="alert" data-registro-error>{error}</p>}
                  </div>
                  <button type="button" className={`${s.boton} ${s.sigueCel}`} onClick={seguirMotivo} disabled={enviando} data-registro-motivo-seguir>{enviando ? "Enviando…" : "Siguiente"}</button>
                  <button type="submit" className={s.boton} disabled={enviando}>{enviando ? "Enviando…" : OPCIONES.asistencia.boton}</button>
                </form>
                <button type="button" className={s.enlace} onClick={mejorCuenta} data-registro-mejor-cuenta>Mejor creo mi cuenta gratis</button>
              </>
            )}

            {paso === "asistencia" && solicitud && (
              <div role="status" data-registro-recibida>
                <h1 className={s.titulo}>Recibimos <span className={s.grad}>tu solicitud.</span></h1>
                <p className={s.bajada}>Vamos a leer lo que nos contaste y te respondemos a <span className={s.junto}>{solicitud.datos.email}</span>.</p>
                <button type="button" className={s.botonClaro} onClick={trasSolicitud} data-registro-activar>
                  Crear mi cuenta mientras tanto
                </button>
                <p className={s.nota}>Sin tarjeta. Usa el mismo correo, así no repites tus datos.</p>
              </div>
            )}
            {(paso === "sitio" || paso === "hallazgo" || paso === "activar") && <Ayuda pedir={pedirAsistencia} />}
            {/* Lo legal, a la vista en la primera pantalla: aquí en el celular, y junto al avance en el computador. */}
            {paso === "sitio" && <p className={s.legal} data-registro-legal><Link href="/privacidad">Privacidad</Link><Link href="/terminos">Términos</Link></p>}
          </div>
          <div className={s.avance}>
            <p>{paso === "demo" ? "Demo de 20 segundos" : paso === "vista" ? "Vista previa" : paso === "activar" ? "Último paso" : `Paso ${NUMERO[paso]} de ${PASOS_WEB}`}</p>
            <span role="presentation">{[1, 2, 3].map((x) => <i key={x} data-on={x <= NUMERO[paso] || undefined} />)}</span>
            {paso === "sitio" ? <p className={s.legalPie} data-registro-legal-pie><Link href="/privacidad">Privacidad</Link><Link href="/terminos">Términos</Link></p>
              : <button type="button" className={s.enlace} onClick={() => history.back()}>Atrás</button>}
          </div>
        </main>

        <aside className={s.panel} data-vista={paso === "vista" || undefined} aria-label="Cómo se ve Clinera">
          {paso === "sitio" && (
            <>
              <Globo>{leyendo ? "Estoy leyendo tu sitio. Busco tus tratamientos, tus sedes y quién atiende." : tipoSitio === "instagram" ? "Hola. Con tu Instagram seguimos directo a tus datos. Esta es una agenda de ejemplo." : "Hola. Con tu sitio te muestro tu agenda, con tus tratamientos."}</Globo>
              <Agenda nombre="Tu clínica" tratamientos={["Radiesse", "HIFU", "Sculptra", "Endoláser"]} equipo={["Dra. Paz", "Enf. Soto"]} leyendo={leyendo} />
              <ul className={s.trae}>
                <li><i><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg></i>Agenda, fichas clínicas y recetas</li>
                <li><i className={s.canales}><IconoCanal c="wa" /><IconoCanal c="ig" /><IconoCanal c="fb" /></i>Todos tus mensajes en una bandeja</li>
                <li><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4" /></svg></i>Recordatorios de cita por WhatsApp</li>
              </ul>
            </>
          )}
          {paso === "hallazgo" && ficha && (
            <>
              <Globo>Así se vería {clinica} en Clinera.</Globo>
              {agendaLeida}
              <ul className={s.ayudas}>
                {ficha.whatsapp && <li>Tu sitio enlaza a WhatsApp. <b>Esos mensajes llegan a una bandeja, junto con Instagram y Facebook.</b></li>}
                {n > 0 && <li>Publicas {n === 1 ? "1 tratamiento" : `${n} tratamientos`}. <b>Cada cita sale con su recordatorio por WhatsApp.</b></li>}
                {equipo > 1 && <li>Aparecen {equipo} personas que atienden. <b>Partes gratis con una agenda. Las demás se suman con {LUX.nombre} o {VERTEX.nombre}.</b></li>}
              </ul>
              <p className={s.nota}>Es una vista de ejemplo. Tus datos los cargas tú en la app.</p>
            </>
          )}
          {paso === "vista" && <><Globo>{VISTA_PREVIA[vista].texto}</Globo>{escena}</>}
          {(paso === "activar" || paso === "datos") && (
            <>
              <Globo>{paso === "datos" ? TRAS_LOS_DATOS : "Usa el mismo correo que dejaste. Al entrar, la app te pide dos cosas; después vienen los cuatro pasos que viste."}</Globo>
              {enLaApp}
            </>
          )}
          {paso === "asistencia" && (
            <>
              <Globo>{ficha ? "Esto ya lo sabemos de tu clínica. No tienes que repetirlo." : "Así se ve la agenda de una clínica en Clinera."}</Globo>
              <Agenda nombre={clinica} leyendo={false} tratamientos={n ? ficha!.tratamientos.map((x) => x.valor) : ["Radiesse", "HIFU", "Sculptra", "Endoláser"]} equipo={equipo ? ficha!.equipo.map((x) => x.valor) : ["Tu equipo"]} />
              {sitioReal && <p className={s.mano}><b>Tu sitio:</b> {sitioReal}</p>}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
