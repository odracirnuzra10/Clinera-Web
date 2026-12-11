import { expect, test } from "@playwright/test";
import { precioPorProfesional } from "../src/content/planes-usuario";

// /planes2 (Ricardo, 25-nov-2026): planes por profesional, al estilo Notion.
// Solo pagan los profesionales con agenda (confirmado por Ricardo, 25-nov). Sin indexar.
// /planes-usuario redirige acá.
test.describe("/planes2", () => {
  test("anual = 20 % menos, redondeado", () => {
    expect(precioPorProfesional(29, true)).toBe(23);
    expect(precioPorProfesional(29, false)).toBe(29);
  });

  test("cuatro planes por profesional, toggle anual/mensual y no se indexa", async ({ page }) => {
    await page.goto("/planes2", { waitUntil: "load" });
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator("[data-plan-card]")).toHaveCount(4);
    const vertex = page.locator('[data-plan-card="vertex"] [data-precio]');
    await expect(vertex).toContainText("23");
    await expect(page.locator('[data-plan-card="lux"]')).toContainText("Lux");
    await expect(page.locator('[data-plan-card="vertex"]')).toContainText("Vertex");
    // Reintenta el clic por si llega antes de que React hidrate.
    await expect(async () => {
      await page.locator("[data-toggle-anual] button", { hasText: "Mensual" }).click();
      await expect(vertex).toContainText("29", { timeout: 2000 });
    }).toPass({ timeout: 20000 });
    await expect(page.locator("[data-incluye-todos]")).toHaveCount(1);
    // Ricardo, 4-dic-2026: Intelligence va en todos los planes y Vertex trae 2.000 créditos IA por profesional.
    await expect(page.locator("[data-incluye-todos]")).toContainText("Clinera Intelligence");
    // Lo clínico va arriba de las tarjetas y en todos los planes (Ricardo, 4-dic-2026).
    const clinico = page.locator("[data-clinico-todos]");
    for (const f of ["Agenda por profesional", "Fichas clínicas", "Recetas", "Consentimientos informados"]) {
      await expect(clinico).toContainText(f);
    }
    const yClinico = (await clinico.boundingBox())!.y;
    const yCards = (await page.locator("[data-plan-card]").first().boundingBox())!.y;
    expect(yClinico).toBeLessThan(yCards);
    await expect(page.locator('[data-plan-card="gratis"]')).toContainText("Agenda, fichas clínicas y recetas");
    // Automatizaciones y webhooks van en Vertex; Clínicas grandes suma solo la API (Ricardo, 4-dic-2026).
    await expect(page.locator('[data-plan-card="vertex"]')).toContainText("Automatizaciones y webhooks");
    await expect(page.locator('[data-plan-card="grandes"]')).not.toContainText("webhooks");
    await expect(page.locator('[data-plan-card="vertex"]')).toContainText("2.000 créditos IA por profesional");
    // Ricardo, 11-dic-2026: Vertex incluye un constructor web conectado a la agenda.
    await expect(page.locator('[data-plan-card="vertex"]')).toContainText("Constructor web con IA conectado a tu agenda");
    await expect(page.locator('[data-plan-card="lux"]')).not.toContainText("Constructor web");
    await expect(page.locator('[data-plan-card="gratis"]')).not.toContainText("Constructor web");
    await expect(page.locator('[data-plan-card="vertex"]')).not.toContainText("Clinera Intelligence");
    // Gratis conecta los tres canales; su único límite es 1 profesional (Ricardo, 4-dic-2026).
    const gratis = page.locator('[data-plan-card="gratis"]');
    await expect(gratis).toContainText("Solo 1 profesional");
    await expect(gratis).toContainText("WhatsApp, Instagram y Facebook");
    await expect(gratis).not.toContainText("sucursal");
    await expect(page.locator('[data-plan-card="lux"]')).not.toContainText("Bandeja");
    // Nada del modelo anterior de /planes2.
    await expect(page.locator("main")).not.toContainText(/Ecosistema|Vortex|Hex\b|Esencial|\bPro\b/);
  });

  test("/planes-usuario redirige a /planes2", async ({ page }) => {
    await page.goto("/planes-usuario", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/planes2$/);
  });

  test("en el celular no hay scroll horizontal", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/planes2", { waitUntil: "load" });
    await expect(page.locator("[data-plan-card]").first()).toBeVisible();
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(ancho).toBeLessThanOrEqual(390);
  });
});
