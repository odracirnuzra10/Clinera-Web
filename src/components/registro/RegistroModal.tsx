"use client";

// Ricardo, 24-dic-2026: todo «Regístrate gratis» del sitio lleva a /crear-cuenta, el registro paso a paso (antes abría el
// video de 30 s). Desde el 25-dic-2026 «Solicita asistencia» también llega ahí, directo al formulario, y ya no abre WhatsApp.
import { useEffect } from "react";
import { REGISTRO_PATH } from "@/components/cta/CtaPar";
import { llegar } from "@/lib/recorrido";

export const PREFIJOS = ["+56", "+52", "+57", "+51", "+54", "+593", "+598", "+1"];
const PLAN_NOMBRE: Record<string, string> = { gratis: "Gratis", flux: "Flux", hex: "Hex", xcale: "Xcale" };
type Modo = "registro" | "asistencia";

export function cookie(n: string): string {
  const m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : "";
}

export async function sha256(t: string): Promise<string> {
  try {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
    return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
  } catch {
    return "";
  }
}

export type Datos = { nombre: string; email: string; clinica: string; prefijo: string; celular: string; telefono: string };

function rutaActual(): string {
  return location.pathname.replace(/\/+$/, "") || "/";
}

/** Lo que recibe /api/wizard. Lo manda el formulario de asistencia de /crear-cuenta. */
export function cuerpoLead(datos: Datos, plan: string, eventId: string, modo: Modo): Record<string, unknown> {
  const q = campaign();
  let lead = "organico";
  if (q.get("gclid") || q.get("gbraid") || q.get("wbraid")) lead = "google-ads";
  else if (q.get("fbclid")) lead = "meta-ads";
  const nombrePlan = PLAN_NOMBRE[plan] ?? "Xcale";
  return {
    lead_stage: "contact",
    booking_status: "pending",
    nombre: datos.nombre,
    email: datos.email,
    nombre_clinica: datos.clinica,
    clinica: datos.clinica,
    telefono: datos.telefono,
    celular: datos.telefono,
    celular_prefix: datos.prefijo,
    celular_digits: datos.celular,
    lead_source: lead,
    fuente: modo === "asistencia" ? `Web ${rutaActual()} — asistencia` : `Web ${rutaActual()} — registro ${nombrePlan}`,
    source_path: rutaActual(),
    landing_url: location.href,
    plan,
    servicio_interes_label: modo === "asistencia" ? "Solicita asistencia" : nombrePlan,
    servicio_interes: "ambas",
    event_id: eventId,
  };
}

const CAMPAIGN_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid", "gbraid", "wbraid"];
// Conservar la campaña dentro de la pestaña al comparar planes antes del alta.
// Una nueva campaña reemplaza la anterior completa. Nunca guardar el resto de la URL.
export function campaign() {
  const query = new URLSearchParams(location.search);
  const params = new URLSearchParams();
  for (const key of CAMPAIGN_KEYS) {
    const value = query.get(key);
    if (value) params.set(key, value);
  }
  try {
    if (params.size) sessionStorage.setItem("clinera_campaign", params.toString());
    else return new URLSearchParams(sessionStorage.getItem("clinera_campaign") || "");
  } catch { /* El registro funciona aunque el navegador bloquee el almacenamiento. */ }
  return params;
}

/** La dirección del alta. Nunca lleva el correo, el celular ni el nombre de la persona: quedarían en el historial, en los registros
 *  y en los píxeles. Viajan en `codigo`, cifrado y con vencimiento, después del «#», que ni siquiera llega a un servidor. */
export function urlAlta(plan: string, eventId: string, clinica = "", codigo = ""): string {
  const u = new URL("https://app.clinera.io/auth/register");
  if (clinica) u.searchParams.set("clinica", clinica);
  u.searchParams.set("plan", plan);
  if (eventId) u.searchParams.set("lead_event_id", eventId);
  const fbp = cookie("_fbp"), fbc = cookie("_fbc");
  if (fbp) u.searchParams.set("fbp", fbp);
  if (fbc) u.searchParams.set("fbc", fbc);
  const q = campaign();
  for (const k of CAMPAIGN_KEYS) {
    const v = q.get(k);
    if (v) u.searchParams.set(k, v);
  }
  if (codigo) u.hash = `pre=${codigo}`;
  return u.toString();
}

/** Suma a los botones «Regístrate gratis» y «Solicita asistencia» lo que la persona ya hizo: su campaña, el plan que miraba, el
 *  nombre que escribió en la demo y la página de origen. Los dos llegan a /crear-cuenta; sin JS, el enlace también. */
export default function RegistroModal() {
  useEffect(() => {
    campaign();
    llegar();
    function alClic(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0) return;
      const a = (e.target as Element | null)?.closest?.(`a[data-cta-registro], a[data-cta-asistencia][href^="${REGISTRO_PATH}?"]`);
      if (!a) return;
      e.preventDefault();
      const q = campaign();
      const interes = a.getAttribute("data-plan-elegido");
      const clinica = (a.getAttribute("data-clinica") || "").slice(0, 120);
      if (!a.hasAttribute("data-cta-registro")) q.set("asistencia", "1");
      if (interes) q.set("plan_interes", interes);
      if (clinica) q.set("clinica", clinica);
      q.set("desde", rutaActual());
      location.assign(`${REGISTRO_PATH}?${q}`);
    }
    document.addEventListener("click", alClic);
    return () => document.removeEventListener("click", alClic);
  }, []);
  return null;
}
