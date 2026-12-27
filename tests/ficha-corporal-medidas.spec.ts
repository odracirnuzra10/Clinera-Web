import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Las medidas corporales no vienen creadas: la clínica las agrega en su ficha personalizada.
test("el blog no promete medidas corporales ya creadas en la ficha corporal", () => {
  const post = readFileSync(join(process.cwd(), "src/content/posts/ficha-clinica-por-especialidad.mdx"), "utf8");
  const seccion = post.split("### Ficha corporal")[1].split("\n### ")[0];
  expect(seccion).not.toMatch(/Incluye (las )?medidas/);
  expect(seccion).toContain("medidas y perímetros: los creas tú en tu ficha personalizada");
});
