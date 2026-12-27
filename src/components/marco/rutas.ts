/** Rutas que ya llevan el marco. Al pasar otra página al diseño nuevo, se suma acá. */
const CON_MARCO = ["/", "/crear-cuenta", "/planes"];

export function llevaMarco(ruta: string): boolean {
  return CON_MARCO.includes(ruta.replace(/(.)\/$/, "$1"));
}
