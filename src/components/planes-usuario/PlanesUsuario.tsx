"use client";

import { useState } from "react";
import { CtaAsistencia, CtaRegistro } from "@/components/cta/CtaPar";
import {
  CLINICO_TODOS,
  CREDITOS_VERTEX,
  INCLUYE_TODOS,
  PLANES_USUARIO,
  UNIDAD_PRECIO,
  notaPrecio,
  precioPorProfesional,
  precioVisible,
  textoCta,
  textoExtraConversaciones,
  tituloSuma,
} from "@/content/planes-usuario";
import s from "./PlanesUsuario.module.css";

const AZUL = "#1E5BD8";

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={s.check}>
      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke={AZUL} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function PlanesUsuario() {
  const [anual, setAnual] = useState(true);
  const [profesionales, setProfesionales] = useState(5);
  const vertex = PLANES_USUARIO.find((p) => p.id === "vertex")!;
  const lux = PLANES_USUARIO.find((p) => p.id === "lux")!;
  const totalVertex = precioPorProfesional(vertex.mensualUsd!, anual) * profesionales;
  const totalLux = precioPorProfesional(lux.mensualUsd!, anual) * profesionales;

  return (
    <div className={s.page}>
      <header className={s.hero}>
        <p className={s.kicker}>PLANES · POR PROFESIONAL</p>
        <h1 className={s.titulo}>Paga por quien atiende. La recepción no paga.</h1>
        <p className={s.bajada}>
          Agenda, fichas clínicas y recetas en todos los planes, también en el Gratis. Pagas por cada profesional con
          agenda y lo agregas o quitas cuando quieras.
        </p>
        <div className={s.toggle} role="group" aria-label="Forma de pago" data-toggle-anual>
          <button type="button" aria-pressed={!anual} className={!anual ? s.on : ""} onClick={() => setAnual(false)}>
            Mensual
          </button>
          <button type="button" aria-pressed={anual} className={anual ? s.on : ""} onClick={() => setAnual(true)}>
            Anual <span className={s.ahorro}>−20%</span>
          </button>
        </div>
      </header>

      <section className={s.clinico} data-clinico-todos aria-labelledby="clinico-tit">
        <p className={s.clinicoKicker}>INCLUIDO EN TODOS LOS PLANES</p>
        <h2 id="clinico-tit" className={s.clinicoTit}>
          Todo lo clínico, <span className={s.grad}>desde el plan Gratis</span>
        </h2>
        <ul className={s.clinicoLista}>
          {CLINICO_TODOS.map((x) => (
            <li key={x}>
              <Check />
              {x}
            </li>
          ))}
        </ul>
        <ul className={s.incluyeLista} data-incluye-todos>
          {INCLUYE_TODOS.map((x) => (
            <li key={x}>
              <Check />
              {x}
            </li>
          ))}
        </ul>
      </section>

      <section className={s.grid} aria-label="Planes">
        {PLANES_USUARIO.map((p) => (
          <article key={p.id} data-plan-card={p.id} className={`${s.card} ${p.recomendado ? s.recomendado : ""}`}>
            <div className={s.cardHead}>
              <h2 className={s.nombre}>{p.nombre}</h2>
              {p.recomendado && <span className={s.badge}>Recomendado</span>}
            </div>
            <p className={s.cardBajada}>{p.bajada}</p>
            <div className={s.precio} data-precio>
              <span className={s.monto}>{precioVisible(p.mensualUsd, anual)}</span>
              {p.mensualUsd !== null && <span className={s.unidad}>{UNIDAD_PRECIO}</span>}
            </div>
            <p className={s.nota}>{notaPrecio(p.mensualUsd, anual)}</p>
            {p.cta === "registro" ? (
              <CtaRegistro tam="md" texto={textoCta(p)} style={{ width: "100%", justifyContent: "center" }} />
            ) : (
              <CtaAsistencia tam="md" style={{ width: "100%", justifyContent: "center" }} />
            )}
            <p className={s.sumaTit}>{tituloSuma(p.id)}</p>
            <ul className={s.lista}>
              {p.suma.map((x) => (
                <li key={x}>
                  <Check />
                  {x}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>


      <section className={s.calc} aria-labelledby="calc-tit" data-calculadora>
        <h2 id="calc-tit" className={s.secTit}>¿Cuánto pagaría tu clínica?</h2>
        <label className={s.calcLabel} htmlFor="calc-prof">
          Profesionales con agenda: <strong data-calc-n>{profesionales}</strong>
        </label>
        <input
          id="calc-prof"
          type="range"
          min={1}
          max={20}
          value={profesionales}
          onChange={(e) => setProfesionales(Number(e.target.value))}
          className={s.rango}
        />
        <div className={s.calcRes}>
          <div>
            <span className={s.calcPlan}>{lux.nombre}</span>
            <span className={s.calcMonto} data-calc-lux>US$ {totalLux}</span>
            <span className={s.unidad}>al mes</span>
          </div>
          <div>
            <span className={s.calcPlan}>{vertex.nombre}</span>
            <span className={s.calcMonto} data-calc-vertex>US$ {totalVertex}</span>
            <span className={s.unidad}>al mes</span>
          </div>
        </div>
        <p className={s.nota}>
          Recepción y administración no suman. Desde 15 profesionales conviene Clínicas grandes.
        </p>
      </section>

      <section className={s.faq} aria-labelledby="faq-tit">
        <h2 id="faq-tit" className={s.secTit}>Preguntas</h2>
        <dl>
          <dt>¿Quién cuenta como profesional?</dt>
          <dd>Quien tiene agenda propia y atiende pacientes. Recepción, administración y gerencia entran sin costo.</dd>
          <dt>¿Qué pasa si se acaban los créditos de IA?</dt>
          <dd>
            En Vertex cada profesional trae {CREDITOS_VERTEX.porProfesional.toLocaleString("es-CL")} créditos IA, unas{" "}
            {CREDITOS_VERTEX.conversacionesMin} a {CREDITOS_VERTEX.conversacionesMax} conversaciones. {textoExtraConversaciones()}
          </dd>
          <dt>¿Puedo cambiar de plan?</dt>
          <dd>Sí, cuando quieras. Si ya eres cliente, mantienes tu plan y tu precio.</dd>
        </dl>
      </section>
    </div>
  );
}
