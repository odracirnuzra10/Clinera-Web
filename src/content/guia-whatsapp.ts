// /conectar-whatsapp: qué revisar en Meta antes de conectar el WhatsApp de la clínica (Ricardo, 25-dic-2026).
// Los nombres de menús y permisos son los del Servicio de ayuda de Meta para empresas, revisados el 25-dic-2026:
// facebook.com/business/help/2169003770027706 (agregar personas) y /442345745885606 (acceso total).
// Lo que Meta pide y contesta al conectar: developers.facebook.com › WhatsApp › Embedded Signup (default flow y errors).

export type Pantalla = "quien" | "revisa" | "pide" | "nuevo" | "listo" | "error";

export const QUIEN: { ir: Pantalla; titulo: string; texto: string }[] = [
  { ir: "revisa", titulo: "Yo", texto: "La página y el Instagram los manejo yo." },
  { ir: "pide", titulo: "Mi agencia u otra persona", texto: "Ellos tienen las claves o los permisos." },
  { ir: "revisa", titulo: "No lo sé", texto: "Lo vemos en la pantalla que viene." },
  { ir: "nuevo", titulo: "Nadie, no tengo página", texto: "Solo uso WhatsApp." },
];

export const REVISA = [
  { titulo: "Entra a business.facebook.com", texto: "Con el Facebook que vas a usar en Clinera." },
  { titulo: "Abre Configuración y luego Personas", texto: "¿No ves Personas? Puede que no tengas acceso total." },
  { titulo: "Busca tu nombre", texto: "Tiene que decir «acceso total»." },
] as const;

/** El mensaje que la clínica le manda a quien administra. Sin datos de nadie: el correo lo escribe ella. */
export const MENSAJE = `Hola, voy a conectar el WhatsApp de la clínica a Clinera y necesito acceso total al portafolio comercial de Meta.

Es en business.facebook.com › Configuración › Personas › Invitar a personas.

El correo de mi Facebook es: `;

export const LISTO = [
  { titulo: "Ten el celular de la clínica contigo", texto: "Con WhatsApp Business actualizado. Meta te pide confirmar ahí." },
  { titulo: "Entra a Clinera desde un computador", texto: "Configuración › Marketing › Integraciones." },
  { titulo: "Elige el portafolio de tu clínica", texto: "El mismo que revisaste recién, no uno nuevo." },
] as const;

export const LISTO_NUEVO = { titulo: "Crea el portafolio ahí mismo", texto: "Meta te pide el nombre de la clínica, tu correo, el país y tu sitio." } as const;

/** Lo que Meta contesta cuando no deja conectar. */
export const ERRORES = [
  { dice: "Necesitas acceso total al portafolio", haz: "Pídeselo a quien lo administra y vuelve a intentar." },
  { dice: "Ya está conectado a otro portafolio", haz: "Vuelve atrás y elige ese portafolio." },
  { dice: "El número está vinculado a una página", haz: "No borres nada. Escríbenos y lo vemos contigo." },
] as const;

/** El formulario de asistencia llega a Ricardo y se contesta por correo. */
export const AYUDA = "/crear-cuenta?asistencia=1";
