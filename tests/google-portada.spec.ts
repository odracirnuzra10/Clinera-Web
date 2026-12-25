import { expect, test } from "@playwright/test";

// Ricardo, 24-dic-2026: los anuncios de Google que apuntan a /prueba-gratis abren la portada, sin perder el clic.
test("/prueba-gratis: desde Google va a la portada con la query completa", async ({ request }) => {
  for (const q of [
    "gclid=abc&utm_campaign=marca",
    "gbraid=abc",
    "wbraid=abc",
    "gad_source=1&gad_campaignid=2",
    "utm_source=google&utm_medium=cpc&utm_term=clinera",
  ]) {
    const r = await request.get(`/prueba-gratis?${q}`, { maxRedirects: 0 });
    expect(r.status(), q).toBe(307);
    const destino = new URL(r.headers()["location"], "https://www.clinera.io");
    expect(destino.pathname, q).toBe("/");
    expect([...destino.searchParams].sort(), q).toEqual([...new URLSearchParams(q)].sort());
  }
});

test("/prueba-gratis: sin marcas de Google sigue la landing", async ({ request }) => {
  for (const q of ["", "?utm_source=instagram", "?utm_source=meta&fbclid=abc", "?utm_source=googlemaps"]) {
    const r = await request.get(`/prueba-gratis${q}`, { maxRedirects: 0 });
    expect(r.status(), q || "a secas").toBe(200);
  }
});
