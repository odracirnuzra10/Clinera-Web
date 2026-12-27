"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GRAD, Wordmark } from "./Brand";
import { CtaRegistro, CtaAsistencia } from "@/components/cta/CtaPar";
import "./Nav.css";

// Ricardo, 7-nov-2026: PMFC salió del menú (el sitio vende solo el software). Se deja para volver a usarlo.
const MENU_PMFC = false;

type NavV3Props = {
  /** Destino del botón principal. Sin esto: `/hablar-con-ventas` («Agendar reunión», Ricardo 20-oct-2026). */
  ctaHref?: string;
  ctaLabel?: string;
  /**
   * Enlace discreto «Hablar con ventas» (→ /hablar-con-ventas) junto al botón
   * principal. Apagado por defecto.
   */
  salesLink?: boolean;
  /** Portada (Ricardo, 24-dic-2026): una sola línea, menú junto al logo, «Iniciar sesión» y un solo botón. */
  simple?: boolean;
};

// Ricardo, 4-nov-2026: el menú lleva los dos CTA del sitio, «Contratar Hex · US$ 35/mes» (Payment
// Link de Stripe, degradado) y «Hablar con ventas» (/hablar-con-ventas, secundario). Se fue el atajo a la demo.
// Las props viejas (ctaHref, ctaLabel, salesLink) se aceptan y se ignoran: todas las páginas llevan el
// mismo par.
export default function NavV3({ simple = false }: NavV3Props) {
  const burger = useRef<HTMLButtonElement>(null);
  const barra = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  /** Ya pasó el botón del titular. */
  const [lejos, setLejos] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // El panel sigue en la página mientras se despide.
  const [panel, setPanel] = useState(false);
  if (mobileOpen && !panel) setPanel(true);
  // Página actual: el menú la marca (aria-current y subrayado en degradado). Un artículo del blog cuenta como «Blog».
  const ruta = usePathname() ?? "";
  const actual = (href: string) =>
    href === "/novedades"
      ? ruta.startsWith("/novedades") || ruta.startsWith("/blog")
      : ruta === href || ruta.startsWith(href + "/");
  const linkProps = (href: string) => ({
    href,
    className: "nav-v3-link",
    "aria-current": actual(href) ? ("page" as const) : undefined,
  });

  useEffect(() => {
    const h = () => { setScrolled(window.scrollY > 8); setLejos(window.scrollY > 440); };
    h();
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    // Se frena <html>, no <body>: con <body> en hidden el encabezado fijo se suelta y, a media página, el menú abría arriba, fuera de la vista.
    const raiz = document.documentElement;
    const previous = raiz.style.overflow;
    raiz.style.overflow = "hidden";
    const desktop = window.matchMedia("(min-width: 981px)");
    const close = () => setMobileOpen(false);
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        burger.current?.focus();
      }
    }
    function onTap(event: PointerEvent) {
      if (!barra.current?.contains(event.target as Node)) close();
    }
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onTap);
    return () => {
      raiz.style.overflow = previous;
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onTap);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (mobileOpen || !panel) return;
    const t = setTimeout(() => setPanel(false), 180);
    return () => clearTimeout(t);
  }, [mobileOpen, panel]);

  return (
    <header ref={barra} className="nav-v3" data-simple={simple || undefined} data-lejos={lejos || undefined} data-bajo={scrolled || mobileOpen || undefined}>
      {/* Top bar */}
      {!simple && <div style={{ borderBottom: "1px solid #F3F2F0", background: "#FAFAFA", padding: "0 40px" }} className="nav-v3-top-wrap">
        <div
          className="nav-v3-top"
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "6px 0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "Inter",
            fontSize: 13,
            color: "#6B7280",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span>La IA para clínicas estéticas en Chile, México y toda LATAM</span>
          </div>
          <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
            <Link href="/ayuda" style={{ color: "#6B7280", textDecoration: "none" }}>
              Ayuda y soporte
            </Link>
            <a
              href="https://app.clinera.io/"
              style={{ color: "#0A0A0A", textDecoration: "none", fontWeight: 500 }}
            >
              Iniciar sesión
            </a>
          </div>
        </div>
      </div>}

      {/* Main nav. Ricardo, 19-dic-2026: el contenido del menú mide lo mismo que el de las páginas y el pie
          (1200 px); antes eran 1040 px y en /planes el logo y los botones quedaban más adentro que las tarjetas. */}
      <div
        className="nav-v3-main"
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "14px 40px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Link href="/" style={{ textDecoration: "none" }} onClick={() => setMobileOpen(false)} aria-label="Clinera.io">
          <Wordmark size={22} />
        </Link>

        <nav
          className="nav-v3-links"
          style={{
            display: "flex",
            gap: 24,
            fontFamily: "Inter",
            fontSize: 15,
            fontWeight: 500,
            color: "#0A0A0A",
            ...(simple ? { marginLeft: 36, marginRight: "auto" } : {}),
          }}
        >
          {/* Ricardo, 7-nov-2026: el menú es Software · Planes · Blog. PMFC (artículo del blog) queda
              escondido, no borrado: MENU_PMFC = true lo vuelve a mostrar. */}
          <Link {...linkProps("/funciones")}>Software</Link>
          {MENU_PMFC ? (
          <Link
            href="/blog/metodologia-pmfc-rentabilidad-clinicas-esteticas"
            style={{
              background: GRAD,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              textDecoration: "none",
              fontWeight: 700,
            }}
          >
            PMFC
          </Link>
          ) : null}
          <Link {...linkProps("/planes")}>Planes</Link>
          <Link {...linkProps("/novedades")}>Blog</Link>
        </nav>

        <div className="nav-v3-actions" style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {simple ? (
            <a href="https://app.clinera.io/" className="nav-v3-link" style={{ fontFamily: "Inter", fontSize: 15, fontWeight: 500, padding: "10px 12px" }}>Iniciar sesión</a>
          ) : (
            <CtaAsistencia tam="sm" />
          )}
          <CtaRegistro tam="sm" texto={simple ? "Empieza gratis" : undefined} />
        </div>

        {/* Celular: sólo el principal, corto, junto al menú; los dos van dentro del menú. */}
        <div className="nav-v3-hex-movil">
          <CtaRegistro tam="sm" corto texto={simple ? "Empieza gratis" : undefined} style={{ padding: "8px 16px", minHeight: 44, fontSize: 14 }} />
        </div>

        <button
          type="button"
          className="nav-v3-burger"
          ref={burger}
          aria-expanded={mobileOpen}
          aria-controls={mobileOpen ? "menu-clinera" : undefined}
          aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setMobileOpen((v) => !v)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
          </svg>
        </button>
      </div>

      {/* Mobile drawer */}
      {panel && (
        <div className="nav-v3-mobile" id="menu-clinera" data-cierra={!mobileOpen || undefined} inert={!mobileOpen} onClick={(e) => { if ((e.target as Element).closest("a")) setMobileOpen(false); }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            <Link href="/funciones" onClick={() => setMobileOpen(false)} className="nav-v3-mobile-link" aria-current={actual("/funciones") ? "page" : undefined}>Software</Link>
            {MENU_PMFC ? <Link href="/blog/metodologia-pmfc-rentabilidad-clinicas-esteticas" onClick={() => setMobileOpen(false)} className="nav-v3-mobile-link" style={{ color: "#7C3AED" }}>PMFC</Link> : null}
            <Link href="/planes" onClick={() => setMobileOpen(false)} className="nav-v3-mobile-link" aria-current={actual("/planes") ? "page" : undefined}>Planes</Link>
            <Link href="/novedades" onClick={() => setMobileOpen(false)} className="nav-v3-mobile-link" aria-current={actual("/novedades") ? "page" : undefined}>Blog</Link>
            <Link href="/ayuda" onClick={() => setMobileOpen(false)} className="nav-v3-mobile-link-sub">Ayuda y soporte</Link>
            <a
              href="https://app.clinera.io/"
              onClick={() => setMobileOpen(false)}
              className="nav-v3-mobile-link-sub"
            >
              Iniciar sesión
            </a>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
            <CtaRegistro style={{ width: "100%" }} />
            <CtaAsistencia style={{ width: "100%" }} />
          </div>
        </div>
      )}
    </header>
  );
}
