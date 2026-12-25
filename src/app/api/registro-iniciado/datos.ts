// Lo único que sale hacia n8n cuando alguien deja su correo y celular en /crear-cuenta: lista cerrada y con tope de largo.
import { emailValido, telefonoValido } from "@/app/api/wizard/validation";

const LIBRES = ["nombre", "clinica", "sitio_web", "event_id", "desde", "plan_interes", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid", "gbraid", "wbraid"] as const;

export type Inicio = { correo: string; celular: string; prefijo: string; digitos: string } & Partial<Record<(typeof LIBRES)[number], string>>;

/** null si falta el correo o el celular, o no sirven. */
export function leerInicio(d: Record<string, unknown>): Inicio | null {
  const t = (k: string, max: number) => (typeof d[k] === "string" ? (d[k] as string).trim().slice(0, max) : "");
  const correo = t("correo", 120).toLowerCase(), prefijo = t("prefijo", 5), digitos = t("celular", 20).replace(/\D/g, "");
  if (!emailValido(correo) || !telefonoValido(prefijo, digitos)) return null;
  const extra = Object.fromEntries(LIBRES.map((k) => [k, t(k, 500)]).filter(([, v]) => v));
  return { ...extra, correo, prefijo, digitos, celular: prefijo + digitos };
}

/** El aviso va a un flujo aparte del wizard: así no entra a la cola de llamadas ni gatilla los correos de un lead. */
export function urlInicio(wizard: string): string {
  try {
    return new URL("clinera-registro-iniciado", wizard).href;
  } catch {
    return "";
  }
}
