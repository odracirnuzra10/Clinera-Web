/** Rutas sin marco: herramientas internas, láminas a pantalla completa, documentos para firmar y páginas de otras marcas. */
const SIN_MARCO = ["/26mayo", "/admin", "/agenda-google", "/bloqueos", "/conectar-whatsapp", "/contrata", "/firma", "/go", "/guia-whatsapp", "/p", "/partner", "/reserva-tu-hora", "/speech", "/super-promo", "/triage", "/vision-2027"];

export function llevaMarco(ruta: string): boolean {
  return !SIN_MARCO.some((r) => ruta === r || ruta.startsWith(r + "/"));
}
