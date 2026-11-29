import { devices, expect, test } from "@playwright/test";

// /contrata-mx: copia de /contrata para México. Sin banner de noviembre, teléfono +52, noindex.
test("/contrata-mx habla a México y no lleva fecha límite", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/contrata-mx", { waitUntil: "domcontentloaded" });
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator("h1")).toHaveText("Prueba gratis 7 días y llena tu agenda con IA");
  await expect(page.locator(".hero .sub")).toContainText("Conecta tu WhatsApp y deja que la IA responda a tus pacientes y agende sus citas, a toda hora");
  await expect(page.locator("#hero-cta")).toContainText("Prueba gratis");
  await expect(page.locator("#hero-cta")).not.toContainText("SIN RIESGO");
  await expect(page.locator(".hero .sin-tarjeta")).toContainText("Sin tarjeta");
  await expect(page.locator(".hero .sin-tarjeta")).toContainText("Sin costo de implementación");
  await expect(page.locator("[data-urgencia]")).toHaveCount(0);
  const html = await page.content();
  expect(html).not.toContain("Prueba gratis de noviembre");
  expect(html).toContain("2251201709002818");
  await expect(page.locator("select[name=prefijo]").first()).toHaveValue("+52");
});

test("/contrata-mx va en robots.txt y no está en el sitemap", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /contrata-mx");
  const sm = await request.get("/sitemap.xml");
  if (sm.ok()) expect(await sm.text()).not.toContain("/contrata-mx");
});

for (const nombre of ["iPhone SE", "iPhone 13", "iPhone 15 Pro Max", "Pixel 7", "Galaxy S9+"]) {
  test(`/contrata-mx en ${nombre}: sin scroll lateral y campos de 16px`, async ({ browser }) => {
    const ctx = await browser.newContext({ ...devices[nombre] });
    const page = await ctx.newPage();
    await page.goto("/contrata-mx", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toBeVisible();
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(ancho).toBeLessThanOrEqual(1);
    const chicos = await page.evaluate(() =>
      [...document.querySelectorAll("input,select,textarea")]
        .filter((e) => (e as HTMLElement).offsetParent !== null && parseFloat(getComputedStyle(e).fontSize) < 16)
        .map((e) => e.getAttribute("name") || e.tagName),
    );
    expect(chicos).toEqual([]);
    await ctx.close();
  });
}
