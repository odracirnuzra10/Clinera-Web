// /crear-cuenta: el registro paso a paso y la página de llegada de sus anuncios (Ricardo, 24-dic-2026).
// «Crear mi cuenta» → sitio web → lo que encontramos → activar la cuenta Gratis en app.clinera.io.
// Planes y precios salen de planes-usuario.ts. Los pasos describen lo que la app pide hoy: si cambia allá, cambia acá.

import { PLANES_USUARIO, precioPorProfesional } from "@/content/planes-usuario";

const plan = (id: "gratis" | "lux" | "vertex") => PLANES_USUARIO.find((p) => p.id === id)!;
export const GRATIS = plan("gratis");
export const LUX = plan("lux");
export const VERTEX = plan("vertex");

export const PASOS_WEB = 3;

/** Las dos salidas del último paso (Ricardo, 25-dic-2026): cuenta gratis o asistencia. */
export const OPCIONES = {
  cuenta: { titulo: "Por tu cuenta", texto: "La configuras tú en la app. Sin tarjeta y no vence.", boton: "Crear cuenta gratis" },
  asistencia: { titulo: "Con una persona", texto: "Dejas tus datos y te contacta alguien del equipo.", boton: "Solicitar asistencia" },
} as const;

/** Lo que la persona hace en la app después de activar. */
export const EN_LA_APP = [
  { titulo: "Crea tu clave y confirma tu correo", texto: "Te llega un código para comprobar que eres tú." },
  { titulo: "Ponle nombre a tu clínica", texto: "Y elige a qué se dedica." },
  { titulo: "Conecta un canal", texto: "WhatsApp, Instagram o Facebook. Todo llega a una bandeja." },
  { titulo: "Carga tus tratamientos y tu horario", texto: "Con eso ya puedes agendar." },
] as const;

export const TEN_A_MANO = "el celular con el WhatsApp de tu clínica, tus tratamientos con su precio y tu horario.";

export const FAQ_CREAR_CUENTA: { q: string; a: string }[] = [
  { q: "¿Necesito tarjeta?", a: "No. La cuenta Gratis se crea sin tarjeta y no vence." },
  {
    q: "¿Cuándo pago?",
    a: `Cuando sumas profesionales o quieres que la IA agende. ${LUX.nombre} cuesta US$ ${LUX.mensualUsd} y ${VERTEX.nombre} US$ ${VERTEX.mensualUsd} por profesional al mes, o US$ ${precioPorProfesional(LUX.mensualUsd!, true)} y US$ ${precioPorProfesional(VERTEX.mensualUsd!, true)} con pago anual. Recepción y administración no pagan.`,
  },
  { q: "¿Tengo que hablar con alguien?", a: "No. Creas la cuenta y la configuras tú. Si prefieres ayuda, en el último paso puedes solicitar asistencia." },
  { q: "¿Qué hacen con mi sitio web?", a: "Leemos lo que ya está publicado, solo para mostrarte cómo te ayuda Clinera." },
];
