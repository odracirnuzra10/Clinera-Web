// Pack de créditos IA que vende el sitio (Ricardo, 14-dic-2026).
// Clinera cobra solo las conversaciones que atiende la IA. Este pack reemplaza
// al de 5.000 créditos por US$ 25. La frase es la que dio Ricardo, tal cual.
// Lo consumen /planes (planes-usuario), el home (planes-trial.ts), /contrata y llms.txt.
// El de US$ 15 en pricing.ts es el de los contratos: no sale de acá.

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
