"use client";

import { usePathname } from "next/navigation";
import { llevaMarco } from "./rutas";

/** Marco lavanda del sitio. Va en el layout raíz: la hoja Marco.css hace el resto. */
export default function Marco() {
  return llevaMarco(usePathname() ?? "/") ? <div className="marco" aria-hidden="true" /> : null;
}
