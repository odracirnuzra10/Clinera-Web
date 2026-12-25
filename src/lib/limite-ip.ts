// Tope de envíos por IP, en memoria y por instancia: defensa mínima contra floods, no es autenticación. Mismo patrón que /api/wizard.
export function limitePorIp(maximo: number, ventanaMs = 60_000) {
  const golpes = new Map<string, number[]>();
  return (h: Headers): boolean => {
    const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "desconocida";
    const ahora = Date.now();
    const previos = (golpes.get(ip) ?? []).filter((t) => ahora - t < ventanaMs);
    previos.push(ahora);
    golpes.set(ip, previos);
    if (golpes.size > 500) for (const [k, v] of golpes) if (v.every((t) => ahora - t >= ventanaMs)) golpes.delete(k);
    return previos.length > maximo;
  };
}
