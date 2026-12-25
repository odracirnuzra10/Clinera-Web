// La portada (/): estructura simple, un solo botón (Ricardo, 24-dic-2026). Planes y precios salen de planes-usuario.ts.
// Lo que hace la IA dice siempre «con Vertex»: la cuenta Gratis no la trae.

export const CTA_PORTADA = "Empieza gratis";

export type EscenaId = "mensaje" | "respuesta" | "agenda" | "pago" | "recordatorio" | "ficha" | "numeros";

/** El recorrido de una cita. Cada paso es una pieza del plano de la clínica (Plano.tsx). */
export const RECORRIDO: { id: EscenaId; titulo: string; texto: string; vertex?: string }[] = [
  { id: "mensaje", titulo: "Todo parte con un mensaje.", texto: "Son las 23:40 y un paciente te escribe por WhatsApp, Instagram o Facebook. Llega a una sola bandeja." },
  { id: "respuesta", titulo: "Alguien le responde.", texto: "Tu equipo, desde la misma bandeja y con el historial a la vista.", vertex: "Con Vertex responde la IA, también a esa hora." },
  { id: "agenda", titulo: "La cita cae en tu agenda.", texto: "Con su profesional, su box y su tratamiento. Solo se ofrecen las horas que están libres." },
  { id: "pago", titulo: "Paga la evaluación con un link.", texto: "Queda pagada antes de llegar, y tú lo ves en la misma cita." },
  { id: "recordatorio", titulo: "Le llega su recordatorio.", texto: "Por WhatsApp, sin que nadie tenga que acordarse." },
  { id: "ficha", titulo: "Tú atiendes con la ficha lista.", texto: "Historial, consentimiento y evolución en un solo lugar." },
  { id: "numeros", titulo: "Y al final del día, los números.", texto: "Cuánto vendiste, quién no llegó y qué tratamiento se movió más." },
];

/** Clinera Intelligence: preguntas de ejemplo que se escriben solas. */
export const PREGUNTAS_CLINICA = [
  { saludo: "Buenas tardes, Dra. Paz", pregunta: "¿Cuánto vendí esta semana?", respuesta: "$4,8 millones, un 18 % más que la semana pasada. El Facial 360 fue el más vendido, con 14 sesiones." },
  { saludo: "¿Por dónde partimos hoy?", pregunta: "¿Quién no llegó ayer?", respuesta: "3 pacientes no llegaron. Uno ya pidió otra hora para el viernes." },
] as const;

export const SITIOS_EJEMPLO = ["www.tuclinica.cl", "www.dentalnorte.cl", "www.clinicaaurora.mx"] as const;

/** La demo de 20 s del registro. Los pasos calzan con los de /crear-cuenta; el agente dice «con Vertex» también en el video. */
export const DEMO_REGISTRO = {
  titulo: "Así de fácil",
  destacado: "es empezar.",
  bajada: "Mira el paso a paso en 20 segundos.",
  descripcion: "Demo sin sonido. Escribes el sitio de tu clínica, ves cómo se vería tu agenda, conectas tus canales, configuras tus tratamientos y, con el plan Vertex, las instrucciones de tu agente. Al final llega un mensaje y la cita queda agendada.",
} as const;
