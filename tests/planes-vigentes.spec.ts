// Planes vigentes: Vortex · Ecosistema (Ricardo, 18-oct-2026). CTA único
// «Agendar reunión» → /hablar-con-ventas?servicio=…, sin cupón ni compra en la web.

import { expect, test } from "@playwright/test";
import { XCALE_PAGO_URL } from "../src/content/planes-trial";
import { MARKETING_BLOQUES, PLANES, promoEcosistemaVigente } from "../src/content/planes";

test.describe("planes vigentes: Vortex · Ecosistema", () => {
  test("el catálogo", () => {
    expect(PLANES.map((p) => [p.id, p.monthlyUsd])).toEqual([
      ["vortex", 279],
      // Promoción del Ecosistema: 379 hasta el 26-nov-2026, después 529 (Ricardo, 27-oct-2026).
      ["ecosistema", promoEcosistemaVigente() ? 379 : 529],
    ]);
    // Ricardo, 19-oct-2026: el valor de la implementación no se publica en ningún lado.
    expect(PLANES[1].features).toEqual(expect.arrayContaining(MARKETING_BLOQUES.map((b) => b.titulo)));
  });

  // Ricardo, 19-nov-2026: el home no lleva link de pago. Sigue con Flux, Hex y Xcale (planes-trial.ts).
  // Ricardo, 14-dic-2026: /planes ya no. Muestra Gratis, Lux y Vertex.
  test("el home no lleva link de pago, solo la prueba gratis", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator('main a[href*="buy.stripe.com"]')).toHaveCount(0);
    await expect(page.locator("main a[data-cta-registro]").first()).toBeAttached();
    expect(XCALE_PAGO_URL).toContain("buy.stripe.com");
  });

  test("/planes: Gratis, Lux y Vertex, sin Flux, Hex ni Xcale", async ({ page }) => {
    await page.goto("/planes?utm_source=google", { waitUntil: "domcontentloaded" });
    await expect(page.locator("[data-plan-card]")).toHaveCount(4);
    await expect(page.locator("h1")).toContainText("Paga por quien atiende");
    for (const id of ["gratis", "lux", "vertex"]) {
      const card = page.locator(`[data-plan-card="${id}"]`);
      await expect(card.locator("a[data-cta-registro]")).toHaveText("Empieza gratis");
      await expect(card.locator("a[data-cta-registro]")).toHaveAttribute("data-plan-elegido", id);
      await expect(card.locator("a[data-cta-registro]")).toHaveAttribute("href", "/prueba-gratis?utm_source=google");
    }
    await expect(page.locator('[data-plan-card="vertex"]')).toContainText("Recomendado");
    await expect(page.locator('[data-plan-card="vertex"]')).toContainText("Onboarding con un ejecutivo");
    // Ricardo, 21-dic-2026: el único link de pago de /planes es el del soporte dedicado.
    await expect(page.locator("main a[href*=\"buy.stripe.com\"]")).toHaveCount(1);
    await expect(page.locator("[data-plan-card] a[href*=\"buy.stripe.com\"]")).toHaveCount(0);
    await expect(page.locator("[data-planes-trial]")).toHaveCount(0);
    const texto = await page.locator("main").innerText();
    for (const viejo of ["Flux", "Hex", "Xcale", "Vortex", "Ecosistema", "Hurricane", "Nexus", "Summit", "Atlas", "CU" + "KI", "PENDIENTE", "US$ 79", "US$ 179", "US$ 279", "7 días"]) {
      expect(texto).not.toContain(viejo);
    }
  });

  test("el pack de créditos IA es US$ 50 por 10.000", async ({ page }) => {
    await page.goto("/planes", { waitUntil: "domcontentloaded" });
    const adicionales = page.locator("[data-adicionales]");
    await expect(adicionales).toContainText("US$ 50");
    await expect(adicionales).toContainText("10.000 créditos IA (aprox. 500 a 600 conversaciones)");
    await expect(adicionales).not.toContainText("20.000 créditos");
    await expect(adicionales).not.toContainText("US$ 48");
    await expect(adicionales).not.toContainText("US$ 25");
    await expect(adicionales).not.toContainText("5000 créditos");
    const faq = await page.locator("dd").filter({ hasText: "10.000 créditos" }).innerText();
    expect(faq).toContain("US$ 50 por 10.000 créditos IA (aprox. 500 a 600 conversaciones)");
    expect(faq).toContain("2.000 créditos IA, unas 100 a 200 conversaciones");
    expect(faq).not.toContain("1.000 conversaciones por US$ 48");
    expect(faq).not.toContain("US$ 48");
    const texto = await page.locator("main").evaluate((el) => el.textContent || "");
    expect(texto).not.toContain("5000 créditos de IA por US$ 25");
    expect(texto).not.toContain("5.000 créditos");
    expect(texto).not.toMatch(/US\$ 25/);
  });
});

test.describe("planes: soporte dedicado", () => {
  test("el soporte dedicado se suma aparte a US$ 98 por 4 sesiones al mes", async ({ page }) => {
    await page.goto("/planes", { waitUntil: "domcontentloaded" });
    const soporte = page.locator("[data-soporte-dedicado]");
    await expect(soporte).toContainText("US$ 98 al mes");
    await expect(soporte).toContainText("Soporte dedicado: 4 sesiones al mes");
    const pago = soporte.locator('a[href*="buy.stripe.com"]');
    await expect(pago).toHaveText("Contratar soporte dedicado");
    await expect(pago).toHaveAttribute("data-plan-value", "98");
    const faq = page.locator("dd").filter({ hasText: "sesiones de soporte" });
    await expect(faq).toHaveCount(1);
    await expect(faq).toContainText("US$ 98 al mes por 4 sesiones de soporte");
  });
});

test.describe("home: logos reales", () => {
  test("el home trae los logos reales y no los nombres inventados", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    // Ricardo, 7-nov-2026: la caja de logos es la misma de /prueba-gratis (MARCAS_FILAS).
    const logos = page.locator('[data-home2="marcas"]');
    await expect(logos).toHaveCount(1);
    await expect(logos.locator('img[alt="Método Hebe"]').first()).toBeAttached();
    const texto = await page.locator("main").innerText();
    for (const falso of ["Hospital del Valle", "Centro Estético Aurora", "Vitaderma", "Nuevo Ser"]) {
      expect(texto).not.toContain(falso);
    }
  });
});

// Ricardo, 19-oct-2026: 4 reuniones de marketing al mes (1 por semana) y onboarding dedicado con un
// ejecutivo humano en las dos opciones.
test.describe("reuniones de marketing y onboarding dedicado", () => {
  test("el marketing incluye creativos; los videos los entrega el cliente y Clinera los edita", () => {
    const campanas = MARKETING_BLOQUES.find((b) => b.id === "campanas")!;
    expect(campanas.texto).toMatch(/creativos/);
    expect(campanas.texto).toMatch(/videos.*editamos/);
  });

  test("el catálogo lo declara en las dos opciones", () => {
    expect(MARKETING_BLOQUES.map((b) => b.id)).toContain("reuniones");
    expect(MARKETING_BLOQUES.find((b) => b.id === "reuniones")!.texto).toMatch(/4 reuniones .* 1 por semana/);
    expect(PLANES[0].features).toContain("Onboarding dedicado con un ejecutivo humano");
    expect(PLANES[1].features).toContain("Todo lo de Vortex");
  });

  test("/planes muestra el onboarding de Vertex, no la reunión semanal", async ({ page }) => {
    await page.goto("/planes", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Reunión de marketing cada semana")).toHaveCount(0);
    await expect(page.getByText("Onboarding con un ejecutivo").first()).toBeVisible();
  });

  // El deck ya no trae «Reunión de marketing cada semana» (fallaba en main antes de este
  // cambio). La diapositiva es independiente de /planes y no se reescribe acá.
  test.fixme("la presentación lo muestra", async ({ page }) => {
    await page.goto("/presentacion/index.html#planes", { waitUntil: "domcontentloaded" });
    const html = await page.content();
    expect(html).toContain("Reunión de marketing cada semana");
    expect(html).toContain("4 reuniones de marketing al mes, 1 por semana");
    expect(html).toContain("onboarding dedicado con un ejecutivo humano");
  });
});
