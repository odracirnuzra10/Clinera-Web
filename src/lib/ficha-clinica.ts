// Lectura del sitio de la clínica para /crear-cuenta (Ricardo, 24-dic-2026: «que haga un scrappeo al sitio web para
// que vea como lo va ayudar clinera»). Parte pura, sin red ni IA: qué páginas leer y cómo se comprueba lo que
// respondió la IA. La red vive en leer-pagina.ts y la IA en /api/leer-sitio.
//
// Regla: se muestra solo lo que está escrito en el sitio. Cada dato que propone la IA se busca en el texto de las
// páginas leídas; si no aparece, se descarta. El que queda guarda la página de donde salió.

import { extraerTexto } from "@/lib/verificar-sitio";

/** Mismos slugs que ClinicCategory en la app (clinera-backend, seed-clinic-categories.ts). */
export const CATEGORIAS = [
  ["estetica", "Medicina estética"],
  ["estetica_facial", "Estética facial"],
  ["estetica_corporal", "Estética corporal"],
  ["odontologia", "Odontología"],
  ["medicina_general", "Medicina general"],
  ["dermatologia", "Dermatología"],
  ["kinesiologia", "Kinesiología"],
  ["psicologia", "Psicología"],
  ["nutricion", "Nutrición"],
  ["podologia", "Podología"],
  ["oftalmologia", "Oftalmología"],
  ["ginecologia", "Ginecología"],
  ["pediatria", "Pediatría"],
  ["capilar", "Tratamientos capilares"],
  ["spa", "Spa y bienestar"],
  ["flebologia", "Flebología"],
] as const;
export type Categoria = (typeof CATEGORIAS)[number][0];

export type Dato = { valor: string; pagina: string };
export type FichaClinica = {
  nombre: Dato | null;
  categorias: Categoria[];
  tratamientos: Dato[];
  sedes: Dato[];
  equipo: Dato[];
  /** El sitio enlaza a WhatsApp. Se ve en el HTML, no lo decide la IA. */
  whatsapp: boolean;
  paginas: string[];
};

/** Lo que devuelve la IA, sin comprobar. */
export type Propuesta = { nombre: string; categorias: string[]; tratamientos: string[]; sedes: string[]; equipo: string[] };

/** Cada persona que nombra el sitio, como la entrega la IA: con lo que el sitio dice de ella, para no dar por profesional a quien solo dirige. */
export type Persona = { nombre: string; rol: string; atiende: boolean };

/** Solo quienes atienden pacientes. Un dueño o fundador queda fuera salvo que el sitio diga que atiende. */
export function losQueAtienden(personas: Persona[]): string[] {
  return personas.filter((p) => p.atiende).map((p) => p.nombre);
}

export type PaginaLeida = { url: string; texto: string };

/** Portada más cuatro. */
export const MAX_PAGINAS = 5;
export const MAX_TRATAMIENTOS = 30;

const INTERESA: [RegExp, number][] = [
  [/tratamient|servicio|especialidad|prestacion|procedimiento/i, 3],
  [/equipo|profesional|doctor|medicos|quienes-somos|nosotros|staff/i, 2],
  [/sede|sucursal|contacto|ubicacion|donde-estamos/i, 1],
];
const NO_ES_PAGINA = /\.(pdf|jpe?g|png|webp|svg|gif|zip|mp4|docx?|xlsx?)$|\/(wp-admin|wp-login|login|cart|carrito|checkout|blog|feed)(\/|$)/i;
const sinWww = (h: string) => h.toLowerCase().replace(/^www\./, "");

/** Las páginas del mismo sitio que más probablemente tengan tratamientos, equipo y sedes. */
export function paginasParaLeer(html: string, base: string, max = MAX_PAGINAS - 1): string[] {
  const origen = new URL(base);
  const vistos = new Map<string, number>();
  for (const m of html.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["']/gi)) {
    let u: URL;
    try {
      u = new URL(m[1].replace(/&amp;/g, "&"), origen);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(u.protocol) || u.port || sinWww(u.hostname) !== sinWww(origen.hostname)) continue;
    if (NO_ES_PAGINA.test(u.pathname)) continue;
    const ruta = u.pathname.replace(/\/+$/, "");
    if (!ruta || ruta === origen.pathname.replace(/\/+$/, "")) continue;
    const peso = INTERESA.find(([re]) => re.test(ruta))?.[1] ?? 0;
    // «/tratamientos» antes que «/tratamientos/botox/precio»: el índice los nombra a todos.
    if (peso) vistos.set(`${u.origin}${ruta}`, peso * 10 - ruta.split("/").length);
  }
  // Primero la mejor de cada tipo; después se completa por puntaje.
  const orden = [...vistos].sort((a, b) => b[1] - a[1]);
  const primeras = [3, 2, 1].flatMap((t) => orden.find(([, p]) => Math.ceil(p / 10) === t) ?? []).filter((x): x is string => typeof x === "string");
  return [...new Set([...primeras, ...orden.map(([u]) => u)])].slice(0, max);
}

export function enlazaWhatsapp(html: string): boolean {
  return /href\s*=\s*["'](https?:\/\/(wa\.me|api\.whatsapp\.com|(www\.|web\.)?whatsapp\.com\/send)|whatsapp:\/\/)/i.test(html);
}

const plano = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9ñ]+/g, " ").trim();

function buscar(valor: string, paginas: { url: string; plano: string }[]): string | null {
  const v = plano(valor);
  if (v.length < 3) return null;
  return paginas.find((p) => ` ${p.plano} `.includes(` ${v} `))?.url ?? null;
}

/** Deja solo lo que está escrito en las páginas leídas, sin repetidos. */
export function comprobar(p: Propuesta, leidas: PaginaLeida[], whatsapp: boolean): FichaClinica {
  const paginas = leidas.map((x) => ({ url: x.url, plano: plano(x.texto) }));
  const lista = (valores: string[], max: number): Dato[] => {
    const out = new Map<string, Dato>();
    for (const crudo of valores) {
      const valor = crudo.replace(/\s+/g, " ").trim().slice(0, 120);
      const pagina = buscar(valor, paginas);
      if (pagina && !out.has(plano(valor))) out.set(plano(valor), { valor, pagina });
      if (out.size >= max) break;
    }
    return [...out.values()];
  };
  const validas = new Set<string>(CATEGORIAS.map(([slug]) => slug));
  return {
    nombre: lista([p.nombre], 1)[0] ?? null,
    categorias: [...new Set(p.categorias)].filter((c): c is Categoria => validas.has(c)).slice(0, 4),
    tratamientos: lista(p.tratamientos, MAX_TRATAMIENTOS),
    sedes: lista(p.sedes, 6),
    equipo: lista(p.equipo, 30),
    whatsapp,
    paginas: leidas.map((x) => x.url),
  };
}

/** ¿Alcanza para mostrar «Esto encontramos»? Si no, la clínica escribe sus datos. */
export function sirve(f: FichaClinica): boolean {
  return f.nombre !== null || f.tratamientos.length > 0;
}

// Lo que se ofrece en clínicas de la región. Se busca tal cual en el texto; el más largo gana.
const TRATAMIENTOS_CONOCIDOS = [
  "Toxina botulínica", "Botox", "Ácido hialurónico", "Relleno de labios", "Rinomodelación", "Armonización facial", "Bioestimuladores", "Hilos tensores", "Hilos PDO",
  "Mesoterapia capilar", "Mesoterapia facial", "Mesoterapia", "Plasma rico en plaquetas", "Exosomas", "Injerto capilar", "Endolaser", "HIFU facial", "HIFU corporal", "HIFU",
  "Limpieza facial profunda", "Limpieza facial", "Peeling químico", "Peeling", "Dermapen", "Microneedling", "Hydrafacial", "Lifting facial", "Lifting de pestañas",
  "Depilación láser diodo", "Depilación láser", "Eliminación de tatuajes", "Láser CO2", "Luz pulsada", "Radiofrecuencia fraccionada", "Radiofrecuencia",
  "Criolipólisis", "Cavitación", "Carboxiterapia", "Lipoescultura", "Liposucción", "Lipopapada", "Enzimas", "Drenaje linfático", "Maderoterapia", "Masaje reductivo", "Masaje descontracturante", "Presoterapia", "Electroestimulación",
  "Abdominoplastia", "Mamoplastia", "Blefaroplastia", "Rinoplastia", "Bichectomía",
  "Ortodoncia", "Alineadores invisibles", "Invisalign", "Implantes dentales", "Blanqueamiento dental", "Carillas", "Endodoncia", "Periodoncia", "Odontopediatría", "Limpieza dental", "Extracción de muelas", "Prótesis dental", "Coronas", "Bruxismo",
  "Kinesiología deportiva", "Kinesiología", "Fisioterapia", "Rehabilitación", "Punción seca", "Osteopatía", "Quiropraxia", "Acupuntura", "Reiki",
  "Nutrición deportiva", "Nutrición", "Psicoterapia", "Psicología infantil", "Psicología", "Terapia de pareja", "Psiquiatría", "Fonoaudiología", "Terapia ocupacional",
  "Dermatología", "Oftalmología", "Ginecología", "Pediatría", "Cardiología", "Traumatología", "Gastroenterología", "Endocrinología", "Urología", "Medicina general", "Ecografía", "Escleroterapia", "Podología clínica", "Podología",
];
const NOMBRE_PROPIO = "[A-ZÁÉÍÓÚÑ][a-záéíóúñü]+";
const PROFESIONAL = new RegExp(`(?<![\\p{L}])(?:Dra?|Klga?|Nta|Mat)\\.\\s+${NOMBRE_PROPIO}(?:\\s+(?:de|del|la|De|Del|La))?(?:\\s+${NOMBRE_PROPIO}){1,2}`, "gu");
const DIRECCION = new RegExp(`(?<![\\p{L}])(?:Av\\.|Avda\\.|Avenida|Calle|Pasaje|Camino)\\s+(?:\\p{L}+\\.?\\s+){1,5}(?:N[°º]\\s*)?\\d{2,5}(?!\\d)`, "gu");

const meta = (html: string, prop: string) =>
  html.match(new RegExp(`<meta\\b(?=[^>]*(?:property|name)\\s*=\\s*["']${prop}["'])[^>]*\\bcontent\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));

/**
 * Lectura sin IA: se usa cuando la llave falta o la IA no responde, para que la persona igual vea algo de su clínica.
 * Reconoce menos que la IA, pero sale todo del texto del sitio y pasa por el mismo `comprobar`.
 */
export function proponerSinIa(portadaHtml: string, host: string, leidas: PaginaLeida[]): Propuesta {
  const texto = leidas.map((p) => p.texto).join("\n");
  const buscable = ` ${plano(texto)} `;
  const dominio = sinWww(host).split(".")[0].replace(/[^a-z0-9]/g, "");
  const og = meta(portadaHtml, "og:site_name");
  const titulo = portadaHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "";
  const candidatos = [og?.[1] ?? og?.[2] ?? "", ...titulo.split(/\s*[|—–·•:]\s*|\s+-\s+/)]
    .map((c) => extraerTexto(`<p>${c}</p>`, 200).replace(/^[\s·]+|[\s·]+$/g, ""))
    .filter((c) => c.length >= 3 && c.length <= 60 && buscable.includes(` ${plano(c)} `));
  // El que se parece al dominio es el nombre; «Inicio» o «Clínica estética en Santiago» no lo son.
  const parecido = (c: string) => {
    const junto = plano(c).replace(/ /g, "");
    return junto.includes(dominio) || dominio.includes(junto);
  };
  const nombre = candidatos.find(parecido) ?? (og && candidatos[0]) ?? "";
  let resto = buscable;
  const tratamientos: string[] = [];
  for (const t of [...TRATAMIENTOS_CONOCIDOS].sort((a, b) => b.length - a.length)) {
    const clave = ` ${plano(t)} `;
    if (!resto.includes(clave)) continue;
    tratamientos.push(t);
    resto = resto.replaceAll(clave, " · ");
  }
  const orden = (t: string) => buscable.indexOf(` ${plano(t)} `);
  return {
    nombre,
    categorias: [],
    tratamientos: tratamientos.sort((a, b) => orden(a) - orden(b)),
    sedes: texto.match(DIRECCION) ?? [],
    equipo: sinRepetir((texto.match(PROFESIONAL) ?? []).map((n) => n.replace(CARGO, ""))),
  };
}

/** «Dr. Eugenio Castro Médico» y «Dr. Eugenio Castro» son la misma persona. */
const CARGO =
  /(?:\s+(?:M[ée]dic[oa]|Cirujan[oa]|Dentista|Odont[óo]log[oa]|Dermat[óo]log[oa]|Kinesi[óo]log[oa]|Enfermer[oa]|Matr[oó]na?|Especialista|Director[a]?|Fundador[a]?|Cl[íi]nic[oa]|Est[ée]tic[oa]))+$/;
function sinRepetir(nombres: string[]) {
  return nombres.filter((n, i) => nombres.findIndex((m) => plano(m) === plano(n)) === i);
}
