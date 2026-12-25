import { expect, test } from "@playwright/test";
import { planDeAlta } from "../src/lib/plan-de-alta";

// Ricardo, 24-dic-2026: todo «Regístrate gratis» del sitio lleva al registro paso a paso, con su campaña y el plan que miraba.
test("los botones de registro del sitio llevan a /crear-cuenta con la campaña y el plan", async ({ page }) => {
  for (const ruta of ["/", "/planes", "/funciones"]) {
    await page.goto(`${ruta}?utm_source=prueba`, { waitUntil: "networkidle" });
    await page.locator("header a[data-cta-registro]").first().click();
    await page.waitForURL(/\/crear-cuenta\?/);
    const q = new URL(page.url()).searchParams;
    expect(q.get("utm_source")).toBe("prueba");
    expect(q.get("desde")).toBe(ruta);
  }
  await page.goto("/planes", { waitUntil: "networkidle" });
  await page.locator('[data-plan-card="vertex"] [data-cta-registro]').click();
  await page.waitForURL(/plan_interes=vertex/);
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
  await page.locator('[data-home2-cta="cierre"]').click();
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
