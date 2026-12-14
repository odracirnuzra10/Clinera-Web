// Qué `plan` viaja a app.clinera.io/auth/register.
// /planes (y /planes2, que redirige ahí) es Gratis · Lux · Vertex: lux y vertex abren la
// cuenta gratis (Ricardo, 13-dic-2026: no hay prueba de 7 días). flux, hex y xcale se
// conservan en el resto del sitio (el home sigue con ese catálogo). /contrata,
// /prueba-gratis y /kimi-gratis son el mismo HTML: cualquier alta de ahí es la cuenta
// gratis. app.clinera.io no lee un plan de interés en el alta.

const PLANES_CON_ALTA: Record<string, true> = { flux: true, hex: true, xcale: true };
const PLAN_GRATIS = "gratis";

const RUTAS_CUENTA_GRATIS = new Set(["/contrata", "/prueba-gratis", "/kimi-gratis"]);
const RUTAS_PLANES_POR_PROFESIONAL = new Set(["/planes", "/planes2"]);

export function planDeAlta(elegidoRaw: string | null, ruta: string): string {
  if (RUTAS_CUENTA_GRATIS.has(ruta)) return PLAN_GRATIS;
  const elegido = (elegidoRaw || "").trim().toLowerCase();
  if (!elegido) return "xcale";
  if (PLANES_CON_ALTA[elegido]) return elegido;
  if (elegido === "gratis" || (RUTAS_PLANES_POR_PROFESIONAL.has(ruta) && (elegido === "lux" || elegido === "vertex"))) {
    return PLAN_GRATIS;
  }
  if (elegido === "lux" || elegido === "vertex") return elegido;
  return "xcale";
}
