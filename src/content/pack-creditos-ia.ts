// Pack de créditos IA del catálogo viejo (Flux/Hex/Xcale, planes.ts, llms.txt).
// Ricardo, 14-dic-2026: 20.000 créditos por US$ 50. El 15-dic el catálogo de /planes
// y /contrata pasó a 10.000 por el mismo precio, en planes-usuario.ts
// (PACK_CREDITOS_USUARIO). No unificarlos: este archivo sigue alimentando landings
// que no se tocaron. El de US$ 15 en pricing.ts es el de los contratos: no sale de acá.

export const PACK_CREDITOS_IA = {
  creditos: 20_000,
  usd: 50,
  conversacionesAprox: 500,
} as const;

/** «US$ 50 por 20.000 créditos IA (aprox. 500 conversaciones)». */
export function textoPackCreditosIA(): string {
  const creditos = PACK_CREDITOS_IA.creditos.toLocaleString("es-CL");
  return `US$ ${PACK_CREDITOS_IA.usd} por ${creditos} créditos IA (aprox. ${PACK_CREDITOS_IA.conversacionesAprox} conversaciones)`;
}

export function precioPackCreditosIA(): string {
  return `US$ ${PACK_CREDITOS_IA.usd}`;
}

/** «20.000 créditos IA (aprox. 500 conversaciones)». */
export function etiquetaPackCreditosIA(): string {
  const creditos = PACK_CREDITOS_IA.creditos.toLocaleString("es-CL");
  return `${creditos} créditos IA (aprox. ${PACK_CREDITOS_IA.conversacionesAprox} conversaciones)`;
}
