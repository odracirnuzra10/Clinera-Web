import { expect, test } from "@playwright/test";
import {
  EXTRA_CONVERSACIONES,
  PACK_CREDITOS_USUARIO,
  precioPorProfesional,
  textoExtraConversaciones,
  textoPackCreditosUsuario,
} from "../src/content/planes-usuario";

// /planes (Ricardo, 14-dic-2026): el catálogo por profesional que estaba en /planes2.
// Solo pagan los profesionales con agenda (confirmado por Ricardo, 25-nov). Se indexa.
// /planes2 y /planes-usuario redirigen acá.
test.describe("/planes", () => {
  test("anual = 20 % menos, redondeado", () => {
    expect(precioPorProfesional(29, true)).toBe(23);
    expect(precioPorProfesional(29, false)).toBe(29);
  });

  test("cuatro planes por profesional, toggle anual/mensual y se indexa en /planes", async ({ page }) => {
    await page.goto("/planes", { waitUntil: "load" });
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.clinera.io/planes");
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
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
    await expect(page.locator('[data-plan-card="vertex"]')).toContainText(
      "2.000 créditos IA por profesional (unas 100 a 200 conversaciones)",
    );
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

  // Rediseño (dic-2026): tarjetas alineadas fila por fila, un solo CTA con degradado, prueba social y cierre.
  test("las cuatro tarjetas alinean precio y botón, y solo Vertex lleva el degradado", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/planes", { waitUntil: "load" });
    const cards = page.locator("[data-plan-card]");
    await expect(cards).toHaveCount(4);
    const ys = async (sel: string) => {
      const out: number[] = [];
      for (let i = 0; i < 4; i++) out.push((await cards.nth(i).locator(sel).first().boundingBox())!.y);
      return out;
    };
    for (const sel of ["[data-precio]", "a[data-cta-registro], a[data-cta-asistencia]"]) {
      const y = await ys(sel);
      for (const v of y) expect(Math.abs(v - y[0])).toBeLessThanOrEqual(1);
    }
    // Sin el aire muerto de antes (main paddingTop 72 + `main > div:first-child` 112 px): el h1 quedaba a ~330 px.
    expect((await page.locator("h1").boundingBox())!.y).toBeLessThan(240);
    const fondo = (sel: string) => page.locator(sel).evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(await fondo('[data-plan-card="vertex"] a[data-cta-registro]')).toContain("gradient");
    expect(await fondo('[data-plan-card="lux"] a[data-cta-registro]')).toBe("none");
    expect(await fondo('[data-plan-card="gratis"] a[data-cta-registro]')).toBe("none");
    // Ricardo, 13-dic-2026: no hay prueba de 7 días. Los tres planes de registro dicen «Empieza gratis».
    await expect(page.locator("main")).not.toContainText(/7 días|prueba gratis|Prueba 7/i);
    for (const id of ["gratis", "lux", "vertex"]) {
      await expect(page.locator(`[data-plan-card="${id}"] a[data-cta-registro]`)).toHaveText("Empieza gratis");
    }
    await expect(page.locator("main")).toContainText("Gratis para siempre");
    await expect(page.locator("main")).toContainText("plan de pago");
    // Prueba social (logos reales) y cierre con los dos CTA del sitio.
    await expect(page.locator("[data-clinicas-logos] img")).toHaveCount(6);
    await expect(page.locator('section[aria-labelledby="cierre-tit"] [data-cta-par]')).toBeVisible();
    // La calculadora avisa cuando conviene Clínicas grandes.
    const rango = page.locator("#calc-prof");
    await rango.fill("15");
    await expect(page.locator("[data-calc-n]")).toHaveText("15");
    await expect(page.locator("[data-calc-grandes]")).toContainText("precio por volumen");
    await expect(page.locator("[data-calc-vertex]")).toContainText(String(precioPorProfesional(29, true) * 15));
  });

  test("el paquete de 1.000 conversaciones extra es US$ 48", async ({ page }) => {
    expect(EXTRA_CONVERSACIONES).toEqual({ cantidad: 1000, usd: 48 });
    const frase = textoExtraConversaciones();
    expect(frase).toBe("Si faltan, agregas 1.000 conversaciones por US$ 48.");
    expect(frase).not.toContain("98");

    await page.goto("/planes", { waitUntil: "load" });
    const respuesta = page.locator("dd").filter({ hasText: "Si faltan" });
    await expect(respuesta).toHaveCount(1);
    await expect(respuesta).toContainText(frase);
    await expect(respuesta).toContainText("US$ 48");
    await expect(respuesta).not.toContainText("98");

    // /contrata no importa el TS: el bloque de planes repite la misma frase a mano.
    await page.goto("/contrata", { waitUntil: "domcontentloaded" });
    const addons = page.locator("[data-testid=kimi-gratis-addons]");
    await expect(addons).toContainText(frase);
    await expect(addons).toContainText("US$ 48");
    await expect(addons).not.toContainText("98");
  });

  test("el pack de créditos IA es US$ 50 por 10.000", async ({ page }) => {
    expect(PACK_CREDITOS_USUARIO).toEqual({
      creditos: 10_000,
      usd: 50,
      conversacionesMin: 500,
      conversacionesMax: 600,
    });
    expect(textoPackCreditosUsuario()).toBe("US$ 50 por 10.000 créditos IA (aprox. 500 a 600 conversaciones)");

    await page.goto("/planes", { waitUntil: "load" });
    const pack = page.locator("[data-adicionales]");
    await expect(pack).toContainText("US$ 50");
    await expect(pack).toContainText("10.000 créditos IA (aprox. 500 a 600 conversaciones)");
    await expect(pack).not.toContainText("20.000 créditos");
    await expect(pack).not.toContainText("US$ 25");
    await expect(pack).not.toContainText("5.000 créditos");
    await expect(pack).not.toContainText("5000 créditos");
    const respuesta = page.locator("dd").filter({ hasText: "Si faltan" });
    await expect(respuesta).toContainText(textoPackCreditosUsuario());
    await expect(respuesta).toContainText("2.000 créditos IA, unas 100 a 200 conversaciones");
    await expect(respuesta).toContainText("1.000 conversaciones por US$ 48");
    const main = await page.locator("main").innerText();
    expect(main).not.toMatch(/5\.?000 créditos/);
    expect(main).not.toContain("20.000 créditos");
    expect(main).not.toContain("US$ 25");

    await page.goto("/contrata", { waitUntil: "domcontentloaded" });
    const addons = page.locator("[data-testid=kimi-gratis-addons]");
    await expect(addons).toContainText("US$ 50");
    await expect(addons).toContainText("10.000 créditos IA (aprox. 500 a 600 conversaciones)");
    await expect(addons).not.toContainText("20.000 créditos");
    await expect(addons).toContainText("1.000 conversaciones por US$ 48");
    await expect(addons).not.toContainText("5000 créditos");
    await expect(addons).not.toContainText("US$ 25");
  });

  test("/planes2 y /planes-usuario redirigen a /planes y conservan la query", async ({ page }) => {
    await page.goto("/planes2?utm_source=google", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/planes\?utm_source=google$/);
    await expect(page.locator("[data-plan-card]")).toHaveCount(4);
    await page.goto("/planes-usuario", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/planes$/);
  });

  test("en el celular no hay scroll horizontal", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/planes", { waitUntil: "load" });
    await expect(page.locator("[data-plan-card]").first()).toBeVisible();
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(ancho).toBeLessThanOrEqual(390);
  });
});
