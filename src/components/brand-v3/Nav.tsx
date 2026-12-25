"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GRAD, Wordmark } from "./Brand";
import { CtaRegistro, CtaAsistencia } from "@/components/cta/CtaPar";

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
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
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
    const h = () => setScrolled(window.scrollY > 8);
    h();
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const desktop = window.matchMedia("(min-width: 981px)");
    const close = () => setMobileOpen(false);
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        burger.current?.focus();
      }
    }
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "rgba(255,255,255,0.86)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid " + (scrolled ? "#EEECEA" : "transparent"),
        transition: "border-color .2s",
      }}
    >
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
            <span>Atendiendo clínicas en Chile, México y toda LATAM</span>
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
          <CtaRegistro tam="sm" corto texto={simple ? "Empieza gratis" : undefined} style={{ padding: "8px 14px", minHeight: 40, fontSize: 13.5 }} />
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
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {mobileOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="nav-v3-mobile" id="menu-clinera" onClick={(e) => { if ((e.target as Element).closest("a")) setMobileOpen(false); }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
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

      <style jsx>{`
        :global(.nav-v3-link) {
          position: relative;
          color: #374151;
          text-decoration: none;
          padding: 6px 0;
          transition: color 0.15s;
        }
        :global(.nav-v3-link:hover),
        :global(.nav-v3-link[aria-current="page"]) {
          color: #0a0a0a;
        }
        :global(.nav-v3-link[aria-current="page"])::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -2px;
          height: 2px;
          border-radius: 2px;
          background: linear-gradient(135deg, #3b82f6 0%, #7c3aed 50%, #d946ef 100%);
        }
        :global(.nav-v3-mobile-link[aria-current="page"]) {
          background: linear-gradient(135deg, #3b82f6 0%, #7c3aed 50%, #d946ef 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .nav-v3-hex-movil {
          display: none;
        }
        .nav-v3-burger {
          display: none;
          background: none;
          border: 0;
          padding: 6px;
          cursor: pointer;
        }
        .nav-v3-mobile {
          max-height: calc(100dvh - 72px);
          overflow-y: auto;
          box-sizing: border-box;
          padding: 20px 24px 28px;
          background: #fff;
          border-top: 1px solid #f0f0f0;
        }
        :global(.nav-v3-mobile-link) {
          padding: 13px 0;
          font-family: Inter, sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #0a0a0a;
          text-decoration: none;
          border-bottom: 1px solid #f3f2f0;
        }
        :global(.nav-v3-mobile-link-sub) {
          padding: 11px 0;
          font-family: Inter, sans-serif;
          font-size: 15px;
          font-weight: 500;
          color: #6b7280;
          text-decoration: none;
          border-bottom: 1px solid #f3f2f0;
        }
        @media (max-width: 980px) {
          :global(.nav-v3-top), :global(.nav-v3-top-wrap) { display: none !important; }
          :global(.nav-v3-links) { display: none !important; }
          :global(.nav-v3-actions) { display: none !important; }
          .nav-v3-burger { display: inline-flex; }
          .nav-v3-hex-movil { display: inline-flex; margin-left: auto; margin-right: 6px; }
          /* Con «Contratar Hex» en la barra, los 80 px de margen no dejaban espacio para el menú. */
          .nav-v3-main { padding-left: 16px !important; padding-right: 12px !important; }
        }
        @media (max-width: 370px) {
          .nav-v3-main { padding-inline: 8px !important; }
          .nav-v3-hex-movil :global(a) { font-size: 12px !important; padding-inline: 8px !important; }
        }
      `}</style>
    </header>
  );
}
