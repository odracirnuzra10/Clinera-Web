// /agenda-google — versión del wizard para anuncios de Google (Ricardo, 19-oct-2026), escritorio.
// Mismo flujo que /hablar-con-ventas; cambia la atribución (google-ads aunque la URL no traiga gclid), el
// source_path y que no se indexe. Red mockeada.

import { expect, test, type Page } from "@playwright/test";
import { enviarClinica, llenarClinica, pasarDatosPersonales } from "./agenda-helpers";

async function mockRed(page: Page) {
  await page.route("**/api/verificar-sitio", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, url: "https://e2e.clinera.io", estado: "verificado" }) }),
  );
  for (const path of ["**/api/wizard", "**/api/meta/capi"]) {
    await page.route(path, (route) =>
      route.request().method() === "POST"
        ? route.fulfill({ status: 200, contentType: "application/json", body: "{}" })
        : route.continue(),
    );
  }
  await page.route(/connect\.facebook\.net/, (route) => route.abort());
}

async function recorrer(page: Page, ruta: string) {
  const cuerpos: string[] = [];
  page.on("request", (req) => {
    if (req.url().includes("/api/wizard") && req.method() === "POST") cuerpos.push(req.postData() || "");
  });
  await page.goto(`${ruta}?calendario=1`, { waitUntil: "domcontentloaded" });
  await expect(async () => {
    if (!(await page.locator('[data-agenda-paso="2"]').isVisible())) {
      await page.locator("[data-quiero-ahorrar]").click();
    }
    await expect(page.locator('[data-agenda-paso="2"]')).toBeVisible({ timeout: 2500 });
  }).toPass({ timeout: 20000 });
  await pasarDatosPersonales(page, "[E2E TEST] Google", "e2e-google@e2e.clinera.io");
  await llenarClinica(page, "[E2E TEST] Clínica");
  await enviarClinica(page);
  await expect(page.locator('[data-agenda-paso="4"]')).toBeVisible();
  await expect.poll(() => cuerpos.length).toBeGreaterThan(0);
  return cuerpos.join("\n");
}

test.use({ viewport: { width: 1440, height: 900 } });

test("/agenda-google: escritorio, atribuye a Google Ads sin gclid y reporta su source_path", async ({ page }) => {
  await mockRed(page);
  const cuerpo = await recorrer(page, "/agenda-google");
  expect(cuerpo).toContain("google-ads");
  expect(cuerpo).toContain("/agenda-google");
  // Sin scroll de página en escritorio.
  const sobra = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  expect(sobra).toBeLessThanOrEqual(1);
});

test("/hablar-con-ventas sigue atribuyendo organico sin señales", async ({ page }) => {
  await mockRed(page);
  const cuerpo = await recorrer(page, "/hablar-con-ventas");
  expect(cuerpo).not.toContain("google-ads");
});

test("/agenda-google no se indexa", async ({ request }) => {
  const html = await (await request.get("/agenda-google?calendario=1")).text();
  expect(html).toMatch(/<meta name="robots" content="noindex/);
});
