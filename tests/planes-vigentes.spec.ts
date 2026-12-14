// Planes vigentes: Vortex · Ecosistema (Ricardo, 18-oct-2026). CTA único
// «Agendar reunión» → /hablar-con-ventas?servicio=…, sin cupón ni compra en la web.

import { expect, test } from "@playwright/test";
import { PLANES_TRIAL, XCALE_PAGO_URL } from "../src/content/planes-trial";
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

  // Ricardo, 7-nov-2026: el home y /planes muestran la prueba gratis con Flux, Hex y Xcale. El único
  // link de pago es «o paga Xcale ahora» (US$ 149), pelado y con data-plan* para Analytics.tsx.
  // Ricardo, 19-nov-2026: el home nuevo («La nueva forma…») no lleva link de pago: todo va a la prueba gratis.
  // El «o paga Xcale ahora» sigue en /planes.
  test("el home no lleva link de pago, solo la prueba gratis", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator('main a[href*="buy.stripe.com"]')).toHaveCount(0);
    await expect(page.locator("main a[data-cta-registro]").first()).toBeAttached();
    expect(XCALE_PAGO_URL).toContain("buy.stripe.com");
  });

  test("/planes: prueba gratis y Flux, Hex y Xcale", async ({ page }) => {
    await page.goto("/planes?utm_source=google&plan=flux", { waitUntil: "domcontentloaded" });
    const cards = page.locator("[data-planes-trial] [data-plan-card]");
    await expect(cards).toHaveCount(3);
    await expect(page.locator("h1")).toContainText("Regístrate gratis");
    for (const p of PLANES_TRIAL) {
      const card = page.locator(`[data-plan-card="${p.id}"]`);
      await expect(card).toContainText(`US$ ${p.monthlyUsd}`);
      await expect(card.locator("[data-canales]")).toHaveAttribute("aria-label", /WhatsApp/);
      // «Regístrate gratis» va a /prueba-gratis con la query de la visita, sin `plan`.
      await expect(card.locator("a[data-cta-registro]")).toHaveAttribute("href", "/prueba-gratis?utm_source=google");
    }
    await expect(page.locator('[data-plan-card="xcale"]')).toContainText("Recomendado");
    await expect(page.locator('[data-plan-card="xcale"]')).toContainText("Onboarding humano");
    // Ricardo, 8-nov-2026: sin créditos en Clinera Intelligence; «Agente IA» con los logos de los modelos.
    await expect(page.locator("[data-planes-trial]")).not.toContainText("5000 créditos ·");
    await expect(page.locator('[data-plan-card="xcale"]')).not.toContainText("Clinera Intelligence ·");
    await expect(page.locator('[data-plan-card="xcale"] [data-modelos-ia] img')).toHaveCount(5);
    await expect(page.locator("[data-adicionales]")).toContainText("1000 conversaciones");
    // Ricardo, 23-nov-2026: cada plan trae su Payment Link («o paga <plan> ahora»).
    await expect(page.locator('main a[href*="buy.stripe.com"]')).toHaveCount(3);
    for (const p of PLANES_TRIAL) {
      const pago = page.locator(`[data-plan-card="${p.id}"] a[href*="buy.stripe.com"]`);
      await expect(pago).toHaveAttribute("href", p.pagoUrl!);
      await expect(pago).toHaveAttribute("data-plan", p.id);
      await expect(pago).toContainText(`o paga ${p.name} ahora`);
    }
    const texto = await page.locator("main").innerText();
    for (const viejo of ["Vortex", "Ecosistema", "Hurricane", "Nexus", "Summit", "Atlas", "CU" + "KI", "PENDIENTE", "US$ 79", "US$ 179", "US$ 279"]) {
      expect(texto).not.toContain(viejo);
    }
  });

  test("el pack de créditos IA es US$ 50 por 20.000", async ({ page }) => {
    await page.goto("/planes", { waitUntil: "domcontentloaded" });
    const adicionales = page.locator("[data-adicionales]");
    await expect(adicionales).toContainText("US$ 50");
    await expect(adicionales).toContainText("20.000 créditos IA (aprox. 500 conversaciones)");
    await expect(adicionales).toContainText("1000 conversaciones");
    await expect(adicionales).toContainText("US$ 48");
    await expect(adicionales).not.toContainText("US$ 25");
    await expect(adicionales).not.toContainText("5000 créditos");
    const faq = await page.locator("[data-planes-faq]").evaluate((el) => el.textContent || "");
    expect(faq).toContain("US$ 50 por 20.000 créditos IA (aprox. 500 conversaciones)");
    const texto = await page.locator("main").evaluate((el) => el.textContent || "");
    expect(texto).not.toContain("5000 créditos de IA por US$ 25");
    expect(texto).not.toContain("5.000 créditos");
    expect(texto).not.toMatch(/US\$ 25/);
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

  test("/planes y la presentación lo muestran", async ({ page }) => {
    await page.goto("/planes", { waitUntil: "domcontentloaded" });
    // El Ecosistema salió de /planes: la reunión semanal ya no está en esta página (7-nov-2026: Xcale trae onboarding humano).
    await expect(page.getByText("Reunión de marketing cada semana")).toHaveCount(0);
    await expect(page.getByText("Onboarding humano").first()).toBeVisible();
    await page.goto("/presentacion/index.html#planes", { waitUntil: "domcontentloaded" });
    const html = await page.content();
    expect(html).toContain("Reunión de marketing cada semana");
    expect(html).toContain("4 reuniones de marketing al mes, 1 por semana");
    expect(html).toContain("onboarding dedicado con un ejecutivo humano");
  });
});
