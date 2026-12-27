"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Atajo fijo a la demo. No se muestra en /demo, que ya es esa página. */
export default function VerDemoFloat() {
  const pathname = usePathname();
  if (pathname === "/demo" || pathname?.startsWith("/demo/")) return null;
  // /go tiene su propio botón flotante de compra: no se apilan dos.
  if (pathname === "/go" || pathname?.startsWith("/go/")) return null;
  // /promo: la barra del descuento ocupa el borde de abajo.
  if (pathname === "/promo") return null;
  // Landing con el wizard arriba: el flotante taparía el formulario.
  if (pathname === "/oferta-clinicas-esteticas") return null;
  // /super-promo: una sola pantalla con el CTA a WhatsApp.
  if (pathname === "/super-promo") return null;
  // /contrata: landing corta con sus propios botones de alta.
  if (pathname === "/contrata" || pathname === "/prueba-gratis") return null;

  return (
    <>
      <Link href="/demo" className="ver-demo-float">
        <span className="ver-demo-float-cam" aria-hidden="true">
          <svg width="18" height="13" viewBox="0 0 24 17" fill="#fff">
            <path
              fillRule="evenodd"
              d="M4 0h16a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4zm6.1 4.4 6.4 4.1-6.4 4.1V4.4z"
            />
          </svg>
        </span>
        Ver demo
      </Link>
      <style>{`
        .ver-demo-float {
          position: fixed;
          z-index: 45;
          left: calc(16px + var(--marco, 0px));
          top: 50%;
          transform: translateY(-50%);
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px 8px 8px;
          background: #fff;
          color: #0a0a0a;
          border: 1px solid #e5e7eb;
          border-radius: 999px;
          box-shadow: 0 12px 32px rgba(15, 10, 30, 0.12);
          text-decoration: none;
          font-family: Inter, system-ui, sans-serif;
          font-size: 14px;
          font-weight: 600;
          line-height: 1;
        }
        .ver-demo-float-cam {
          width: 32px;
          height: 32px;
          border-radius: 999px;
          background: linear-gradient(135deg, #3b82f6 0%, #7c3aed 50%, #d946ef 100%);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: 0 0 32px;
        }
        @media (max-width: 768px) {
          .ver-demo-float {
            top: auto;
            bottom: 92px;
            left: 12px;
            transform: none;
          }
        }
      `}</style>
    </>
  );
}
