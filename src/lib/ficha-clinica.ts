// Lectura del sitio de la clínica para /crear-cuenta (Ricardo, 24-dic-2026: «que haga un scrappeo al sitio web para
// que vea como lo va ayudar clinera»). Parte pura, sin red ni IA: qué páginas leer y cómo se comprueba lo que
// respondió la IA. La red vive en leer-pagina.ts y la IA en /api/leer-sitio.
//
// Regla: se muestra solo lo que está escrito en el sitio. Cada dato que propone la IA se busca en el texto de las
// páginas leídas; si no aparece, se descarta. El que queda guarda la página de donde salió.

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
