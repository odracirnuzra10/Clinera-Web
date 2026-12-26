// ============================================================================
// Registro iniciado (Ricardo, 25-dic-2026): correo y celular que se dejan en /crear-cuenta justo antes de pasar a la app.
//
//   Navegador → POST /api/registro-iniciado → n8n «clinera-registro-iniciado», con el código
//             ← { ok, codigo }  código cifrado que vence en 30 min; la app lo cambia por los datos (ver ./precarga)
//
// n8n comprueba ese código antes de escribir: así el webhook no acepta registros inventados.
// La persona nunca espera a n8n: el aviso sale después de responder. Sin configuración responde 503 y el registro sigue igual.
// ============================================================================

import { after, NextResponse } from "next/server";
import { limitePorIp } from "@/lib/limite-ip";
import { cerrarPrecarga } from "@/lib/precarga-registro";
import { firmar, urlRecorrido, VISITA } from "../recorrido/datos";
import { leerInicio, urlInicio } from "./datos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SECRETO = process.env.WIZARD_FORM_SECRET || "";
const DESTINO = urlInicio(process.env.WIZARD_N8N_URL || "");
const excedido = limitePorIp(6);

const no = (status: number) => NextResponse.json({ ok: false }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!SECRETO || !DESTINO) return no(503);
  const h = request.headers;
  const origen = h.get("origin");
  if (origen && (!URL.canParse(origen) || new URL(origen).host !== h.get("host"))) return no(403);
  if (excedido(h)) return no(429);
  const crudo = await request.json().catch(() => null);
  const inicio = crudo && typeof crudo === "object" ? leerInicio(crudo as Record<string, unknown>) : null;
  if (!inicio) return no(400);

  const codigo = cerrarPrecarga({ correo: inicio.correo, celular: inicio.celular }, SECRETO);
  after(async () => {
    try {
      const r = await fetch(DESTINO, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...inicio, codigo }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!r.ok) console.error("[registro-iniciado] n8n respondió", r.status);
    } catch {
      console.error("[registro-iniciado] n8n no respondió");
    }
    // De qué negocio es esta visita: el correo solo sirve para encontrarlo en el CRM, no se guarda con el recorrido.
    const visita = (crudo as { visita?: unknown }).visita;
    if (process.env.VERCEL_ENV !== "production" || typeof visita !== "string" || !VISITA.test(visita)) return;
    await fetch(urlRecorrido(process.env.WIZARD_N8N_URL || ""), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo: "negocio", visita, firma: firmar(visita, SECRETO), correo: inicio.correo }),
      signal: AbortSignal.timeout(10_000),
    }).catch(() => console.error("[registro-iniciado] no se anotó el recorrido"));
  });
  return NextResponse.json({ ok: true, codigo }, { headers: { "Cache-Control": "no-store" } });
}
