// Lectura del sitio de la clínica (paso 1 de /crear-cuenta): qué páginas se leen y que nada inventado llegue a pantalla.
import { expect, test } from "@playwright/test";
import { comprobar, enlazaWhatsapp, losQueAtienden, paginasParaLeer, proponerSinIa, sirve } from "../src/lib/ficha-clinica";
import { extraerTexto } from "../src/lib/verificar-sitio";

test("lee la portada más las páginas de tratamientos, equipo y sedes del mismo sitio", () => {
  const html = `<a href="/tratamientos/botox/">Botox</a><a href='/tratamientos'>Tratamientos</a><a href="https://clinica.cl/nuestro-equipo">Equipo</a>
    <a href="/contacto?x=1#mapa">Contacto</a><a href="/blog/tratamientos-de-moda">Blog</a><a href="/servicios.pdf">PDF</a>
    <a href="https://otro.cl/tratamientos">Otro</a><a href="http://clinica.cl:8080/servicios">Puerto</a><a href="javascript:void(0)">x</a>
    <a href="/servicios">Servicios</a><a href="/privacidad">Privacidad</a><a href="/">Inicio</a>`;
  const p = paginasParaLeer(html, "https://www.clinica.cl/");
  expect(p).toHaveLength(4);
  expect(p.slice(0, 3)).toEqual(["https://www.clinica.cl/tratamientos", "https://clinica.cl/nuestro-equipo", "https://www.clinica.cl/contacto"]);
  expect(p[3]).toBe("https://www.clinica.cl/servicios");
  expect(paginasParaLeer("<p>sin enlaces</p>", "https://clinica.cl")).toEqual([]);
});

test("descarta lo que la IA dijo y el sitio no dice, y guarda de qué página salió cada dato", () => {
  const leidas = [
    { url: "https://c.cl", texto: "Clínica Aurora. Depilación láser y limpieza facial. Av. Los Aromos 1420, Concepción" },
    { url: "https://c.cl/equipo", texto: "Dra. Carla Mendieta, Dr. Tomás Errázuriz" },
  ];
  const f = comprobar(
    {
      nombre: "clinica  AURORA",
      categorias: ["estetica", "veterinaria", "estetica"],
      tratamientos: ["Depilación Láser", "depilacion laser", "Rinoplastia", "Limpieza facial", "ia"],
      sedes: ["Av. Los Aromos 1420, Concepción"],
      equipo: ["Dra. Carla Mendieta", "Dra. Ana Inventada"],
    },
    leidas,
    true,
  );
  expect(f.nombre).toEqual({ valor: "clinica AURORA", pagina: "https://c.cl" });
  expect(f.categorias).toEqual(["estetica"]);
  expect(f.tratamientos.map((t) => t.valor)).toEqual(["Depilación Láser", "Limpieza facial"]);
  expect(f.equipo).toEqual([{ valor: "Dra. Carla Mendieta", pagina: "https://c.cl/equipo" }]);
  expect(sirve(f)).toBe(true);
  expect(sirve(comprobar({ nombre: "Otra", categorias: [], tratamientos: [], sedes: [], equipo: [] }, leidas, false))).toBe(false);
});

test("un dueño que no atiende no aparece como profesional; una fundadora que atiende sí", () => {
  const equipo = losQueAtienden([
    { nombre: "Tomás Errázuriz", rol: "Fundador y director", atiende: false },
    { nombre: "Dra. Carla Mendieta", rol: "Médica estética", atiende: true },
    { nombre: "Sofía Paredes", rol: "Fundadora, realiza los procedimientos", atiende: true },
  ]);
  expect(equipo).toEqual(["Dra. Carla Mendieta", "Sofía Paredes"]);
});

test("no corta palabras con tildes escritas como entidades y reconoce el enlace a WhatsApp", () => {
  expect(extraerTexto("<p>Depilaci&oacute;n l&#225;ser y a&ntilde;os &#xE9;</p>")).toContain("Depilación láser y años é");
  expect(enlazaWhatsapp('<a href="https://wa.me/56900000000">Escríbenos</a>')).toBe(true);
  expect(enlazaWhatsapp("<p>También por WhatsApp</p>")).toBe(false);
});

test("sin IA igual reconoce nombre, tratamientos, equipo y dirección, todo escrito en el sitio", () => {
  const html = `<head><title>KM Estética Profesional | Katherine Meza — Los Ángeles</title></head><body><h1>Medicina estética</h1>
    <p>KM Estética Profesional</p><ul><li>Toxina botulínica</li><li>Depilación láser diodo</li><li>Mesoterapia</li></ul>
    <p>Dr. Eugenio Castro atiende en Avenida Gabriela Mistral 269, Los Ángeles</p></body>`;
  const leidas = [{ url: "https://kmestetica.cl/", texto: extraerTexto(html, 12000) }];
  const f = comprobar(proponerSinIa(html, "www.kmestetica.cl", leidas), leidas, false);
  expect(f.nombre?.valor).toBe("KM Estética Profesional");
  expect(f.tratamientos.map((t) => t.valor)).toEqual(["Toxina botulínica", "Depilación láser diodo", "Mesoterapia"]);
  expect(f.equipo.map((t) => t.valor)).toEqual(["Dr. Eugenio Castro"]);
  expect(f.sedes.map((t) => t.valor)).toEqual(["Avenida Gabriela Mistral 269"]);
  const dos = [{ url: "https://l.cl/", texto: "Dr. Eugenio Castro Médico. Dr. Eugenio Castro, Dra. Ana Paz Cirujana Dentista. Peeling" }];
  expect(comprobar(proponerSinIa("", "l.cl", dos), dos, false).equipo.map((t) => t.valor)).toEqual(["Dr. Eugenio Castro", "Dra. Ana Paz"]);
  const vacio = [{ url: "https://x.cl/", texto: "Bienvenidos a nuestro sitio" }];
  expect(sirve(comprobar(proponerSinIa("<title>Inicio</title>", "x.cl", vacio), vacio, false))).toBe(false);
});
