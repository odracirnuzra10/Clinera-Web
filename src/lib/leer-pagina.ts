// Trae una página que escribió un desconocido. Solo servidor (usa DNS de Node).
// Cada salto de redirección se resuelve por DNS y se rechaza si apunta a una IP privada; máximo 400 KB y 8 s.
// La usan /api/verificar-sitio y /api/leer-sitio.

import { lookup } from "node:dns/promises";
import { esIpPrivada } from "@/lib/verificar-sitio";

const FETCH_TIMEOUT_MS = 8_000;
const MAX_BYTES = 400_000;
const MAX_SALTOS = 4;
const UA = "Mozilla/5.0 (compatible; ClineraVerificador/1.0; +https://www.clinera.io)";

export type Pagina = { tipo: "ok"; url: string; html: string } | { tipo: "no_existe" } | { tipo: "sin_leer" };

async function hostSeguro(host: string): Promise<boolean | "no_resuelve"> {
  try {
    const ips = await lookup(host, { all: true });
    if (!ips.length) return "no_resuelve";
    return ips.every((a) => !esIpPrivada(a.address));
  } catch {
    return "no_resuelve";
  }
}

async function leerCuerpo(res: Response): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const partes: Uint8Array[] = [];
  let total = 0;
  while (total < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    partes.push(value);
    total += value.byteLength;
  }
  void reader.cancel().catch(() => {});
  return new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(partes).subarray(0, MAX_BYTES));
}

export async function traer(urlInicial: string): Promise<Pagina> {
  let url = urlInicial;
  for (let salto = 0; salto <= MAX_SALTOS; salto++) {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return { tipo: "sin_leer" };
    const seguro = await hostSeguro(u.hostname);
    if (seguro === "no_resuelve") return { tipo: "no_existe" };
    if (!seguro) return { tipo: "no_existe" };
    let res: Response;
    try {
      res = await fetch(url, {
        redirect: "manual",
        headers: { "User-Agent": UA, Accept: "text/html,*/*;q=0.5", "Accept-Language": "es,en;q=0.5" },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
    } catch {
      // TLS roto o sin https: se prueba una vez por http antes de darlo por muerto.
      if (salto === 0 && u.protocol === "https:") {
        url = url.replace(/^https:/, "http:");
        continue;
      }
      return { tipo: "no_existe" };
    }
    if (res.status >= 300 && res.status < 400) {
      const destino = res.headers.get("location");
      void res.body?.cancel().catch(() => {});
      if (!destino) return { tipo: "sin_leer" };
      url = new URL(destino, url).toString();
      continue;
    }
    if (res.status === 404 || res.status === 410) return { tipo: "no_existe" };
    if (res.status >= 400) return { tipo: "sin_leer" }; // 403/429/5xx: protección anti-robots
    return { tipo: "ok", url, html: await leerCuerpo(res) };
  }
  return { tipo: "sin_leer" };
}
