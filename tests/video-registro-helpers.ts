import { expect, type Page } from "@playwright/test";

// Ricardo, 19-dic-2026: todo registro gratis pasa por el video de 30 s (RegistroModal y public/js/video-registro.js).
// Reproduce el video entero y pulsa «Crear mi cuenta gratis».
export async function verVideoYContinuar(page: Page) {
  const demo = page.locator("[data-tour-registro]");
  await expect(demo).toBeVisible();
  await expect(demo.getByRole("heading")).toHaveText("Mira este video y luego crea tu cuenta");
  const continuar = demo.locator("[data-continuar-alta]");
  await expect(continuar).toBeDisabled();
  await demo.locator("video").evaluate((v: HTMLVideoElement) => { v.muted = true; return v.play(); });
  await expect(continuar).toBeEnabled({ timeout: 60_000 });
  await continuar.click();
}
