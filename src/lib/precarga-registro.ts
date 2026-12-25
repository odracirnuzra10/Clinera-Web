// Código de precarga del registro (Ricardo, 25-dic-2026): el correo y el celular que se piden en /crear-cuenta llegan ya
// escritos al formulario de app.clinera.io, sin ir a la vista en la dirección. El código va cifrado, vence a los 30 minutos y
// solo este servidor lo abre: la app lo cambia por los datos en /api/registro-iniciado/precarga.

import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";

export type Precarga = { correo: string; celular: string };
export const PRECARGA_VIGENCIA_MS = 30 * 60_000;

/** La llave sale del secreto del formulario, separada de él: así no hay que cargar otra variable. */
const llave = (secreto: string) => Buffer.from(hkdfSync("sha256", secreto, "", "clinera/registro-precarga/v1", 32));

export function cerrarPrecarga(datos: Precarga, secreto: string, ahora = Date.now()): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", llave(secreto), iv);
  const cuerpo = Buffer.concat([c.update(JSON.stringify([datos.correo, datos.celular, ahora + PRECARGA_VIGENCIA_MS]), "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), cuerpo]).toString("base64url");
}

/** null si el código venció, fue alterado o no es nuestro. */
export function abrirPrecarga(codigo: string, secreto: string, ahora = Date.now()): Precarga | null {
  try {
    const b = Buffer.from(codigo, "base64url");
    if (!secreto || b.length < 29 || b.length > 400) return null;
    const d = createDecipheriv("aes-256-gcm", llave(secreto), b.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(b.subarray(12, 28));
    const [correo, celular, vence] = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8"));
    return typeof vence === "number" && ahora < vence ? { correo, celular } : null;
  } catch {
    return null;
  }
}
