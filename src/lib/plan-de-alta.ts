// Qué `plan` viaja a app.clinera.io/auth/register.
// /planes (flux, hex, xcale) sí elige plan en la URL. En /planes2, lux y vertex abren la
// cuenta gratis (Ricardo, 13-dic-2026: no hay prueba de 7 días); flux, hex, xcale y el
// default sin plan elegido se conservan. /contrata, /prueba-gratis y /kimi-gratis son el
// mismo HTML: cualquier alta de ahí es la cuenta gratis, también si el clic trae lux,
// vertex o xcale. app.clinera.io no lee un plan de interés en el alta.

const PLANES_CON_ALTA: Record<string, true> = { flux: true, hex: true, xcale: true };
const PLAN_GRATIS = "gratis";

const RUTAS_CUENTA_GRATIS = new Set(["/contrata", "/prueba-gratis", "/kimi-gratis"]);

export function planDeAlta(elegidoRaw: string | null, ruta: string): string {
  if (RUTAS_CUENTA_GRATIS.has(ruta)) return PLAN_GRATIS;
  const elegido = (elegidoRaw || "").trim().toLowerCase();
  if (!elegido) return "xcale";
  if (PLANES_CON_ALTA[elegido]) return elegido;
  if (elegido === "gratis" || (ruta === "/planes2" && (elegido === "lux" || elegido === "vertex"))) {
    return PLAN_GRATIS;
  }
  if (elegido === "lux" || elegido === "vertex") return elegido;
  return "xcale";
}
