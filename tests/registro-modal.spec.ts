import { expect, test } from "@playwright/test";
import { planDeAlta } from "../src/lib/plan-de-alta";
import { verVideoYContinuar } from "./video-registro-helpers";

// Ricardo, 19-dic-2026: ya no solo el home; cualquier «Regístrate gratis» del sitio pasa por el video.
test("fuera del home el registro también exige el video y no navega antes", async ({ page }) => {
  await page.route("https://app.clinera.io/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "ok" }));
  for (const ruta of ["/planes", "/funciones"]) {
    await page.goto(ruta, { waitUntil: "networkidle" });
    await page.locator("header a[data-cta-registro]").first().click();
    const demo = page.locator("[data-tour-registro]");
    await expect(demo.getByRole("heading")).toHaveText("Mira este video y luego crea tu cuenta");
    await expect(demo.locator("[data-continuar-alta]")).toBeDisabled();
    await page.waitForTimeout(500);
    expect(page.url()).not.toContain("app.clinera.io");
    await page.keyboard.press("Escape");
    await expect(demo).toHaveCount(0);
  }
  // El desplegable «Ver demo de Clinera · 30 s» salió de /planes (Ricardo, 19-dic-2026).
  await page.goto("/planes", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("Ver demo de Clinera")).toHaveCount(0);
});

test("el alta del home exige ver todo el recorrido sin saltos ni leads previos", async ({ page }) => {
  test.setTimeout(90000);
  const llamadas: string[] = [];
  await page.route("**/api/wizard", (r) => { llamadas.push("wizard"); return r.fulfill({ status: 200, body: "{}" }); });
  await page.route("https://app.clinera.io/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "ok" }));
  await page.goto("/?utm_source=prueba", { waitUntil: "networkidle" });
  await page.locator('[data-home2-registro="hero"]').click();
  const demo = page.locator("[data-tour-registro]");
  await expect(demo).toBeVisible();
  await expect(demo.locator("video")).toHaveAttribute("src", "/videos/clinera-30.mp4");
  await expect(demo.locator("video")).toHaveJSProperty("muted", false);
  await expect(demo.locator("video")).toHaveJSProperty("duration", 30);
  await expect(demo.locator('track[kind="captions"]')).toHaveAttribute("srcLang", "es");
  const continuar = demo.locator("[data-continuar-alta]");
  await expect(continuar).toBeDisabled();
  await demo.locator("video").evaluate((v: HTMLVideoElement) => { v.pause(); v.currentTime = 29.9; });
  await expect.poll(() => demo.locator("video").evaluate((v: HTMLVideoElement) => v.currentTime)).toBeLessThan(5);
  await expect(continuar).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(demo).toHaveCount(0);
  await page.locator('[data-home2-registro="hero"]').click();
  await expect(continuar).toBeDisabled();
  await demo.locator("video").evaluate((v: HTMLVideoElement) => v.play());
  await expect(continuar).toContainText("Registro disponible en");
  await expect(continuar).toBeEnabled({ timeout: 60000 });
  await expect(continuar).toHaveAccessibleName("Crear mi cuenta gratis →");
  await continuar.click();
  await page.waitForURL(/app\.clinera\.io\/auth\/register/);
  const alta = new URL(page.url());
  expect(alta.searchParams.get("plan")).toBe("gratis");
  expect(alta.searchParams.get("utm_source")).toBe("prueba");
  expect(alta.searchParams.get("nombre")).toBeNull();
  expect(llamadas).toEqual([]);
});

test("en /planes Gratis, Lux y Vertex abren la cuenta gratis, no plan=xcale", async ({ page }) => {
  test.setTimeout(300000);
  await page.route("https://app.clinera.io/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "ok" }));
  for (const id of ["gratis", "lux", "vertex"]) {
    await page.goto("/planes", { waitUntil: "networkidle" });
    await page.locator(`[data-plan-card="${id}"] [data-cta-registro]`).click();
    await verVideoYContinuar(page);
    await page.waitForURL(/app\.clinera\.io\/auth\/register/);
    const alta = new URL(page.url());
    expect(alta.searchParams.get("plan")).toBe("gratis");
    expect(alta.searchParams.has("plan_interes")).toBe(false);
  }
  await page.goto("/planes2", { waitUntil: "networkidle" });
  await page.locator('section[aria-labelledby="cierre-tit"] [data-cta-registro]').click();
  await verVideoYContinuar(page);
  await page.waitForURL(/app\.clinera\.io\/auth\/register/);
  expect(new URL(page.url()).searchParams.get("plan")).toBe("gratis");
});

test("desde /contrata el alta no manda lux, vertex ni xcale", () => {
  for (const ruta of ["/contrata", "/prueba-gratis", "/kimi-gratis"]) {
    for (const elegido of [null, "", "lux", "vertex", "xcale", "flux", "hex", "gratis", "vortex"]) {
      expect(planDeAlta(elegido, ruta)).toBe("gratis");
    }
  }
  expect(planDeAlta("lux", "/planes")).toBe("gratis");
  expect(planDeAlta("vertex", "/planes")).toBe("gratis");
  expect(planDeAlta("lux", "/planes2")).toBe("gratis");
  expect(planDeAlta("vertex", "/planes2")).toBe("gratis");
  expect(planDeAlta("xcale", "/planes")).toBe("gratis");
  expect(planDeAlta(null, "/planes")).toBe("gratis");
  expect(planDeAlta("flux", "/planes")).toBe("gratis");
  expect(planDeAlta(null, "/")).toBe("gratis");
  expect(planDeAlta("flux", "/promo")).toBe("flux");
});

test("en /planes no quedan las tarjetas Flux, Hex ni Xcale", async ({ page }) => {
  await page.goto("/planes", { waitUntil: "domcontentloaded" });
  await expect(page.locator('[data-plan-card="flux"]')).toHaveCount(0);
  await expect(page.locator('[data-plan-card="hex"]')).toHaveCount(0);
  await expect(page.locator('[data-plan-card="xcale"]')).toHaveCount(0);
});

test("«Solicita asistencia» abre el modal en modo asistencia y después WhatsApp", async ({ page, context }) => {
  const llamadas: string[] = [];
  await page.route("**/api/wizard", (r) => { llamadas.push(r.request().postDataJSON().fuente); return r.fulfill({ status: 200, body: "{}" }); });
  await page.route("**/api/meta/capi", (r) => r.fulfill({ status: 200, body: "{}" }));
  await context.route("https://wa.me/**", (r) => r.fulfill({ status: 200, body: "wa" }));
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator('[data-home2-cta="hero"]').click();
  const modal = page.locator("[data-registro-modal]");
  await expect(modal.getByRole("heading")).toHaveText("Solicita asistencia");
  await modal.locator("input[name=nombre]").fill("Ana");
  await modal.locator("input[name=celular]").fill("987123456");
  await modal.locator("input[name=email]").fill("ana@prueba.cl");
  await modal.locator("input[name=clinica]").fill("Clínica");
  const [wa] = await Promise.all([context.waitForEvent("page"), modal.locator("[data-registro-enviar]").click()]);
  expect(wa.url()).toContain("wa.me/56985581524");
  await expect(modal).toHaveCount(0);
  expect(llamadas[0]).toContain("asistencia");
});

for (const width of [320, 390, 1440]) {
  test(`registro desde portada y calculadora a ${width}px`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 844 });
    await page.route("https://app.clinera.io/**", r => r.fulfill({ status: 200, body: "ok" }));
    await page.goto("/?utm_source=test&utm_campaign=clinera&gbraid=sample");
    await expect(page.locator("[data-home2-registro]")).toHaveText("Prueba gratis sin tarjeta");
    await expect(page.locator("main")).not.toContainText(/7 días|Xcale|Flux/);
    await expect(page.locator("[data-home2-registro]")).toBeInViewport();
    await page.locator(".comparar").click();
    await expect(page.locator(".flota, #marcaHero")).toHaveCount(0);
    await expect(page.locator("#prensa iframe")).toHaveAttribute("src", /1205127087/);
    await expect(page.locator("#planes [data-plan-card]")).toHaveCount(4);
    await expect(page.locator("[data-calc-vertex]")).toContainText("115");
    await page.locator("#planes header").getByRole("button", { name: "Mensual", exact: true }).click();
    await expect(page.locator("[data-calc-lux]")).toContainText("75");
    await expect(page.locator("[data-calc-vertex]")).toContainText("145");
    await page.locator("[data-periodo-calculadora] button").last().click();
    await expect(page.locator("[data-calc-lux]")).toContainText("60");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.locator("#calc-prof").press("End");
    await expect(page.locator("[data-calc-cta] [data-cta-asistencia]")).toBeVisible();
    await page.locator("#calc-prof").press("Home");
    await page.locator("[data-calc-cta] [data-cta-registro]").click();
    const boton = page.locator("[data-continuar-alta]");
    await expect(boton).toBeDisabled();
    await page.locator("[data-tour-registro] video").evaluate((v: HTMLVideoElement) => v.play());
    await expect(boton).toBeEnabled({ timeout: 60000 });
    await boton.click();
    await page.waitForURL("https://app.clinera.io/auth/register**");
    const q = new URL(page.url()).searchParams;
    expect(q.get("plan")).toBe("gratis");
    expect(q.get("utm_campaign")).toBe("clinera");
    expect(q.get("gbraid")).toBe("sample");
  });
}

test("en móvil el chat y los pasos del inicio se leen sin superposición", async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/#como", { waitUntil: "domcontentloaded" });
    const chat = page.locator("#como .escena");
    await expect(chat).toHaveCSS("position", "static");
    await expect(page.locator("#como .chat .horas")).toHaveCSS("opacity", "1");
    const pasos = page.locator("#como .paso");
    await expect(pasos).toHaveCount(7);
    const caja = await chat.boundingBox();
    const inicio = await pasos.first().boundingBox();
    expect(caja!.y + caja!.height).toBeLessThanOrEqual(inicio!.y);
    expect(caja!.x + caja!.width).toBeLessThanOrEqual(width);
    await pasos.last().scrollIntoViewIfNeeded();
    await expect(pasos.last()).toHaveCSS("opacity", "1");
    await expect(chat).not.toBeInViewport();
    await expect(page.locator("[data-home-sticky]")).not.toBeVisible();
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator("#como .escena")).toHaveCSS("position", "sticky");
});

test("el paso central se destaca sin desvanecer los demás en escritorio", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#como");
  await page.mouse.move(1300, 450);
  const pasos = page.locator("#como .paso");
  await expect(pasos).toHaveCount(7);
  for (const i of [0, 1, 3, 6, 2, 0]) {
    const paso = pasos.nth(i);
    await paso.locator("h3").evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(paso).toHaveClass(/\bon\b/);
    await expect(paso).toHaveCSS("opacity", "1");
    await expect(paso.locator("p")).toHaveCSS("color", "rgb(32, 35, 48)");
    const minimo = await pasos.evaluateAll(els => Math.min(...els.map(el => Number(getComputedStyle(el).opacity))));
    expect(minimo).toBeGreaterThanOrEqual(0.8);
  }
});
