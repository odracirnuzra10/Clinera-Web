import { expect, test, type Page } from "@playwright/test";
import { EN_LA_APP, GRATIS, LUX, OPCIONES, VERTEX, VISTA_PREVIA } from "../src/content/crear-cuenta";
import { leerInicio, urlInicio } from "../src/app/api/registro-iniciado/datos";
import { abrirPrecarga, cerrarPrecarga, PRECARGA_VIGENCIA_MS } from "../src/lib/precarga-registro";
import { PLANES_USUARIO } from "../src/content/planes-usuario";

// /crear-cuenta (Ricardo, 24-dic-2026): registro paso a paso que termina en la cuenta Gratis de app.clinera.io.
const ficha = {
  nombre: { valor: "Clínica Aurora", pagina: "https://c.cl" }, categorias: ["estetica"],
  tratamientos: ["Depilación láser", "Peeling"].map((valor) => ({ valor, pagina: "https://c.cl" })),
  sedes: [], equipo: ["Dra. Uno", "Dr. Dos", "Dra. Tres"].map((valor) => ({ valor, pagina: "https://c.cl/equipo" })), whatsapp: true, paginas: ["https://c.cl"],
};

/** Los cuatro pasos se pasan de a uno, con una pausa entre clics. */
async function verPasos(page: Page) {
  const seguir = page.locator("[data-registro-vista-seguir]");
  for (let i = 0; i < VISTA_PREVIA.length; i++) {
    await expect(page.locator("[data-registro-vista] li").nth(i)).toHaveAttribute("aria-current", "step");
    await expect(seguir).toHaveText(i < VISTA_PREVIA.length - 1 ? "Siguiente" : "Comenzar");
    await page.waitForTimeout(500);
    await seguir.click();
  }
}
/** Deja sus datos. Si la clínica no salió de su sitio, también se pregunta. */
async function dejarDatos(page: Page) {
  await expect(page.locator("[data-registro-form-datos]")).toBeVisible();
  const clinica = page.locator("input[name=clinica]");
  if (await clinica.count()) await clinica.fill("Clínica Aurora");
  await page.locator("input[name=nombre]").fill("Ana Soto");
  await page.locator("input[name=email]").fill("ana@prueba.cl");
  await page.locator("input[name=celular]").fill("987123456");
  await page.locator("[data-registro-ir]").click();
}
/** La demo de 20 segundos no se salta. Si el navegador no puede partir el video, deja seguir. */
async function verDemo(page: Page) {
  await expect(page.locator('[data-registro="demo"]')).toBeVisible();
  await expect(page.locator("[data-registro-demo-seguir]")).toBeEnabled({ timeout: 30_000 });
  await page.locator("[data-registro-demo-seguir]").click();
}

test("los planes que nombra el registro son los del catálogo", () => {
  for (const p of [GRATIS, LUX, VERTEX]) expect(PLANES_USUARIO).toContain(p);
});

test("la vista previa son cuatro pasos y el del agente dice con qué plan viene", () => {
  expect(VISTA_PREVIA.map((p) => p.titulo)).toEqual(["Conecta tus canales", "Configura tus tratamientos", "Configura las instrucciones de tu agente", "Comienza"]);
  expect(VISTA_PREVIA.filter((p) => p.plan).map((p) => [p.id, p.plan])).toEqual([["agente", `Con el plan ${VERTEX.nombre}`]]);
  // Si el agente IA pasa a otro plan, esta etiqueta y la del video de 20 segundos cambian.
  expect(PLANES_USUARIO.filter((p) => p.suma.some((x) => x.startsWith("Agente IA"))).map((p) => p.id)).toEqual(["vertex"]);
});

test("del sitio web a la cuenta Gratis: datos, demo y cuatro pasos, sin datos personales en la dirección", async ({ page }) => {
  let destino = "";
  await page.route("https://app.clinera.io/**", (r) => { destino = r.request().url(); return r.fulfill({ contentType: "text/html", body: "ok" }); });
  await page.route("**/api/leer-sitio", (r) => r.fulfill({ json: { ok: true, ficha } }));
  await page.goto("/crear-cuenta?utm_source=meta&fbclid=abc&plan_interes=vertex", { waitUntil: "networkidle" });
  await page.getByLabel("El sitio de tu clínica").fill("www.clinicaaurora.cl");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page.getByLabel("Nombre de la clínica")).toHaveValue("Clínica Aurora");
  await expect(page.locator("[data-registro]")).toContainText("Aparecen 3 personas que atienden");
  await page.locator("[data-registro-seguir]").click();
  await expect(page.locator("input[name=clinica]")).toHaveCount(0);
  await dejarDatos(page);
  await verDemo(page);
  await expect(page.locator("[data-registro-vista] li")).toHaveCount(VISTA_PREVIA.length);
  await verPasos(page);
  await expect(page.locator("[data-registro-pasos]:visible li")).toHaveCount(EN_LA_APP.length);
  await page.goBack();
  await expect(page.locator("[data-registro-vista-seguir]")).toHaveText("Comenzar");
  await page.goForward();
  expect(destino).toBe("");
  await page.locator("[data-registro-activar]").click();
  await expect.poll(() => destino).toContain("/auth/register");
  const q = Object.fromEntries(new URL(destino).searchParams);
  expect(q).toMatchObject({ plan: "gratis", clinica: "Clínica Aurora", utm_source: "meta", fbclid: "abc" });
  expect(destino).not.toContain("Dra");
  expect(decodeURIComponent(destino)).not.toMatch(/ana@prueba|987123456/);
});

test("sus datos quedan guardados antes de la demo: se avisa una vez, sin PII en la dirección, y sigue aunque el aviso falle", async ({ page }) => {
  let destino = "";
  const avisos: Record<string, string>[] = [];
  let caido = false;
  await page.route("https://app.clinera.io/**", (r) => { destino = r.request().url(); return r.fulfill({ contentType: "text/html", body: "ok" }); });
  await page.route("**/api/registro-iniciado", (r) => {
    avisos.push(r.request().postDataJSON());
    return caido ? r.fulfill({ status: 503, json: { ok: false } }) : r.fulfill({ json: { ok: true, codigo: "abc_123" } });
  });
  const llegar = async () => {
    await page.goto("/crear-cuenta?utm_source=meta&fbclid=abc", { waitUntil: "networkidle" });
    await page.locator("[data-registro-sin-sitio]").click();
  };
  await llegar();
  await expect(page.locator("select[name=prefijo]")).toHaveValue("+56");
  await expect(page.locator("[data-registro-privacidad] a")).toHaveAttribute("href", "/privacidad");
  await expect(page.locator("[data-registro-form-datos] input[type=checkbox]")).toHaveCount(0);
  await page.locator("[data-registro-ir]").click();
  await expect(page.locator("[data-registro-error]")).toContainText("clínica");
  await page.locator("input[name=clinica]").fill("Clínica Aurora");
  await page.locator("input[name=nombre]").fill("Ana Soto");
  await page.locator("[data-registro-ir]").click();
  await expect(page.locator("[data-registro-error]")).toContainText("correo");
  await page.locator("input[name=email]").fill("ana@prueba.cl");
  await page.locator("input[name=celular]").fill("987");
  await page.locator("[data-registro-ir]").click();
  await expect(page.locator("[data-registro-error]")).toContainText("Revisa el celular");
  expect(avisos).toHaveLength(0);
  await page.locator("input[name=celular]").fill("987123456");
  await page.locator("[data-registro-ir]").click();
  await expect.poll(() => avisos.length).toBe(1);
  // Volver y enviar lo mismo no avisa otra vez.
  await page.goBack();
  await expect(page.locator("input[name=nombre]")).toHaveValue("Ana Soto");
  await page.locator("[data-registro-ir]").click();
  await verDemo(page);
  await verPasos(page);
  await page.locator("[data-registro-activar]").click();
  await expect.poll(() => destino).toContain("/auth/register");
  expect(avisos).toHaveLength(1);
  expect(avisos[0]).toMatchObject({ nombre: "Ana Soto", clinica: "Clínica Aurora", correo: "ana@prueba.cl", prefijo: "+56", celular: "987123456", utm_source: "meta", fbclid: "abc" });
  expect(decodeURIComponent(destino)).not.toMatch(/ana@prueba|987123456/);
  expect(new URL(destino).searchParams.get("lead_event_id")).toBe(avisos[0].event_id);
  destino = "";
  caido = true;
  await llegar();
  await dejarDatos(page);
  await verDemo(page);
  await verPasos(page);
  await page.locator("[data-registro-activar]").click();
  await expect.poll(() => destino).toContain("/auth/register");
});

test("el código de precarga va cifrado, vence y no se puede alterar", () => {
  const datos = { correo: "ana@prueba.cl", celular: "+56987123456" };
  const codigo = cerrarPrecarga(datos, "s1", 1_000);
  expect(abrirPrecarga(codigo, "s1", 2_000)).toEqual(datos);
  expect(Buffer.from(codigo, "base64url").toString("latin1")).not.toContain("ana");
  expect(codigo).toMatch(/^[\w-]{60,200}$/);
  expect(abrirPrecarga(codigo, "s1", 1_000 + PRECARGA_VIGENCIA_MS)).toBeNull();
  expect(abrirPrecarga(codigo, "s2", 2_000)).toBeNull();
  expect(abrirPrecarga(codigo.slice(0, -2) + (codigo.endsWith("AA") ? "BB" : "AA"), "s1", 2_000)).toBeNull();
  for (const malo of ["", "abc", "x".repeat(5_000)]) expect(abrirPrecarga(malo, "s1")).toBeNull();
});

test("el aviso de registro iniciado solo lleva campos conocidos y va a su propio flujo", () => {
  expect(leerInicio({ correo: "Ana@Prueba.cl ", prefijo: "+56", celular: "9 8712 3456", clinica: "Aurora", fbclid: "x", otro: "no", nombre: " Ana ", utm_term: 3 }))
    .toEqual({ nombre: "Ana", correo: "ana@prueba.cl", prefijo: "+56", digitos: "987123456", celular: "+56987123456", clinica: "Aurora", fbclid: "x" });
  for (const malo of [{}, { correo: "ana@prueba.cl" }, { correo: "ana", prefijo: "+56", celular: "987123456" }, { correo: "ana@prueba.cl", prefijo: "+56", celular: "123" }])
    expect(leerInicio(malo)).toBeNull();
  expect(urlInicio("https://n8n.ejemplo.cl/webhook/abc")).toBe("https://n8n.ejemplo.cl/webhook/clinera-registro-iniciado");
  expect(urlInicio("")).toBe("");
});

test("sin sitio, o si no se deja leer, la persona llega igual a su cuenta", async ({ page }) => {
  await page.route("**/api/leer-sitio", (r) => r.fulfill({ json: { ok: false, motivo: "sin_leer" } }));
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  await page.locator("[data-registro-sin-sitio]").click();
  await expect(page.locator("input[name=clinica]")).toBeVisible();
  await page.goBack();
  await page.getByLabel("El sitio de tu clínica").fill("www.clinica.cl");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page.locator('[data-registro="datos"] [data-registro-aviso]')).toBeVisible();
  await dejarDatos(page);
  await verDemo(page);
  // El aviso del sitio no reaparece después.
  await expect(page.locator("[data-registro-aviso]")).toHaveCount(0);
  await verPasos(page);
  await expect(page.locator("[data-registro-activar]")).toBeEnabled();
});

test("con un Instagram no se lee nada: va a sus datos y se guarda la dirección (29-dic-2026)", async ({ page }) => {
  let leidas = 0;
  const inicios: Record<string, string>[] = [];
  await page.route("**/api/leer-sitio", (r) => { leidas++; return r.fulfill({ json: { ok: false, motivo: "red_social" } }); });
  await page.route("**/api/registro-iniciado", (r) => { inicios.push(r.request().postDataJSON()); return r.fulfill({ json: { ok: true } }); });
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  await expect(page.locator("[data-registro-sin-sitio]")).toHaveText("No tengo sitio ni Instagram");
  // Botón «Instagram» (30-dic-2026): el campo pasa a «@» y no se lee nada.
  await page.locator("[data-registro-tipo-sitio]").getByRole("button", { name: "Instagram" }).click();
  await expect(page.locator("[data-registro-tipo-sitio]").getByRole("button", { name: "Instagram" })).toHaveAttribute("aria-pressed", "true");
  // Con Instagram no se promete una agenda propia: no se lee nada (30-dic-2026).
  await expect(page.getByText("Deja tu Instagram y sigue directo a tus datos.")).toBeVisible();
  await page.getByLabel("El Instagram de tu clínica").fill("@ClinicaAurora");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await dejarDatos(page);
  expect(leidas).toBe(0);
  await expect.poll(() => inicios.length).toBeGreaterThan(0);
  expect(inicios[0].sitio_web).toBe("https://instagram.com/clinicaaurora");
  // Otra red social no pasa.
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  await page.getByLabel("El sitio de tu clínica").fill("facebook.com/aurora");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page.locator("[data-registro-aviso]")).toHaveText("Escribe tu sitio web o tu Instagram. Otras redes no sirven aquí.");
});

test("se puede solicitar asistencia: queda como lead, con lo respondido y su campaña, y la cuenta va con los mismos datos", async ({ page }) => {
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
  // Lo principal es crear la cuenta; la asistencia es un enlace (Ricardo, 25-dic-2026).
  await expect(page.locator("[data-registro-asistencia]")).toContainText(OPCIONES.asistencia.boton);
  expect((await page.locator("[data-registro-seguir]").boundingBox())!.height).toBeGreaterThan((await page.locator("[data-registro-asistencia]").boundingBox())!.height);
  await page.locator("[data-registro-asistencia]").click();
  await expect(page.locator("input[name=clinica]")).toHaveValue("Clínica Aurora");
  const enviar = page.locator("[data-registro-form-asistencia] button[type=submit]");
  await page.locator("input[name=nombre]").fill("Ana");
  await page.locator("input[name=email]").fill("ana@prueba.cl");
  await page.locator("input[name=celular]").fill("987");
  await enviar.click();
  await expect(page.locator("[data-registro-error]")).toContainText("por qué quieres contactarnos");
  await page.locator("textarea[name=motivo]").fill("Tengo dos sedes y quiero dejar de perder horas por WhatsApp.");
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
  expect(leads[0].motivo).toBe("Tengo dos sedes y quiero dejar de perder horas por WhatsApp.");
  expect(leads[0].necesidad).toContain(leads[0].motivo);
  expect(leads[0].necesidad).toContain("Depilación láser");
  // Si además quiere su cuenta, no repite sus datos y ve la demo y los pasos.
  await page.locator("[data-registro-activar]").click();
  await verDemo(page);
  await verPasos(page);
  await expect(page.locator("[data-registro-activar]")).toHaveText(OPCIONES.cuenta.boton);
  await page.locator("[data-registro-activar]").click();
  await expect.poll(() => destino).toContain("/auth/register");
  expect(Object.fromEntries(new URL(destino).searchParams)).toMatchObject({ plan: "gratis", clinica: "Clínica Aurora", lead_event_id: leads[0].event_id, fbclid: "abc" });
  expect(decodeURIComponent(destino)).not.toMatch(/ana@prueba|987123456/);
});

test("los cuatro pasos se ven de a uno con «Siguiente»: no avanzan solos ni se pueden saltar", async ({ page }) => {
  await page.route("**/api/leer-sitio", (r) => r.fulfill({ json: { ok: true, ficha } }));
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  await page.getByLabel("El sitio de tu clínica").fill("clinicaaurora.cl");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await page.locator("[data-registro-seguir]").click();
  await dejarDatos(page);
  await verDemo(page);
  const seguir = page.locator("[data-registro-vista-seguir]");
  const actual = page.locator("[data-registro-vista] li[aria-current]");
  await page.waitForTimeout(4000);
  await expect(actual).toContainText(VISTA_PREVIA[0].titulo);
  // Tocar el cuarto paso no lleva ahí, y un doble clic avanza uno solo.
  await page.locator("[data-registro-vista] li").nth(3).click();
  await expect(actual).toContainText(VISTA_PREVIA[0].titulo);
  await seguir.dblclick();
  await expect(actual).toContainText(VISTA_PREVIA[1].titulo);
  await expect(page.locator('[data-registro-escena="tratamientos"]:visible')).toContainText("Depilación láser");
  // «Atrás» vuelve un paso. Al recargar se parte de nuevo y «adelante» no salta al final.
  await page.locator("main").getByRole("button", { name: "Atrás" }).click();
  await expect(actual).toContainText(VISTA_PREVIA[0].titulo);
  await verPasos(page);
  await expect(page.locator("[data-registro-activar]")).toBeVisible();
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator('[data-registro="sitio"]')).toBeVisible();
  await page.goBack();
  await page.goForward();
  await expect(page.locator("[data-registro-activar]")).toHaveCount(0);
  await expect(page.locator('[data-registro="sitio"]')).toBeVisible();
});

test("un sitio mal escrito se corrige ahí mismo", async ({ page }) => {
  await page.route("**/api/leer-sitio", (r) => r.fulfill({ json: { ok: false, motivo: "no_existe" } }));
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  await page.getByLabel("El sitio de tu clínica").fill("www.no.cl");
  await page.locator("form").getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(page.locator("[data-registro-aviso]")).toContainText("Revisa que esté bien escrito");
  await expect(page.locator('[data-registro="sitio"]')).toBeVisible();
});

test("el «www.» va fijo delante del campo y no se puede borrar", async ({ page }) => {
  const pedidos: string[] = [];
  await page.route("**/api/leer-sitio", (r) => { pedidos.push(r.request().postDataJSON().sitio); return r.fulfill({ json: { ok: false, motivo: "no_existe" } }); });
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  const campo = page.getByLabel("El sitio de tu clínica");
  const caja = page.locator("label").filter({ has: campo });
  const enviar = page.locator("form").getByRole("button", { name: "Crear mi cuenta" });
  await enviar.click();
  await expect(page.locator("[data-registro-aviso]")).toContainText("Escribe el sitio completo");
  await expect(campo).toBeFocused();
  expect(pedidos).toHaveLength(0);
  await page.keyboard.type("clinica");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await expect(campo).toHaveValue("");
  await expect(caja).toContainText("www.");
  await campo.fill("https://www.clinicaaurora.cl");
  await expect(campo).toHaveValue("clinicaaurora.cl");
  await enviar.click();
  await expect.poll(() => pedidos).toEqual(["www.clinicaaurora.cl"]);
});

test("la pantalla de la demo va en negro y las demás en blanco", async ({ page }) => {
  await page.route("**/api/registro-iniciado", (r) => r.fulfill({ json: { ok: true, codigo: "abc_123" } }));
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  const fondo = () => page.evaluate(() => [document.querySelector("[data-registro]")!, document.body].map((e) => getComputedStyle(e).backgroundColor));
  await page.locator("[data-registro-sin-sitio]").click();
  expect((await fondo())[0]).toBe("rgb(255, 255, 255)");
  await dejarDatos(page);
  await expect(page.locator("[data-registro-demo-seguir]")).toBeVisible();
  expect(await fondo()).toEqual(["rgb(0, 0, 0)", "rgb(0, 0, 0)"]);
  await expect(page.locator("header a").first()).toBeInViewport();
  await verDemo(page);
  expect(await fondo()).not.toContain("rgb(0, 0, 0)");
});

test("la demo parte en silencio, el botón le pone sonido sin reiniciar la espera y se calla al seguir", async ({ page }) => {
  await page.route("**/api/registro-iniciado", (r) => r.fulfill({ json: { ok: true, codigo: "abc_123" } }));
  await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
  await page.locator("[data-registro-sin-sitio]").click();
  await dejarDatos(page);
  const video = page.locator("[data-registro-demo]");
  const sonido = page.locator("[data-registro-demo-sonido]");
  const resta = async () => Number((await page.locator("[data-registro-demo-seguir]").innerText()).match(/\d+/)?.[0] ?? 0);
  await expect(sonido).toHaveText("Activar sonido");
  expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);
  await expect.poll(resta).toBeLessThan(17);
  await sonido.click();
  await expect(sonido).toHaveAccessibleName("Silenciar");
  expect(await video.evaluate((v: HTMLVideoElement) => !v.muted && v.currentTime < 3)).toBe(true);
  expect(await resta()).toBeLessThan(17);
  const elemento = await video.elementHandle();
  await verDemo(page);
  expect(await elemento!.evaluate((v) => (v as HTMLVideoElement).paused)).toBe(true);
});

test("en el computador ninguna pantalla obliga a bajar, y lo legal queda a la vista en la primera", async ({ page }) => {
  await page.route("**/api/registro-iniciado", (r) => r.fulfill({ json: { ok: true, codigo: "abc_123" } }));
  for (const [width, height] of [[1366, 600], [1280, 680], [1440, 780], [1920, 940]]) {
    await page.setViewportSize({ width, height });
    const cabe = async () => {
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
      for (const lado of ["main#contenido", "aside"]) {
        expect(await page.locator(`[data-registro] ${lado}`).evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(1);
      }
    };
    await page.goto("/crear-cuenta?asistencia=1", { waitUntil: "networkidle" });
    await expect(page.locator("[data-registro-form-asistencia] [type=submit]")).toBeInViewport({ ratio: 1 });
    await cabe();
    await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
    await expect(page.getByText("Antes de empezar")).toHaveCount(0);
    for (const nombre of ["Privacidad", "Términos"]) await expect(page.locator("[data-registro-legal-pie]").getByRole("link", { name: nombre })).toBeInViewport({ ratio: 1 });
    await cabe();
    await page.locator("[data-registro-sin-sitio]").click();
    await expect(page.locator("[data-registro-ir]")).toBeInViewport({ ratio: 1 });
    await cabe();
    await dejarDatos(page);
    await cabe();
    await verDemo(page);
    for (let i = 0; i < VISTA_PREVIA.length; i++) {
      await cabe();
      await page.waitForTimeout(500);
      await page.locator("[data-registro-vista-seguir]").click();
    }
    await cabe();
  }
});

test("en el celular cada pantalla cabe sin bajar, con lo legal a la vista en la primera", async ({ page }) => {
  await page.route("**/api/registro-iniciado", (r) => r.fulfill({ json: { ok: true, codigo: "abc_123" } }));
  for (const [width, height] of [[360, 560], [375, 553], [390, 664], [440, 757]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/crear-cuenta", { waitUntil: "networkidle" });
    const cabe = async () => {
      expect(await page.evaluate(() => [document.documentElement, document.body].map((e) => getComputedStyle(e).overflowY))).toEqual(["hidden", "hidden"]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const falta = await page.locator('[class*="_medio_"], [class*="__medio"]').evaluateAll((l) => l.filter((e) => e.clientHeight).map((e) => e.scrollHeight - e.clientHeight));
      for (const x of falta) expect(x).toBeLessThanOrEqual(1);
    };
    for (const nombre of ["Privacidad", "Términos"]) await expect(page.locator("[data-registro-legal]").getByRole("link", { name: nombre })).toBeInViewport({ ratio: 1 });
    await cabe();
    await page.locator("[data-registro-sin-sitio]").click();
    await expect(page.locator("[data-registro-ir]")).toBeInViewport({ ratio: 1 });
    await cabe();
    await dejarDatos(page);
    await expect(page.locator("[data-registro-demo-seguir]")).toBeInViewport({ ratio: 1 });
    await verDemo(page);
    for (let i = 0; i < VISTA_PREVIA.length; i++) {
      await expect(page.locator("[data-registro-vista-seguir]")).toBeInViewport({ ratio: 1 });
      await cabe();
      await page.waitForTimeout(500);
      await page.locator("[data-registro-vista-seguir]").click();
    }
    await expect(page.locator("[data-registro-activar]")).toBeInViewport({ ratio: 1 });
    await cabe();
  }
});
