"use client";

// Los dos únicos CTA del sitio (Ricardo, 7-nov-2026; reemplaza «Contratar Hex» + «Hablar con ventas» del 4-nov):
// · Principal «Empieza gratis» en todo el sitio, igual que la portada (27-dic-2026; antes «Regístrate gratis»), en degradado. Lleva a /crear-cuenta, el registro paso a paso (Ricardo, 24-dic-2026).
//   RegistroModal.tsx le suma la campaña y el plan que miraba. /prueba-gratis sigue viva para los anuncios que ya circulan.
// · Secundario «Solicita asistencia» → el formulario de asistencia de /crear-cuenta (Ricardo, 25-dic-2026: «que envien una
//   solicitud por correo y que llegue a mi»). Antes abría WhatsApp. Es un enlace de texto, no un botón:
//   lo principal es crear la cuenta (Ricardo, 25-dic-2026).
// El principal conserva la query de la visita (utm, gclid, fbclid) para que el Lead de la landing
// quede atribuido. Saca `plan`, `pago` y `carrito`: con esas claves /contrata abre el carrito de Flux.

import { usePathname } from "next/navigation";
import { useSyncExternalStore, type CSSProperties } from "react";
import { GRAD } from "@/components/brand-v3/Brand";

export const CTA_REGISTRO_LABEL = "Empieza gratis";
export const CTA_ASISTENCIA_LABEL = "Solicita asistencia";
export const REGISTRO_PATH = "/crear-cuenta";
export const ASISTENCIA_URL = "/crear-cuenta?asistencia=1";

const noop = () => () => {};
const leerSearch = () => window.location.search;
const leerSearchServidor = () => "";

/** La query de la visita, leída en el navegador (en el servidor, vacía). */
export function useSearch(): string {
  return useSyncExternalStore(noop, leerSearch, leerSearchServidor);
}

/** /contrata con la query de la visita, sin las claves que abren el carrito. */
export function registroHref(search: string): string {
  const q = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  for (const k of ["plan", "pago", "carrito", "session_id"]) q.delete(k);
  const s = q.toString();
  return s ? `${REGISTRO_PATH}?${s}` : REGISTRO_PATH;
}

type Tam = "md" | "sm";

export function estiloPrincipal(tam: Tam = "md"): CSSProperties {
  return {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: tam === "sm" ? 44 : 50,
    padding: tam === "sm" ? "10px 16px" : "13px 22px",
    borderRadius: 999,
    background: GRAD,
    color: "#fff",
    fontFamily: "Inter, system-ui, sans-serif",
    fontWeight: 700,
    fontSize: tam === "sm" ? 14 : 16,
    textDecoration: "none",
    whiteSpace: "nowrap",
    boxSizing: "border-box",
  };
}

export function estiloSecundario(tam: Tam = "md", oscuro = false): CSSProperties {
  return {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: tam === "sm" ? 44 : 50,
    padding: tam === "sm" ? "10px 16px" : "13px 22px",
    borderRadius: 999,
    background: oscuro ? "transparent" : "#fff",
    color: oscuro ? "#fff" : "#0A0A0A",
    border: oscuro ? "1.5px solid rgba(255,255,255,.55)" : "1.5px solid #D1D5DB",
    fontFamily: "Inter, system-ui, sans-serif",
    fontWeight: 600,
    fontSize: tam === "sm" ? 14 : 16,
    textDecoration: "none",
    whiteSpace: "nowrap",
    boxSizing: "border-box",
  };
}

/** «Solicita asistencia» como enlace: se encuentra, pero no compite con crear la cuenta. */
export function estiloEnlace(tam: Tam = "md", oscuro = false): CSSProperties {
  return {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    padding: "0 8px",
    border: 0,
    background: "transparent",
    color: oscuro ? "#fff" : "#3F4351",
    fontFamily: "Inter, system-ui, sans-serif",
    fontWeight: 500,
    fontSize: tam === "sm" ? 14 : 15,
    textDecoration: "underline",
    textDecorationColor: oscuro ? "rgba(255,255,255,.5)" : "#C9CBD6",
    textUnderlineOffset: 4,
    whiteSpace: "nowrap",
    boxSizing: "border-box",
  };
}

/** Botón principal: «Empieza gratis» → /crear-cuenta. */
export function CtaRegistro({
  tam = "md",
  corto = false,
  style,
  className,
  datos,
  texto,
}: {
  tam?: Tam;
  /** Texto propio del botón. Por defecto, «Empieza gratis». */
  texto?: string;
  /** Se conserva por compatibilidad: el texto ya es corto. */
  corto?: boolean;
  style?: CSSProperties;
  className?: string;
  /** Atributos data-* extra (p. ej. los que leen las pruebas). */
  datos?: Record<string, string>;
}) {
  void corto;
  const search = useSearch();
  const portada = usePathname() === "/";
  return (
    <a
      {...datos}
      href={portada ? "#registro-gratis" : registroHref(search)}
      suppressHydrationWarning
      data-cta-registro
      className={className}
      style={{ ...estiloPrincipal(tam), ...style }}
    >
      {texto ?? CTA_REGISTRO_LABEL}
    </a>
  );
}

/** «Solicita asistencia» → el formulario, como enlace. RegistroModal.tsx le suma la campaña y la página de origen.
 *  `boton` lo dibuja como botón: solo donde es la única salida (el plan para clínicas grandes, que no parte gratis). */
export function CtaAsistencia({
  tam = "md",
  oscuro = false,
  style,
  className,
  datos,
  boton = false,
}: {
  tam?: Tam;
  oscuro?: boolean;
  boton?: boolean;
  /** Se ignora: venía de cuando el secundario iba a /hablar-con-ventas con lead_source. */
  extra?: Record<string, string>;
  style?: CSSProperties;
  className?: string;
  datos?: Record<string, string>;
}) {
  return (
    <a
      {...datos}
      href={ASISTENCIA_URL}
      data-cta-asistencia
      data-tono={oscuro ? "oscuro" : "claro"}
      className={className}
      style={{ ...(boton ? estiloSecundario(tam, oscuro) : estiloEnlace(tam, oscuro)), ...style }}
    >
      {CTA_ASISTENCIA_LABEL}
    </a>
  );
}

/** El par: principal + secundario. */
export default function CtaPar({
  tam = "md",
  oscuro = false,
  centrado = false,
  apilado = false,
  style,
  registroDatos,
}: {
  tam?: Tam;
  oscuro?: boolean;
  centrado?: boolean;
  apilado?: boolean;
  extra?: Record<string, string>;
  style?: CSSProperties;
  /** Atributos del botón principal (en /planes2, data-plan-elegido para abrir la cuenta gratis). */
  registroDatos?: Record<string, string>;
}) {
  return (
    <div
      data-cta-par
      style={{
        display: "flex",
        flexDirection: apilado ? "column" : "row",
        flexWrap: "wrap",
        gap: 12,
        justifyContent: centrado ? "center" : "flex-start",
        alignItems: apilado ? "stretch" : "center",
        ...style,
      }}
    >
      <CtaRegistro tam={tam} datos={registroDatos} />
      <CtaAsistencia tam={tam} oscuro={oscuro} />
    </div>
  );
}
