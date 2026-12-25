// app.clinera.io cambia el código de precarga por el correo y el celular. Solo ese origen, por POST: ni el código ni los datos
// quedan en una dirección. 410 = venció o no sirve; la app muestra entonces su formulario vacío, como siempre.

import { NextResponse } from "next/server";
import { limitePorIp } from "@/lib/limite-ip";
import { abrirPrecarga } from "@/lib/precarga-registro";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const APP = "https://app.clinera.io";
const CABECERAS = { "Access-Control-Allow-Origin": APP, Vary: "Origin", "Cache-Control": "no-store" };
const excedido = limitePorIp(20);

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: { ...CABECERAS, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "600" } });
}

export async function POST(request: Request) {
  const responder = (cuerpo: object, status: number) => NextResponse.json(cuerpo, { status, headers: CABECERAS });
  if (request.headers.get("origin") !== APP) return responder({ ok: false }, 403);
  if (excedido(request.headers)) return responder({ ok: false }, 429);
  const d = (await request.json().catch(() => null)) as { codigo?: unknown } | null;
  const datos = typeof d?.codigo === "string" ? abrirPrecarga(d.codigo, process.env.WIZARD_FORM_SECRET || "") : null;
  return datos ? responder({ ok: true, ...datos }, 200) : responder({ ok: false }, 410);
}
