import { createHash } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { equipoDe, firmaOk, firmar, leerRecorrido, urlRecorrido } from "../src/app/api/recorrido/datos";
import { marcasDe } from "../src/lib/recorrido";

// Hasta dónde llega cada visita al registro, sin datos de la persona.
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 350.0";
const visita = createHash("sha256").update("x").digest("hex").slice(0, 24);

test("al servidor solo le pasa la lista cerrada, y los robots no cuentan", () => {
  const d = { visita, n: 1, paso: "datos", hasta: "datos", correo: "ana@prueba.cl", nombre: "Ana", errores: ["celular"], utm_content: "Uno" };
  expect(leerRecorrido(d, IPHONE)).toEqual({ visita, n: 1, paso: "datos", hasta: "datos", errores: ["celular"], utm_content: "Uno", equipo: "celular", navegador: "Instagram" });
  for (const malo of [null, "x", {}, { ...d, visita: "../1" }, { ...d, hasta: 3 }]) expect(leerRecorrido(malo, IPHONE)).toBeNull();
  for (const ua of ["", "facebookexternalhit/1.1", "Mozilla/5.0 (compatible; Googlebot/2.1)", "Mozilla/5.0 HeadlessChrome/120"]) expect(leerRecorrido(d, ua)).toBeNull();
  expect(equipoDe("Mozilla/5.0 (Macintosh) AppleWebKit/605 Version/18 Safari/605")).toEqual({ equipo: "computador", navegador: "Safari" });
});

test("la firma es de una visita y de un secreto", () => {
  const f = firmar(visita, "s1");
  expect(firmaOk(visita, f, "s1")).toBe(true);
  for (const [v, x, s] of [[visita, f, "s2"], [visita.replace(/.$/, "z"), f, "s1"], [visita, "", "s1"], [visita, f, ""]]) expect(firmaOk(v, x, s)).toBe(false);
  expect(urlRecorrido("https://n8n.ejemplo.cl/webhook/abc")).toBe("https://n8n.ejemplo.cl/webhook/clinera-recorrido");
  expect(urlRecorrido("")).toBe("");
});

test("guarda el nombre del anuncio, nunca el código del clic", () => {
  expect(marcasDe(new URLSearchParams("utm_source=meta&utm_campaign=c&utm_content=Uno&fbclid=abc"))).toEqual({ origen: "meta", utm_campaign: "c", utm_content: "Uno" });
  expect(marcasDe(new URLSearchParams("gclid=abc"))).toEqual({ origen: "google" });
  expect(marcasDe(new URLSearchParams("utm_source=boletin"))).toEqual({ origen: "otro" });
  expect(marcasDe(new URLSearchParams("sitio=clinica.cl"))).toEqual({});
});

type Foto = { visita: string; n: number; paso: string; hasta: string; segundos: Record<string, number>; errores: string[]; sitio?: string; origen?: string; utm_content?: string; registro?: string; desde?: string };
async function escuchar(page: Page) {
  const fotos: Foto[] = [];
  await page.route("**/api/recorrido", (r) => { fotos.push(r.request().postDataJSON()); return r.fulfill({ status: 204 }); });
  return fotos;
}

test("del anuncio a los datos: cada pantalla queda, con el campo que dio error y sin nada escrito por la persona", async ({ page }) => {
  const fotos = await escuchar(page);
  await page.route("**/api/registro-iniciado", (r) => r.fulfill({ json: { ok: true, codigo: "abc_123" } }));
  await page.goto("/?utm_source=meta&utm_campaign=auto&utm_content=Anuncio%20uno&fbclid=abc", { waitUntil: "load" });
  await expect.poll(() => fotos.at(-1)?.hasta).toBe("portada");
  await page.goto("/crear-cuenta?utm_source=meta&utm_campaign=auto&utm_content=Anuncio%20uno&fbclid=abc&desde=/", { waitUntil: "load" });
  await page.locator("[data-registro-sin-sitio]").click();
  await page.locator("input[name=clinica]").fill("Clínica Aurora");
  await page.locator("input[name=nombre]").fill("Ana Soto");
  await page.locator("input[name=email]").fill("ana@prueba.cl");
  await page.locator("input[name=celular]").fill("987");
  await page.locator("[data-registro-ir]").click();
  await expect.poll(() => fotos.at(-1)).toMatchObject({ paso: "datos", hasta: "datos", errores: ["celular"], sitio: "sin_sitio", origen: "meta", utm_content: "Anuncio uno", desde: "/" });
  await page.locator("input[name=celular]").fill("987123456");
  await page.locator("[data-registro-ir]").click();
  await expect.poll(() => fotos.at(-1)?.hasta).toBe("demo");
  expect(fotos.at(-1)!.registro).toMatch(/^registro_/);
  // Volver atrás cambia dónde está, no hasta dónde llegó.
  await page.goBack();
  await expect.poll(() => fotos.at(-1)).toMatchObject({ paso: "datos", hasta: "demo" });
  expect(new Set(fotos.map((f) => f.visita)).size).toBe(1);
  expect(fotos.map((f) => f.n)).toEqual(fotos.map((_, i) => i + 1));
  expect(Object.keys(fotos.at(-1)!.segundos)).toEqual(expect.arrayContaining(["portada", "sitio", "datos", "demo"]));
  expect(JSON.stringify(fotos)).not.toMatch(/ana|soto|aurora|98712|fbclid|abc/i);
});

test("quien navega por su cuenta no se mide hasta que abre el registro, y si la medición falla el registro sigue", async ({ page }) => {
  const fotos = await escuchar(page);
  await page.goto("/", { waitUntil: "load" });
  await page.waitForTimeout(2_000);
  expect(fotos).toHaveLength(0);
  await page.unroute("**/api/recorrido");
  await page.route("**/api/recorrido", (r) => r.abort());
  await page.goto("/crear-cuenta", { waitUntil: "load" });
  await page.locator("[data-registro-sin-sitio]").click();
  await expect(page.locator("[data-registro-form-datos]")).toBeVisible();
});
