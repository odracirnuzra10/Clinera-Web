import { expect, test, type Page } from "@playwright/test";
import { EN_LA_APP, FAQ_CREAR_CUENTA, GRATIS, LUX, OPCIONES, VERTEX, VISTA_PREVIA } from "../src/content/crear-cuenta";
import { PLANES_USUARIO } from "../src/content/planes-usuario";

// /crear-cuenta (Ricardo, 24-dic-2026): registro paso a paso que termina en la cuenta Gratis de app.clinera.io.
const ficha = {
  nombre: { valor: "Clínica Aurora", pagina: "https://c.cl" }, categorias: ["estetica"],
  tratamientos: ["Depilación láser", "Peeling"].map((valor) => ({ valor, pagina: "https://c.cl" })),
  sedes: [], equipo: ["Dra. Uno", "Dr. Dos", "Dra. Tres"].map((valor) => ({ valor, pagina: "https://c.cl/equipo" })), whatsapp: true, paginas: ["https://c.cl"],
};

const saltar = (page: Page) => page.locator("[data-registro-vista-seguir]").click();

test("los planes y precios son los del catálogo, y las preguntas no los contradicen", () => {
  for (const p of [GRATIS, LUX, VERTEX]) expect(PLANES_USUARIO).toContain(p);
  const texto = JSON.stringify(FAQ_CREAR_CUENTA);
  expect(texto).toContain(`US$ ${LUX.mensualUsd} y`);
  expect(texto).toContain(`US$ ${VERTEX.mensualUsd} por profesional`);
});

test("la vista previa son cuatro pasos y el del agente dice con qué plan viene", () => {
  expect(VISTA_PREVIA.map((p) => p.titulo)).toEqual(["Conecta tus canales", "Configura tus tratamientos", "Configura las instrucciones de tu agente", "Comienza"]);
  expect(VISTA_PREVIA.filter((p) => p.plan).map((p) => [p.id, p.plan])).toEqual([["agente", `Con el plan ${VERTEX.nombre}`]]);
  // Si el agente IA pasa a otro plan, esta etiqueta y la del video de 20 segundos cambian.
  expect(PLANES_USUARIO.filter((p) => p.suma.some((x) => x.startsWith("Agente IA"))).map((p) => p.id)).toEqual(["vertex"]);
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
  await expect(page.locator("[data-registro-vista] li")).toHaveCount(VISTA_PREVIA.length);
  await saltar(page);
  await expect(page.locator("[data-registro-pasos] li")).toHaveCount(EN_LA_APP.length);
  await page.goBack();
  await expect(page.locator("[data-registro-vista]")).toBeVisible();
  await page.goBack();
  await expect(page.getByLabel("Nombre de la clínica")).toHaveValue("Clínica Aurora");
  await page.locator("[data-registro-seguir]").click();
  await saltar(page);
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
  await saltar(page);
  await expect(page.locator("[data-registro-activar]")).toBeEnabled();
  await page.goBack();
  await page.goBack();
  await page.getByLabel("El sitio de tu clínica").fill("www.clinica.cl");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page.locator("[data-registro-aviso]")).toBeVisible();
  await saltar(page);
  await expect(page.locator("[data-registro-activar]")).toBeEnabled();
});

test("en el último paso se puede solicitar asistencia: queda como lead, con lo respondido y su campaña, y la cuenta va con los mismos datos", async ({ page }) => {
  let destino = "";
  const leads: Record<string, string>[] = [];
  let caido = true;
  await page.route("https://app.clinera.io/**", (r) => { destino = r.request().url(); return r.fulfill({ contentType: "text/html", body: "ok" }); });
  await page.route("**/api/leer-sitio", (r) => r.fulfill({ json: { ok: true, ficha } }));
  await page.route("**/api/wizard", (r) => {
    if (caido) return r.fulfill({ status: 502, json: { ok: false } });
    leads.push(r.request().postDataJSON());
    return r.fulfill({ json: { ok: true } });
  });
  await page.goto("/crear-cuenta?utm_source=meta&utm_campaign=autodidactas&fbclid=abc", { waitUntil: "networkidle" });
  await page.getByLabel("El sitio de tu clínica").fill("www.clinicaaurora.cl");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await page.locator("[data-registro-seguir]").click();
  await saltar(page);
  await expect(page.locator("[data-registro-opciones] button")).toHaveText([OPCIONES.cuenta.boton, OPCIONES.asistencia.boton]);
  await page.locator("[data-registro-asistencia]").click();
  await expect(page.locator("input[name=clinica]")).toHaveValue("Clínica Aurora");
  const enviar = page.locator("[data-registro-form-asistencia] button[type=submit]");
  await page.locator("input[name=nombre]").fill("Ana");
  await page.locator("input[name=email]").fill("ana@prueba.cl");
  await page.locator("input[name=celular]").fill("987");
  await enviar.click();
  await expect(page.locator("[data-registro-error]")).toContainText("Revisa el celular");
  await page.locator("input[name=celular]").fill("987123456");
  await enviar.click();
  await expect(page.locator("[data-registro-error]")).toContainText("No pudimos enviar");
  await expect(page.locator("input[name=nombre]")).toHaveValue("Ana");
  caido = false;
  await enviar.click();
  await expect(page.locator("[data-registro-recibida]")).toBeVisible();
  expect(leads).toHaveLength(1);
  expect(leads[0]).toMatchObject({
    lead_stage: "contact", nombre: "Ana", email: "ana@prueba.cl", clinica: "Clínica Aurora", celular_prefix: "+56", celular_digits: "987123456",
    lead_source: "meta-ads", utm_campaign: "autodidactas", fbclid: "abc", sitio_web: "https://www.clinicaaurora.cl", fuente: "Web /crear-cuenta — asistencia",
  });
  expect(leads[0].necesidad).toContain("Depilación láser");
  await page.locator("[data-registro-activar]").click();
  await expect.poll(() => destino).toContain("/auth/register");
  expect(Object.fromEntries(new URL(destino).searchParams)).toMatchObject({ plan: "gratis", email: "ana@prueba.cl", lead_event_id: leads[0].event_id, fbclid: "abc" });
});

test("la vista previa avanza sola con los tratamientos de la clínica, y se puede saltar o tocar", async ({ page }) => {
  await page.route("**/api/leer-sitio", (r) => r.fulfill({ json: { ok: true, ficha } }));
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  await page.getByLabel("El sitio de tu clínica").fill("www.clinicaaurora.cl");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await page.locator("[data-registro-seguir]").click();
  const seguir = page.locator("[data-registro-vista-seguir]");
  await expect(seguir).toHaveText("Saltar");
  await expect(page.locator('[data-registro-escena="tratamientos"]:visible')).toContainText("Depilación láser");
  await expect(seguir).toHaveText("Comenzar", { timeout: 15_000 });
  await page.locator("[data-registro-vista] button").nth(2).click();
  await expect(page.locator('[data-registro-escena="agente"]:visible')).toBeVisible();
});

test("un sitio mal escrito se corrige ahí mismo", async ({ page }) => {
  await page.route("**/api/leer-sitio", (r) => r.fulfill({ json: { ok: false, motivo: "no_existe" } }));
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  await page.getByLabel("El sitio de tu clínica").fill("www.no.cl");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page.locator("[data-registro-aviso]")).toContainText("Revisa que esté bien escrito");
  await expect(page.locator('[data-registro="sitio"]')).toBeVisible();
});

test("el campo del sitio parte con «www.» y solo se escribe el resto", async ({ page }) => {
  const pedidos: string[] = [];
  await page.route("**/api/leer-sitio", (r) => { pedidos.push(r.request().postDataJSON().sitio); return r.fulfill({ json: { ok: false, motivo: "no_existe" } }); });
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  const campo = page.getByLabel("El sitio de tu clínica");
  const enviar = page.locator("form").getByRole("button", { name: "Crear mi cuenta" });
  await expect(campo).toHaveValue("www.");
  await enviar.click();
  await expect(page.locator("[data-registro-aviso]")).toContainText("Escribe el sitio completo");
  await expect(campo).toBeFocused();
  expect(pedidos).toHaveLength(0);
  await page.keyboard.type("clinicaaurora.cl");
  await expect(campo).toHaveValue("www.clinicaaurora.cl");
  await enviar.click();
  await expect.poll(() => pedidos).toEqual(["www.clinicaaurora.cl"]);
});

test("en el celular nada se sale del ancho", async ({ page }) => {
  for (const width of [360, 390, 430]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/crear-cuenta", { waitUntil: "load" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});
