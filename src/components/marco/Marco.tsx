"use client";

import { usePathname } from "next/navigation";
import { llevaMarco } from "./rutas";

/** Señala las páginas públicas para la hoja Marco.css: letra de los titulares y bandas lavanda. No se ve. */
export default function Marco() {
  return llevaMarco(usePathname() ?? "/") ? <div className="marco" aria-hidden="true" /> : null;
}
