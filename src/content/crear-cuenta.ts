// /crear-cuenta: el registro paso a paso y la página de llegada de sus anuncios (Ricardo, 24-dic-2026).
// «Crear mi cuenta» → sitio web → lo que encontramos → sus datos (quedan guardados) → demo de 20 s → vista previa de los pasos → activar la cuenta Gratis en app.clinera.io.
// Planes y precios salen de planes-usuario.ts. Los pasos describen lo que la app pide hoy: si cambia allá, cambia acá.

import { PLANES_USUARIO, precioPorProfesional } from "@/content/planes-usuario";

const plan = (id: "gratis" | "lux" | "vertex") => PLANES_USUARIO.find((p) => p.id === id)!;
export const GRATIS = plan("gratis");
export const LUX = plan("lux");
export const VERTEX = plan("vertex");

export const PASOS_WEB = 3;

/** Lo que se ve después de dejar los datos y antes de crear la cuenta (Ricardo, 25-dic-2026). `obligatoria`: «Siguiente» se activa al terminar; con false, desde el inicio. */
export const DEMO_INICIO = {
  segundos: 20,
  obligatoria: true,
  descripcion: "Demo sin sonido de 20 segundos. Escribes el sitio de tu clínica, ves cómo se vería tu agenda, conectas tus canales, configuras tus tratamientos y, con el plan Vertex, las instrucciones de tu agente. Al final llega un mensaje y la cita queda agendada.",
} as const;

/** Las dos salidas del último paso (Ricardo, 25-dic-2026): cuenta gratis, el botón, o asistencia, un enlace.  */
export const OPCIONES = {
  cuenta: { texto: "La configuras tú en la app. Sin tarjeta y no vence.", boton: "Crear cuenta gratis" },
  asistencia: { boton: "Solicita asistencia" },
} as const;

/** Los cuatro pasos que se muestran antes de crear la cuenta (Ricardo, 25-dic-2026). Es una vista previa: no pide datos.
 *  Las instrucciones del agente (paso 3) vienen con el plan que trae el agente IA, no con la cuenta gratis: se dice ahí mismo. */
export const VISTA_PREVIA: { id: "canales" | "tratamientos" | "agente" | "comienza"; titulo: string; texto: string; plan?: string; app?: string }[] = [
  { id: "canales", titulo: "Conecta tus canales", texto: "WhatsApp, Instagram y Facebook llegan a una sola bandeja." },
  { id: "tratamientos", titulo: "Configura tus tratamientos", texto: "Con su duración y tu horario, ya puedes agendar." },
  { id: "agente", titulo: "Configura las instrucciones de tu agente", texto: "Le dices cómo saludar y cómo ofrecer una cita.", plan: `Con el plan ${VERTEX.nombre}` },
  { id: "comienza", titulo: "Comienza", texto: "Llega un mensaje y la cita queda en tu agenda.", app: "Con la app respondes desde tu celular, sin el computador. Para iPhone y Android." },
];

/** Lo que la app pide al entrar, antes de esos cuatro pasos. */
export const EN_LA_APP = [
  { titulo: "Crea tu clave y confirma tu correo", texto: "Te llega un código para comprobar que eres tú." },
  { titulo: "Ponle nombre a tu clínica", texto: "Y elige a qué se dedica." },
] as const;

export const TEN_A_MANO = "el celular con el WhatsApp de tu clínica, tus tratamientos con su precio y tu horario.";

export const FAQ_CREAR_CUENTA: { q: string; a: string }[] = [
  { q: "¿Necesito tarjeta?", a: "No. La cuenta Gratis se crea sin tarjeta y no vence." },
  {
    q: "¿Cuándo pago?",
    a: `Cuando sumas profesionales o quieres que la IA agende. ${LUX.nombre} cuesta US$ ${LUX.mensualUsd} y ${VERTEX.nombre} US$ ${VERTEX.mensualUsd} por profesional al mes, o US$ ${precioPorProfesional(LUX.mensualUsd!, true)} y US$ ${precioPorProfesional(VERTEX.mensualUsd!, true)} con pago anual. Recepción y administración no pagan.`,
  },
  { q: "¿Tengo que hablar con alguien?", a: "No. Creas la cuenta y la configuras tú. Si prefieres ayuda, solicita asistencia y te respondemos por correo." },
  { q: "¿Qué hacen con mi sitio web?", a: "Leemos lo que ya está publicado, solo para mostrarte cómo te ayuda Clinera." },
];
