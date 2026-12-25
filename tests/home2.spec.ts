// La portada actual se prueba en portada.spec.ts.
// Home (Ricardo, 26-oct-2026): el borrador /home2 pasó a ser `/`, con el degradé del hero
// anterior. /home2 muestra la vista previa /home-mix (19-nov-2026). Contenido en src/content/home2.ts.

import { expect, test } from "@playwright/test";

test("home: /home2 muestra la vista previa del home mezclado (19-nov-2026)", async ({ page }) => {
  await page.goto("/home2", { waitUntil: "domcontentloaded" });
  expect(new URL(page.url()).pathname).toBe("/home2");
  await expect(page.locator("h1")).toContainText("La nueva forma de");
  await expect(page.locator(".paso")).toHaveCount(7);
});

test("ecosistema: /ecosistema redirige a /planes y /funciones ya no nombra el Ecosistema", async ({ page }) => {
  await page.route(/connect\.facebook\.net|googletagmanager/, (route) => route.abort());
  await page.goto("/ecosistema", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/\/planes/);
  await page.goto("/funciones", { waitUntil: "domcontentloaded" });
  await expect(page.locator("main")).not.toContainText("Ecosistema");
});
