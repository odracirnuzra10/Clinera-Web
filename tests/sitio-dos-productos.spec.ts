// Ricardo, 20-oct-2026: el sitio vende dos cosas, Vortex y el Ecosistema.
// Menú = Software + PMFC + Planes (21-oct); un solo CTA «Agendar reunión»; cifra «+1.500
// clínicas en 10 años»; sin integraciones con agendas de terceros; sin notas
// internas visibles; pie de página con los links legales bien rotulados.
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PLANES } from "../src/content/planes";
import { PLANES_FAQ } from "../src/content/planes-faq";
import { HOME_FAQ } from "../src/content/home-faq";

test.describe("sitio de dos productos", () => {
  // Ricardo, 7-nov-2026: Software · Planes · Blog (PMFC escondido; /ecosistema sigue).
  test("el menú es Software, Planes y Blog", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const links = page.locator("nav.nav-v3-links a");
    await expect(links).toHaveCount(3);
    await expect(links.nth(0)).toHaveText("Software");
    await expect(links.nth(0)).toHaveAttribute("href", "/funciones");
    await expect(links.nth(1)).toHaveText("Planes");
    await expect(links.nth(1)).toHaveAttribute("href", "/planes");
    await expect(links.nth(2)).toHaveText("Blog");
    await expect(links.nth(2)).toHaveAttribute("href", "/novedades");
    await expect(page.locator("header")).not.toContainText("Clinera O.S.");
  });

  // 27-dic-2026: un solo encabezado, el de la portada, y «Solicita asistencia» en el pie.
  test("todas las páginas llevan el encabezado de la portada", async ({ request }) => {
    for (const ruta of ["/", "/funciones", "/planes", "/migracion", "/demo", "/comparativas"]) {
      const html = await (await request.get(ruta)).text();
      const [cabeza, pie] = [html.match(/<header[\s\S]*?<\/header>/)![0], html.match(/<footer[\s\S]*?<\/footer>/)![0]];
      expect(cabeza, ruta).toContain("Empieza gratis");
      expect(cabeza, ruta).toContain("Iniciar sesión");
      expect(cabeza, ruta).not.toContain("Solicita asistencia");
      expect(pie, ruta).toContain("Solicita asistencia");
      expect(html, ruta).not.toContain("Regístrate gratis");
    }
  });

  test("Vortex incluye Clinera Intelligence, el agente interno", () => {
    const vortex = PLANES.find((p) => p.id === "vortex")!;
    expect(vortex.features.join(" ")).toContain("Clinera Intelligence");
    expect(HOME_FAQ.map((f) => f.q)).toContain("¿Qué es Clinera Intelligence?");
  });

  test("la publicidad se paga aparte y no quedan notas internas en /planes", async ({ page }) => {
    const pub = PLANES_FAQ.find((f) => /publicidad/i.test(f.q))!;
    expect(pub.a).toMatch(/^No\. La inversión en publicidad la paga la clínica aparte/);
    await page.goto("/planes", { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).not.toContainText("PENDIENTE");
  });

  test("/funciones le habla a clínicas estéticas y no promete integraciones con agendas de terceros", async ({ page }) => {
    await page.goto("/funciones", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText("clínica estética");
    await expect(page.locator("main")).not.toContainText(/AgendaPro, Medilink|Sincroniza con Google Calendar|LangChain/);
    await expect(page.locator("main")).toContainText("Clinera Intelligence");
  });

  test("/ecosistema ya no existe: redirige a /planes", async ({ page }) => {
    await page.goto("/ecosistema", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/planes/);
    await expect(page.locator("main")).not.toContainText("Ecosistema");
  });

  test("pie de página: links legales bien rotulados", () => {
    const f = readFileSync(join(process.cwd(), "src/components/brand-v3/Footer.tsx"), "utf8");
    expect(f).toContain('["Ley 21.719 de datos personales", "/seguridad"]');
    expect(f).toContain('["Ficha clínica y Ley 20.584", "/ley20584"]');
    expect(f).toContain("+1.500 clínicas en 10 años");
  });
});
