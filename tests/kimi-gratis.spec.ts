import { expect, test } from "@playwright/test";
import { verVideoYContinuar } from "./video-registro-helpers";
import {
  ANUAL_DESCUENTO,
  CLINICO_TODOS,
  INCLUYE_TODOS,
  PLANES_USUARIO,
  UNIDAD_PRECIO,
  notaPrecio,
  precioPorProfesional,
  precioVisible,
  etiquetaPackCreditosUsuario,
  precioPackCreditosUsuario,
  textoCta,
  tituloSuma,
} from "../src/content/planes-usuario";

// /kimi-gratis, /prueba-gratis y /contrata sirven el mismo HTML. Ricardo, 13-dic-2026: no hay
// prueba de 7 días; el alta es la cuenta gratis. /kimi y /kimi2 no cambian.
test("/kimi-gratis abre la cuenta gratis, sin prueba de 7 días", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/kimi-gratis", { waitUntil: "domcontentloaded" });
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator("h1")).toHaveText("Convierte mensajes en citas.");
  await expect(page.locator("#hero-cta .btn")).toHaveText("Prueba gratis sin tarjeta");
  await expect(page.locator("[data-testid=pasos-hero] li")).toHaveCount(3);
  // Testimonio en video de la Dra. María del Valle con su Instagram (14-nov-2026).
  await expect(page.locator("[data-testid=testimonio] iframe")).toHaveAttribute("src", /player\.vimeo\.com\/video\/1246716129/);
  await expect(page.locator("[data-testid=testimonio-instagram]")).toHaveAttribute("href", "https://www.instagram.com/dramariadelvalle_cirujana/");
  await expect(page.locator(".hero .sin-tarjeta")).toContainText("1 profesional");
  await expect(page.locator("[data-testid=kimi-medico] li")).toHaveCount(4);
  const pintura = (sel: string) =>
    page.locator(sel).evaluate((el) => {
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, image: cs.backgroundImage, shadow: cs.boxShadow, filter: cs.filter };
    });
  const heroBtn = await pintura("#hero-cta .btn");
  const mediaBtn = await pintura("#relato .r-fin .btn.grad");
  const cierreBtn = await pintura("#comenzar .btn.grad");
  expect(heroBtn.bg).toBe("rgb(17, 17, 17)");
  expect(heroBtn.image).toBe("none");
  expect(heroBtn.shadow).toBe("none");
  expect(mediaBtn.bg).toBe("rgb(17, 17, 17)");
  expect(mediaBtn.shadow).toBe("none");
  expect(cierreBtn.bg).toBe("rgb(124, 58, 237)");
  expect(cierreBtn.image).toBe("none");
  expect(cierreBtn.shadow).toBe("none");
  expect(cierreBtn.filter).toBe("none");
  const wash = await page.locator("#comenzar").evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(wash).toContain("radial-gradient");
  expect(wash).toContain("167, 139, 250");
  await expect(page.locator("header.nav")).not.toContainText("Crea tu cuenta");
  await expect(page.locator("header.nav .alta-nav")).toHaveText("Empieza gratis");
  await expect(page.locator("#mobile-cta [data-bar-label]")).toHaveCount(0);
  await expect(page.locator("#mobile-cta [data-bar-accion]")).toHaveText("Empieza gratis");
  await expect(page.locator("#mobile-cta .mcta-row")).not.toContainText("Vortex");
  await expect(page.locator("#comenzar").getByRole("link", { name: "Solicita asistencia" })).toHaveAttribute(
    "href",
    "https://wa.me/56985581524?text=necesito%20asistencia",
  );
  await expect(page.locator(".hero")).toContainText("Gratis para siempre");
  await expect(page.locator(".hero")).not.toContainText("Prueba gratis, sin compromiso");
  await expect(page.locator("main")).not.toContainText("$14.495");
  await expect(page.locator("main")).not.toContainText("primer mes");

  const planes = page.locator("[data-testid=kimi-gratis-planes]");
  await expect(planes.locator("#t-planes")).toContainText("Empieza");
  await expect(planes.locator("#t-planes")).toContainText("gratis");
  await expect(planes).toContainText("El plan Gratis es para siempre");
  await expect(planes).not.toContainText("Flux");
  await expect(planes).not.toContainText("Hex");
  await expect(planes).not.toContainText("Xcale");
  await expect(page.locator("main")).not.toContainText("Vortex");
  await expect(planes.locator("a[href*='buy.stripe.com']")).toHaveCount(0);
  const vertex = planes.locator('[data-plan-card="vertex"]');
  const vertexGlow = await vertex.evaluate((el) => {
    const wash = getComputedStyle(el, "::after");
    const btn = el.querySelector(".btn.grad");
    const cs = getComputedStyle(btn!);
    return { filter: wash.filter, image: wash.backgroundImage, shadow: cs.boxShadow, bg: cs.backgroundColor };
  });
  expect(vertexGlow.bg).toBe("rgb(17, 17, 17)");
  expect(vertexGlow.shadow).toBe("none");
  expect(vertexGlow.filter).toContain("blur");
  expect(vertexGlow.image).toContain("radial-gradient");
  await expect(page.locator("[data-cuenta-pagar]")).toBeHidden();
  await expect(page.locator("[data-testid=kimi-flujo]")).toHaveCount(0);
  await expect(page.locator("[data-testid=kimi-antes-despues]")).toHaveCount(0);
});

// El HTML no importa TS. Si un precio, una frase o el adicional de planes-usuario.ts cambian y
// este bloque no, la prueba falla. /contrata, /prueba-gratis y /kimi-gratis sirven el mismo archivo.
test("el bloque de planes de /contrata coincide con planes-usuario.ts", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/contrata", { waitUntil: "domcontentloaded" });
  const planes = page.locator("[data-testid=kimi-gratis-planes]");
  await expect(planes.locator("[data-plan-card]")).toHaveCount(PLANES_USUARIO.length);
  await expect(planes.locator("[data-toggle-anual]")).toContainText(`\u2212${Math.round(ANUAL_DESCUENTO * 100)}%`);
  const clinico = planes.locator("[data-clinico-todos]");
  for (const f of CLINICO_TODOS) await expect(clinico).toContainText(f);
  const incluye = planes.locator("[data-incluye-todos]");
  for (const f of INCLUYE_TODOS) await expect(incluye).toContainText(f);
  await expect(planes.locator('[data-plan-card="vertex"]')).not.toContainText("Clinera Intelligence");
  await expect(planes.locator('[data-plan-card="vertex"]')).not.toContainText("Constructor web");
  await expect(planes.locator('[data-plan-card="lux"]')).not.toContainText("Constructor web");

  for (const p of PLANES_USUARIO) {
    const card = planes.locator(`[data-plan-card="${p.id}"]`);
    await expect(card).toContainText(p.nombre);
    await expect(card).toContainText(p.bajada);
    await expect(card).toContainText(tituloSuma(p.id));
    await expect(card).toContainText(notaPrecio(p.mensualUsd, true));
    for (const linea of p.suma) await expect(card).toContainText(linea);
    if (p.recomendado) await expect(card.locator(".badge-plan")).toContainText("Recomendado");
    else await expect(card.locator(".badge-plan")).toHaveCount(0);
    const precio = card.locator("[data-precio]");
    await expect(precio).toContainText(precioVisible(p.mensualUsd, true));
    if (p.mensualUsd === null) {
      await expect(card.getByRole("link", { name: textoCta(p) })).toHaveAttribute(
        "href",
        "https://wa.me/56985581524?text=necesito%20asistencia",
      );
      await expect(card.locator("[data-abrir-cuenta]")).toHaveCount(0);
    } else {
      await expect(precio).toContainText(UNIDAD_PRECIO);
      await expect(precio).toHaveAttribute("data-mensual", String(p.mensualUsd));
      await expect(precio).toHaveAttribute("data-anual", String(precioPorProfesional(p.mensualUsd, true)));
      const btn = card.getByRole("button", { name: textoCta(p) });
      await expect(btn).toHaveAttribute("data-elegir", "gratis");
      expect(await btn.getAttribute("data-abrir-cuenta")).toBe("");
    }
  }

  const addons = planes.locator("[data-testid=kimi-gratis-addons]");
  await expect(addons).toContainText(precioPackCreditosUsuario());
  await expect(addons).toContainText(etiquetaPackCreditosUsuario());
  await expect(addons).not.toContainText("1.000 conversaciones por US$ 48");
  await expect(addons).not.toContainText("US$ 48");
  await expect(addons).not.toContainText("98");
  await expect(addons).not.toContainText("20.000 créditos");
  await expect(planes).not.toContainText("5000 créditos");
  await expect(planes).not.toContainText("Profesional extra");
  await expect(planes).not.toContainText("Sucursal extra");
  await expect(planes).not.toContainText("$25");
  await expect(planes).not.toContainText("$79");

  await planes.locator('[data-modo="mensual"]').click();
  const vertexPrecio = planes.locator('[data-plan-card="vertex"] [data-precio]');
  await expect(vertexPrecio).toContainText(precioVisible(29, false));
  await expect(planes.locator('[data-plan-card="lux"] [data-factura]')).toHaveText("Facturado mensual");
  await expect(planes.locator('[data-plan-card="gratis"] .luego')).toHaveText("Gratis para siempre");
  await expect(planes.locator('[data-plan-card="grandes"] [data-precio]')).toContainText("A medida");
  await planes.locator('[data-modo="anual"]').click();
  await expect(vertexPrecio).toContainText(precioVisible(29, true));

  const grandes = planes.locator('[data-plan-card="grandes"]');
  await grandes.scrollIntoViewIfNeeded();
  const tapa = await page.evaluate(() => {
    const card = document.querySelector('[data-plan-card="grandes"]')!;
    const bar = document.getElementById("mobile-cta")!;
    const r = card.getBoundingClientRect();
    const b = bar.getBoundingClientRect();
    const cs = getComputedStyle(bar);
    if (cs.opacity === "0" || cs.visibility === "hidden" || cs.pointerEvents === "none" || cs.display === "none") return false;
    const x = Math.min(r.right, b.right) - Math.max(r.left, b.left);
    const y = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
    return x > 1 && y > 1;
  });
  expect(tapa).toBe(false);

  await grandes.getByRole("link", { name: textoCta(PLANES_USUARIO.find((p) => p.id === "grandes")!) }).click();
  await expect(page.locator("[data-cuenta]")).toBeVisible();
  await expect(page).toHaveURL(/\/contrata$/);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/prueba-gratis", { waitUntil: "domcontentloaded" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const font = await page.locator(".pago-toggle button").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(font).toBeGreaterThanOrEqual(16);
  const haySticky = await page.locator("[data-testid=kimi-gratis-planes]").evaluate((el) =>
    [...el.querySelectorAll("*")].some((n) => getComputedStyle(n).position === "sticky"),
  );
  expect(haySticky).toBe(false);
});

// En el celular el relato no es sticky: cada tarjeta va en el flujo, con su texto, y nada se sale.
test("/kimi-gratis: el relato del celular no apila tarjetas ni textos", async ({ page }) => {
  for (const [ancho, alto] of [[390, 844], [430, 932]] as const) {
    await page.setViewportSize({ width: ancho, height: alto });
    await page.goto("/kimi-gratis", { waitUntil: "domcontentloaded" });
    const informe = await page.evaluate(() => {
      const seSolapan = (a: DOMRect, b: DOMRect) => {
        const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        return x > 1 && y > 1;
      };
      const problemas: string[] = [];
      const escena = document.querySelector<HTMLElement>("#relato .r-escena");
      if (!escena || getComputedStyle(escena).display !== "none") problemas.push("la ventana sticky sigue visible");
      if (getComputedStyle(escena!).position === "sticky" && getComputedStyle(escena!).display !== "none") {
        problemas.push("sticky activo");
      }
      const tarjetas = [...document.querySelectorAll<HTMLElement>("#relato [data-testid=relato-card]")].filter(
        (el) => getComputedStyle(el).display !== "none",
      );
      if (tarjetas.length !== 4) problemas.push("tarjetas " + tarjetas.length);
      const titulos: DOMRect[] = [];
      tarjetas.forEach((tarjeta, i) => {
        const paso = tarjeta.closest(".r-paso")!;
        const titulo = paso.querySelector("h3")!.getBoundingClientRect();
        const texto = paso.querySelector(":scope > div > p")!.getBoundingClientRect();
        const caja = tarjeta.getBoundingClientRect();
        titulos.push(titulo);
        if (caja.height < 80) problemas.push("tarjeta chica " + i);
        if (seSolapan(titulo, caja)) problemas.push("el título pisa la tarjeta " + i);
        if (seSolapan(texto, caja)) problemas.push("el texto pisa la tarjeta " + i);
        if (i > 0 && seSolapan(tarjetas[i - 1].getBoundingClientRect(), caja)) problemas.push("las tarjetas se pisan");
        tarjeta.querySelectorAll<HTMLElement>(".r-mini-b, .r-mini-ficha p, .r-mini-kpis p, .r-mini-res, .r-mini-agenda li, .r-mini-pagada, .r-mini-who").forEach((hijo) => {
          const h = hijo.getBoundingClientRect();
          if (h.width < 1) return;
          if (h.left < caja.left - 1 || h.right > caja.right + 1 || h.top < caja.top - 1 || h.bottom > caja.bottom + 1) {
            problemas.push("se sale de la tarjeta " + i + ": " + (hijo.textContent || "").trim().slice(0, 28));
          }
        });
      });
      for (let i = 0; i < titulos.length; i++) {
        for (let j = i + 1; j < titulos.length; j++) {
          if (seSolapan(titulos[i], titulos[j])) problemas.push("los textos de los pasos se pisan");
        }
      }
      return { problemas, ancho: document.documentElement.scrollWidth };
    });
    expect(informe.problemas, informe.problemas.join(" | ")).toEqual([]);
    expect(informe.ancho).toBeLessThanOrEqual(ancho);

    const boton = page.locator("#relato .r-fin .btn");
    await boton.evaluate((el) => el.scrollIntoView({ block: "end", inline: "nearest" }));
    await page.waitForTimeout(80);
    const tapa = await page.evaluate(() => {
      const btn = document.querySelector("#relato .r-fin .btn")!.getBoundingClientRect();
      const barra = document.querySelector("#mobile-cta")!;
      const r = barra.getBoundingClientRect();
      const cs = getComputedStyle(barra);
      const x = Math.min(btn.right, r.right) - Math.max(btn.left, r.left);
      const y = Math.min(btn.bottom, r.bottom) - Math.max(btn.top, r.top);
      return { sePisan: x > 1 && y > 1, escondida: cs.pointerEvents === "none" || cs.opacity === "0" };
    });
    expect(tapa.sePisan && !tapa.escondida).toBe(false);
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/kimi-gratis", { waitUntil: "domcontentloaded" });
  const escritorio = await page.evaluate(() => {
    const escena = document.querySelector<HTMLElement>("#relato .r-escena")!;
    const mini = document.querySelector<HTMLElement>("#relato .r-mini")!;
    const visibles = [...document.querySelectorAll<HTMLElement>("#relato .r-paso")].filter(
      (el) => getComputedStyle(el).display !== "none",
    ).length;
    return {
      sticky: getComputedStyle(escena).position,
      escena: getComputedStyle(escena).display,
      mini: getComputedStyle(mini).display,
      visibles,
    };
  });
  expect(escritorio.sticky).toBe("sticky");
  expect(escritorio.escena).not.toBe("none");
  expect(escritorio.mini).toBe("none");
  expect(escritorio.visibles).toBe(7);
});

// Ricardo, 13-dic-2026: el alta va directo a app.clinera.io con plan=gratis, sin formulario previo.
// «Solicita asistencia» sí sigue pidiendo los datos.
test("/kimi-gratis: Empieza gratis abre la cuenta gratis; asistencia sigue pidiendo datos", async ({ page }) => {
  test.setTimeout(300000);
  await page.setViewportSize({ width: 390, height: 844 });
  const llamadas: string[] = [];
  await page.route("**/api/wizard", (r) => { llamadas.push("wizard"); return r.fulfill({ status: 200, body: "{}" }); });
  await page.route("https://app.clinera.io/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "alta" }));
  await page.goto("/kimi-gratis?utm_source=expo&fbclid=abc", { waitUntil: "domcontentloaded" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  await page.locator(".hero").getByRole("button", { name: "Prueba gratis sin tarjeta" }).click();
  await page.waitForTimeout(500);
  expect(page.url()).not.toContain("app.clinera.io");
  await verVideoYContinuar(page);
  await page.waitForURL(/app\.clinera\.io\/auth\/register/);
  const alta = new URL(page.url());
  expect(alta.searchParams.get("plan")).toBe("gratis");
  expect(alta.searchParams.get("utm_source")).toBe("expo");
  expect(alta.searchParams.get("fbclid")).toBe("abc");
  expect(alta.searchParams.get("nombre")).toBeNull();
  expect(llamadas).toEqual([]);

  // Lux y Vertex también abren la cuenta gratis: el plan de pago es para más profesionales.
  await page.goto("/kimi-gratis", { waitUntil: "domcontentloaded" });
  await page.locator('[data-plan-card="lux"]').getByRole("button", { name: "Empieza gratis" }).click();
  await verVideoYContinuar(page);
  await page.waitForURL(/app\.clinera\.io\/auth\/register/);
  expect(new URL(page.url()).searchParams.get("plan")).toBe("gratis");

  await page.goto("/kimi-gratis", { waitUntil: "domcontentloaded" });
  await page.locator('[data-plan-card="vertex"]').getByRole("button", { name: "Empieza gratis" }).click();
  await verVideoYContinuar(page);
  await page.waitForURL(/app\.clinera\.io\/auth\/register/);
  expect(new URL(page.url()).searchParams.get("plan")).toBe("gratis");

  await page.goto("/kimi-gratis", { waitUntil: "domcontentloaded" });
  const modal = page.locator("[data-cuenta]");
  await page.locator("#comenzar").getByRole("link", { name: "Solicita asistencia" }).click();
  await expect(modal).toBeVisible();
  await modal.locator("[data-asistencia-enviar]").click();
  await expect(modal.locator("[data-cuenta-error]")).toBeVisible();
  // Celular chileno: 9 dígitos que empiezan con 9; lo que sobra se recorta al escribir.
  const cel = modal.locator("input[name=celular]");
  await cel.fill("+56 9 6503 1219");
  await expect(cel).toHaveValue("965031219");
});

// Ricardo, 9-nov-2026: demo viva del inicio. El doctor escribe su clínica y ve a la IA atender con ese nombre.
test("/prueba-gratis: la demo viva personaliza el chat y deja el nombre en el formulario", async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/prueba-gratis", { waitUntil: "domcontentloaded" });
  const demo = page.locator("[data-demo-viva]");
  await expect(demo.locator("[data-demo-fin]")).toBeHidden();
  await demo.locator("summary").click();
  await demo.locator("#demo-clinica").fill("Clínica <b>Navia</b>");
  await demo.locator("select").selectOption("dental");
  await demo.getByRole("button", { name: /Ver cómo atiende/ }).click();
  await expect(demo.locator("[data-demo-titulo]")).toHaveText("WhatsApp de Clínica <b>Navia</b>");
  await expect(demo.locator('[data-demo-m="p1"]')).toContainText("evaluación dental");
  await expect(demo.locator("[data-demo-fin]")).toBeVisible({ timeout: 8000 });
  // Nada tapa el botón final (la tarjeta flotante se esconde con la demo en pantalla).
  const boton = demo.locator("[data-demo-activar]");
  await boton.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  // 10-nov-2026: el botón va directo al registro de la plataforma, con la clínica escrita en la demo.
  await page.route("https://app.clinera.io/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "alta" }));
  await boton.click();
  await verVideoYContinuar(page);
  await page.waitForURL(/app\.clinera\.io\/auth\/register/);
  const alta = new URL(page.url());
  expect(alta.searchParams.get("clinica")).toBe("Clínica <b>Navia</b>");
  expect(alta.searchParams.get("plan")).toBe("gratis");
});

// Ricardo, 13-dic-2026: /contrata no vende una prueba de 7 días. /prueba-gratis y /kimi-gratis
// son el mismo archivo; /contrata-mx es otra copia y no entra en esta prueba.
test("/contrata no menciona una prueba de 7 días", async ({ page }) => {
  await page.goto("/contrata", { waitUntil: "domcontentloaded" });
  await expect(page.locator("main")).not.toContainText(/7 días|prueba gratis de 7|Prueba 7/i);
  const html = await page.content();
  expect(html).not.toMatch(/7 días|prueba gratis de 7|Prueba 7/i);
});

for (const width of [320, 390, 768, 1440]) {
  test(`/contrata: alta y navegación a ${width}px`, async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 800 });
    await page.route("https://app.clinera.io/**", route => route.fulfill({ status: 200, body: "ok" }));
    await page.goto("/contrata?utm_source=prueba&gbraid=abc", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#hero-cta .btn")).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".personalizar")).not.toHaveAttribute("open");
    await expect(page.locator("[data-salida]")).toHaveCount(0);
    await expect(page.locator("header .alta-nav")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.locator(".ver-planes").click();
    await expect(page.locator("#t-planes")).toBeInViewport();
    await page.goBack();
    await expect(page).toHaveURL(/gbraid=abc$/);
    await page.locator("header .alta-nav").click();
    await verVideoYContinuar(page);
    await page.waitForURL("https://app.clinera.io/auth/register**");
    const q = new URL(page.url()).searchParams;
    expect(q.get("plan")).toBe("gratis");
    expect(q.get("utm_source")).toBe("prueba");
    expect(q.get("gbraid")).toBe("abc");
  });
}
