// Lo que sale hacia n8n de cada visita al registro: lista cerrada, sin nada de la persona. Ver src/lib/recorrido.ts.
import { createHmac, timingSafeEqual } from "node:crypto";

export const VISITA = /^[a-z0-9]{20,40}$/;
const CLAVES = ["visita", "inicio", "n", "paso", "hasta", "segundos", "errores", "sitio", "asistencia", "registro", "origen", "utm_campaign", "utm_content", "utm_term", "desde"] as const;
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|headless|lighthouse|pingdom|preview/i;

/** null si no es una visita que sirva: sin id, sin paso, o un robot. */
export function leerRecorrido(d: unknown, ua: string): Record<string, unknown> | null {
  if (!d || typeof d !== "object" || !ua || BOT.test(ua)) return null;
  const o = d as Record<string, unknown>;
  if (typeof o.visita !== "string" || !VISITA.test(o.visita) || typeof o.hasta !== "string" || typeof o.paso !== "string") return null;
  return { ...Object.fromEntries(CLAVES.filter((k) => o[k] !== undefined).map((k) => [k, o[k]])), ...equipoDe(ua) };
}

/** Solo el tipo de equipo y el programa con que abrió el sitio: los navegadores de Instagram y Facebook fallan distinto. */
export function equipoDe(ua: string): { equipo: string; navegador: string } {
  const navegador = /Instagram/.test(ua) ? "Instagram" : /FBAN|FBAV|FB_IAB/.test(ua) ? "Facebook" : /GSA\//.test(ua) ? "App de Google" : /TikTok|musical_ly|BytedanceWebview/i.test(ua) ? "TikTok"
    : /EdgA?\/|EdgiOS/.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Otro";
  return { equipo: /Mobi|Android|iPhone|iPad/i.test(ua) ? "celular" : "computador", navegador };
}

/** n8n crea una fila solo con esta firma: así el webhook no acepta visitas inventadas. Nunca vuelve al navegador. */
export const firmar = (visita: string, secreto: string) => createHmac("sha256", secreto).update(`clinera/recorrido/v1:${visita}`).digest("base64url");
export function firmaOk(visita: string, firma: string, secreto: string): boolean {
  if (!secreto || !VISITA.test(visita)) return false;
  const a = Buffer.from(firmar(visita, secreto)), b = Buffer.from(firma);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Un flujo propio, aparte del wizard y del registro. */
export function urlRecorrido(wizard: string): string {
  try {
    return new URL("clinera-recorrido", wizard).href;
  } catch {
    return "";
  }
}
