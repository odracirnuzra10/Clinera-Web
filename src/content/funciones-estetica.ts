// «Funciones claves para clínicas estéticas». La consumen la portada y /funciones.
// `lista: true` solo para lo que ya está en la app. Lo que no, lleva la etiqueta «Muy pronto», sin fecha.
// Al salir una función, cambia su `lista` y ajusta el texto a lo que hace de verdad.

export type FuncionEsteticaId = "sesiones" | "evolucion" | "ficha" | "consentimiento" | "facial" | "corporal" | "fotos" | "saldo";

export const FUNCIONES_ESTETICA: { id: FuncionEsteticaId; titulo: string; texto: string; lista: boolean }[] = [
  { id: "sesiones", titulo: "Sesiones", texto: "Cada cita dice en qué sesión va.", lista: true },
  { id: "facial", titulo: "Ficha facial", texto: "Marca las zonas del rostro y arma el plan.", lista: true },
  { id: "corporal", titulo: "Ficha corporal", texto: "Marca las zonas del cuerpo, de frente y de espalda.", lista: true },
  { id: "evolucion", titulo: "Evolución por sesión", texto: "Zona, producto y dosis, en su ficha.", lista: true },
  { id: "ficha", titulo: "Antecedentes", texto: "Fototipo, alergias y lo que se hizo antes.", lista: true },
  { id: "consentimiento", titulo: "Consentimientos", texto: "Uno por tratamiento, firmado con un enlace.", lista: true },
  { id: "fotos", titulo: "Comparar antes y después", texto: "Dos fotos en la misma pose, lado a lado.", lista: false },
  { id: "saldo", titulo: "Saldo de sesiones", texto: "Cuántas quedan y quién dejó de venir.", lista: false },
];
