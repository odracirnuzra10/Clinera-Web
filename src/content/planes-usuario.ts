// Planes por profesional (Ricardo, 25-nov-2026). Desde el 14-dic-2026 esta es la página pública /planes.
// /planes2 y /planes-usuario redirigen ahí. Se cobra solo al profesional con agenda propia:
// recepción y administración no pagan. El home y las comparativas siguen con planes-trial.ts.
// Nombres (Ricardo, 30-nov-2026): Esencial pasa a Lux y Pro pasa a Vertex.
// Ricardo, 4-dic-2026: Clinera Intelligence va en todos los planes; Vertex trae 2.000 créditos IA por profesional.
// Ricardo, 11-dic-2026: Vertex incluye «Constructor web con IA conectado a tu agenda».
// Gratis conecta WhatsApp, Instagram y Facebook; su único límite es 1 profesional (sin tope de sucursal).

export const ANUAL_DESCUENTO = 0.2;

export type PlanUsuario = {
  id: "gratis" | "lux" | "vertex" | "grandes";
  nombre: string;
  /** US$ por profesional al mes, pago mensual. null = a medida. */
  mensualUsd: number | null;
  bajada: string;
  recomendado?: boolean;
  /** Solo lo que este plan suma sobre el anterior. */
  suma: string[];
  cta: "registro" | "asistencia";
};

export const PLANES_USUARIO: PlanUsuario[] = [
  {
    id: "gratis",
    nombre: "Gratis",
    mensualUsd: 0,
    bajada: "Para el profesional que parte solo.",
    suma: [
      "Agenda, fichas clínicas y recetas",
      "Solo 1 profesional",
      "Bandeja de WhatsApp, Instagram y Facebook",
      "Recordatorios de cita por WhatsApp",
    ],
    cta: "registro",
  },
  {
    id: "lux",
    nombre: "Lux",
    mensualUsd: 15,
    bajada: "Para clínicas que ordenan su operación.",
    suma: [
      "Profesionales y sucursales sin límite",
      "Roles y permisos por persona",
      "Recepción y administración no pagan",
    ],
    cta: "registro",
  },
  {
    id: "vertex",
    nombre: "Vertex",
    mensualUsd: 29,
    bajada: "Para clínicas que quieren que la IA agende.",
    recomendado: true,
    suma: [
      "Agente IA que responde y agenda 24/7",
      "2.000 créditos IA por profesional (unas 100 a 200 conversaciones)",
      "Constructor web con IA conectado a tu agenda",
      "Automatizaciones y webhooks",
      "Onboarding con un ejecutivo",
    ],
    cta: "registro",
  },
  {
    id: "grandes",
    nombre: "Clínicas grandes",
    mensualUsd: null,
    bajada: "Desde 15 profesionales o varias sedes.",
    suma: ["Precio por volumen", "API pública", "Ejecutivo dedicado", "Migración de datos asistida"],
    cta: "asistencia",
  },
];

/**
 * Lo clínico que trae todo plan, también Gratis (Ricardo, 4-dic-2026: más énfasis en lo médico).
 * Va arriba de las tarjetas, una sola vez. Solo funciones que ya existen; no agregar sin confirmar.
 */
export const CLINICO_TODOS = ["Agenda por profesional", "Fichas clínicas editables", "Recetas", "Consentimientos informados"];

/** El resto de lo que trae todo plan. Va bajo lo clínico, en una línea. */
export const INCLUYE_TODOS = ["Clinera Intelligence: ventas y agenda al día", "Cobros y pagos", "Datos alojados en Chile"];

/** Créditos IA que trae cada profesional en Vertex, y cuántas conversaciones rinden aprox. */
export const CREDITOS_VERTEX = { porProfesional: 2000, conversacionesMin: 100, conversacionesMax: 200 };

/**
 * Paquete adicional de conversaciones que publica este catálogo (FAQ de /planes2
 * y el bloque «Puedes sumar» de /contrata). Ricardo, 13-dic-2026: US$ 48.
 * El US$ 98 es el pack viejo de planes.ts y planes-nuevos.ts; no se publica aquí.
 */
export const EXTRA_CONVERSACIONES = { cantidad: 1000, usd: 48 };

/**
 * Pack de créditos IA de este catálogo (Ricardo, 15-dic-2026): US$ 50 = 10.000 créditos,
 * aprox. 500 a 600 conversaciones. Antes eran 20.000 por el mismo precio.
 * pack-creditos-ia.ts sigue en 20.000 a propósito: lo consumen el home (Flux/Hex/Xcale)
 * y planes.ts. No unificarlos sin decidir ese catálogo.
 */
export const PACK_CREDITOS_USUARIO = {
  creditos: 10_000,
  usd: 50,
  conversacionesMin: 500,
  conversacionesMax: 600,
} as const;

export function precioPackCreditosUsuario(): string {
  return `US$ ${PACK_CREDITOS_USUARIO.usd}`;
}

/** «10.000 créditos IA (aprox. 500 a 600 conversaciones)». */
export function etiquetaPackCreditosUsuario(): string {
  const creditos = PACK_CREDITOS_USUARIO.creditos.toLocaleString("es-CL");
  const { conversacionesMin, conversacionesMax } = PACK_CREDITOS_USUARIO;
  return `${creditos} créditos IA (aprox. ${conversacionesMin} a ${conversacionesMax} conversaciones)`;
}

/** «US$ 50 por 10.000 créditos IA (aprox. 500 a 600 conversaciones)». */
export function textoPackCreditosUsuario(): string {
  return `${precioPackCreditosUsuario()} por ${etiquetaPackCreditosUsuario()}`;
}

export function precioPorProfesional(mensualUsd: number, anual: boolean): number {
  return anual ? Math.round(mensualUsd * (1 - ANUAL_DESCUENTO)) : mensualUsd;
}

/** Lo que la tarjeta dice que suma este plan. Misma frase en /planes2 y en el bloque de /contrata. */
export function tituloSuma(id: PlanUsuario["id"]): string {
  if (id === "gratis") return "Incluye";
  if (id === "lux") return "Todo lo de Gratis, más";
  if (id === "vertex") return "Todo lo de Lux, más";
  return "Todo lo de Vertex, más";
}

export const UNIDAD_PRECIO = "por profesional / mes";

/** «A medida» o «US$ N». N es el mensual o el anual redondeado, el mismo número que pinta /planes2. */
export function precioVisible(mensualUsd: number | null, anual: boolean): string {
  if (mensualUsd === null) return "A medida";
  return `US$ ${precioPorProfesional(mensualUsd, anual)}`;
}

export function notaPrecio(mensualUsd: number | null, anual: boolean): string {
  if (mensualUsd === 0) return "Gratis para siempre";
  if (mensualUsd === null) return "Cotización según volumen";
  return anual ? "Facturado anual" : "Facturado mensual";
}

/** El botón de la tarjeta. Asistencia es el mismo texto que el CTA del sitio.
 *  El resto abre la cuenta gratis: no hay prueba de 7 días (Ricardo, 13-dic-2026). */
export function textoCta(plan: PlanUsuario): string {
  if (plan.cta === "asistencia") return "Solicita asistencia";
  return "Empieza gratis";
}

/** El paquete de conversaciones que publica la FAQ de /planes. El de créditos IA es PACK_CREDITOS_USUARIO. */
export function textoExtraConversaciones(): string {
  const cantidad = EXTRA_CONVERSACIONES.cantidad.toLocaleString("es-CL");
  return `Si faltan, agregas ${cantidad} conversaciones por US$ ${EXTRA_CONVERSACIONES.usd}.`;
}

/** Las mismas preguntas que pinta PlanesUsuario, para el FAQPage de /planes. */
export function faqPlanesUsuario(): { q: string; a: string }[] {
  const lux = PLANES_USUARIO.find((p) => p.id === "lux")!;
  const vertex = PLANES_USUARIO.find((p) => p.id === "vertex")!;
  const usd = (n: number) => `US$ ${n.toLocaleString("es-CL")}`;
  const pct = Math.round(ANUAL_DESCUENTO * 100);
  return [
    {
      q: "¿Quién cuenta como profesional?",
      a: "Quien tiene agenda propia y atiende pacientes. Recepción, administración y gerencia entran sin costo.",
    },
    {
      q: "¿Qué cambia entre pagar mensual o anual?",
      a: `Con pago anual cada profesional cuesta un ${pct}% menos al mes: ${vertex.nombre} baja de ${usd(vertex.mensualUsd!)} a ${usd(precioPorProfesional(vertex.mensualUsd!, true))} y ${lux.nombre} de ${usd(lux.mensualUsd!)} a ${usd(precioPorProfesional(lux.mensualUsd!, true))}.`,
    },
    {
      q: "¿Qué pasa si se acaban los créditos de IA?",
      a: `En Vertex cada profesional trae ${CREDITOS_VERTEX.porProfesional.toLocaleString("es-CL")} créditos IA, unas ${CREDITOS_VERTEX.conversacionesMin} a ${CREDITOS_VERTEX.conversacionesMax} conversaciones. ${textoPackCreditosUsuario()}. ${textoExtraConversaciones()}`,
    },
    {
      q: "¿Puedo cambiar de plan?",
      a: "El plan Gratis es para siempre: te quedas con un profesional el tiempo que quieras. Cuando necesites más profesionales, pasas a un plan de pago. Si ya eres cliente, mantienes tu plan y tu precio.",
    },
  ];
}
