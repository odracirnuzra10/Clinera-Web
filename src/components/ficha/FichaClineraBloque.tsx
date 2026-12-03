import CtaPar from "@/components/cta/CtaPar";
import { GRAD } from "@/components/brand-v3/Brand";
import {
  FICHA_BAJADA,
  FICHA_PILARES,
  FICHA_TITULO,
  PREGUNTAS_PROVEEDOR,
} from "@/content/ficha-clinera";

// Bloque «Ficha clínica de Clinera» (Ricardo, 3-dic-2026). Contenido en src/content/ficha-clinera.ts.
// Fondo blanco, degradado de marca solo en el borde, el kicker y los números (nunca plano).
// `id` permite enlazarlo desde una tabla de contenido.

export default function FichaClineraBloque({
  id = "ficha-clinera",
  competidor,
  conPreguntas = true,
}: {
  id?: string;
  /** Si viene, la tabla dice «Pregúntale lo mismo a {competidor}». */
  competidor?: string;
  conPreguntas?: boolean;
}) {
  return (
    <section
      id={id}
      data-testid="ficha-clinera"
      aria-labelledby={`${id}-titulo`}
      style={{ padding: "48px 0", background: "#fff", scrollMarginTop: 80 }}
    >
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 24px" }}>
        <div
          style={{
            borderRadius: 20,
            padding: 2,
            background: GRAD,
          }}
        >
          <div style={{ borderRadius: 18, background: "#fff", padding: "32px clamp(20px, 4vw, 40px)" }}>
            <div
              style={{
                fontFamily: "var(--font-tech, ui-monospace, monospace)",
                fontSize: 12,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                fontWeight: 600,
                background: GRAD,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                marginBottom: 10,
              }}
            >
              Ficha clínica · seguridad de datos
            </div>
            <h2
              id={`${id}-titulo`}
              style={{ fontSize: "1.7rem", lineHeight: 1.2, margin: "0 0 12px", color: "#0A0A0A" }}
            >
              {FICHA_TITULO}
            </h2>
            <p style={{ fontSize: "1.05rem", lineHeight: 1.6, color: "#3F4555", margin: "0 0 24px", maxWidth: 760 }}>
              {FICHA_BAJADA}
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 16,
                marginBottom: conPreguntas ? 32 : 24,
              }}
            >
              {FICHA_PILARES.map((p, i) => (
                <div
                  key={p.titulo}
                  style={{ border: "1px solid #E6E8EE", borderRadius: 14, padding: 18, background: "#fff" }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-tech, ui-monospace, monospace)",
                      fontSize: 12,
                      fontWeight: 700,
                      background: GRAD,
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                      marginBottom: 6,
                    }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <h3 style={{ fontSize: "1rem", margin: "0 0 6px", color: "#0A0A0A" }}>{p.titulo}</h3>
                  <p style={{ fontSize: "0.92rem", lineHeight: 1.55, color: "#3F4555", margin: 0 }}>{p.cuerpo}</p>
                </div>
              ))}
            </div>

            {conPreguntas && (
              <>
                <h3 style={{ fontSize: "1.15rem", margin: "0 0 12px", color: "#0A0A0A" }}>
                  {competidor
                    ? `Cómo comparar la ficha clínica: pregúntale lo mismo a ${competidor}`
                    : "Cómo comparar software de ficha clínica: 5 preguntas para cualquier proveedor"}
                </h3>
                <div style={{ overflowX: "auto", marginBottom: 24 }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: "left", padding: "10px 12px", borderBottom: "1px solid #E6E8EE", color: "#0A0A0A" }}>
                          Pregunta
                        </th>
                        <th style={{ textAlign: "left", padding: "10px 12px", borderBottom: "1px solid #E6E8EE", color: "#0A0A0A" }}>
                          Clinera
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {PREGUNTAS_PROVEEDOR.map((r) => (
                        <tr key={r.pregunta}>
                          <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0F1F5", color: "#3F4555", verticalAlign: "top" }}>
                            {r.pregunta}
                          </td>
                          <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0F1F5", color: "#0A0A0A", verticalAlign: "top" }}>
                            {r.clinera}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            <CtaPar />
          </div>
        </div>
      </div>
    </section>
  );
}
