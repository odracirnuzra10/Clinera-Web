// /api/verificar-sitio: lógica pura de la verificación de sitios. Desde el 28-oct-2026 /hablar-con-ventas ya
// no pide web ni Instagram (Ricardo: la verificación es manual, la hace el closer), así que el
// formulario no la llama; la ruta y su lógica quedan para otros usos y se prueban acá.

import { expect, test } from "@playwright/test";
import { conPrefijo, esIpPrivada, extraerTexto, esEstacionado, restoSitio, normalizarSitio, pareceClinica, sinWww, sitioVacio } from "../src/lib/verificar-sitio";

test("normalizarSitio: dominios, redes sociales y basura", () => {
  expect(normalizarSitio("www.MetodoHebe.cl")).toEqual({ url: "https://www.metodohebe.cl", host: "www.metodohebe.cl" });
  expect(normalizarSitio("http://clinica.cl/inicio")).toEqual({ url: "https://clinica.cl/inicio", host: "clinica.cl" });
  for (const v of ["@miclinica", "instagram.com/hebe", "https://www.facebook.com/x", "linktr.ee/x", "wa.me/569", "google.com"]) {
    expect(normalizarSitio(v), v).toEqual({ motivo: "red_social" });
  }
  for (const v of ["", "abc", "no tengo", "localhost", "127.0.0.1", "http://clinica.cl:8080", "ftp://clinica.cl", "https://u:p@clinica.cl"]) {
    expect(normalizarSitio(v), v).toEqual({ motivo: "formato" });
  }
});

test("con el «www.» fijo se guarda bien lo que la persona escriba, pegue o repita", () => {
  const casos: [string, string][] = [
    ["clinica.cl", "www.clinica.cl"], ["www.clinica.cl", "www.clinica.cl"], ["https://clinica.cl", "www.clinica.cl"], ["https://www.clinica.cl/inicio", "www.clinica.cl/inicio"],
    [" http://clinica.cl ", "www.clinica.cl"], ["www.www.clinica.cl", "www.clinica.cl"], ["WWW.https://www.clinica.cl", "www.clinica.cl"], ["wwwclinica.cl", "www.wwwclinica.cl"],
    ["agenda.clinica.cl", "www.agenda.clinica.cl"], ["@miclinica", "@miclinica"], ["www.@miclinica", "@miclinica"], ["www.", "www."], ["", "www."],
  ];
  for (const [entra, sale] of casos) expect(conPrefijo(entra), entra).toBe(sale);
  // Al escribir letra por letra no desaparece nada antes de tiempo.
  for (const v of ["w", "ww", "www", "http", "https:/", "clinica."]) expect(restoSitio(v), v).toBe(v);
  for (const v of ["", " ", "www", "www.", " WWW. ", "https://", "https://www."]) expect(sitioVacio(v), v).toBe(true);
  for (const v of ["www.a", "clinica.cl", "https://www.clinica.cl"]) expect(sitioVacio(v), v).toBe(false);
  expect(normalizarSitio("www.instagram.com/hebe")).toEqual({ motivo: "red_social" });
  expect(normalizarSitio("www.")).toEqual({ motivo: "formato" });
});

test("si con «www.» no abre, se prueba sin él", () => {
  expect(sinWww("https://www.clinica.cl/inicio")).toBe("https://clinica.cl/inicio");
  expect(sinWww("https://www.agenda.clinica.cl")).toBe("https://agenda.clinica.cl");
  for (const v of ["https://clinica.cl", "https://www.cl", "https://agenda.www.cl"]) expect(sinWww(v), v).toBeNull();
});

test("esIpPrivada: el servidor no visita la red interna", () => {
  for (const ip of ["10.0.0.1", "127.0.0.1", "169.254.169.254", "172.16.5.4", "192.168.1.1", "100.64.0.1", "::1", "fd00::1", "::ffff:10.1.1.1", "0.0.0.0"]) {
    expect(esIpPrivada(ip), ip).toBe(true);
  }
  for (const ip of ["8.8.8.8", "190.98.200.1", "2606:4700::1111"]) expect(esIpPrivada(ip), ip).toBe(false);
});

test("extraerTexto, dominio en venta y heurística de clínica", () => {
  const html = `<html><head><title>Clínica Vela</title><meta name="description" content="Tratamientos faciales"><script>var x=1</script></head>
    <body><h1>Medicina estética</h1><p>Agenda tu consulta con nuestra doctora.</p><style>p{}</style></body></html>`;
  const t = extraerTexto(html);
  expect(t).toContain("Clínica Vela");
  expect(t).toContain("Tratamientos faciales");
  expect(t).not.toContain("var x");
  expect(pareceClinica(t)).toBe(true);
  expect(pareceClinica("Ofertas en televisores y celulares, despacho gratis")).toBe(false);
  expect(esEstacionado("This domain is for sale! Buy this domain today")).toBe(true);
  expect(esEstacionado(t)).toBe(false);
});
