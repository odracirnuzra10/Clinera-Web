import { expect, test } from "@playwright/test";
import { EN_LA_APP, FAQ_CREAR_CUENTA, GRATIS, LUX, VERTEX } from "../src/content/crear-cuenta";
import { PLANES_USUARIO } from "../src/content/planes-usuario";

// /crear-cuenta (Ricardo, 24-dic-2026): registro paso a paso que termina en la cuenta Gratis de app.clinera.io.
const ficha = {
  nombre: { valor: "Clínica Aurora", pagina: "https://c.cl" }, categorias: ["estetica"],
  tratamientos: ["Depilación láser", "Peeling"].map((valor) => ({ valor, pagina: "https://c.cl" })),
  sedes: [], equipo: ["Dra. Uno", "Dr. Dos", "Dra. Tres"].map((valor) => ({ valor, pagina: "https://c.cl/equipo" })), whatsapp: true, paginas: ["https://c.cl"],
};

test("los planes y precios son los del catálogo, y las preguntas no los contradicen", () => {
  for (const p of [GRATIS, LUX, VERTEX]) expect(PLANES_USUARIO).toContain(p);
  const texto = JSON.stringify(FAQ_CREAR_CUENTA);
  expect(texto).toContain(`US$ ${LUX.mensualUsd} y`);
  expect(texto).toContain(`US$ ${VERTEX.mensualUsd} por profesional`);
  expect(EN_LA_APP).toHaveLength(4);
});

test("del sitio web a la cuenta Gratis, sin video ni datos personales en la dirección", async ({ page }) => {
  let destino = "";
  await page.route("https://app.clinera.io/**", (r) => { destino = r.request().url(); return r.fulfill({ contentType: "text/html", body: "ok" }); });
  await page.route("**/api/leer-sitio", (r) => r.fulfill({ json: { ok: true, ficha } }));
  await page.goto("/crear-cuenta?utm_source=meta&fbclid=abc&plan_interes=vertex", { waitUntil: "networkidle" });
  await page.getByLabel("El sitio de tu clínica").fill("www.clinicaaurora.cl");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page.getByLabel("Nombre de la clínica")).toHaveValue("Clínica Aurora");
  await expect(page.locator("[data-registro]")).toContainText("Aparecen 3 personas que atienden");
  await page.locator("[data-registro-seguir]").click();
  await expect(page.locator("[data-registro-pasos] li")).toHaveCount(EN_LA_APP.length);
  await page.goBack();
  await expect(page.getByLabel("Nombre de la clínica")).toHaveValue("Clínica Aurora");
  await page.locator("[data-registro-seguir]").click();
  await page.locator("[data-registro-activar]").click();
  await expect.poll(() => destino).toContain("/auth/register");
  const q = Object.fromEntries(new URL(destino).searchParams);
  expect(q).toMatchObject({ plan: "gratis", clinica: "Clínica Aurora", utm_source: "meta", fbclid: "abc" });
  expect(destino).not.toContain("Dra");
});

test("sin sitio, o si no se deja leer, la persona llega igual a su cuenta", async ({ page }) => {
  await page.route("**/api/leer-sitio", (r) => r.fulfill({ json: { ok: false, motivo: "sin_leer" } }));
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  await page.locator("[data-registro-sin-sitio]").click();
  await expect(page.locator("[data-registro-activar]")).toBeEnabled();
  await page.goBack();
  await page.getByLabel("El sitio de tu clínica").fill("www.clinica.cl");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page.locator("[data-registro-aviso]")).toBeVisible();
  await expect(page.locator("[data-registro-activar]")).toBeEnabled();
});

test("un sitio mal escrito se corrige ahí mismo", async ({ page }) => {
  await page.route("**/api/leer-sitio", (r) => r.fulfill({ json: { ok: false, motivo: "no_existe" } }));
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  await page.getByLabel("El sitio de tu clínica").fill("www.no.cl");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page.locator("[data-registro-aviso]")).toContainText("Revisa que esté bien escrito");
  await expect(page.locator('[data-registro="sitio"]')).toBeVisible();
});

test("en el celular nada se sale del ancho", async ({ page }) => {
  for (const width of [360, 390, 430]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/crear-cuenta", { waitUntil: "load" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});
