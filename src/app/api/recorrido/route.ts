// Recorrido del registro: Navegador → POST /api/recorrido → n8n «clinera-recorrido» → una fila por visita, sin datos de la persona.
// Solo en producción: las vistas previas de Vercel no ensucian la cuenta. Nunca hace esperar a nadie ni devuelve un error que se vea.
import { after } from "next/server";
import { limitePorIp } from "@/lib/limite-ip";
import { firmar, leerRecorrido, urlRecorrido } from "./datos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SECRETO = process.env.WIZARD_FORM_SECRET || "";
const DESTINO = process.env.VERCEL_ENV === "production" ? urlRecorrido(process.env.WIZARD_N8N_URL || "") : "";
const excedido = limitePorIp(40);
const listo = (status = 204) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!SECRETO || !DESTINO) return listo();
  const h = request.headers;
  const origen = h.get("origin");
  if (origen && (!URL.canParse(origen) || new URL(origen).host !== h.get("host"))) return listo(403);
  if (excedido(h)) return listo(429);
  const crudo = await request.text().catch(() => "");
  if (!crudo || crudo.length > 4_000) return listo(400);
  let visita: Record<string, unknown> | null = null;
  try {
    visita = leerRecorrido(JSON.parse(crudo), h.get("user-agent") ?? "");
  } catch {
    /* Cuerpo que no es JSON: se ignora. */
  }
  if (!visita) return listo();
  const aviso = { ...visita, firma: firmar(visita.visita as string, SECRETO) };
  after(async () => {
    try {
      const r = await fetch(DESTINO, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(aviso), signal: AbortSignal.timeout(10_000) });
      if (!r.ok) console.error("[recorrido] n8n respondió", r.status);
    } catch {
      console.error("[recorrido] n8n no respondió");
    }
  });
  return listo();
}
