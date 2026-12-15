// La web principal abre una cuenta Gratis. Mantener los planes explícitos de campañas independientes.
const PLANES_CON_ALTA: Record<string, true> = { flux: true, hex: true, xcale: true };
const PLAN_GRATIS = "gratis";

const RUTAS_CUENTA_GRATIS = new Set(["/", "/funciones", "/planes", "/planes2", "/contrata", "/prueba-gratis", "/kimi-gratis"]);

export function planDeAlta(elegidoRaw: string | null, ruta: string): string {
  if (RUTAS_CUENTA_GRATIS.has(ruta)) return PLAN_GRATIS;
  const elegido = (elegidoRaw || "").trim().toLowerCase();
  if (!elegido) return PLAN_GRATIS;
  if (Object.hasOwn(PLANES_CON_ALTA, elegido)) return elegido;
  if (elegido === "gratis") {
    return PLAN_GRATIS;
  }
  if (elegido === "lux" || elegido === "vertex") return elegido;
  return "xcale";
}
