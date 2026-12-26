// n8n pregunta aquí si una visita la firmó este servidor, antes de crear su fila.
import { NextResponse } from "next/server";
import { firmaOk } from "../datos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const d = (await request.json().catch(() => null)) as { visita?: unknown; firma?: unknown } | null;
  const ok = typeof d?.visita === "string" && typeof d.firma === "string" && firmaOk(d.visita, d.firma, process.env.WIZARD_FORM_SECRET || "");
  return NextResponse.json({ ok }, { status: ok ? 200 : 403, headers: { "Cache-Control": "no-store" } });
}
