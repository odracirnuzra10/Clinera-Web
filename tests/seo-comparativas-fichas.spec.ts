import { test, expect } from "@playwright/test";

// Guardián del SEO de comparativas y fichas clínicas (Ricardo, 3-dic-2026).
// - /comparativas apunta a «agenda médica» y «sistema de agendamiento».
// - El bloque «Ficha clínica de Clinera» está en el hub de fichas, en /comparativas y en
//   cada comparativa directa (menos «manual»).
// - Esas páginas ya no muestran el precio viejo USD 279 ni voseo.

const DIRECTAS = ["reservo", "agendapro", "medilink", "dentalink"];
const VOSEO = /\b(querés|revisá|agendá|tenés|podés|hacé|elegí|sabés)\b/i;

test("/comparativas apunta a agenda médica y sistema de agendamiento", async ({ page }) => {
  await page.goto("/comparativas");
  await expect(page).toHaveTitle(/Agenda médica/);
  await expect(page.locator("h1")).toContainText("sistema de agendamiento");
  await expect(page.locator("h1")).toContainText("Dentalink");
  await expect(page.getByTestId("ficha-clinera")).toBeVisible();
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.some((t) => t.includes('"FAQPage"'))).toBe(true);
  const texto = await page.locator("main").innerText();
  expect(texto).not.toContain("USD 279");
  expect(texto).not.toMatch(VOSEO);
});

for (const slug of DIRECTAS) {
  test(`/comparativas/${slug}: título «Clinera vs», bloque de ficha y precio vigente`, async ({ page }) => {
    await page.goto(`/comparativas/${slug}`);
    await expect(page).toHaveTitle(/Clinera vs/);
    await expect(page.getByTestId("ficha-clinera")).toBeVisible();
    const texto = await page.locator("main").innerText();
    expect(texto).not.toContain("USD 279");
    expect(texto).not.toContain("VORTEX");
    expect(texto).not.toMatch(VOSEO);
  });
}

// Las demás comparativas también toman el precio de planes-trial.ts (Ricardo, 4-dic-2026).
for (const slug of ["manual", "sacmed", "medifolios", "saludtools", "doctocliq"]) {
  test(`/comparativas/${slug}: sin el precio viejo USD 279 ni VORTEX`, async ({ page }) => {
    await page.goto(`/comparativas/${slug}`);
    const texto = await page.locator("main").innerText();
    expect(texto).not.toContain("USD 279");
    expect(texto).not.toContain("$279");
    expect(texto).not.toContain("VORTEX");
  });
}

test("/comparativas/manual no lleva el bloque de ficha", async ({ page }) => {
  await page.goto("/comparativas/manual");
  await expect(page.getByTestId("ficha-clinera")).toHaveCount(0);
});

test("/novedades/fichas-clinicas: bloque de ficha, FAQ y sin voseo", async ({ page }) => {
  await page.goto("/novedades/fichas-clinicas");
  await expect(page).toHaveTitle(/Fichas clínicas/);
  const bloque = page.getByTestId("ficha-clinera");
  await expect(bloque).toBeVisible();
  await expect(bloque).toContainText("100% personalizable");
  await expect(page.locator('a[href="#ficha-clinera"]').first()).toBeVisible();
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join(" ")).toContain("¿Cómo protege Clinera las fichas clínicas?");
  const texto = await page.locator("main").innerText();
  expect(texto).not.toMatch(VOSEO);
});

for (const ancho of [375, 414]) {
  test(`sin scroll horizontal a ${ancho}px en /comparativas, /comparativas/reservo y fichas`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 800 });
    for (const ruta of ["/comparativas", "/comparativas/reservo", "/novedades/fichas-clinicas"]) {
      await page.goto(ruta);
      const desborde = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(desborde, ruta).toBeLessThanOrEqual(1);
      const botones = page.getByTestId("ficha-clinera").locator("[data-cta-registro]");
      await expect(botones.first()).toBeVisible();
    }
  });
}
