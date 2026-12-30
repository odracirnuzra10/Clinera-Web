// Portada (Ricardo, 24-dic-2026): hero con un solo botón, el día de la clínica sobre su plano, preguntas, video,
// planes por profesional y cierre con el sitio web de la persona, que abre /crear-cuenta.
import { expect, test } from "@playwright/test";
import { FUNCIONES_ESTETICA } from "../src/content/funciones-estetica";
import { PARA_QUIEN, RECORRIDO } from "../src/content/portada";

test("conserva lo que posiciona: título, canonical, datos estructurados, encabezado y enlaces", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle("Clinera O.S. | Software para clínicas estéticas");
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https:\/\/www\.clinera\.io\/?$/);
  await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("La IA para clínicas estéticas.");
  await expect(page.locator("#faq")).toHaveCount(1);
  await expect(page.locator("footer")).toHaveCount(1);
  await expect(page.locator('main a[href="/planes"]').first()).toBeAttached();
  const logos = page.locator('[data-home2="marcas"]');
  await expect(logos.locator('img[alt="Método Hebe"]')).toBeAttached();
  await expect(page.locator("main")).toContainText(PARA_QUIEN);
  // La portada muestra solo clínicas de estética; las demás siguen en /planes y /plataforma.
  await expect(logos).not.toContainText(/Dental/);
  await expect(logos.locator('img[alt*="Dental"]')).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/precargad/i);
  await expect(page.locator("main")).not.toContainText(/7 días|Xcale|Flux|Vortex|AgendaPro|Reservo|Medilink/);
});

test("el hero tiene un solo botón, se ve sin bajar y no lleva la demo, que va en el registro", async ({ page }) => {
  for (const [width, height] of [[360, 640], [390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "load" });
    await expect(page.locator('[data-home2="hero"] a')).toHaveCount(1);
    await expect(page.locator("[data-home2-registro]")).toBeInViewport({ ratio: 1 });
    await expect(page.locator('[data-home2="hero"] video, [data-home2="demo-registro"]')).toHaveCount(0);
    // En el celular no hay hueco: se asoma lo que sigue.
    if (width === 390) await expect(page.locator("#po-como")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test("el video del día parte solo al llegar, sin sonido, con su versión para cada pantalla y su botón", async ({ page }) => {
  for (const [width, height, archivo] of [[390, 844, "dia-clinica-movil.mp4"], [1440, 900, "dia-clinica.mp4"]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "load" });
    const caja = page.locator("[data-video-dia]");
    const video = caja.locator("video");
    // No se pide hasta llegar: la portada no carga el video de quien no baja.
    await expect(video).not.toHaveAttribute("src", /./);
    await video.scrollIntoViewIfNeeded();
    await caja.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(video).toHaveAttribute("src", `/videos/${archivo}`);
    expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);
    await expect(caja.getByRole("button")).toBeInViewport();
    expect((await caja.getByRole("button").boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test("en computador, el recorrido muestra la pantalla de cada paso", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  const pasos = page.locator("#como .paso");
  await expect(pasos).toHaveCount(RECORRIDO.length);
  for (const [i, p] of RECORRIDO.entries()) {
    await pasos.nth(i).locator("h3").evaluate((el) => scrollBy(0, el.getBoundingClientRect().top - innerHeight * 0.45));
    await expect(page.locator("#como [data-escena][data-on]")).toHaveAttribute("data-escena", p.id);
  }
});

for (const width of [375, 390, 430, 440, 768]) {
  test(`a ${width}px ningún texto del recorrido pasa bajo el dibujo, en ningún punto ni con la barra del navegador abierta o escondida`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("#como [data-cuadro]")).toHaveCount(RECORRIDO.length);
    const { desde, hasta } = await page.locator("#como").evaluate((el) => ({ desde: el.getBoundingClientRect().top + scrollY - innerHeight, hasta: el.getBoundingClientRect().bottom + scrollY }));
    for (let y = desde, n = 0; y < hasta; y += 90, n += 1) {
      if (n % 6 === 0) await page.setViewportSize({ width, height: n % 12 ? 640 : 760 });
      const cruces = await page.evaluate((alto) => {
        scrollTo({ top: alto, behavior: "instant" });
        const cajas = (q: string) => [...document.querySelectorAll(`#como ${q}`)].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
        const dibujos = [...cajas("[data-cuadro]"), ...cajas("[class*=escena]")];
        return cajas(".paso > :is(h3, p, a)").filter((t) => dibujos.some((d) => t.left < d.right && d.left < t.right && t.top < d.bottom && d.top < t.bottom)).length;
      }, y);
      expect(cruces, `a ${y}px`).toBe(0);
    }
  });
}

test("los planes cambian entre anual y mensual", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const vertex = page.locator('#planes [data-plan-card="vertex"]');
  await expect(vertex).toContainText("US$ 23");
  await page.locator("#planes").getByRole("button", { name: "Mensual" }).click();
  await expect(vertex).toContainText("US$ 29");
});

test("el sitio escrito en el cierre llega al registro y se lee solo", async ({ page }) => {
  await page.route("**/api/leer-sitio", (r) => r.fulfill({ json: { ok: true, ficha: {
    nombre: { valor: "Clínica Aurora", pagina: "" }, categorias: [], tratamientos: [], sedes: [], equipo: [], whatsapp: true, paginas: [],
  } } }));
  await page.goto("/?utm_source=prueba", { waitUntil: "networkidle" });
  await page.locator("input[name=sitio]").fill("www.clinicaaurora.cl");
  await page.locator("input[name=sitio]").press("Enter");
  await page.waitForURL(/\/crear-cuenta\?/);
  expect(new URL(page.url()).searchParams.get("utm_source")).toBe("prueba");
  await expect(page.getByLabel("Nombre de la clínica")).toHaveValue("Clínica Aurora");
});

test("el encabezado llega armado sin esperar al JavaScript: en el celular no pinta el menú de computador", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto("/", { waitUntil: "load" });
  await expect(page.locator(".nav-v3-burger")).toBeVisible();
  await expect(page.locator(".nav-v3-links")).toBeHidden();
  expect((await page.locator("header.nav-v3").boundingBox())!.height).toBeLessThanOrEqual(66);
  await ctx.close();
});

test("en el celular el menú baja sobre la página sin empujarla, y se cierra con Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  const y = () => page.locator("h1").evaluate((e) => Math.round(e.getBoundingClientRect().top));
  const antes = await y();
  await page.getByRole("button", { name: "Abrir menú" }).click();
  await expect(page.locator("#menu-clinera")).toBeVisible();
  expect(await y()).toBe(antes);
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu-clinera")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Abrir menú" })).toBeFocused();
});

test("a media página el menú abre a la vista y la página no se mueve", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo({ top: 2400, behavior: "instant" }));
  const antes = await page.evaluate(() => Math.round(window.scrollY));
  await page.getByRole("button", { name: "Abrir menú" }).click();
  await expect(page.locator("#menu-clinera")).toBeInViewport();
  expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(antes);
});

test("en el celular el pie trae los grupos plegados, con sus enlaces en el HTML, y las preguntas ocupan el ancho", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  const planes = page.locator('footer a[href="/planes"]');
  await expect(planes).toBeAttached();
  await expect(planes).toBeHidden();
  await page.locator("footer").getByRole("button", { name: "Producto" }).click();
  await expect(planes).toBeVisible();
  expect((await page.locator("#faq button").first().boundingBox())!.width).toBeGreaterThanOrEqual(340);
});

test("en el celular el botón de la barra aparece cuando el del titular quedó atrás", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  const deLaBarra = page.locator(".nav-v3-hex-movil a");
  await expect(deLaBarra).toBeHidden();
  await page.evaluate(() => window.scrollTo({ top: 1200, behavior: "instant" }));
  await expect(deLaBarra).toBeVisible();
});

test("las funciones claves separan lo disponible de lo que viene, y la página va sin marco", async ({ page }) => {
  for (const ruta of ["/", "/funciones"]) {
    await page.goto(ruta, { waitUntil: "domcontentloaded" });
    const grupos = page.locator("[data-funciones-estetica] h3");
    await expect(grupos).toHaveText(["Disponible hoy", "Muy pronto"]);
    for (const lista of [true, false]) {
      const titulos = page.locator(`[data-funciones-estetica] ${lista ? ":not([data-pronto])" : "[data-pronto]"} > ul h4`);
      await expect(titulos).toHaveText(FUNCIONES_ESTETICA.filter((f) => f.lista === lista).map((f) => f.titulo));
    }
    await expect(page.locator("body > .marco")).toBeHidden();
  }
});
