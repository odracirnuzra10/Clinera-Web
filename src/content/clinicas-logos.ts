// Clínicas reales que operan con Clinera, con logo. Es la misma lista que
// /plataforma publica (`CLIENTS` en PlataformaLanding). La franja vieja del home
// («Hospital del Valle», «Dermaclinic»…) tenía nombres INVENTADOS: no vuelvas a
// esa lista. Para sumar una clínica, su logo va en `public/presentacion/clientes/`.
// `otra`: no es de estética. La portada muestra solo las de estética (Ricardo, 27-dic-2026); el resto del sitio, todas.
export const CLINICAS_LOGOS = [
  { src: "/presentacion/clientes/hebe.png", alt: "Método Hebe" },
  { src: "/presentacion/clientes/lumina.png", alt: "Protocolo Lumina" },
  { src: "/presentacion/clientes/andes.png", alt: "Andes Salud", otra: true },
  { src: "/presentacion/clientes/sanatorio.png", alt: "Sanatorio Alemán", otra: true },
  // Everest viene sobre un fondo azul sólido: `everest-mono.png` es el mismo logo sin el recuadro.
  { src: "/presentacion/clientes/everest-mono.png", alt: "Everest Clínicas Dentales", otra: true },
  { src: "/presentacion/clientes/sonrie.png", alt: "Sonríe", otra: true },
  { src: "/presentacion/clientes/destensa.jpg", alt: "Destensa Salud" },
  { src: "/presentacion/clientes/altacura.svg", alt: "Altacura" },
  { src: "/presentacion/clientes/denali.jpg", alt: "Denali Monterrey" },
  { src: "/presentacion/clientes/sajuria.svg", alt: "Dr. Marcelo Sajuria" },
] as const;

export const CLINICAS_LOGOS_TITULO = "Usado por clínicas líderes en Chile y LATAM";
