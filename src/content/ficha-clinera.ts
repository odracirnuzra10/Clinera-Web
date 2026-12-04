// ============================================================================
// Ficha clínica de Clinera: personalizable y protegida (Ricardo, 3-dic-2026)
// ----------------------------------------------------------------------------
// Fuente única del bloque «Ficha clínica de Clinera» que se muestra en
// /novedades/fichas-clinicas, en /comparativas y en cada comparativa directa.
//
// Ricardo pidió destacar: «100% personalizable, respaldada en google cloud y
// servidores fisicos en la octava region, cumplimos con la nueva norma de
// ciberseguridad, enfasis en seguridad de los datos».
//
// CLAIMS: los textos marcados `requiereAprobacion` los aprueba Ricardo antes del
// merge. «Servidores físicos en la Octava Región» y «nueva norma de
// ciberseguridad» NO estaban publicados en /seguridad (src/content/seguridad.ts,
// que exige evidencia por fila frente a la Ley 21.719). Si se aprueban, /seguridad
// y la lista de subencargados deben decir lo mismo.
//
// Lo demás (Google Cloud región Santiago, AES-256-GCM, llave por clínica,
// registro de acceso, respaldo continuo) ya está publicado en /seguridad y
// /ley20584.
//
// La comparación con la competencia es una lista de preguntas para hacerle a
// cualquier proveedor, con la respuesta de Clinera. No afirma nada de otros
// productos: no tenemos cómo verificarlo.
// ============================================================================

export type FichaPilar = {
  titulo: string;
  cuerpo: string;
  requiereAprobacion?: boolean;
};

export const FICHA_TITULO = "Ficha clínica de Clinera: a tu medida y protegida";

export const FICHA_BAJADA =
  "La ficha clínica electrónica de Clinera es 100% personalizable: campos, plantillas y consentimientos según tu especialidad. Tus fichas se respaldan en Google Cloud y en servidores físicos en la Octava Región de Chile, y cumplimos con la nueva Ley Marco de Ciberseguridad.";

export const FICHA_PILARES: readonly FichaPilar[] = [
  {
    titulo: "100% personalizable",
    cuerpo:
      "Armas la ficha con los campos, plantillas y consentimientos de tu especialidad: estética, dental, medicina general o la que sea. No dependes de un formato único.",
    requiereAprobacion: true,
  },
  {
    titulo: "Respaldada en Google Cloud y en la Octava Región",
    cuerpo:
      "Las fichas viven en Google Cloud, región Santiago de Chile, y se respaldan además en servidores físicos en la Octava Región. Los datos clínicos no salen de Chile.",
    requiereAprobacion: true,
  },
  {
    titulo: "Nueva norma de ciberseguridad",
    cuerpo:
      "Cumplimos con la Ley Marco de Ciberseguridad (Ley 21.663) y con la Ley 20.584 de derechos del paciente.",
    requiereAprobacion: true,
  },
  {
    titulo: "Cifrado y registro de acceso",
    cuerpo:
      "Cada ficha se cifra en reposo con AES-256-GCM y una llave por clínica, y cada apertura queda registrada: quién la vio y cuándo.",
  },
];

export type PreguntaProveedor = {
  pregunta: string;
  clinera: string;
  requiereAprobacion?: boolean;
};

/** Qué preguntarle a cualquier software de ficha clínica, con la respuesta de Clinera. */
export const PREGUNTAS_PROVEEDOR: readonly PreguntaProveedor[] = [
  {
    pregunta: "¿Puedo personalizar los campos y plantillas de la ficha sin pedírselo al proveedor?",
    clinera: "Sí. La ficha es 100% personalizable desde tu panel.",
    requiereAprobacion: true,
  },
  {
    pregunta: "¿Dónde se guardan y se respaldan las fichas?",
    clinera: "En Google Cloud, región Santiago, y en servidores físicos en la Octava Región. No salen de Chile.",
    requiereAprobacion: true,
  },
  {
    pregunta: "¿Cumple con la Ley 20.584 y con la nueva Ley Marco de Ciberseguridad?",
    clinera: "Sí, con ambas.",
    requiereAprobacion: true,
  },
  {
    pregunta: "¿Las fichas están cifradas y queda registro de quién las abre?",
    clinera: "Sí: cifrado AES-256-GCM con una llave por clínica y registro de cada acceso.",
  },
  {
    pregunta: "Si me cambio de software, ¿cuánto tiempo tengo para llevarme mis datos?",
    clinera: "60 días para exportar todo; después se eliminan, también de los respaldos.",
  },
];
