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

// Ricardo, 25-dic-2026: «que envien una solicitud por correo y que llegue a mi». Ya no abre WhatsApp.
test("«Solicita asistencia» lleva al formulario, y la solicitud promete un correo", async ({ page }) => {
  const leads: Record<string, string>[] = [];
  await page.route("**/api/wizard", (r) => { leads.push(r.request().postDataJSON()); return r.fulfill({ json: { ok: true } }); });
  await page.route("**/api/meta/capi", (r) => r.fulfill({ status: 200, body: "{}" }));
  await page.goto("/planes?utm_source=prueba", { waitUntil: "networkidle" });
  await page.locator('footer a[href="/crear-cuenta?asistencia=1"], a[data-cta-asistencia]').first().click();
  await page.waitForURL(/\/crear-cuenta\?.*asistencia=1/);
  await page.locator("textarea[name=motivo]").fill("Tengo dos sedes y quiero dejar de perder horas por WhatsApp.");
  await page.locator("input[name=nombre]").fill("Ana");
  await page.locator("input[name=celular]").fill("987123456");
  await page.locator("input[name=email]").fill("ana@prueba.cl");
  await page.locator("input[name=clinica]").fill("Clínica");
  await page.locator("[data-registro-form-asistencia] button[type=submit]").click();
  await expect(page.locator("[data-registro-recibida]")).toContainText("te respondemos a ana@prueba.cl");
  expect(leads).toHaveLength(1);
  expect(leads[0]).toMatchObject({ servicio_interes_label: "Solicita asistencia", fuente: "Web /planes — asistencia", utm_source: "prueba" });
});

test("las páginas que abrían un calendario llevan a crear la cuenta, con la query de la visita y la asistencia como segunda salida", async ({ request }) => {
  for (const ruta of ["/agenda", "/hablar-con-ventas", "/agenda-google", "/ventas", "/reserva-tu-hora", "/contacto"]) {
    const r = await request.get(`${ruta}?utm_source=qr`, { maxRedirects: 0 });
    expect(r.status(), ruta).toBe(307);
    const destino = new URL(r.headers()["location"], "http://localhost");
    expect(destino.pathname, ruta).toBe("/crear-cuenta");
    expect(Object.fromEntries(destino.searchParams), ruta).toEqual({ utm_source: "qr", desde: ruta });
  }
});

test("ningún «Solicita asistencia» queda en WhatsApp", async ({ request }) => {
  for (const ruta of ["/", "/planes", "/funciones", "/migracion", "/acreditacion", "/prueba-gratis", "/contrata-mx"]) {
    expect(await (await request.get(ruta)).text(), ruta).not.toContain("text=necesito%20asistencia");
  }
});
