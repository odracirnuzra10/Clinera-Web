<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Mantén este archivo al día

Orden permanente de Ricardo (2026-08-19): **cuando aprendas algo significativo
trabajando en este repo, anótalo acá.** Significativo = lo que haría que el
próximo que abra el proyecto se equivoque si no lo sabe: una decisión de
negocio con un número detrás, un contrato entre sistemas, una trampa que ya
costó un error.

Dos reglas para que no se pudra:

1. **Punteros, no copias.** Las tablas y los valores viven en su fuente
   (`pricing.ts`, el README de `integrations/n8n/`, el código). Acá va qué
   existe, por qué, y dónde mirar. Duplicar tablas las desincroniza.
2. **El porqué antes que el qué.** El qué se lee del código; el porqué no.

# Regla permanente: testear UI/UX de todo (Ricardo, 2026-10-19)

**Siempre testea la UI/UX de todo lo que toques, sobre todo los formularios de
Método Hebe, Clinera y Protocolo Lumina.** No basta con que compile: completa el
flujo real (hasta el último paso) en escritorio y en varios móviles
(`tests/dispositivos-moviles.spec.ts` como base), y revisa que nada tape un botón,
que los campos midan 16 px o más (si no, iOS hace zoom) y que no se rompa el
scroll. Un formulario roto es un lead perdido. Lo que no se puede probar acá
(Safari real, teclado de iOS, navegador de Instagram) se dice explícitamente.

# Metodología PMFC en el sitio (Ricardo, 19-oct-2026)

El sitio se enfoca en **rentabilidad, propuesta de valor, margen y crecimiento**,
con Clinera como la herramienta que encaja en el ecosistema. PMFC = **P**ropuesta
de valor, **M**arketing, **F**ramework comercial, **C**linera, en ese orden: cada
pieza depende de la anterior. Dónde vive: artículo
`src/content/posts/metodologia-pmfc-rentabilidad-clinicas-esteticas.mdx`, sección
del home `src/components/pmfc/PmfcSection.tsx` (antes de «Marketing de performance»),
bajada del hero en `home-v3/sections.tsx`, `/planes` (`PmfcSection compacto`; Vortex = «la C de PMFC», Ecosistema = «PMFC completo», `PLANES_BAJADA`), el deck `/presentacion` (eyebrows y kickers de planes) y `public/llms.txt`.
El ejemplo 10 pacientes × US$ 1.000 vs 100 × US$ 100 es **ilustrativo** y se
rotula así. No publicar «software patentado» (afirmación legal sin confirmar). «+1.500 clínicas»
sí, desde el 20-oct-2026, con la forma «en los últimos 10 años» (ver «Sitio de dos productos»). Guardián: `tests/pmfc.spec.ts`.

# Sitio de dos productos: Vortex y Ecosistema (Ricardo, 20-oct-2026)

Clinera vende **dos cosas**: **Vortex** (el software, US$ 279) y el **Ecosistema**
(Vortex + marketing de performance, US$ 529). El sitio entero se ordena alrededor de eso:

- **Menú = Software (`/funciones`, la página de Vortex) · PMFC (`/ecosistema`, la metodología y el Ecosistema) · Planes (`/planes`)**, nada más (Ricardo, 21-oct-2026; antes era Software + Ecosistema).
  Prensa, Novedades y el resto viven en el pie de página y el blog. No reponer «Clinera O.S.»
  en el menú (su link apuntaba a `/#clinera-intelligence`, que ya no existía).
- **CTA único: «Agendar reunión»** (`CTA_VENTAS_LABEL`) → `/agenda`. Se acabaron «Agendar
  videollamada», «Hablar con ventas», «Agendar demo» y «Agendar demo de 30 min».
- **Nombres:** el cliente ve Vortex, Ecosistema y AURA. **Clinera Intelligence** es el agente
  interno de Vortex (cuánto vendiste, cómo va tu agenda): va en las features del plan Vortex.
  **Clinera O.S.** es todo el software de Clinera, pero por ahora **solo aparece en el blog** y en el
  JSON-LD (`PRODUCT_NAME`); en el texto visible del sitio dice Vortex (o «Clinera» en las landings
  de partners, que no nombran planes). La estrategia de corto y mediano plazo es vender el
  Ecosistema: el software solo todavía no compite contra AgendaPro por reconocimiento de marca.
- **Cifra pública: «+1.500 clínicas en los últimos 10 años»** (Ricardo: clínicas trabajadas con
  métricas en 10 años, Metricads incluido). Reemplaza «+52 clínicas activas», «+500 profesionales»
  y «9/10 países». El estudio de no-shows sobre 52 clínicas (abril 2026) es otra cosa y sigue.
- **La publicidad se paga aparte:** el servicio de marketing del Ecosistema no incluye la inversión
  en anuncios (FAQ de `/planes` y del home, hero de `/ecosistema`).
- **Sin integraciones con agendas de terceros** también en `/funciones` (decía «Sincroniza con
  Google Calendar, AgendaPro, Medilink»).
- **Home corto (de 11 bloques a 8; ~9.000 px en escritorio, antes ~14.000):** Hero · logos · las dos
  opciones · PMFC · demo · testimonios · preguntas · cierre «Hablemos de tu clínica». Marketing de
  performance vive en `/ecosistema`; la sección estética, en `/funciones`; la banda «Activa tu
  ecosistema» ya **no** va en el home (sigue en landings y blog); CNN, en `/plataforma` y `/prensa`.
- Pie de página: «Ley 21.719 de datos personales» → `/seguridad`; «Ficha clínica y Ley 20.584» →
  `/ley20584` (antes se leían cruzados).

Guardián: `tests/sitio-dos-productos.spec.ts`.

**Links de pago en `/planes` (Ricardo, 20-oct-2026).** Solo `/planes` (`PlanesVigentes conPago`) muestra,
bajo «Agendar reunión», el Payment Link de Stripe de cada plan (`pagoUrl` en `planes.ts`, mensual). El
home y las landings siguen sin compra. El enlace va pelado con `data-plan*` (ver «El clic a
`buy.stripe.com`») y `suppressHydrationWarning`, porque `Analytics.tsx` le reescribe el `href` antes de
hidratar. Si cambia el precio en Stripe, cambia `monthlyUsd` y el link a la vez.

**`/promo` (Ricardo, 21-oct-2026): herramienta de cierre.** Es `/planes` (mismo `PlanesV3`) con una barra fija
abajo: «Aprovecha nuestro descuento desde el X al Y». **Y = hoy en hora de Chile** (el día de la reunión es
siempre el último de una promo de 7 días) y X = Y − 7. La lógica es pura en
`src/components/promo/promo-rango.ts` y la barra se pinta solo en el cliente: si se generara en el build,
la fecha quedaría congelada. No se indexa (metadata, `robots-txt.ts`, fuera del sitemap) y esconde el
flotante «Ver demo» y el CTA móvil, que ocupan el mismo borde. Guardián: `tests/promo.spec.ts`.

**Aviso de Chat de los leads de Instant Form (20-oct-2026).** Del 25-sep al 20-oct el nodo «Notify Google
Chat» de Sub A (`YmauqyDqrZNKIYlg`) era un no-op (sala «Reuniones comerciales» retirada): los leads del
formulario de Meta entraban al CRM sin aviso (lo destapó David Rodríguez). Ahora cuelga de «Twenty -
Crear Lead» y publica en la misma sala que el Wizard, con encargado y links a Twenty y Baserow.
Aplicador: `integrations/n8n/aplicar_subA_aviso_chat.py` (copia la URL del webhook desde el Wizard; el
respaldo trae llaves: no commitearlo).

# `/oferta-clinicas-esteticas`: el Ecosistema a US$ 379 solo para esta landing (Ricardo, 22-oct-2026)

Landing de anuncios para dueños de clínicas estéticas: funciones de Clinera y cierre «Llévate el
software + marketing por US$ 379 al mes». **El precio público sigue en 529** (`planes.ts`, `/planes`):
por eso la página es `noindex`, va en `robots-txt.ts` y no entra al sitemap (no compite con
`/software-estetica`). Fuente única de la oferta: `src/content/oferta-estetica.ts`.

- **Sin menú; el formulario va en el hero (Ricardo, 22-oct):** el hero es el de siempre (texto a la
  izquierda) y a la derecha, en vez del carrusel, va `AgendaWizard` en modo `tarjeta` (sin panel de
  imágenes, sin alto de pantalla, sin `<main>` propio; `sourcePath=/oferta-clinicas-esteticas`,
  `oferta`): boleta a US$ 379 («Ahorras desde US$ 621»), datos y horario ahí mismo. No es el wizard a
  pantalla completa: ese primer intento (también del 22-oct) Ricardo lo rechazó. Los CTA de abajo suben
  a `#formulario`. `globals.css` le pone 112 px arriba a toda primera sección para el menú fijo: el
  CSS de la landing lo anula. Tampoco van el flotante «Ver demo» ni el CTA móvil.
- La oferta llega al CRM en `servicio_interes_label` («oferta US$ 379») para que el closer la vea.
  `/agenda?oferta=estetica379` hace lo mismo; cualquier otro valor se ignora.
- **WhatsApp en dos CTA (Ricardo, 22-oct):** hero y cierre de la oferta, verde de marca, a
  `wa.me/56985581524` (el número de ventas de `VentasLanding`) con el mensaje «Hola, vi su anuncio en
  Google Ads…» (`OFERTA_WHATSAPP` en `oferta-estetica.ts`). El texto es la atribución: WhatsApp no
  conserva la URL ni el gclid. En celular el «Ver qué incluye» se esconde y queda solo el WhatsApp.
- Sin link de pago: el 379 se cierra en la reunión. La inversión en anuncios se paga aparte.
- Guardián: `tests/oferta-clinicas-esteticas.spec.ts`.

# `/super-promo`: Software + Marketing a US$ 279 por 6 meses (Ricardo, 23-oct-2026)

Destino de la difusión de WhatsApp y del correo a los leads MQL/SQL (enviado por Postmark desde
el repo `baserow`, `tools/promo-279-postmark/`). Una sola pantalla: boleta del ahorro, qué incluye y
dos CTA a WhatsApp de ventas (+56 9 8558 1524). Fuente: `src/content/super-promo.ts`.

- **El precio público sigue en 529** (`planes.ts`): la página es `noindex`, va en `robots-txt.ts`
  y no entra al sitemap. Después de los 6 meses rige el precio normal (lo dice la letra chica).
- **Termina el 31-oct-2026 23:59 hora de Chile.** La cuenta regresiva se calcula en el navegador
  (`useSyncExternalStore`); pasada la fecha, la página dice que terminó y el botón sigue a ventas.
- Sin menú, sin flotante «Ver demo» ni CTA móvil. No promete conexión con agendas de terceros.
- Guardián: `tests/super-promo.spec.ts`.

# Publicar en producción: Vercel tarda ~13 min en reaccionar a un merge (21-oct-2026)

**No es que el sitio no se haya publicado ni que algo esté roto: espera.** Medido el 21-oct con tres
merges seguidos: Vercel creó la publicación de producción **13 min 22 s, 14 min 26 s y ~15 min** después
de que el commit llegó a `main`. Construir toma ~40 s y entra a la cola en 1 s; en las **ramas** de trabajo
la publicación de vista previa arranca a 1 s del push. O sea: la integración funciona, el aviso de «entró a
`main`» es lo lento. La causa exacta no está confirmada (el repo no tiene automatizaciones de publicación y
el proyecto no tiene filtro de build; sospecha: el aviso de GitHub cuando el merge se hace por API).

- **Hay dos proyectos de Vercel** por el mismo repo: `clinera-website` (el de clinera.io; production alias
  `clinera.io` / `www.clinera.io`) y `clinera-web-preview`. Cada push genera dos publicaciones.
- **Cómo mirar sin adivinar:** `GET api.vercel.com/v6/deployments?target=production` y buscar el SHA del merge
  (`meta.githubCommitSha`); `state: READY` = publicado. No uses `curl` al HTML para páginas que se dibujan en el
  cliente: `/promo` pinta su barra solo en el navegador, así que el HTML nunca la contiene; verifícala con un navegador.
- **Qué hacer mientras tanto:** esperar. Si hace falta adelantarlo, se puede pedir a Vercel un despliegue del SHA
  ya mergeado, pero eso es una acción sobre producción: se confirma con Ricardo.
- No avisar al equipo de un link nuevo hasta que responda 200 en producción (el 21-oct `/promo` dio 404 los
  ~15 min posteriores al merge).

# Economía de Clinera: créditos, costos y precios

Antes de tocar cualquier número de precio, crédito, consumo o equivalencia en
el sitio, lee esta sección completa. Los números están entrelazados: cambiar
una tarifa sin recalcular las equivalencias deja el sitio contradiciéndose a
sí mismo, que es exactamente el estado del que se salió en agosto 2026.

## Fuente única de verdad

`src/content/pricing.ts` es la fuente canónica de precios de planes y add-ons.
Alimenta `/planes`, `/cotizacion` y **la generación de contratos firmados** en
`src/lib/firma/cotizacion.ts`. Un número mal puesto ahí sale en un contrato,
no solo en una landing.

Las tarifas de consumo por crédito viven duplicadas en las dos calculadoras
(`src/components/cro/ConsumptionCalculator.tsx` y
`src/components/planes-pro/ConsumoCalculator.tsx`). Si cambias una, cambia la
otra.

## Un solo modo de agendamiento: Agentic

Clinera opera **exclusivamente en modo Agentic** sobre **Kimi K2.6**. Los modos
Eficiente y Agentic Pro se eliminaron en agosto 2026 y no deben reaparecer en
copy, FAQs, comparativas ni contenido nuevo.

Clinera **no se integra con agendas de terceros** (Reservo, AgendaPro, Medilink,
Dentalink, Sacmed). Opera sobre su propia agenda, fichas clínicas y módulo de
pagos; la migración de datos se hace en el onboarding. Sí existen y se venden
Webhooks + API pública hacia n8n, Make y Zapier (Atlas y Summit) — esa
capacidad no debe confundirse con integración de agenda.

## La unidad: qué es un crédito

> **1.000 créditos = US$ 1 de costo de modelo.** Es decir, **1 crédito = US$ 0,001**.

El crédito es una envoltura del costo real en OpenRouter, no una unidad
arbitraria. La cadena completa es:

```
tokens  ->  US$ (tarifa del modelo en OpenRouter)  ->  créditos (x 1.000)
```

Dicho al revés, que es como se lee más rápido: **la bolsa de créditos de un plan
es su presupuesto de gasto en OpenRouter, en milésimas de dólar.** Los 28.000
créditos de Vortex son US$ 28 de consumo real; los 46.000 de Summit, US$ 46.

> [!IMPORTANT]
> Equivalencia **confirmada por Ricardo (agosto 2026)**. Es además la única
> escala que hace cuadrar tres cosas a la vez: la política interna de COGS
> 10–20%, los volúmenes de tokens medidos (16,1M tokens por clínica/mes) y los
> precios de plan publicados. La alternativa de 1 crédito = US$ 1 daría un COGS
> de 10.000% y es inviable — si alguien la propone, está mal.
> Si algún día cambia la escala, **hay que recalcular toda esta sección** y las
> dos calculadoras.

## Costo real del modelo (OpenRouter, verificado agosto 2026)

`moonshotai/kimi-k2.6`:

| Concepto | USD / 1M tokens |
|---|---|
| Input | 0,600 |
| Output | 3,410 |
| Cache read | 0,200 |

**Costo efectivo: US$ 0,727 / 1M tokens**, asumiendo 42,9% de cache hit (medido
en el panel de OpenRouter) y un mix agéntico de ~90% input / ~10% output. El
input pesa tanto porque en cada turno se reenvían system prompt, definiciones
de tools e historial.

A esa tarifa, **1 crédito ≈ 1.376 tokens**.

Referencia de otros modelos con el mismo método (para comparar, no en uso):
Gemini 2.5 Flash US$ 0,416/1M (1,00x) · Gemini 3 Flash US$ 0,576/1M (1,39x) ·
Kimi K2.6 US$ 0,727/1M (1,75x).

## Tarifario de cara al cliente

| Concepto | Créditos | Costo interno | ≈ tokens Kimi |
|---|---|---|---|
| Conversación que **no** termina en cita | 30 | US$ 0,030 | 41.265 |
| Conversación que agenda, reagenda o cancela | 195 | US$ 0,195 | 268.226 |
| Minuto de voz (CAMILA) | 25 | US$ 0,025 | 34.388 |
| Fiscalización de LIA | 0 | — | — |
| Informes de LIA | 4.000 / mes | US$ 4,000 | 5.502.063 |

La tarifa de texto fue 10 cr hasta agosto 2026; ese número era la tarifa del
modo Eficiente y quedó obsoleto al pasar todo por el modelo agéntico. **Si ves
"10 créditos por conversación" en algún lado, es residuo — corrígelo a 30.**

## Planes y margen

| Producto | Créditos | Precio | Venta / crédito | Costo | COGS | Margen | Markup |
|---|---|---|---|---|---|---|---|
| Vortex | 28.000 | US$ 279 | 0,00996 | US$ 28,00 | 10,0% | 90,0% | 9,96x |
| Atlas | 37.000 | US$ 379 | 0,01024 | US$ 37,00 | 9,8% | 90,2% | 10,24x |
| Summit | 46.000 | US$ 479 | 0,01041 | US$ 46,00 | 9,6% | 90,4% | 10,41x |
| Recarga | 5.000 | US$ 15 | 0,00300 | US$ 5,00 | **33,3%** | 66,7% | **3,00x** |

Equivalencias de consumo por plan (créditos ÷ tarifa, **siempre redondeando
hacia abajo**), que deben mantenerse sincronizadas en `pricing.ts`, las
calculadoras, `planes-faq.ts`, `/planes-pro` y `public/llms*.txt`:

| Plan | Conversaciones | Agendamientos |
|---|---|---|
| Vortex | ~933 | ~143 |
| Atlas | ~1.233 | ~189 |
| Summit | ~1.533 | ~235 |

La recarga rinde ~166 conversaciones o ~25 agendamientos.

El piso es obligatorio porque las calculadoras recomiendan plan con la regla
`bolsa ≥ créditos necesarios`: un número redondeado hacia arriba (p. ej. los
~190/~236 que se publicaron hasta agosto 2026) no cabe en la bolsa y hace que
la calculadora recomiende el plan siguiente al valor exacto prometido.

## Canales por plan (Ricardo, 2026-10-07)

**Vortex:** solo WhatsApp. **Atlas:** WhatsApp + Facebook + Instagram.
**Summit:** WhatsApp + Facebook + Instagram + llamadas con IA (CAMILA).
La voz es **exclusiva de Summit**; antes se publicaba "desde Atlas" y es residuo.
Fuente: `channels` en `pricing.ts`; los logos salen de
`src/components/pricing/PlanChannelLogos.tsx`. Si ves "CAMILA desde Atlas" en
copy, FAQ o `llms*.txt`, corrígelo.

## Política de COGS

El techo operativo interno es que **el costo de IA no supere el 10–20% del
valor del plan** (definido en el deck interno `/26mayo`, sección "Política de
límites"). Los tres planes cumplen holgadamente.

**La recarga de US$ 15 es la excepción y está fuera de política**: 33,3% de
COGS, más de 3x peor que los planes. Vende el crédito a US$ 0,003 cuando dentro
del plan vale US$ 0,010. Para alinearla al 10–20% el pack de 5.000 créditos
tendría que costar entre US$ 25 y US$ 50. Es una decisión comercial pendiente,
no un bug — pero si alguien pregunta por qué la recarga tiene mal margen, la
respuesta es esta.

## Implementación y estructura de pago

**La implementación se ELIMINÓ (Ricardo, 19-oct-2026): ya no se cobra, en ningún lado.** `SETUP_FEE_USD` en `pricing.ts` es
**0**: con eso el generador de cotizaciones y contratos (`src/lib/firma/cotizacion.ts`) no arma línea de setup, ni el PDF ni el
checkout de Stripe la muestran. Antes valía US$ 450 (y US$ 750 en una versión vieja: ambos son residuo; si reaparece una cifra de
implementación en cualquier copy, es un error). La web dice «Sin costo de implementación» y que el onboarding dedicado con un
ejecutivo humano va incluido. **Ojo:** el constructor externo `finanzas.oacg.cl/cotizacion` (desde el 20-oct-2026; antes `cotizacion.oacg.cl`, que ya no se usa; `/cotizacion` de este sitio redirige ahí con 307) no vive en este repo y puede seguir con su propia
línea de setup: revisarlo aparte.

**Actualizado 2026-09-26:** la web pública muestra **el anual primero** y el
mensual después. El anual es el default (20% OFF de catálogo, totales en
`pricing.ts`: 2.678 / 3.638 / 4.598). El semestral sigue fuera de la web, en
el constructor (`finanzas.oacg.cl/cotizacion`). La implementación se cobra igual en
las dos modalidades publicadas.

Así lo comunican las tarjetas de `<Pricing />` en home, `/planes` y `/planes-pro`:

- **Lo primero:** plan anual expresado como valor mensual (la cuota: 223 / 303 / 383), con el ahorro en una línea. El total del año no se imprime; sigue en `annualTotal` porque es lo que cobra Stripe. La tarjeta muestra un solo precio: el de la modalidad activa. Al pasar a mensual, desaparece el anual.
- **Cómo se paga el anual (26-sep):** 12 cuotas a precio de contado con Mercado Pago. El isotipo está en `public/brand/mercadopago.svg` y el texto en `MercadoPagoCuotas` y en la diapo `#planes`. No es un recargo: el total de las cuotas es el precio de contado del año.
- **Primer cobro:** el año (si es anual) o el primer mes (si es mensual). Sin implementación.
- El switch dólar / peso mexicano no compite con esa elección: va a la derecha, chico, con las banderas de Estados Unidos y México (`PriceModalitySwitch`).

`setupFeeFor(billing)` / `includesFreeSetup(billing)` devuelven 0 / true.

**Monedas en la web (2026-09-27):** no se menciona el IVA. El servicio no lo
cobra y la nota «no incluye IVA» hacía pensar que el impuesto venía aparte.
El catálogo vive en USD. El switch tiene **2 opciones** — **Dólar** (default)
y **Peso mexicano**. MXN usa un FX **congelado** en `src/content/pricing.ts`:
`USD_TO_MXN = 16.95`, fecha `FX_LOCKED_ON`. No live-update. Redondeo de
pantalla: MXN a la decena. No hay peso chileno. Control: `PriceModalitySwitch`.
Guardián: `tests/price-modality.spec.ts`.

**Discurso de cierre (sep 2026, actualizado el 26 y el 19-oct):** deck interno
`public/presentacion-nuevo-discurso.html` (`/nuevodiscurso`). La web ofrece
el anual primero (20% OFF publicado) y el mensual después. El semestral sigue
solo en el constructor. Desde el 19-oct ya no hay implementación que regalar: la palanca de cierre sobre la implementación se sacó del deck. Hasta 200 clientes.
Guardián: `tests/nuevo-discurso.spec.ts`.


**Descuento en monto fijo en cotizaciones (Ricardo, 19-oct-2026).** Además del porcentaje, el snapshot de `construirCotizacion` (`src/lib/firma/cotizacion.ts`) acepta `descuentosUsd` ({plan, users, credits, setup, global}) en **USD enteros por período**: se restan de la línea después del porcentaje (`lineaConDescuento`), `global` resta del total recurrente, nunca baja de 0 y no admite decimales ni negativos. El PDF lo muestra en la columna DESC. y Stripe lo recibe dentro del cupón por `descuentoRecurrente`. **La interfaz del cotizador (`finanzas.oacg.cl/cotizacion`) no vive en este repo:** hay que agregarle los campos que envíen `descuentosUsd`. Guardián: `tests/cotizacion-descuento-monto.spec.ts`.

**Conversaciones con IA aproximadas por plan:** `conversacionesAprox` / `agendamientosAprox` en `planes.ts` (28.000 créditos = ~933 conversaciones o ~143 agendamientos; siempre hacia abajo). Están escritas a mano en la presentación y en `llms*.txt`.

## `/ventas2026`: reunión interna de la campaña MQL

Deck interno (sep 2026) para el equipo comercial. Archivo
`public/presentacion-campana-mql.html`, URL corta `/ventas2026`. **Interno:**
`noindex`, `Disallow` en robots, fuera del sitemap y del menú. No es el deck
de ventas al dueño (`/presentacion`).

La campaña aprende **solo de MQL**. Camino obligatorio: Nuevo → MQL → SQL.
Nunca Nuevo → SQL: ese salto se ve eficiente y no enseña nada. Guardián:
`tests/ventas2026.spec.ts`.
## Modelo de venta en dos reuniones

Deck interno del equipo comercial: `public/presentacion-venta-2-reuniones.html`
(`/nueva-reunion`). No es el deck de ventas al dueño. Titulares grandes,
sin texto chico: se proyecta, no se lee. La URL corta es la que se le
manda al equipo.

El modelo viejo tiraba todo el software en una sola reunión y quemaba el
interés. El nuevo divide: **R1** es la reunión inicial de exploración
(2–3 funciones del dolor); **R2** es la reunión de cierre, idealmente con
el gerente de operaciones. El precio exacto **nunca** sale en R1 — solo el
rango Vortex–Summit (USD 279–479/mes, `pricing.ts`); la implementación se
detalla en R2.

**Por defecto todos van a dos reuniones.** Una sola solo si el cliente lo
pide expresamente. No se recorta por sucursal, ticket ni lead caliente:
esa excepción vieja hacía que se saltara la exploración. Guardián:
`tests/presentacion-venta-2-reuniones.spec.ts`.

## Programa partner: `/partners` (antes `/agencias`)

La URL pública del programa es **`/partners`**. `/agencias` redirige permanente
(308) ahí — no reabrir esa ruta ni volver a publicar el 15% de "descuento
permanente" de agencias: ese modelo se reemplazó en agosto 2026.

Números y copy viven en `src/content/partners-program.ts` El CTA «Aplicar al programa» ancla a `/partners#aplicar`: formulario de nombre + celular (MX/PE/CL/CO/UY/CR/PA) → `POST /api/partner-apply` → correo a Ricardo. (sep 2026): **bono
al cierre según modalidad** — US$ 150 mensual / US$ 400 anual (el anual sólo
via constructor de cotización, no en la web). **Sin pago mensual** al partner
(no hay comisión recurrente). **Sin descuento adicional** para la clínica referida.
Requisitos: perfil en redes orientado al trabajo; bio de Instagram con
`partner @clinera.io`; notebook o tablet para presentar en clínicas. Apoyo:
equipo comercial para cerrar + acceso al CRM. No confundir con el 15% permanente
de agencias (muerto) ni con el modelo viejo de US$ 150 fijo + 10% × 3 meses al
referido (retirado). La landing
(`src/app/partners/page.tsx` + `src/components/partners/PartnersLanding.tsx`)
los consume. El deck `public/presentacion-partners/index.html` no puede
importar TS: si cambian bonos, requisitos o apoyo, hay que tocar esas slides a
mano. `/presentacion-agencia` redirige a ese deck (el archivo viejo quedó
huérfano: no lo actualices pensando que es el vigente).

`public/reseller.html` es un "Programa Reseller" viejo y huérfano (50% de
comisión + 10% de descuento) que **no** está enlazado desde `/partners` ni
desde ningún componente en `src/` — no es el programa vigente, no lo revivas.

Las microlandings individuales (`/partner/{vanity}`, p.ej. `/partner/km`) son
otra cosa: páginas de referido, no el programa. Viven en `src/lib/partners.ts`
+ `src/components/partner/`. Ya **no** publican el 10% × 3 meses: el titular es
la recomendación del partner + CTA a reunión.

# Embudo de Meta Y Google Ads: qué evento vale cuánto, y dónde vive de verdad

> [!WARNING]
> **Leer solo este repo lleva a conclusiones falsas.** De los tres workflows
> que mandan conversiones al pixel `1104567405156111`, **dos no están
> versionados acá**. En agosto de 2026 se diseñó un cambio entero sobre la
> premisa —falsa— de que SQL+ no generaba ninguna señal, porque el repo no lo
> mostraba. Antes de tocar el embudo, mira la instancia de n8n.
>
> Handoff para auditar el embudo del **2026-09-10** (sin PQL; Nuevo $0;
> MQL $10 cuando el closer verifica que es real; campañas deben optimizar
> `MQL`, no `SQL`): `docs/handoff-embudo-etapas-2026-09-10.md`.
> Fiscalización de ese handoff (D1–D8 y D10 OK; D9 resuelto por Graph API
> el 10-sep 18:48Z): `docs/fiscalizacion-embudo-etapas-2026-09-10.md`.
> Handoff para fiscalizar el bloque de la tarde del 10-sep (relleno de
> etapas en W1, evento MQL en Ads, aviso al equipo):
> `docs/handoff-fiscalizacion-embudo-2026-09-10-tarde.md`.
> Auditoría del **2026-09-09** (Conversion Leads, W1 cruzado, BM del pixel):
> `docs/auditoria-meta-eventos-2026-09-09.md`. Handoff para auditar si
> el PUT y el repo quedaron bien:
> `docs/handoff-auditoria-embudo-meta-2026-09-09.md`. Handoff para
> fiscalizar el bloque de la tarde (aplicaciones a n8n, Twenty, prueba
> funcional, cronología con el incidente de las 19:48Z):
> `docs/handoff-fiscalizacion-embudo-meta-2026-09-09-tarde.md`. La del 26-ago quedó superada
> en §1, §3, §4 y §10-P1; se conserva como foto de ese día.
> **Ojo (22-oct-2026): el código VIVO de W1 no es el de este repo.** Desde
> el 16-oct vive en `baserow/sales/n8n/w1-mapear-etapa.js` y se aplica con
> `baserow/sales/n8n/aplicar_silenciar_nql_w1.py`. El vivo manda NEW como
> `Lead` US$ 1, omite NQL y NO rellena etapas. No correr
> `integrations/n8n/aplicar_w1_mapeo.py`: revertiría todo eso. Valores del
> 22-oct (en los dos archivos): SQL US$ 30 (= asistió a la reunión y califica, desde el 24-oct; el 22–23-oct era «agendó») y
> Purchase Vortex 279 · Ecosistema 379.
>
> Embudo CRM→CAPI: workflow `W1SybZZSEZqAItIt`. El mapeo canónico
> (Ricardo, 10-sep) vive en
> `integrations/n8n/crm-etapas-meta-capi.mapeo.js`: Nuevo $0 · MQL $10 ·
> SQL $30 (desde el 22-oct; antes $100) · Customer = valor del plan · NQL $0 (no responde).
> Sin PQL, SCREENING, NoContesta ni `Lead`. W1 se reaplicó el 2026-09-10.
> Formulario = `Nuevo` US$ 0. MQL US$ 10 = el closer verifica que es real.
> Las campañas activas deben optimizar el evento `MQL`, no `SQL`.
>
> **El MQL lo declara el closer** al verificar que el lead es real
> (paso anterior a SQL). Rellenar el formulario es `Nuevo` US$ 0, no MQL.
> W1 vivo (desde el 7-sep 21:17Z) cruzaba `PQL` → CAPI `MQL` US$ 10
> («no contesta»). El PUT del 09-sep ya no lo hace; el del 10-sep
> tampoco emite PQL. Las campañas activas deben optimizar el evento
> `MQL` (no `SQL`). Un pixel nuevo con el W1 viejo lo repite
> (`Obsoleto`, `Obsoleto2`).
>
> **Cambio 2026-10-16 (Ricardo):** el pixel del SITIO pasa a ser el dataset
> **«Clinera Software» `2251201709002818`** (BM Método Hebe; compartido con la
> cuenta publicitaria CLINERA.IO `806063489131174`). Fuente única en
> `src/lib/meta-pixel-id.ts`; las páginas de `public/` llevan el ID escrito. Lo
> que NO se movió porque no vive acá: el CAPI de n8n (W1 y `crm-sql-twenty`,
> hacia `1104567405156111`), el token CAPI de Vercel y el pixel del contenedor
> GTM. Si el sitio y el servidor apuntan a pixeles distintos, el `event_id` no
> deduplica. Lo que sigue describe el pixel anterior.
>
> **El pixel nuevo lo carga GTM, no el código (16-oct, Ricardo):** el contenedor
> `GTM-NXT8BGS9` trae la etiqueta de Meta Pixel (plantilla de Meta, dataset
> `2251201709002818`) que traduce eventos de GA4 a eventos de Meta (`purchase` →
> `Purchase`, `begin_checkout` → `InitiateCheckout`, `generate_lead` → `Lead`,
> `page_view` → `PageView`, `view_item` → `ViewContent`); lo que no está en el
> mapeo pasa con su nombre crudo como evento custom. `Analytics.tsx` ya NO inicia el
> pixel: dos cargadores contaban cada PageView doble. Consecuencias que no se ven
> leyendo el código: (1) GTM no carga en localhost ni en `*.vercel.app`, para no
> mandar tráfico de dev/preview a Meta; (2) los `fbq(...)` sueltos del código
> necesitan que GTM haya cargado: `trackPixel` espera hasta ~8 s; (3) el `event_id`
> de la etiqueta de GTM lo genera GTM y NO coincide con `purchase_{session_id}`:
> el `purchase` que `/go/exito` empuja al dataLayer puede contar doble con el
> `Purchase` del navegador y el del servidor. Revisar en Probar eventos tras la
> primera venta real.
>
> **El clic a `buy.stripe.com` lo cuenta SOLO `Analytics.tsx`.** Su listener global
> dispara `InitiateCheckout` (dataLayer y pixel) con `data-plan`, `data-plan-name` y
> `data-plan-value` del enlace, y arma el `client_reference_id` de 7 segmentos
> (gclid, GA, fbc, fbp, UA) que lee n8n. Un `onClick` propio en `/go` o `/planes2`
> contaba el clic doble (visto en Probar eventos el 16-oct) y, si navega a la URL
> original, se salta ese `client_reference_id`. Todo botón de compra nuevo:
> `<a href="https://buy.stripe.com/…" data-plan data-plan-name data-plan-value>` y nada más.
>
> **Stripe → Meta (16-oct):** `POST /api/stripe/meta-purchase` manda un `Purchase`
> al pixel nuevo cuando alguien se suscribe (`checkout.session.completed`). Es un
> webhook propio, aparte de los de n8n. Requiere secretos en Vercel y registrar el
> endpoint en Stripe: `docs/stripe-meta-purchase.md`. Su `event_id`
> (`purchase_{session_id}`) debe ser igual al del navegador en `/go/exito`.
>
> Pixel de producción anterior `1104567405156111` (`[2026] OACG TECH`) pertenece al
> BM **Método Hebe** `1162184321174513`, no a Metricads Marketing. La
> cuenta que gasta (`act_774716223970185`) sí es de Metricads. El dataset
> `Clinera.io` `1410371181304151` ya existe (0 eventos); no crear otro.
>
> Instant Form de Chile se activó el **26-ago noche**. Hasta entonces las
> campañas iban 100 % a `clinera.io/agenda`. La basura histórica (abandono
> en paso 2, `size_captured` sin contacto) es del wizard, no de Lead Ads.
>
> **Intake Instant Form:** el HUB `qOGjfU1AgubcOHvt` (`/webhook/meta-leadads`)
> enruta el page_id Clinera `697874326752777` a Sub A `YmauqyDqrZNKIYlg`.
> Ese sub crea contacto en Clinera (funnel 890), fila Baserow 152, negocio
> Twenty. El nodo `Meta CAPI - Lead` de Sub A se apagó el 2026-09-10:
> el alta emite `Nuevo` US$ 0 por W1, no `Lead` US$ 5. Spec:
> `baserow/openspec/changes/lanzamiento-instant-forms-embudo/`. En anuncios
> no prometer CAMILA/LIA. Graph del form en español usa `correo_electrónico`
> / `nombre_y_apellidos` / `número_de_teléfono` (no los nombres en inglés) —
> el mapeo vive en `baserow/sales/n8n/leadgen-preparar.js`.
>
> **Por qué el HUB está en 0 ejecuciones (2026-08-27):** no es n8n. Un `GET`
> pelado a `/webhook/meta-leadads` devuelve **403**, y eso se leyó como «n8n
> rebota a Meta» — falso, y costó medio día. Un GET sin `hub.verify_token` a un
> webhook de verificación de Meta *tiene* que dar 403; con el token bueno
> devuelve el challenge, y el POST (lo que Meta usa para entregar) siempre dio
> 200. El HUB está completo y no hay que tocarlo.
>
> **Y después falló un segundo diagnóstico, por la misma clase de error.**
> `GET /697874326752777/subscribed_apps` devolvió `{"data":[]}` y se concluyó
> «ningún app suscrito a la página». Falso: esa respuesta está **acotada al app
> dueño del token**, y se preguntó con el de un conector. Con un token del app
> de n8n (`1239051817789232`) las tres páginas —Clinera, Hebe y Lumina—
> aparecen suscritas con `leadgen`. Un `[]` de un token ajeno no es un
> diagnóstico; `verificar_hub_meta.py` ahora se niega a responder si el token
> no es del app auditado.
>
> **Lo que sigue roto (27-ago):** con la suscripción puesta y el webhook sano,
> Meta igual no entrega. De los 6 leads del día, los 6 llegaron al CRM porque
> se inyectaron a mano. El corte está en la otra mitad, la que
> `subscribed_apps` no ve: el **callback a nivel de app** (App Dashboard →
> Webhooks → objeto «Página»). Detalle en `baserow/sales/HANDOFF.md` §27.

| Evento | Cuándo | Valor | Dónde vive |
|---|---|---|---|
| `Nuevo` | rellenó el formulario (Instant Form o alta) | US$ 0 | W1 (`NEW`); Sub A ya no manda `Lead` |
| `MQL` | closer verifica que el lead es **real** (paso anterior a SQL) | US$ 10 | W1 si el stage es `MQL`. Campañas activas optimizan este evento |
| `SQL` | **asistió a la reunión y califica** (`MEETING`, lo marca el closer; Ricardo, 24-oct. Agendar —web, WhatsApp o una cita creada en Clinera— es `MQL`) | US$ 30 | W1 |
| `NQL` | closer → no responde | US$ 0 | W1 |
| `Purchase` | Customer | valor del plan | W1 (`planClinera`) |

> [!WARNING]
> **Las demos que Camila agenda por teléfono NO emitían MQL hasta el
> 2026-08-30.** Reservaban en **Cal.com**, cuyo webhook manda `Schedule` —que no
> es peldaño del embudo— y desde el 16-ago dejó de escribir en el CRM: el
> negocio se quedaba en `Nuevo`, sin fecha ni enlace. Hoy Camila entra por el
> mismo webhook que `/agenda` (`clinera-meet`) y emite el MQL como todos.
> Causa raíz con el log de n8n, contratos y el riesgo asumido:
> `baserow/sales/HANDOFF.md` §28 y `baserow/CLAUDE.md`, sección «Camila agenda
> en Google Calendar».

### CRM Twenty → Meta CAPI (workflow unificado, sep-2026)

Workflow vivo: **`W1SybZZSEZqAItIt`** (*Clinera \| Twenty etapas → Meta CAPI*;
activo desde el 2026-09-07 21:17Z; mapeo sin PQL aplicado el 2026-09-10),
webhook `POST …/webhook/crm-sql`, suscrito en Twenty a `*.*` (incluye
`opportunity.updated` sin filtro de stage). Los viejos `dhwqS9oW3qfvq6Y4`
(SQL) y `rWZDSfi8RJ780q76` (`SQL_Plus`) están **apagados**. `SQL_Plus`
ya no se emite.

**Campañas (10-sep, verificado por Marketing API vía MCP):** las tres del
7-sep (SQL 🇨🇱 `120247984833660218`, SQL 🇲🇽 `120247986964290218`,
Remarketing SQL `120247987023130218`) están **archivadas**: dos se borraron
el 09-sep 15:08 (-03) y la última el 10-sep 13:01 (-03). Las activas son
**MQL 🇨🇱 `120248035606070218`** y **MQL 🇲🇽 `120248035556840218`**
(creadas el 10-sep 12:59–13:00 -03, tres conjuntos cada una, `QUALITY_LEAD`
sobre el pixel `1104567405156111`, `promoted_object.custom_event_type:
OTHER`). El MCP de Meta **no devuelve** el nombre del evento custom; por
Graph API con token de usuario (`GET /act_774716223970185/adsets?fields=
promoted_object,attribution_spec`) los 6 conjuntos tienen
`custom_event_str: "MQL"`, `ads_signal_source_type: capi_crm`, `page_id
697874326752777` (verificado el 10-sep 18:48Z): optimizan el **evento `MQL`
del CRM**, no la custom conversion «MQL» `1562704878613075` (default 0,
filtro URL `clinera.io`, de las campañas pausadas) ni la custom «SQL»
`1389593139704601`. **Ventana de atribución: 1 día clic** en los 6: un MQL
que el closer declara después de ese día no se le atribuye a la campaña
(decisión pendiente de Ricardo: 7 días clic). Fiscalización:
`docs/fiscalizacion-embudo-etapas-2026-09-10.md`.

Mapeo canónico `stage` → evento CAPI → value USD (`currency: USD`).
Fuente: `integrations/n8n/crm-etapas-meta-capi.mapeo.js`. Aplicado al vivo
el 2026-09-11 (sin HOT). El cruce SCREENING↔PQL (H1) y la tabla Nuevo 0 / PQL 1 /
MQL 5 / SQL 10 / HOT 100 son históricos (09-sep). El 10-sep se borró
`PQL`. El 11-sep se retiró `HOT` (`PROPOSAL`): los SQL pasaron a MQL y
los HOT a SQL **antes** de quitar la opción. **Al editar opciones de un
SELECT en Twenty, conservá el `id` de cada opción:** el 09-sep 19:48Z se
perdió el id de `MQL` y 130 negocios cayeron a `NEW`. `MEETING` sigue
siendo el valor interno de SQL. `SQL_Plus` no se tocó (sigue sin emitir).
`NQL` = no responde, $0.

| stage | event_name | value | condición |
|---|---|---|---|
| `NEW` | `Nuevo` | 0 | rellenó el formulario; también si lo escribió n8n (`API`) |
| `MQL` | `MQL` | 10 | closer verifica que es real |
| `MEETING` | `SQL` | 30 | alias `SQL` — asistió y califica (24-oct) |
| `NQL` | `NQL` | 0 | no responde |
| `CUSTOMER` | `Purchase` | `planClinera`: VORTEX 279 / ECOSISTEMA 379 (22-oct); ATLAS 379 / SUMMIT 479 sólo negocios viejos; vacío → 279 | |
| `PQL` / `SCREENING` / `SQL_Plus` / `HOT` / `PROPOSAL` | — | — | no emiten |

`event_id` = `{opportunityId}_{stage}`. `user_data.lead_id` = `leadgenId` (entero,
sin hash) si existe. `action_source` = `system_generated`. Detalle:
`integrations/n8n/README.md` y `baserow/sales/etiqueta-hot-y-capi.md`.

**Un estado implica los anteriores (Ricardo, 10-sep): un lead en SQL fue MQL
sí o sí.** Las campañas optimizan `MQL`; si el closer pasa un negocio de
Nuevo a SQL sin pasar por MQL, Meta nunca recibe el MQL y ese lead no le
enseña nada a la campaña (la columna «Clientes potenciales cualificados»
cuenta los leads que llegan a la etapa optimizada). Por eso W1 **rellena la
escalera** `MQL < SQL < Purchase`: antes de mandar la etapa actual
emite, como ítems separados y un segundo aparte, las anteriores que no
consten en el ledger para ese negocio (a cualquier fecha, no solo 28 días).
`Nuevo` y `NQL` no son peldaños y no se rellenan. Los nodos de abajo no
cambian: «Confirmar y auditar» empareja por índice y escribe una entrada de
ledger por ítem. La regla operativa sigue siendo pasar por MQL en la UI: el
relleno cubre el salto en Meta, no el historial del CRM. **Aplicado al vivo
el 10-sep 18:50Z** con `aplicar_w1_mapeo.py --aplicar` (el simulacro dice
«Ya estaba aplicado»); la guarda del aplicador exige los literales
`payload: payload` y `ledgerKey: ledgerKey` en el archivo. Guardián: bloque
«Nuevo → SQL directo» de `tests/crm-etapas-meta-capi.spec.ts`.

**El jsCode de W1 tiene un contrato de salida con los nodos de abajo, y ya
se rompió una vez.** «Corresponde enviar?» lee `omitido`, «Enviar evento a
Meta CAPI» manda `JSON.stringify($json.payload)`, «Confirmar y auditar» lee
`ledgerKey` y escribe el ledger sólo si Meta confirma. El PUT del 09-sep
16:38Z pegó un jsCode que devolvía `ok` + `event_name` sin `payload` ni
`omitido`: las ejecuciones salían en verde en n8n, pero el HTTP fallaba con
«JSON Body is not valid JSON» y `events_received: 0`. W1 no mandó nada a
Meta hasta el arreglo (aplicado el 09-sep 19:44Z; prueba funcional
`Nuevo` 0 → `events_received: 1`). Verificar «aplicado» mirando
`events_received` en una ejecución real, no el nombre ni el `active`. El
bloque «nodo completo» de `tests/crm-etapas-meta-capi.spec.ts` corre el
jsCode entero con stubs. Segunda trampa del mismo workflow: el IF
«Corresponde enviar?» es v2 y con parámetros v1 no filtra nada
(`aplicar_w1_filtro.py`, H9).

**Desde el 2026-08-21, Google Ads recibe el mismo embudo** — no por CAPI,
sino porque los workflows de SQL/SQL+ marcan Baserow 152 y un feed en
`baserow` (`sales/n8n/gads-conversiones-sql-csv.js`) se lo sirve a Google
Ads Data Manager por HTTPS. Los montos canónicos vivos son Nuevo 0 /
MQL 10 / SQL 30 / NQL 0 (Meta; SQL era 100 hasta el 22-oct). El feed de GAds usa SQL 100 y `SQL+` 200
(sin cambio). `HOT` ya no se emite. Detalle en
`baserow/sales/HANDOFF.md`.

Ids, disparos y el detalle completo: `integrations/n8n/README.md`.

# tech.oacg.cl/movimiento: dónde se registra una venta de Stripe (y por qué puede no aparecer)

`/movimiento` de tech.oacg.cl **no vive en este repo**: es la tabla **940** de
Baserow (base 97) y el panel está en el repo `baserow` (`tech/index.html`,
`GMOV`). La fila la crea n8n, workflow **`7jgtp669q8pWJKm6`** («OACG TECH |
Suscripción (Stripe)», evento `customer.subscription.created`), que además
escribe Ventas (156) y Activación (957) y avisa por Telegram y Google Chat.
Export, jsCode canónicos y aplicador en vivo:
`baserow/n8n/suscripcion-stripe*.{json,js}` y
`baserow/scripts/aplicar_suscripcion_por_empresa_en_vivo.py`; el porqué en
`baserow/n8n/README.md`. Ni `/firma` ni nada de acá le avisa a ese tablero:
todo entra por el webhook de Stripe.

**Lo que costó una venta (ERNESTO, 9-sep-2026, Vortex 279 + Marketing 250 =
US$529):** con dos o más productos en una suscripción Stripe manda `plan: null`,
y el nodo de producto hacía `plan.product` → la ejecución moría antes de
escribir nada y sin aviso. Desde el 10-sep el workflow recorre todos los ítems
y Movimiento recibe **una fila por empresa** (`clinera` / `metricads`): un
cliente con Clinera + Marketing son dos clientes, uno por empresa (Ricardo).

Ojo con este repo: el checkout de `/firma` (`src/lib/firma/stripe.ts`) arma la
suscripción con `price_data` y **varias líneas** (plan + usuarios extra + packs),
o sea también multi-ítem. Sus nombres («Plan Summit · Clinera», «Usuario
adicional · Clinera», «Pack de créditos IA · Clinera») se clasifican Clinera por
nombre; si algún día se vende otra empresa por ahí, que el nombre diga
«Marketing»/«MetricAds» o que el producto lleve `metadata.empresa` en Stripe.

# `/reserva-tu-hora`: el destino del Instant Form, solo calendario

Creada el 27-ago-2026. Es la URL que el Instant Form de Meta abre sola al
enviarse (destino «Reservar cita» → enlace personalizado). **Antes apuntaba a
`/demo`, que es una página de video sin calendario**: el lead completaba el
formulario y no tenía dónde agendar — el embudo se cortaba ahí.

- **No duplica el calendario**: importa `StepClineraScheduler` de
  `VentasLanding.tsx`, igual que `/agenda`. Sus piezas internas (BackBtn,
  reparto determinista de profesional, doble hora local/Chile) no están
  exportadas; copiar el JSX sería mantener dos calendarios que se
  desincronizan.
- **Dos modos, y el segundo no es raro**: Meta no garantiza prellenar un enlace
  «Personalizado» (sí lo hace con Calendly/HubSpot). Con
  `?nombre=&email=&telefono=` va directo al calendario; sin ellos pide esos tres
  campos, que el webhook del turno necesita sí o sí.
- **`leadgen_id` decide si se da de alta el lead.** Con él, el lead YA existe
  (lo creó n8n al recibir el formulario) y esta página sólo agrega la reserva:
  volver a darlo de alta sería una segunda llamada de la IA al mismo teléfono.
  Sin él, la página lo crea. Ese id viaja en el payload hasta el campo
  `leadgenId` del negocio en Twenty, que es lo que habilita Conversion Leads.
- Al confirmar la hora sale el **`MQL` US$ 10**, el mismo que `/agenda`: el lead
  de formulario gana su MQL agendando, no por cambiar de etapa en el CRM.
- `noindex` en tres capas (metadata, `robots.ts`, fuera del sitemap): es un paso
  de un anuncio, no contenido, y no debe competir con `/agenda`.
- Para que la atribución no salga `organico`, la URL del anuncio debe llevar
  `?lead_source=meta-ads` — `clasificarLeadSource()` le da prioridad a la query,
  y un Instant Form no deja `fbclid`.
- **WhatsApp por país:** la validación vive en `src/lib/telefono.ts` (CL = 9
  dígitos `9XXXXXXXX`; MX/CO = 10; etc.). Si pegan `+56`/`56` se normaliza al
  local; el webhook recibe E.164. No reaplicar la regla de Chile a todos.
  El selector de `/reserva-tu-hora` (`RESERVA_PHONE_PREFIXES`) incluye
  Uruguay (+598), Estados Unidos y Puerto Rico. **US y PR comparten `+1`**:
  el `<option>` de PR usa `id: "PR"`; el webhook igual manda
  `celular_prefix: "+1"`. La regla de `+1` es NANP (10 dígitos, área 2–9);
  PR en el selector es más estricta (787/939). El API
  (`src/app/api/wizard/validation.ts`) acepta el NANP completo — si se deja
  el patrón viejo de solo 787/939, un lead de EE.UU. pasa el navegador y lo
  rechaza el servidor.

Guardián: `tests/reserva-tu-hora.spec.ts` + `tests/telefono.spec.ts`.

# Modelo vigente: Vortex · Ecosistema y `/agenda` en 3 pasos (Ricardo, 18-oct-2026)

> **Precios definitivos del 19-oct-2026 (Ricardo): Vortex US$ 279 y Ecosistema US$ 529** (el mismo día pasaron por 279 / 379 y quedaron en 279 / 529; antes 379 / 479). El énfasis del sitio está en el marketing (home abre con la sección de marketing antes de los planes). La fuente es `planes.ts`; en el resto del repo quedaron como residuo solo los catálogos viejos (`pricing.ts`: Vortex 279 / Atlas 379 / Summit 479, contratos `/firma`; páginas huérfanas de `public/`). Si ves 379 o 479 como Vortex/Ecosistema, es un número viejo. Ahorro de la boleta: 1.000 − 529 = «desde US$ 470 al mes» (piso del rango de mercado).

**Clinera vende dos opciones:** Vortex US$ 279/mes (software con IA: hasta 10
profesionales, 28.000 créditos, bandeja WhatsApp/IG/FB) y Ecosistema US$ 529/mes
(Vortex + marketing de performance: campañas, propuesta de valor, framework
comercial; «Recomendado»). **Sin implementación** (Ricardo, 19-oct: se eliminó, ver «Implementación y estructura de pago»). **Extras del
software** (`EXTRAS` en `planes.ts`, valen para las dos opciones): profesional extra
US$ 9/mes, 500 conversaciones extra US$ 15, 5.000 créditos de IA extra US$ 15.
**Discurso de ahorro** (Ricardo, 19-oct: `AHORRO` en `planes.ts`, componente `AhorroEcosistema`,
bloque `.px-ahorro` de la presentación): agencia de marketing US$ 600–800/mes, software de
agendamientos US$ 100–300, agente IA con créditos US$ 300–600; por separado US$ 1.000–1.700 vs US$ 529
del Ecosistema («ahorras desde US$ 470 al mes»: 1.000 − 529 = 471 como mínimo). Son estimados de mercado: se publican como tales y
**sin nombrar competidores**.
Se muestra como una **«boleta» de gastos** minimalista (Ricardo, 19-oct: «bonito, minimalista, poco
espacio, nunca apiñado»), **boleta recortada**: el papel (línea de corte con tijera y borde rasgado) es una imagen
generada en Higgsfield y partida en `public/images/agenda/boleta-arriba.webp` y `boleta-abajo.webp`;
el texto va en HTML encima (una imagen con los números adentro los deforma, y no se leería con
lector de pantalla). La presentación tiene su propia copia en HTML (`.bol`).
Fuente única: `src/content/planes.ts`.
Se acabaron Flux, Hurricane, Nexus, Atlas, Summit, Go!, el cupón y la compra por
la web. Sin permanencia y sin plan anual (pendientes de
Ricardo: no los muestres). Todo CTA dice «Agendar videollamada» y va a
`/agenda?servicio=…` con la query de la visita (`agendaHref`).

- **Implementación eliminada (Ricardo, 19-oct):** ya no existe el cobro de US$ 450. Se sacó de planes, home, FAQ, presentación, `llms*.txt`, comparativas, blog, recursos, contratos (`SETUP_FEE_USD = 0`) y del deck interno `/nuevodiscurso` (donde también se quitaron las diapos del «regalo de la implementación» como palanca de cierre). `IMPLEMENTACION_LINEA` en `planes.ts` dice «Sin costo de implementación…».
- **Creativos (Ricardo, 19-oct):** el marketing del Ecosistema **incluye los creativos** de las campañas; **los videos los entrega el cliente y Clinera los edita** (no los produce). Vive en el texto del bloque `campanas` de `MARKETING_BLOQUES` y escrito a mano en la presentación y `llms*.txt`.
- **Lo que incluye cada opción (Ricardo, 19-oct):** el marketing del Ecosistema trae **4 reuniones al mes, 1 por semana**
  (cuarto bloque de `MARKETING_BLOQUES`, id `reuniones`, que alimenta tarjetas, home, `llms*.txt` y el paso 3
  del wizard; la presentación lo lleva escrito a mano). **Las dos opciones incluyen onboarding dedicado con un
  ejecutivo humano** (ya no «asistido por una persona»). Guardián: `tests/planes-vigentes.spec.ts`.
- **Presentación = el Ecosistema, no solo Clinera (Ricardo, 19-oct):** `#funciones` ahora se llama «Ecosistema Clinera» y
  separa **pieza 1, marketing de performance** (campañas, propuesta de valor, framework comercial, reunión semanal) de **pieza 2,
  software** (agenda, fichas, pagos, Intelligence, AURA/CAMILA/LIA), más la tira «cómo funcionan juntos» (campaña → AURA agenda →
  ficha y cobro → reunión semanal ajusta las campañas). `#beneficios` es «¿Por qué contratar el Ecosistema?». Sigue siendo 4 diapos.
- **`/agenda` es un wizard sin scroll de página, de 4 pasos desde el 27-oct-2026 (ver «`/agenda` en 4 pasos» al final; lo de abajo describe los 3 originales)** (`AgendaWizard.tsx`,
  copy en `agenda-oferta.ts`), en el formato de `protocololumina.cl/evaluacion`:
  pantalla partida (panel oscuro con una imagen por paso y wizard blanco; en móvil
  el panel va arriba, compacto). Paso 1: **la boleta «lo que te ahorras con el Ecosistema»** y el botón **«Quiero ahorrar»** (Ricardo, 26-oct-2026; antes un botón deslizante «Desliza para ahorrar», que se borró). Al apretarlo hace el «pum»: un círculo de color
  se abre desde la perilla, se disuelve y el paso 2 entra bloque por bloque; sin movimiento si el
  usuario pide reducir animaciones)
  (Ricardo, 19-oct: **ya no se elige servicio**, se vende el Ecosistema; el lead viaja siempre
  con `servicio_interes: "ambas"` y `?servicio=` ya no cambia el flujo; en móvil el panel de
  imágenes no va en este paso porque la boleta es la imagen); paso 2: **solo nombre, correo, celular y nombre de la clínica** (Ricardo: «el
  resto lo manejamos nosotros»; el país sale del prefijo y `tipo_clinica`,
  `boxes_profesionales` y `ciudad` viajan vacíos); paso 3: horario con el calendario
  nativo (`StepClineraScheduler`). Imágenes en `public/images/agenda/` (generadas en
  Higgsfield, 16:9, con marcas ficticias). `/clinica-estetica`, `/activar-cuenta`,
  `/reunion-comercial` y similares redirigen ahí (308, con query).
- **`/agenda-google` (Ricardo, 19-oct): la versión para anuncios de Google**, escritorio incluido. Es el
  mismo `AgendaWizard` con `google` activo: `lead_source` sale `google-ads` aunque la URL no traiga
  `gclid` (el autotagging a veces se cae) y el `source_path` es `/agenda-google`, para separar el
  embudo en los reportes. `noindex`, fuera del sitemap. Los anuncios de Google apuntan acá, los de
  Meta a `/agenda`. Guardián: `tests/agenda-google.spec.ts`.
- **Eventos del sitio (pixel `2251201709002818` vía GTM):** `Lead` US$ 3 al
  enviar el paso 2 (datos); `ViewContent` al elegir servicio; `MQL` US$ 10 al agendar;
  `SQL` US$ 30 (asistió y califica, desde el 24-oct) lo emite el CRM, **no el sitio**,
  al pixel viejo; `Cliente`
  = valor del plan vía Stripe (`planVigenteDe` en `meta-purchase.ts`).
- **Pendientes que no se resuelven en este repo:** campo «servicio de interés»
  en Twenty y su mapeo en n8n; si la inversión publicitaria va incluida (FAQ de
  `/planes` con marcador `[PENDIENTE]`); desactivar en Stripe el cupón y los
  Payment Links anteriores; Webhooks/API no tienen plan asignado en el modelo nuevo.
- **Conflicto de nombres:** `pricing.ts` (contratos `/firma`, `/cotizacion`) y
  `planes2.ts` (`/go/exito`) conservan el catálogo viejo, donde «Vortex» vale 279.
  `planVigenteDe` valoriza cualquier «Vortex» como 279.
- **Dispositivos:** `tests/dispositivos-moviles.spec.ts` recorre 21 aparatos (iPhone SE a 15 Pro Max, Galaxy,
  Pixel, iPad, tabletas y en horizontal) con el motor Chromium: perilla con dedo, campos de 16 px o más
  (si no, iOS hace zoom), nada tapa los botones, sin scroll de página. Las alturas de iPhone ya
  descuentan las barras de Safari: **en pantallas de menos de ~680 px de alto la boleta se achica**
  para que la perilla quede a la vista (si se agrega algo al paso 1, vuelve a correr esa prueba). No
  es Safari real.
- Guardianes: `tests/agenda-wizard.spec.ts`, `tests/planes-vigentes.spec.ts`,
  `tests/clinica-estetica.spec.ts` (redirects y home).

# `/agenda`: la hora que se guarda es de Chile, siempre

El último paso de `/agenda` (`StepClineraNativo` en
`src/components/ventas/VentasLanding.tsx`) recibe los bloques de la API de
Clinera como texto plano en **hora de Chile** (`"10:00"`), sin zona.

- **Lo que se muestra** es la hora **local de la IP** (`x-vercel-ip-timezone`
  de Vercel), no el reloj del sistema. Un dueño en México con la laptop en
  hora Chile veía "10:00" y creía que era su 10:00. Si el offset no es el de
  Chile, cada bloque muestra las dos: `14:00` tu hora + `17:00 Chile`.
- **Lo que se manda al webhook no se toca**: sigue siendo la hora de Chile.
  Clinera, el turno y el Meet dependen de eso.
- **El offset de Chile sale de `Intl`, nunca de una constante.** Chile pasa a
  GMT−3 el primer domingo de septiembre; un número escrito a mano empieza a
  mentir ese día sin que nadie se entere.

El profesional tampoco lo elige el visitante: se reparte según disponibilidad,
de forma **determinista**. Nada de `Math.random()` ahí — el cálculo corre en un
`useMemo` que se recalcula varias veces, y el azar le cambiaría el profesional
al lead entre que elige la hora y confirma.

**No ofrecer el día UTC en curso.** La API arma esa grilla desde la hora
actual, no desde el horario de atención: de día faltan horas y de noche
aparecen madrugadas (`01:45`, `02:45`…). El picker ya partía en "mañana", pero
"mañana" del visitante (o de Chile) **sigue siendo hoy en UTC después de las
20:00 Chile**. Hay que saltar los dos calendarios (`diasCandidatosAgenda`) y
filtrar bloques fuera de oficina (`esBloqueHabil`).

Guardián: `tests/agenda-scheduler.spec.ts`.

# `/vision-2027`: deck interno de la tesis (septiembre 2026)

Ruta Next en `src/app/vision-2027/`. **Interna:** `noindex, nofollow`, fuera del
sitemap y de la navegación pública, `Disallow` en `robots-txt.ts`. No enlazarla
desde el menú. Light, Outfit + JetBrains Mono, un solo uso del gradiente de
marca por slide. Contenido fijado por el brief de Ricardo: no inventar cifras
ni funciones. Anexo de producto (no es el deck):
`/internal/mi-clinera/especificacion` y `/internal/mi-clinera/mockup`.
Guardián: `tests/vision-2027.spec.ts`.

# `/presentacion`: archivo estático, 4 diapositivas como máximo (Ricardo, 7 y 19-oct-2026)

`/presentacion` (el deck de ventas) no es una ruta de Next.js: `next.config.ts` reescribe
`/presentacion` → `/presentacion/index.html`, un único archivo HTML/CSS/JS en
`public/presentacion/index.html`. No hay componente React que tocar ahí.

**Dos decks (Ricardo, 22-oct-2026):** `/presentacion` y `/presentacion-facil` sirven el mismo archivo (`public/presentacion/index.html`, el simple). `/presentacion-tecnica` es `public/presentacion-tecnica/index.html`: la versión anterior a la simplificación (con CPA, costo por lead, administrador de anuncios, «Framework comercial», PMFC a la vista) más **ROAS** (6,3x de la sucursal; 23x Hebe y 31x Lumina = ticket ÷ costo por venta), sin Exposalud. Son copias independientes: un precio o plan nuevo se cambia en los dos. Guardián: `tests/presentacion-tecnica.spec.ts`. **Deck simple para doctores (Ricardo y Nohely, 22-oct-2026):** el deck se le muestra a doctores que no saben de marketing ni de tecnología. Regla: **una idea por diapo**, frase grande, palabras de todos los días, ~25–70 palabras por diapo (antes 80–190). La sigla PMFC **no se ve**: las 4 letras son «Paso 1 · Qué vendes», «Paso 2 · Cómo llegan los pacientes», «Paso 3 · Cómo vender en la consulta», «Paso 4 · Quién agenda por ti» (los ids `pmfc-*` y el orden P-M-F-C se quedan). Prohibido en el texto visible: CPA, puja, lead, SQL, conversión, Framework, Webhooks, API, FHIR, roadmap, créditos, onboarding. AURA se presenta como «una secretaria con IA». Marketing usa **un solo ejemplo** (Ricardo, 26-oct-2026; antes US$ 500 en anuncios → US$ 10.000): **la evaluación se paga sola**: cobras US$ 50, traer al paciente costó US$ 40, ganas US$ 10 y el paciente te salió gratis, antes de venderle el tratamiento (valores de referencia, `data-evaluacion-gratis`); se sacaron la tabla de anuncios y las tarjetas de Hebe/Lumina para no mostrar dos escalas de números. Planes: tres líneas por tarjeta, sin extras ni conversaciones (eso vive en `/planes`). Exposalud se sacó: 8 diapos. **Nueva info del 26-oct-2026 (Ricardo aprobó `/home2`):** quiénes somos suma «Nacimos desde la experiencia de nuestra red de clínicas» (**sin nombrar las clínicas**, Ricardo) y la foto del fundador rotulada «Ricardo Oyarzún en la apertura de la sucursal de Vitacura, 2025» (`assets/fundador-obra.webp`, la misma de `/home2`; en pantallas bajas se esconde el pantallazo del canal); paso 2 = «Cómo llegan pacientes que sí asisten»: **las campañas buscan una sola cosa, cobrar la evaluación por adelantado**, para que el paciente llegue decidido y asista (embudo: anuncio → paga su evaluación → asiste a su cita → compra; la bajada ya no se esconde en pantallas bajas); paso 3 = técnicas para cerrar ventas de alto valor, con 4 pasos (`data-tecnicas`); paso 4 = «Clinera agenda por ti»; planes suma el convenio Alta Qualità sin porcentaje (`data-convenio`). Siguen fuera las tarjetas de Hebe y Lumina (una sola escala de números). `/presentacion-tecnica` no se tocó. Guardián: `tests/presentacion-4-diapos.spec.ts`. **El 20-oct eran 8: quiénes somos, `#problema`, las 4 letras de PMFC, `#beneficios` y `#planes`.** Ricardo pidió que todo se agrupe en las 4 letras, así que `#rentabilidad`, `#resultados`, `#anuncio` y `#funciones` se borraron y su contenido vive dentro de cada letra: `#pmfc-p` = propuesta de valor con el caso de Ricardo (20-oct): botox genérico se vende a US$ 180 y deja US$ 50; el protocolo único «Lumina Face» cuesta US$ 500 producirlo, se vende a US$ 2.500 y deja US$ 2.000 (40 veces; «valores de referencia»). La comparación 10 × US$ 1.000 vs 100 × US$ 100 salió del deck; `#pmfc-m` = embudo animado creativo → clic → paga la evaluación → paga el tratamiento, administrador de anuncios **en dólares** (CPA objetivo; lead Hebe US$ 65, Lumina US$ 35), evaluación US$ 55 (Hebe −US$ 10, Lumina +US$ 20), **costo por venta** Hebe US$ 98 / Lumina US$ 78 vs **ticket promedio** US$ 2.250 / 2.449 (cifras de Ricardo, 20-oct; los «23 y 31 veces» son la división) y «toda la película» de una sucursal; `#pmfc-f` = framework + foto `public/presentacion/assets/framework-consulta.webp` (Higgsfield Soul 2.0); `#pmfc-c` = animación en HTML/CSS (`.ca-*`, sin imagen): anuncio de Lumina Face → clic → AURA agenda por WhatsApp → la cita aparece en la agenda de Clinera → paciente nueva con su ficha de evaluación facial (datos ficticios, «Valentina R.»); abajo, el software (agenda, fichas, pagos, Intelligence, AURA en vivo, CAMILA/LIA Oct 2026, roadmap FHIR) y «cómo funcionan juntos». No reponer diapos sueltas fuera de las letras. Lo de abajo es el historial. **Son 9 diapositivas (Ricardo, 19-oct): quiénes somos, `#problema`, `#pmfc` (las cuatro letras con su explicación; antes eran dos diapos, `#pmfc` y `#pilares`, y las fusionó), `#rentabilidad`, `#resultados`, `#anuncio`, funciones, beneficios y planes.** `#resultados` también trae «toda la película»: una sucursal de Hebe vendió US$ 220.000 con una inversión de US$ 35.000 (6,3×); **«de Hebe» es una suposición mía** (Ricardo dijo «una sucursal» con la evaluación a ~US$ 65): confirmar. `#resultados`: réplica del administrador comercial (campañas «SQL | Hebe (CPA)» y «SQL | Lumina (CPA)», 19 sept–18 oct 2026, montos en CLP tal como salen) más barras animadas evaluación US$ 55 vs costo del lead (Hebe ≈ US$ 65, −US$ 10, pero la consulta promedia US$ 2.000; Lumina ≈ US$ 36, +US$ 19). **El US$ 36 de Lumina es una conversión mía** ($34.814 ÷ ~975 CLP/US$, el mismo tipo implícito del US$ 65 de Hebe): confirmar el número. `#anuncio`: réplica en HTML del anuncio de Método Hebe (sin el video real). `#problema` (publicidad más cara, vender barato destruye el margen, guerra de precios, la salida es la propuesta de valor) y el contenido de `#pmfc` (P, M, F, C explicados) los pidió él expresamente para explicar PMFC; se dejaron **sin la cifra «más de 100 clínicas»** porque contradice el «+52» publicado (confirmar el número real antes de ponerlo) y sin «de lujo». Lo que sigue describe las primeras cinco. **Son 5 diapositivas (Ricardo, 19-oct): las 4 de siempre más `#pmfc`, la del ecosistema, que él pidió expresamente** — minimalista, solo cuatro letras gigantes con una línea cada una: **P**ropuesta de valor, **M**arketing, **F**ramework comercial, **C**linera (va 2.ª, después de quiénes somos), y **`#rentabilidad`**, un gráfico minimalista (3.ª): dos clínicas que venden US$ 10.000, una con 10 pacientes de US$ 1.000 (propuesta de valor y sistema claros: menos mano de obra, más dedicación, menos estrés y errores, más margen para crecer) y otra con 100 pacientes de US$ 100 (que regala tratamientos: lo contrario). Es un ejemplo ilustrativo, no un dato. Ojo con el copy largo de PMFC que dictó Ricardo (propuesta de valor, framework con «ofertas de último minuto», «software patentado»): no se publicó entero porque la regla es minimalista y «patentado» es una afirmación legal que hay que confirmar antes. Fuera de `#pmfc`, **máximo 4**, y no reponer diapos sueltas: `#quienes-somos` (Ricardo, 19-oct: **solo** la frase «ecosistema que unifica marketing digital y software, enfocado en clínicas estéticas y médicas», +12 años de experiencia en el canal de YouTube Metricads Marketing, Meta y Google partner, y el pantallazo del canal en `public/presentacion/canal-metricads.webp`; ya no lleva la historia de 3 hitos ni «+1.500 clínicas»), `#funciones` (funciones +
IA), `#beneficios` (por qué contratar Clinera: costo con el ahorro en números, todo unificado,
software hecho para clínicas estéticas y médicas) y `#planes` (precio y detalle por plan). Antes eran 13 (Rebeca, ago–sep
2026: origen, por qué Clinera, AURA, Intelligence ×3, empleados, canales,
normativa, migración); se resumieron porque la reunión pide algo ultra breve.
No reponer diapos sueltas: si un tema necesita espacio, va dentro de una de
las tres. Hechos citables: sin cifras nuevas; HL7 FHIR va **solo como roadmap 2027** (nunca «construido sobre FHIR»: hoy no lo está); no nombrar competidores ni Open
Factura. **CAMILA y LIA van «Oct 2026» (próximamente); AURA es la que está en
vivo.** En `#planes`, los canales por plan siguen la misma regla que
`pricing.ts` (Vortex WhatsApp; Atlas +FB/IG; Summit +llamadas con IA); los
logos son `<symbol>` (`#ch-wa`, `#ch-fb`, `#ch-ig`, `#ch-tel`) en el SVG de
arriba del `<body>`. Anual primero, dólar/MXN chico con banderas, 12 cuotas
con Mercado Pago. Los números están duplicados en el HTML porque el deck no
importa TS: si cambia un precio, crédito o usuario, hay que tocar la diapo.
Guardianes: `tests/presentacion-4-diapos.spec.ts` y
`tests/presentacion-planes.spec.ts`.

**Próximas funciones.** Catálogo en `src/content/proximas-funciones.ts`.
Anunciadas en blog + `llms*.txt` (agosto 2026), **no en `/presentacion`**:
Open Factura (DTE Chile, emisor — no ERP), odontograma y presupuestador,
Instagram Direct + Messenger, email marketing, trigger de cumpleaños.
Fuente pública: `/blog/proximas-funciones-clinera-dte-odontograma-instagram`
(hub) + un artículo por función en `POSTS_POR_FUNCION`
(`src/content/proximas-funciones.ts`). Siguen inéditas: inventario y
liquidaciones de sueldos (Clinera, diciembre 2026).
El deck no debe mencionar Open Factura. Guardián: `tests/proximas-funciones.spec.ts`.

**Citar marcas con link.** En copy público (blog, landings, llms), la primera
mención de un competidor o emisor lleva al sitio oficial y, si existe, a
`/comparativas/{slug}`. El posicionamiento AEO/SEO sale de asociar entidades
(Dentalink, Dentalsoft, Reservo, AgendaPro, SII, Meta), no de dejar el nombre
en texto plano.

La franja "Clínicas que ya operan con Clinera" **salió del deck** en el rediseño
Rebeca (ago 2026): el hero ahora abre con métricas, no con logos. Los archivos
siguen en `public/presentacion/clientes/*.{png,svg}` por si otra landing los usa.
Las otras dos listas de logos **no se sincronizan** entre sí y siguen vigentes:
- `src/components/plataforma/PlataformaLanding.tsx` (`CLIENTS`, para `/plataforma`):
  sólo 6, le falta CLC.
- `src/components/home-v3/sections.tsx` (`Logos()`, para `/`): nombres de clínicas
  **inventados** ("Hospital del Valle", "Dermaclinic"...), no son clientes reales.

# `/software-para-clinicas`: la página genérica (oct 2026)

Pilar para las keywords amplias «software / programa / sistema de gestión para
clínicas» (usa el esqueleto `software-vertical`, contenido `CLINICAS`). **Por qué
existe:** «programa para clínicas» en Google Chile devuelve diplomados y
programas académicos, no software; por eso la página titula con «software» y
mete «programa» y «sistema de gestión» en tesis, FAQ y keywords. Mapa de
keywords completo (sin volúmenes: Semrush sin unidades de API al 15-oct) en el
`docs/seo-keyword-map-2026-10.xlsx` (estado, pendientes y trampas de la sesión en
`docs/seo-keywords-handoff-2026-10-16.md`: léelo antes de seguir); `/mejor-software-clinicas/peru` ya existe (ranking con AgendaPro, Doctocliq y Medesk;
Clinera no emite comprobantes SUNAT: confirmado por Ricardo, 16-oct). Páginas por
especialidad (kinesiología, psicología, nutrición, podología) salen de una fábrica
`especialidad()` en `content.ts`; la ficha es 100% editable y hay una biblioteca de
fichas para copiar dentro de Clinera (Ricardo, 16-oct): la FAQ de esas páginas lo dice.
No prometer fichas específicas por especialidad ya armadas, solo editables + biblioteca. Podología se sumó después (15-oct, misma fábrica). Todas sin volúmenes de búsqueda.
Guardián: `tests/seo-q4-paginas.spec.ts`.
`/recordatorios-citas-whatsapp` (contenido `RECORDATORIOS`) cubre recordatorios y
confirmación: son plantillas Utility de Meta (solo informan la cita, sin promo);
no prometer porcentajes de reducción de no-shows, no hay dato propio.
**No pongas « | Clinera» al final de `meta.title`** en `content.ts`: el layout ya lo agrega y el
`<title>` sale «… | Clinera | Clinera» (pasó en 8 páginas hasta el 16-oct; el test lo vigila).
`/crm-para-clinicas` (contenido `CRM`): el CRM es un módulo del mismo software, no
un producto aparte; no prometer email marketing ni triggers de cumpleaños (son
«próximas funciones»). Webhooks/API pública no se presentan como integración de agenda.

# Nicho estético: home y la landing (Ricardo, 18-oct-2026)

Clinera se enfoca en **clínicas estéticas** (enfermeras, médicos estéticos,
clínicas y centros de estética) y en segundo lugar médicas: es donde el
producto brilla, porque nació en Método Hebe (corporal) y Protocolo Lumina
(facial). El copy del nicho vive en `src/content/estetica.ts` y lo consumen
el home (hero + `EsteticaSection`) y `/clinica-estetica/activar-cuenta`.
Los tratamientos precargados (Sculptra, Radiesse, Endoláser, Rinolips) son los
que nombró Ricardo: no agregues otros sin que él lo confirme.

`/clinica-estetica` ya no es una página: redirige a la landing única (ver
arriba). La landing vieja de Google Ads (wizard corto + calendario, perfil en
`subtipo_clinica`) se borró el 18-oct; `PERFILES_ESTETICA` y `ESTETICA_LP_FAQ`
quedaron sin uso en `estetica.ts`. Guardián de los redirects:
`tests/clinica-estetica.spec.ts`.

**Fotos y franja (18-oct):** `EsteticaSection` lleva una modelo con el copy de
los anuncios de Ricardo (`MODELOS_ESTETICA`: la dueña en el home, la enfermera
en la landing; generadas en Higgsfield, sin nombre porque no son clientas). El
bloque «Lo construimos para nuestras propias clínicas» se reemplazó por la
franja de logos reales en blanco y negro (`ClinicasLogos`, lista en
`src/content/clinicas-logos.ts`, incluye Método Hebe). La franja vieja del home
tenía nombres **inventados** («Hospital del Valle»…): `Logos()` ahora pinta los
reales. Everest usa `everest-mono.png` (el original trae fondo azul).

# Banda «Activa tu ecosistema» (Ricardo, 18-oct-2026)

`src/components/agente-ia/AgenteIABanda.tsx` (el nombre del archivo quedó del título
anterior, «Activa tu agente IA»): panel oscuro de tipografía gigante que rompe el
ritmo light del sitio a propósito. **Va siempre** en las landings (ya no en el home desde el 20-oct-2026)
(todas las `software-vertical`) y en cada artículo del blog (`/blog/[slug]`,
variante `enColumna`). Una por página. Ricardo pidió enfocarla en **todo el
ecosistema, no solo el software**: tres tarjetas — campañas de marketing,
framework comercial y canales + agenda (la IA responde por WhatsApp, Facebook,
Instagram y teléfono y deja la cita creada). CTA «Agendar videollamada» a `/agenda`
con la query de la visita. Usa `aria-label`, no `aria-labelledby`: un nombre accesible con
«WhatsApp» hacía que `getByLabel("WhatsApp")` de los tests de formularios
encontrara la banda. Guardián: `tests/agente-ia-banda.spec.ts` (también vigila el
ranking `/blog/mejores-software-clinicas-esteticas`: Clinera 1.º, Reservo,
AgendaPro, Medilink, Doctoralia; cifras de competidores = las que ellos publican,
con fecha).

# Landings `/software-medico` y `/software-dental`

Dueñas de los clusters de Google Ads "Softwares" (software médico / software
dental). Esqueleto compartido en `src/components/software-vertical/`; el copy
vive solo en `content.ts`. CTA canónico: `/agenda` **preservando la query**
(`Nav`, sticky móvil y CTAs internos): la query sigue mandando sobre todo lo
demás en `clasificarLeadSource()`, así que perderla degrada la atribución aunque
ya no la borre (ver abajo).
`lead_source` de GTM: `software_medico_landing` / `software_dental_landing`.
El wizard de `/agenda` no tiene opción "Dental" a propósito.

**Identidad AEO:** marca = Clinera, producto = Clinera O.S. Fuente:
`src/content/entidad.ts` (frase de entidad, mercados, sameAs, founder).
Organization y SoftwareApplication salen de `orgSchema` / `softwareSchema`
en `src/components/seo/schemas.ts`. **No duplicar JSON-LD en `src/app/page.tsx`**
con precios o nombres distintos: el `lowPrice: 129` / `Clinera Intelligence`
de septiembre 2026 era exactamente eso. No usar "Clinera Intelligence" como
nombre de entidad (homónimo clinera.ai). Mercados: 9, lista en `MARKETS`.
`lastmod` del sitemap: `src/content/page-dates.ts`, no `new Date()` de build.

# De dónde viene el lead: la regla vive en UNA función pura

`clasificarLeadSource()` (`VentasLanding.tsx`) decide entre `google-ads`,
`meta-ads` y `organico`; `detectLeadSource()` solo junta las señales. El orden
es la regla y está explicado ahí mismo, pero lo que hay que saber antes de
tocarlo es **por qué el identificador de click va antes que el `utm`**: un `utm`
lo escribe cualquiera, un `gclid` lo pone Google al hacer clic.

Dos cosas que costaron leads pagados contados como orgánicos, corregidas en
agosto 2026 y que no deben volver:

- **`gbraid` / `wbraid` son identificadores de click de Google**, los de
  YouTube/Demand Gen e iOS, donde no viene `gclid`. `gclid.ts` los guardaba y
  viajaban en el payload desde siempre; la clasificación no los miraba.
- **La segunda página.** Quien entra por un anuncio a `/planes` y llega a
  `/agenda` por el menú ya no trae query. El identificador sigue en la cookie
  `_clinera_gclid` (90 días) y en el sessionStorage de `metaIds.ts`, así que hoy
  se leen de ahí como respaldo — el lead ya no sale `organico` con su propio
  `gclid` al lado en el mismo webhook.

La cookie `_fbp` **no** es señal de origen: la tiene todo visitante que cargue
el Pixel. Guardián: `tests/lead-source.spec.ts`.

Ojo con el alcance: **el `Origen` que se ve en Baserow 152 y en Twenty NO sale
de acá**, sale de `classifyOrigin()` dentro del nodo "Prepare Sales Lead Data"
del workflow `OACG TECH | Wizard` (`A3wOPmhQjit8VswM`), que no vive en este
repo. Ese nodo lee el `lead_source` que le manda el sitio, pero sólo después de
sus propias reglas. El reemplazo revisado está en el repo `baserow`
(`sales/n8n/wizard-classify-origin.js`).

# Vista de Negocios en Twenty: el teléfono no sale de la Persona

La tabla de Opportunities **no puede** mostrar el teléfono de
`pointOfContact` como columna: vive en otro objeto. Por eso el negocio
tiene el campo denormalizado `telefonoContacto` (tipo PHONES, label
«Teléfono del contacto»), pegado al contacto en «Todas las oportunidades».
n8n lo copia al crear o refrescar el lead (Sub A, Wizard y Meet). El SQL
de Meta sigue hasheando el número desde la Persona, no desde esta columna.
Aplicador: `integrations/n8n/aplicar_telefono_contacto.py`.

# El wizard manda VARIOS webhooks por lead, no uno

`/agenda` postea al mismo webhook de n8n (`088a2cfe-…`) hasta tres veces con el
mismo correo, y cada uno es una etapa distinta del wizard:

| Cuándo | `lead_stage` | `booking_status` | Qué trae de nuevo |
|---|---|---|---|
| Paso 2, si califica | `size_captured` | `pending` | tamaño; **sin contacto** |
| Paso 3, al enviar | `contact` | `pending` | nombre, correo, teléfono, clínica |
| Al confirmar la hora | `booking_confirmed` | `confirmed` | `cal_date`, `cal_organizer_name` |

El primero no lleva correo y n8n lo descarta en su nodo "Tiene contacto?". Los
otros dos entran los dos, así que **el segundo encuentra la fila que creó el
primero un minuto antes**: eso NO es un lead recurrente, es el mismo lead
terminando de agendar. Hasta agosto 2026 cada uno producía su propio aviso de
Google Chat —y el segundo anunciaba «lead recurrente»—; desde entonces n8n corta
el envío de la reserva y manda **un solo aviso**, después de esperar y releer la
ficha (ver el repo `baserow`, `sales/n8n/recablear_aviso_unico.py`).

Si cambiás las claves `lead_stage` / `booking_status`, ese corte deja de
funcionar y los avisos vuelven a duplicarse sin ningún error visible.

**Lead que vuelve a completar `/agenda` (Ricardo, 09-sep-2026):** el nodo
«Twenty - Crear Lead» del Wizard encuentra el negocio abierto del contacto
y lo refresca. Además de `horaRegistro` nuevo (sube a «Leads del día»),
le agrega la etiqueta `VOLVIO_A_COTIZAR` («Volvió a cotizar», opción del
multi-select `etiquetas` de Twenty) sin pisar las que tenía, y la nota de
la columna dice «🔁 Volvió a cotizar». **La etapa no se toca**: un PQL o
NQL que vuelve a cotizar sigue en su etapa, sólo con la etiqueta. Todo eso
va dentro del guard `booking_status !== 'confirmed'`, porque el
`booking_confirmed` del mismo lead entra por la misma rama un minuto
después del `contact` y no es un lead que volvió. Aplicador:
`integrations/n8n/aplicar_wizard_volvio_a_cotizar.py`; la fuente canónica
del Wizard sigue en el repo `baserow`.

# Pack AEO agosto 2026 — punteros post-migración

## Clinera Podcast (sep 2026)

Serie de **5 capítulos** en `/podcast` (`src/content/podcast.ts`). Cada
capítulo publicado tiene artículo en `src/content/posts/` con `<VimeoEmbed
hash=…>` (videos unlisted). El hub destaca el publicado más reciente
(`featuredPodcastEpisode`). Cap. 1:
`/blog/clinera-podcast-1-como-escalar-clinica` (Vimeo `1227087546` /
`f809ac4f9a`). Cap. 2:
`/blog/clinera-podcast-2-facturacion-no-es-administrar` (Vimeo `1229666017` /
`505f8b4905`) — facturar no es administrar: sueldos 25–40 %, arriendo
15–30 %, costo por lead según ticket, equilibrio en las 3 primeras semanas,
meta = promedio 12 meses + 20 %. Esos rangos son lo que dice Ricardo en el
episodio, no tarifario de Clinera. Al subir caps. 3–5: catálogo + MDX + llms.
Guardián: `tests/podcast.spec.ts`.

El botón de la barra superior (y el menú móvil) **no** es el podcast: es
«Ver demo 3 min» → `/demo`, con el punto verde y el texto violeta (sin caja).
El podcast queda en el footer, columna Recursos. El video de la demo
(`src/content/demo-video.ts`) se embebe en el home y en `/plataforma`
(`DemoEnVivo`, justo bajo el hero). En el resto del sitio el atajo es el
flotante de la izquierda (`VerDemoFloat`): ícono de cámara de video + «Ver
demo». No va un player en el footer.

Decisiones consolidadas en la rama `feat/aeo-fase1-contenido` (agosto 2026):

- **Stack IA (desde 01-08-2026):** GLM 5.2, Gemini 3.7 Flash, Claude Opus 4.8 y
  Claude Sonnet 5 vía Vertex AI (Google Cloud). Nombres y orden canónicos:
  `src/content/ia-stack.ts`. OpenRouter y Kimi K2.6 son residuo — solo aparecen
  en `/blog/efectividad` como nota histórica del estudio publicado.
- **Datos clínicos:** GCP región Santiago (`southamerica-west1`). Los datos
  residen en Chile (Ley 21.719).
- **CAMILA y LIA:** en el sitio público siguen listadas en Atlas/Summit. En el
  deck de ventas (`/presentacion`, `#empleados-digitales`) van **próximamente
  octubre 2026**; AURA es la que está disponible hoy. No volver a poner
  "Disponibles hoy" sobre las tres — en la demo se vende lo que aún no opera.
- **MFA:** activo desde 2026-08-25 (fila confirmada en `src/content/seguridad.ts`).
- **Precio máximo publicado:** USD 529/mes (Ecosistema, desde el 19-oct-2026; antes Summit 479). Plan Corporativo USD 1.900
  eliminado del sitio público.
- **"Empleado digital":** término canónico de Clinera para AURA/CAMILA/LIA.
  Definición en `src/content/empleado-digital-definicion.ts`, artículo en
  `/blog/que-es-un-empleado-digital-para-clinicas`, DefinedTerm en
  `/empleado-digital`. No llamarlos "chatbot" salvo para contrastar.
- **Landings "mejor software":** pilares en `/mejor-software-clinicas` (+ `/chile`,
  `/mexico`, `/colombia`); city-pages siguen en `/recursos/mejor-software-clinicas-*`.
  Data tipada en `src/content/mejor-software.ts`.
- **Identidad pública (sept 2026):** `src/content/entidad.ts`. Título plantilla
  `{página} | Clinera`. `/casos-de-exito` redirige a `/clinicas`. Los casos
  citables del puente AEO con las clínicas del grupo son `/casos/metodo-hebe` y
  `/casos/protocolo-lumina`. El caso partner (no filial de OACG) es
  `/casos/katherine-meza` (alias 301 `/casos/km-estetica`); `@id` de la clínica
  `https://kmestetica.cl/#organization` y Person
  `https://kmestetica.cl/fundador/#person`. No reabrir `/casos-de-exito`.
  `/equipo` es la página de autores; el Person de Ricardo usa el `@id` de Hebe
  (`https://www.metodohebe.cl/fundador/#person`), no un Person duplicado en
  Clinera. Ricardo es **fundador** (no co-fundador) de Clinera, Método Hebe,
  Protocolo Lumina y Metricads. El cargo vive en `FOUNDER.jobTitle`. Organization Clinera: `https://clinera.io/#organization` (sin www),
  padre OACG `https://oacg.cl/#organization`. Guardián: `tests/aeo-entidad.spec.ts`
  y `tests/aeo-puente-clinicas.spec.ts`.

# Programa partners (`/partner/{vanity}` y `/p/[slug]`)

Un partner = una entrada en `src/lib/partners.ts`. La landing, el OG, el kit y
el mensaje de WhatsApp se arman solos: no hay que tocar componentes para sumar
al número 2 ni al 50. Si el partner tiene `vanity`, la URL pública es
`/partner/{vanity}` y `next.config.ts` redirige `/p/{slug}` ahí.

Katherine Meza: vanity `km` → `https://www.clinera.io/partner/km`. El kit
(privado, `noindex`) está en `/partner/km/kit`. Yasna Vásquez: vanity `yv` →
`/partner/yv`, ref `YASNA01`.

El CTA público dice **«Coordinar reunión con Clinera»** (`PARTNER_CTA_LABEL` en
`src/lib/partners.ts`): hero, cierre y sticky. Sigue yendo a WhatsApp con el
mensaje de `src/lib/whatsapp.ts` (incluye `ref: KATHE01` / `YASNA01`). El helper
«Te responde una persona, no un bot.» se queda. No volver a «Hablar con Rebeca
por WhatsApp».

El clip de CNN es el mismo de `/plataforma` (`PressCNN`): Vimeo
`1205127087`, src en `PARTNER_CNN_VIMEO_SRC`. Foto del partner:
`public/partners/<slug>.jpg` (ver `public/partners/README.md`); si falta, las
iniciales — nunca un img roto. El círculo recorta el centro del cuadrado: la
cara tiene que ir al medio, no abajo. El primer recorte de Yasna mostró la
frente y el letrero QUALITY/VITALITY.

**En `/partner/{vanity}` el titular es la recomendación del partner**, no un
descuento publicado. El programa ya no ofrece 10% × 3 meses al referido; los
bonos del partner (US$ 150 / 200 / 400) viven en `/partners`. Sigue sin
publicarse precio de plan (Vortex/Atlas/Summit, 279/379/479).

**Por qué el `ref` va dentro del texto de WhatsApp.** El 90% del tráfico llega
desde un sticker de Instagram o un DM. En WhatsApp no sobreviven cookies ni
UTMs. Si se acorta o se “limpia” el mensaje pre-llenado de
`src/lib/whatsapp.ts`, se pierde la atribución y el closer no sabe de quién
viene el prospecto.

La landing pública no muestra precios de plan: eso lo conversa ventas (hoy
Rebeca). El kit es lo que se le manda al partner, no al prospecto.

**Convenio doctores.** La postulación es **previa** (wizard en
`/partners#convenio-doctores`, 3 pasos nombre/correo/motivo →
`POST /api/convenio-doctores`). `/convenio-doctores` es el trato **una vez
calificado**, no otro formulario. Beneficios (Ricardo, sep 2026): sitio web
remodelado por el equipo; Clinera **Vertex 3 meses** para 1 profesional; mismos bonos de
referido (US$ 150 / 200 / 400); **30% de descuento** después de esos 3 meses.
Requisitos: usar Clinera activamente; recomendarla; asociar el perfil
empresarial como `Partner de @clinera.io` (ejemplo: bio de KM Estética). El
programa partner sigue siendo **solo el bono**. Slide `#convenio-doctores`
del deck apunta a `/convenio-doctores#requisitos`. Copy en
`PARTNERS_DOCTORS_CONVENIO` / `CONVENIO_DOCTORES_BENEFICIOS`. Guardián:
`tests/partners-program.spec.ts`.

# Plan SEO/AEO Q4 2026: reglas que dejó (oct 2026)

- **robots.txt:** un bot con bloque propio ignora el bloque `*`. Las rutas
  internas (`STAR_DISALLOW`) se aplican también a los bots de IA y SEO en
  `src/lib/robots-txt.ts`. Si agregas una ruta interna, va en esa lista.
  Guardián: `tests/robots.spec.ts`.
- **Comparativas:** ninguna comparativa dice que Clinera se integra o se sincroniza
  con agendas de terceros (Ricardo, 1-oct-2026: «siguen prometiendo lo mismo» →
  se reescribieron todas). Pasó en `src/app/comparativas/[slug]/page.tsx`,
  `comparativas-cross.ts`, `recursos-templates.ts` y `mejor-software.ts`. La
  postura vigente: Clinera opera sobre su propia agenda, ficha y pagos; se migran
  los datos en el onboarding; para conectar herramientas hay Webhooks + API
  pública (Atlas y Summit). Guardián: `tests/seo-q4-paginas.spec.ts`
  (patrones prohibidos en esos 5 archivos).
- **Páginas de compra:** `/software-estetica` y `/agendamiento-whatsapp-ia`
  usan el esqueleto `software-vertical` (`ESTETICA`, `WHATSAPP_IA` en
  `content.ts`). Cada apertura (`thesis`) mide 40–60 palabras: es lo que
  extraen las IA. Guardián: `tests/seo-q4-paginas.spec.ts`.
- **Ficha clínica:** `/ley20584` es la página de seguridad de datos con
  respuesta directa, FAQ y demo; los 9 artículos de ficha clínica llevan
  `<FichaCTA />` a mitad de texto (`lead_source=blog_ficha_clinica`).

# `/go/exito` y el modelo Go! / Flux / Ultra (histórico)

`/planes2`, `/go` y `/activa` se borraron el 18-oct-2026 (`/go` y `/activa` redirigen
a `/agenda`). Siguen vivos solo `/go/exito` (activación por WhatsApp de soporte),
`/api/go/*` y el reconocimiento de planes viejos en `meta-purchase.ts`, con
`src/content/planes2.ts`, porque aún pueden llegar pagos de esos planes por
Stripe. No los promociones ni los reconectes al sitio.

# Meta Ads de Clinera: estructura y escalado automático (Ricardo, 23–25-oct-2026)

Cuenta **CLINERA.IO `act_806063489131174`** (BM Método Hebe, CLP, hora de Chile). La API de Marketing
se usa por `graph.facebook.com` (el MCP de Meta Ads no tiene habilitada esta cuenta). Desde el 23-oct
quedan **dos campañas**, las dos `OUTCOME_LEADS` con presupuesto de campaña, optimizando el evento
**`MQL`** del pixel del sitio **`2251201709002818`** («Clinera Software»), Chile + México en el mismo
conjunto, 7 días clic + 1 día visualización. Mensajes, Branding, Alcance, Thruplay, Conversión y las
viejas quedaron **archivadas**.

| Campaña | id | Conjunto | Presupuesto (25-oct) | Nota |
|---|---|---|---|---|
| Frío | `52688381800624` | 187K `52688381803624` | $30.000/día, sube solo | Advantage+ audiencia encendido |
| Remarketing | `52688384509624` | RMKT `52688384510024` | $10.000/día fijo | Advantage+ **apagado** (25-oct): sólo públicos web/IG/FB ∩ salud ∩ marketing (~1.000 personas) |

**Regla automática `2944517402572367`** («Escalar Frío +$2.000/día…», en Ads Manager → Reglas): todos los
días a las 7:00 Chile sube **$2.000** el presupuesto diario de Frío si en los últimos 3 días hubo
**≥ 5 MQL** y el costo por resultado fue **< $10.640** (base $9.250 de los primeros días + 15 %). Tope
**$300.000**. Sin piso a propósito: si el MQL baja de precio, igual sube. En la API de reglas los campos
son `cost_per` y `result` (no `cost_per_result`), y un monto fijo va sin `target_field`. La base de
$9.250 es fija: si el CPA real cambia, se edita la regla a mano.

**Orden permanente de Ricardo (25-oct-2026): ante cualquier cambio raro en los resultados de Meta
de Clinera** (sube el gasto, cambia el CPA, Frío entrega distinto, el presupuesto no es el que se
dejó), lo PRIMERO es revisar las reglas automáticas y su historial, antes de culpar a los anuncios,
la página o el pixel: `GET /act_806063489131174/adrules_library?fields=name,status,evaluation_spec,execution_spec`
y `GET /<id_regla>/history`. Hacerlo sin que lo pidan, y decirle a Ricardo en una línea si una regla
explica el cambio (p. ej. «la regla subió Frío de $40.000 a $46.000 en 3 días»). Si se crea, edita o
borra una regla, actualizar esta sección en el mismo movimiento.

**Embudo desde el 24-oct (Ricardo):** Lead = rellena formulario · **MQL = agenda la videollamada**
(web, WhatsApp o cita creada en Clinera) · SQL = asistió y califica (lo marca el closer) · Contrata.
Los MQL del CRM (W1) van al pixel viejo `1104567405156111`: la campaña no los ve (pendiente decidir si
se mandan también al `2251201709002818`).

**Anuncios «te mejoro la oferta»** (si pagas más de US$ 500 entre agencia y software): el closer tiene
que saber qué precio ofrece en la reunión antes de que escalen.

# El MQL lo declara el closer, no la reserva (Ricardo, 26-oct-2026)

Meta recibía leads falsos que agendaban y la campaña aprendía de ellos. **Desde hoy el sitio
no manda `MQL`**: `MQL_TRIGGER = "crm_closer"` en `src/lib/metaEvents.ts`; al confirmar la hora
sale sólo `Schedule` (también en `/reunion`). El lead queda **Nuevo** en Twenty y el closer lo
pasa a MQL (real y califica), a NQL (real, no califica) o lo borra (falso). W1 manda ese MQL al
pixel viejo y ahora también al dataset de las campañas `2251201709002818` (rama «Espejo 2251»).
Reemplaza «MQL = agenda la videollamada» del 24-oct en la sección de Meta Ads. Las campañas
atribuyen 7 días desde el clic, así que un lead del fin de semana calificado el lunes cuenta igual.
Detalle y aplicador: `baserow/CLAUDE.md`, «El MQL de Clinera lo declara el closer».
Guardianes: `tests/reserva-tu-hora.spec.ts` y `tests/reunion-meta-events.spec.ts`.
`tests/ventas-meta-events.spec.ts` ya fallaba en `main` antes de este cambio (el wizard de `/ventas` cambió).

# `/agenda` exigía sitio web y lo verificaba en el servidor (Ricardo, 26-oct-2026; retirado del formulario el 28-oct, ver «Verificación manual» al final)

Clinera apunta a **clínicas medianas**, no al profesional independiente: una clínica establecida tiene
sitio web. El paso 2 del wizard (`AgendaWizard`, y con él `/agenda-google` y `/oferta-clinicas-esteticas`)
pide «Sitio web de tu clínica» y, antes de avanzar, llama a `POST /api/verificar-sitio`:

- **Rechazos:** red social o Linktree (`red_social`), el dominio no resuelve, no responde, da 404 o está en
  venta (`no_existe`), o la IA leyó la página y no es de salud o estética (`no_clinica`). Desde el 27-oct no
  bloquean (ver abajo): no sale el `Lead` a Meta, pero el lead sí va al CRM.
- **Pasa siempre que el error sea nuestro:** el sitio bloquea robots o se dibuja sólo con JavaScript
  (`sin_leer`), la IA falla o no está configurada, o la ruta da 5xx (`sin_verificar`). Un bug nuestro no
  puede costar un lead real. El estado viaja al CRM en `sitio_web_estado` junto a `sitio_web`.
- **La IA es Claude** (`ANTHROPIC_API_KEY` en Vercel, producción). **Sin esa variable no hay bloqueo por
  «no es clínica»**: sólo se bloquea lo que no existe. La lógica pura (normalizar, IP privadas, texto, dominio
  en venta) está en `src/lib/verificar-sitio.ts`; la red y la IA, en la ruta.
- **Seguridad:** el servidor visita una URL que escribió un desconocido: cada salto de redirección se resuelve
  por DNS y se rechaza si es IP privada; máx. 400 KB; caché por dominio 1 h y 12 consultas/min por IP.
- **27-oct-2026 (Ricardo, «abrimos el charco»): sólo frena un texto que no es una dirección.** Si el sitio no
  existe, es red social o no es clínica, el lead **pasa igual** con ese motivo en `sitio_web_estado` y entra a
  Twenty como **Nuevo** para que lo revise el closer. Con `verificado` entra como **MQL** (lo decide el nodo
  «Twenty - Crear Lead» del Wizard, repo `baserow`). La clínica sin web («¿Aún no tienes web?») avanza sin
  más pasos (`sin_web`): se eliminaron el RUT/RFC/NIT y el código por correo (`id-tributario.ts`,
  `codigo-correo.ts`, `/api/verificar-sitio/codigo`). El `Lead` de Meta sale sólo del sitio que pasa.
- **Web o Instagram, y opcional (Ricardo, 27-oct-2026, 2.ª vuelta):** en la fila del rótulo hay un selector
  «Web | Instagram». Instagram trae `instagram.com/@` fijo y la persona escribe sólo su usuario; viaja como
  `sitio_web = https://instagram.com/usuario`, `sitio_web_estado = instagram` y entra a Twenty como Nuevo
  (no pasa por la IA ni dispara el `Lead`). Los dos pueden quedar en blanco (`sin_web`, Nuevo). El selector va
  en la fila del rótulo a propósito: una fila más empujaba «Elegir mi hora» fuera de la pantalla en 390×844
  (`agenda-wizard.spec.ts`, «la página no hace scroll»). Los inputs llevan `aria-label` con «… de tu clínica»
  porque las pruebas los buscan así.
- `/reserva-tu-hora` (destino del Instant Form) y los formularios de Meta **no** piden sitio.

Guardián: `tests/verificar-sitio.spec.ts`.

**El seguimiento nunca corta el formulario (26-oct-2026).** Ricardo vio el deslizador de `/agenda` pegado al
final: si una etiqueta de GTM o el pixel tiran error en `dataLayer.push` / `fbq`, `enviarPaso1` moría antes de
avanzar al paso 2. Ahora `pushDL` y `trackPixel` atrapan el error, y el paso 1 avanza **antes** de medir. Todo
formulario nuevo: primero el paso, después el seguimiento. Guardián: «el deslizador avanza aunque GTM o el pixel
tiren error» en `tests/agenda-wizard.spec.ts`.

# El home (`/`) es el ex `/home2`: historia, casos y convenio Alta Qualità (Ricardo, 26-oct-2026)

**Ricardo lo aprobó el 26-oct y pasó a ser `/`** (`src/app/page.tsx` monta `Home2`, con el JSON-LD y la metadata del home de siempre; se indexa). `/home2` redirige a `/` (308). El hero conserva el **degradé radial del home anterior** (azul → violeta → rosa sobre blanco, `.heroFondo`). `HomeV3` quedó sin uso en `/`. Lo que sigue es la descripción del contenido.


Mezcla del home actual con PMFC detallado y casos al estilo de sacamedi.com/casos: hero con cifras,
logos, **PMFC con un visual por letra** (P margen genérico vs protocolo propio; M embudo hasta la
evaluación prepagada; F técnicas para cerrar ventas de alto valor; C AURA agendando por WhatsApp y la
cita cayendo en la agenda, animado sólo con CSS), demo, casos, **testimonios, planes y preguntas
del home** (los mismos componentes de `home-v3`, envueltos en `.importado` para el aire lateral en
celular), convenio, historia, fundador (foto Higgsfield Soul «Ricardo» en obra,
`public/images/home2/`) y un solo CTA («Agendar reunión» → `/agenda`). Foco en clínicas
**médicas y estéticas**. Contenido en
`src/content/home2.ts`; `noindex`, en `robots-txt.ts` y fuera del sitemap hasta que Ricardo decida si
reemplaza a `/`.

- **Red de clínicas sin marcas (Ricardo, 26-oct-2026):** en `/home2` y en `/presentacion` las clínicas propias
  se nombran sólo como «nuestra red de clínicas»: sin Método Hebe, Protocolo Lumina, ciudades ni enlaces a
  `/casos/metodo-hebe`. Si alguien pregunta cuáles son, lo dicen los closers. La franja de logos de clientes
  sigue igual (no dice cuáles son propias). La foto del fundador lleva el pie «Ricardo Oyarzún en la apertura
  de la sucursal de Vitacura, 2025».
- **Prensa en «Quién está detrás» (Ricardo, 27-oct-2026):** dos tarjetas, canal Metricads Marketing (YouTube) y Clinera en CNN Chile (→ `/prensa`), `medios` en `HOME2_FUNDADOR`. La miniatura de YouTube se recortó sin la landing de la clínica que aparecía al lado (red sin marcas).
- **Software + marketing a la vista (Ricardo, 27-oct-2026):** el hero lleva la fórmula «Software con IA + Marketing de performance = un solo ecosistema» (`formula` en `HOME2_HERO`) y, después de los logos, la sección «Qué contratas» (`src/components/ecosistema/EcosistemaIncluye.tsx`): las dos piezas, cómo funcionan juntas y el precio, sacados de `MARKETING_BLOQUES` y `PLANES`. La misma sección va en `/ecosistema` (`#que-incluye`) y `/funciones` lleva la franja corta `EcosistemaFranja` («Vortex es la pieza de software del Ecosistema»).
- **Cifras:** sólo las que Ricardo dio para el deck técnico (clínica corporal 23x = US$ 2.250 / US$ 98; facial
  31x = US$ 2.449 / US$ 78; una sucursal de la red US$ 220.000 con US$ 35.000). No inventar casos externos: faltan videos o cifras de clientes con nombre.
- **Sin precio en el titular:** la tarea decía «menos de US$ 500» y el Ecosistema público vale 529.
- **Convenio Alta Qualità** (alta-qualita.cl, importadora de equipos de estética): contratar cualquier
  plan da «descuentos especiales» en máquinas. Sin porcentaje publicado hasta que Ricardo lo fije.

Guardián: `tests/home2.spec.ts`.

# `/agenda` en 4 pasos: boleta, tus datos, tu clínica, horario (Ricardo, 27-oct-2026)

Paso 1 boleta + «Quiero ahorrar» · paso 2 nombre, celular y correo («Continuar», no envía nada) ·
paso 3 la clínica: nombre, ubicación (sin web ni Instagram desde el 28-oct),
profesionales, conversaciones al mes, pacientes al mes y **«¿Qué necesitas?», texto libre
obligatorio** · paso 4 el calendario. Los rangos viven en `AgendaWizard.tsx` (`PROFESIONALES`,
`CONVERSACIONES_MES`, `PACIENTES_MES`).

- **El lead sale al CRM recién al enviar el paso 3** (un solo `contact`): si se mandara en el paso 2,
  el segundo envío llegaría a n8n como «Volvió a cotizar». Quien abandona en el paso 3 no queda en el CRM.
- Viajan como `ciudad`, `boxes_profesionales`, `conversaciones_mes`, `pacientes_mes` (pisa el legacy
  vacío) y `necesidad` (+ `necesidad_principal_label`), también en el `booking_confirmed`
  (`agendaClinicaFields` en `VentasLanding.tsx`). En Twenty los escribe el nodo «Twenty - Crear Lead»
  del Wizard (repo `baserow`, `datosClinicaAgenda`, aplicado el 27-oct) en `ciudad`, `profesionales`,
  `conversacionesMes`, `pacientesMes` y `necesidadPrincipal`. **Los ids de los rangos son contrato** con
  `RANGOS_AGENDA` de ese nodo: si cambias un id aquí, ese campo deja de llegar al CRM.
- En el celular el paso 3 esconde las imágenes del panel (`.clinicaVista`) y los rangos van como
  «rótulo | lista»; en escritorio, tres en una fila. Sin la animación de entrada (los ocho campos
  tardaban más de un segundo en aparecer).
- Guardianes: `tests/agenda-wizard.spec.ts`, `verificar-sitio.spec.ts`, `dispositivos-moviles.spec.ts`;
  helpers en `tests/agenda-helpers.ts`.

# PMFC con un solo ejemplo: el Facial 360 (Ricardo, 27-oct-2026)

En `/presentacion` (diapos `pmfc-p` a `pmfc-c`) y en el PMFC del home (`HOME2_PMFC`) las cuatro letras cuentan
la misma historia. **P**: algo que te distinga, el «Facial 360» (botox, vitaminas, HIFU, masaje) a US$ 1.800
frente a un botox suelto de US$ 180. **M**: nadie compra US$ 1.800 desde un anuncio; las campañas venden una
evaluación prepagada de US$ 20. **F**: en esa evaluación ya pagada se vende el Facial 360. **C**: Clinera es el
ecosistema con IA que soporta la operación. Reemplaza el caso «Lumina Face» (US$ 2.500, nombraba la red) y la
cuenta «la evaluación se paga sola» (US$ 50 − US$ 40), que no cuadra con una evaluación de US$ 20. Ricardo dio
el precio como «$1.800.000» y como «1800 dólares»: se publica US$ 1.800. Valores de referencia; no se publican
costos ni ganancia del Facial 360 porque no los dio. `/presentacion-tecnica` no cambió.

# Ecosistema a US$ 379 en promoción hasta el 26-nov-2026 (Ricardo, 27-oct-2026)

`PROMO_ECOSISTEMA` en `src/content/planes.ts`: mientras `promoEcosistemaVigente()` (hasta el 26-nov 23:59 Chile),
`PLANES[1].monthlyUsd` = 379, `precioNormalUsd` = 529 (tachado en la tarjeta), `AHORRO.ahorro` = «desde US$ 621»
y **`pagoUrl` vacío**: el Payment Link de Stripe cobra 529, así que no se muestra y el 379 se cierra en la reunión.
**Se evalúa al construir**: el sitio vuelve solo a 529 en el primer despliegue después del 26-nov (si nadie
despliega, sigue en 379; hay un recordatorio programado para el 27-nov). **Lo que NO vuelve solo** (texto
escrito a mano): `public/presentacion/index.html` (boleta, `#planes` con `data-promo`), `public/llms.txt` y
`llms-full.txt`. `/oferta-clinicas-esteticas` y `/super-promo` comparan contra `precioNormalUsd` (529).
Los artículos del blog siguen diciendo 529 a propósito. Guardianes: `tests/planes-vigentes.spec.ts` y
`tests/presentacion-4-diapos.spec.ts`.

# `/agenda`: verificación manual y confirmación de la clínica (Ricardo, 28-oct-2026)

El paso 3 ya **no pide web ni Instagram** y no llama a `/api/verificar-sitio` (la ruta y
`src/lib/verificar-sitio.ts` siguen, sin uso desde el formulario). Al apretar «Elegir mi hora» aparece
«Tu clínica se llama X y está ubicada en Y. ¿Correcto?» con **Sí, correcto** (envía al CRM, dispara el
`Lead` y pasa al calendario) y **Corregir** (vuelve a los campos sin enviar nada). El lead viaja con
`sitio_web_estado: "manual"` → Twenty «Método verificación» = **Verificación manual** (`MANUAL`, nodo del
Wizard en el repo `baserow`) y queda en Nuevo: lo verifica el closer. El `Lead` de Meta sale para todo el
que confirma (antes sólo con web verificada).

**El calendario ya no espera la config de n8n.** `StepClineraScheduler` esperaba 2,5 s a
`/webhook/clinera-agenda-config`, que tarda 2–5 s; al pasarse caía al embed de app.clinera.io, que ofrece
el día UTC en curso con horas de madrugada (02:45, 03:30…). Ahora parte en el calendario nativo
(mañana en adelante, horario de oficina) y la config se pide en segundo plano (sólo aporta `duracionMin`).
El embed queda sólo para «usa el calendario clásico» cuando falla la reserva.

Guardianes: `tests/agenda-wizard.spec.ts` (confirmación, «Corregir», `manual`) y los que usan
`enviarClinica` de `tests/agenda-helpers.ts`.

# `/planes2`: Hex · Flux · Vortex · Ecosistema (Ricardo, 29-oct-2026)

Superado el 25-nov-2026: `/planes2` ahora muestra los planes por profesional (ver la última sección).

Vista previa sin indexar del modelo de planes nuevo. **`/planes` no cambia** hasta que Ricardo apruebe; al
aprobar, `/planes` pasa a ser esta página (y `/planes2` vuelve a redirigir).
**Aprobado el 4-nov-2026: `/planes` ya muestra este modelo** (ver «`/planes` publica Hex · Flux · Vortex · Ecosistema» al final). Fuente única:
`src/content/planes-nuevos.ts` (no es `planes2.ts`, que es el catálogo viejo de `/go/exito`).

- Hex US$ 35 · Flux US$ 55 · Vortex US$ 279 · Ecosistema US$ 379. Solo clientes nuevos; los actuales mantienen plan y precio.
- **Dos CTA:** «Prueba gratis» (Hex, Flux) → `app.clinera.io?plan=…` y «Hablar con ventas» (Vortex, Ecosistema) →
  `/agenda?plan=…`, ambos con la query de la visita. Sin link de pago todavía.
- **Oferta: 20 % por 6 meses en Vortex y Ecosistema durante todo noviembre** (hasta el 30-nov 23:59 Chile): 223,20 / 303,20.
  Se evalúa en el navegador: pasada la fecha, la tarjeta vuelve sola al precio normal.
- Lo que falta decidir va visible como `[PENDIENTE: …]`. Sin implementación, permanencia ni precios viejos (lo vigila el test).
- **Vortex trae 5.000 conversaciones y 28.000 créditos de IA al mes** (Ricardo, 29-oct). Lo mismo se publicó ya en `/planes`
  y `llms*.txt`, junto con los paquetes nuevos de conversaciones: 1.000 por US$ 98 y 5.000 por US$ 198 (antes 500 por US$ 15).
  Reemplaza el «~933 conversaciones» que salía de dividir los créditos, también en los artículos del blog de créditos y modo Agentic.
- Insignia en el borde de la tarjeta («Prueba gratis» o «20% OFF») y logos de canales junto al nombre.
- Guardián: `tests/planes2.spec.ts`.

# `/contrata`: landing L2 «Software» con Hex y Flux (Ricardo, 4-nov-2026)

Superado el 5-nov-2026: ahora es el wizard (ver abajo). La trampa `/contrata/:path+` sigue vigente.

`/contrata` era una redirección 308 a `/planes`; ahora es la landing L2 (la L1, el Ecosistema, es `/agenda`).
Boletas de Hex (US$ 35, WhatsApp con 50 conversaciones) y Flux (US$ 55, WhatsApp con 200), con la identidad
de `/agenda`. **Desde el 4-nov todos los planes traen WhatsApp**: Hex ya no va «sin WhatsApp» en
`planes-nuevos.ts`, la fuente común de `/planes2` y `/contrata` (`/planes` no la usa y no cambió).
- **Alta:** Hex y Flux no tienen link de pago; el botón es «Prueba gratis» → `app.clinera.io?plan=…` con la
  query de la visita, igual que `/planes2`.
- `noindex`, en `robots-txt.ts`, fuera del sitemap, sin el flotante «Ver demo» ni el CTA móvil.
- **Trampa:** la regla de subrutas tiene que ser `/contrata/:path+`. Con `:path*` también calza `/contrata` a
  secas y la página nunca se ve. Además, los navegadores que ya visitaron `/contrata` pueden tener guardado el
  308 viejo a `/planes`.
- Guardianes: `tests/contrata.spec.ts` y `tests/planes2.spec.ts`. Capturas: `docs/contrata-capturas/`.

# `/planes` publica Hex · Flux · Vortex · Ecosistema (Ricardo, 4-nov-2026)

Superado el 5-nov-2026, ver más abajo.

`/planes` renderiza `PlanesNuevos publico` (catálogo `planes-nuevos.ts`, todos los planes con WhatsApp: Hex 50
conversaciones, Flux 200). `PlanesV3`, `PlanesVigentes` y `planes.ts` **no cambiaron**: los siguen usando `/promo`,
el home, `/agenda` y las landings. El modo `publico`:
- **No publica las notas `[PENDIENTE: …]`** (`sinPendientes`/`faqPublica`). La FAQ «¿La prueba pide tarjeta?» se cae
  porque su respuesta era sólo la nota. Siguen abiertas para Ricardo: tarjeta en la prueba, qué pasa si no eligen plan
  al terminar la prueba, si el 20 % es acumulable, URL de soporte para clientes actuales, extras de créditos de IA.
- Conserva lo que exigían las reglas del `/planes` anterior: la FAQ «la publicidad se paga aparte», la boleta de ahorro,
  `PmfcSection compacto` y la línea «Vortex es la C de PMFC…» (`PLANES_BAJADA`).
- **Links de pago:** salen de `pagoUrl` de `planes.ts`, enlace pelado con `data-plan*` y sin `onClick` (ver «El clic a
  `buy.stripe.com`»). El texto dice lo que cobra el link: «Contratar Vortex ahora · US$ 279/mes», porque en noviembre la
  tarjeta muestra el 20 % (223,20) y el link cobra 279. El del Ecosistema sigue oculto mientras dure la promo de 379
  (el link cobra 529), igual que antes.
- **Pendiente con fecha:** `planes.ts` vuelve el Ecosistema a 529 el 27-nov; `planes-nuevos.ts` dice 379 fijo. Desde
  esa fecha `/planes` diría 379 y la boleta, `/agenda` y las landings 529, y el link del Ecosistema (529) reaparecería
  bajo una tarjeta de 379. Hay que decidir antes del 27-nov.
- JSON-LD y metadata de `/planes` salen de `PLANES_NUEVOS` (no de `softwareOffers`, que sigue en el home).
- Pruebas que ya fallaban en `main` antes de este cambio: `aeo-entidad.spec.ts` (2), «/planes y la presentación lo
  muestran» (el deck ya no trae «Reunión de marketing cada semana») y `analytics.spec.ts` 4) (busca la tarjeta «hurricane»).

# Hex es el plan a vender: CTA principal al checkout de Stripe (Ricardo, 4-nov-2026)

Superado el 5-nov-2026, ver más abajo.

En `/contrata`, `/planes` y `/planes2`, Hex va primero, con la insignia «Recomendado», y su botón principal es el
Payment Link `HEX_PAGO_URL` (`planes-nuevos.ts`, `cta: "pago"`). Flux sigue con «Prueba gratis» como botón
secundario, y Vortex y Ecosistema siguen con «Hablar con ventas».
- **El link va pelado**, sin `onClick`, con `data-plan` / `data-plan-name` / `data-plan-value`. Así, al hacer clic,
  `Analytics.tsx` cuenta el `InitiateCheckout` y le agrega el `client_reference_id` (gclid, GA, fbc, fbp, UA).
- **Los `utm_*` de la visita** se le suman al link con `conUtm()`. El resto de la query no viaja: el gclid ya va en
  el `client_reference_id`. Se comprobó con un clic real en Chromium.
- **Lo que cobra el link no está verificado:** la llave de Stripe del entorno no tiene permiso para leer Payment
  Links, y `data-plan-value` dice 35. Si el precio cambia en Stripe, hay que cambiar `monthlyUsd` y el link a la vez.
- **«Parte con Hex» (Ricardo, 4-nov-2026, 2.ª vuelta):** el encabezado de `/planes` y `/planes2` dice «Elige tu plan.
  Parte con Hex.» y lleva un botón al Payment Link de Hex (`data-cta-encabezado`, pelado, con los utm). La prueba
  gratis sigue existiendo, pero es de Flux y ya no es el punto de partida. **Hex es el único CTA principal**: Flux,
  Vortex, Ecosistema y el «Hablar con ventas» del cierre van con botón secundario, sin degradado. Lo vigila
  `tests/planes-vigentes.spec.ts`.

# `/planes`: Flux 79 · Hex 179 · Vortex 279, sin Ecosistema (Ricardo, 5-nov-2026)

- `/planes` muestra `PLANES_PUBLICOS` (`planes-nuevos.ts`); `/planes2` conservaba el Ecosistema hasta el 25-nov (ahora son los planes por profesional). Flux recomendado.
- Cada tarjeta y el encabezado van al Payment Link de `src/content/checkout.ts` (`CHECKOUT_URL`), **sin código de promoción**, pelado con `data-plan*` (Analytics.tsx).
- Se quitaron de `/planes` la boleta de ahorro y `PLANES_BAJADA`; queda `PmfcSection compacto`.
- `/presentacion` muestra los cuatro (Flux, Hex, Vortex, Ecosistema), escritos a mano. `/presentacion-tecnica` sigue con dos planes.
- Flux y Hex no tienen IA: «Clinera Intelligence» va solo en Vortex.
- Esto deja obsoletas las secciones del 4-nov «/planes publica Hex · Flux…» y «Hex es el plan a vender».
- `PROMO_CODE` es `CLINERA50X3` (cupón `FPxQMFcc`, Ricardo, 5-nov-2026). `/planes` llama `checkoutUrl` sin `promo` y cobra el precio de lista. El 50% de `/contrata` no usa ese Payment Link: va en la Checkout Session del carrito (sección de abajo).
- El Payment Link de Hex (`14AdRbdBnfD49wTgwz1441M`) cobra US$ 179 (confirmado por Ricardo el 5-nov-2026).
- Guardianes: `planes-vigentes.spec.ts`, `planes2.spec.ts`, `checkout.spec.ts`, `presentacion-planes.spec.ts`.

# `/contrata` es el carrito de Flux modular (Ricardo, 5-nov-2026)

El wizard de 3 planes se borró. La página es una ficha de producto (gesto de Mercado Libre, colores de Clinera): Flux arriba con «Agregar al carrito», los adicionales en «También puedes agregar», y el icono del carrito abre un cajón. **Activar**, dentro del cajón (y en la barra fija del celular), abre el pago. El correo lo pide Stripe en el Checkout, no un formulario antes. Catálogo y totales en `src/content/carrito-flux.ts`. Flux a US$ 29 de esta página es otro producto que el Flux de `/planes`. En la pantalla Flux puede estar en 0 hasta que se agrega; `sanear()` del checkout igual lo deja en 1.

El tono (Ricardo, 5-nov) es de dueño y de apuro, en tú de Chile, sin perder el carrito: «Haz que sea tu clínica» en el titular, «Depende de ti elegir lo adicional» sobre los adicionales y «No pierdas más tu tiempo» junto a Activar. La frase de Mercado Libre se queda en el hero porque la página se arma como una compra; no se copian el logo ni el amarillo.

- **Regalo de noviembre.** Email marketing y Automatizaciones se muestran como «Regalo de noviembre» y no se cobran mientras `regaloVigente()` (hasta el 30-nov-2026 inclusive, hora de Chile, `GIFT_UNTIL`). Desde el 1-dic-2026 son adicionales normales de US$ 9 (`clinera_email_marketing_usd_m`, `clinera_automatizaciones_usd_m`). Si quien contrató en noviembre los conserva sin cobro **no está decidido**: el copy dice «Regalo de noviembre» y no promete que sigan gratis. `sanear()` los deja en 0 mientras el regalo está vigente, así el checkout no arma esas líneas.
- El 50% × 3 meses es el código `CLINERA50X3` (cupón `FPxQMFcc`, sin `applies_to`: el 5-nov-2026 se confirmó por API que cubre todo el carrito) en la Checkout Session (`POST /api/contrata/checkout`). Si Stripe rechaza el código, se reintenta la sesión sin descuento y la respuesta trae `promo: false` junto con la URL: el navegador igual abre Checkout. La página quita el 50% solo cuando llega `promo: false`. Sin URL (503, sin llave o sin Prices), el botón ofrece «Agendar reunión». Esta ruta no crea Products ni Prices.
- La fecha del banner («Solo por hoy…») sale de `src/lib/urgencia-dias.ts` en el navegador (`useSyncExternalStore`): el HTML del servidor no la trae, y el reloj de Playwright la puede fijar.
- `?plan=hex` premarca Instagram y Facebook; `?plan=vortex` suma el Agente IA. El carrito se guarda en `sessionStorage` (`contrata_carrito`) y vuelve con `?pago=cancelado`. El éxito es `?pago=ok` en la misma ruta: `/contrata/:path+` sigue redirigiendo a `/planes`.
- `window.clineraStripeRef` (en `Analytics.tsx`) arma el `client_reference_id` porque el CTA es un botón, no un enlace a `buy.stripe.com`. El Purchase del carrito usa `metadata.lista_usd` (`fuente=contrata_carrito` en `meta-purchase.ts`).
- `/kimi` lleva el carrito en la misma página (ficha de Flux con «Agregar al carrito», carril horizontal de adicionales y cajón que cierra con Activar). El HTML no importa `carrito-flux.ts`: los precios del carril están escritos a mano y tienen que coincidir con ese catálogo. `/home-nuevo` sigue mandando a `/contrata?plan=flux`. Hex 179 y Vortex 279 no salen en ninguna de las dos. La línea «Regalo de noviembre, luego USD 9/mes» está escrita a mano: no se apaga el 1-dic como el carrito. La foto de Método Hebe sigue de placeholder.
- Guardianes: `tests/contrata.spec.ts`, `tests/carrito-flux.spec.ts`, `tests/contrata-checkout.spec.ts`, `tests/urgencia-dias.spec.ts`.

# `/contrata` es la landing de la demo de 7 días, y el embudo Lead → Trial → Uso real (Ricardo, 6-nov-2026)

`/contrata` a secas (con o sin `utm`) muestra `public/kimi-gratis/index.html`: rewrite `beforeFiles` en `next.config.ts`
con `missing` de `pago`, `plan` y `carrito`. **El carrito de Flux no se borró**: `/contrata?plan=…` (los botones de `/kimi` y
`/home-nuevo`; parte con Flux), `/contrata?carrito=1` (carrito vacío, lo usan las pruebas) y la vuelta de Stripe `/contrata?pago=ok|cancelado` siguen en `FluxCarrito`. Si se quita una de esas
dos condiciones, la confirmación de compra o la entrada al carrito caen en la landing. Los precios de esa landing
(Flux 79, Hex 129, Xcale 149) no son los del carrito (Flux 29). El `source_path` del lead es la ruta real
(`/contrata` o `/kimi-gratis`). Detalle de la landing:

- `/kimi-gratis` es la prueba aparte de la demo de 7 días (Ricardo, 6-nov-2026). No reemplaza `/kimi` ni `/kimi2`: el titular es «Crea tu cuenta gratis» y el botón «Registra y activa tu clínica». Los precios de lista viven solo en `public/kimi-gratis/index.html` (Flux 49, Hex 129, Xcale 149; Xcale es el ex Vortex, solo en esta landing, sin descuento del primer mes y sin el cobro de Chile). Las tres cards incluyen Clinera Intelligence; en Xcale va con los 5000 créditos («Clinera Intelligence · 5000 créditos»). El botón negro de esa card lleva el wash del home detrás (un campo grande azul → lila → rosa, no un halo corto) y es el Payment Link `https://buy.stripe.com/8x29AV7cZ9eG9wTgwz1441O` (`data-plan-value` 149, sin `data-abrir-cuenta`: si lo lleva, el click abre el modal y no sale a Stripe). El modal no recomienda plan (7-nov-2026): dice «Conecta WhatsApp, Facebook e Instagram y agenda pacientes con IA. 7 días, sin tarjeta de crédito.» para los tres planes. El celular se lee del input real y se normaliza como en `telefono.ts` (si pegan el +56, queda el nacional). Al enviar, el POST del lead va con `keepalive` y la página abre `https://app.clinera.io/auth/register` con `nombre`, `email`, `telefono` (E.164), `clinica` y `plan` (`xcale` / `flux` / `hex`). Los mismos datos quedan en `sessionStorage` `clinera_cuenta`. Flux y Hex no tienen Payment Link. La página es HTML estático: `Analytics.tsx` no le agrega el `client_reference_id`. **Lead del pixel (6-nov-2026):** la página carga el pixel `2251201709002818` escrito en el HTML (como las otras estáticas, con el mismo corte de localhost y `*.vercel.app`, así que en la vista previa no sale nada). Al enviar el modal sale `Lead` US$ 3 una vez por sesión (`cl_lead_kimi_gratis`): pixel con `eventID` y `/api/meta/capi` con el mismo `event_id` y correo y celular hasheados, que además viaja a `/api/wizard` como `event_id`. `content_name` distingue `kimi_gratis_registro` de `kimi_gratis_asistencia`. Trial, Real-usage y Purchase NO salen de esta página. El plan se elige después de los 7 días, dentro de la plataforma. `noindex` y en `robots-txt.ts`. El único botón lila es el del cierre (`#comenzar`): sólido `#7C3AED`, hover `#6D28D9`, sin box-shadow. El «neon» es el wash del home detrás del titular y del botón (radiales grandes azul → lila → rosa). Ricardo rechazó el glow neón pegado al botón («lila de 1998») y también el halo corto. El header no lleva CTA. La barra móvil dice solo «Crea tu cuenta», sin el nombre del plan. El resto de los CTA primarios es negro `#111`. Diseño del 6-nov: la barra móvil se esconde mientras el botón del hero está en pantalla (clase `mcta-arriba`, no `hidden`, que lo manejan el modal y el cierre); en el celular el modal sube como hoja desde abajo y avisa «Después terminas tu registro en app.clinera.io» (se oculta en el modo WhatsApp); bajo 640 px los pares de botones van apilados. El texto de `[data-cuenta-resumen]` lo fija la prueba: se cambia el estilo, no la frase. Fusión home + Nexor (6-nov, Ricardo): Plus Jakarta Sans + Geist Mono en metadatos, fondo `#FAFBFC`, «gratis» del titular en degradado azul → violeta → magenta, franja «IA · Redes sociales · Agenda por profesional» bajo el hero (Ricardo la pidió en vez de las cifras del home), sección «Para el médico…» con lista numerada (01 Mensajes · 02 Inasistencias · 03 Ficha clínica · 04 Números) y cierre como tarjeta. Orden (6-nov, 2.ª vuelta): hero → franja → «Para el médico…» → logos en una caja cuadrada con 3 filas que se mueven y al lado «El sistema que ocupan las grandes redes de clínicas del país» → banda negra «Más tiempo con tus pacientes. Menos tiempo en el WhatsApp.». El hero dice «Demo de 7 días · Para médicos y clínicas». El WhatsApp de la mitad y del cierre va con borde (`wa-sec`), no verde lleno: un solo color fuerte por bloque. En el celular la barra fija se va al llegar al cierre (`mcta-fin`). **app.clinera.io/auth/register NO lee `nombre`, `email`, `telefono`, `clinica` ni `plan`** (solo `lang` y `token`, revisado el 6-nov): el formulario de alta queda vacío hasta que el equipo de Clinera lo programe.


Embudo de la campaña: **Lead** (landing, pixel + CAPI US$ 3) → **StartTrial** (creó su cuenta en app.clinera.io) →
**UsoReal** (conectó WhatsApp y tuvo su primera conversación dentro de los 7 días) → **Purchase** (Stripe). Trial y Uso
real los manda n8n desde el webhook que llama app.clinera.io: `integrations/n8n/clinera-app-eventos/README.md`.
La foto de Método Hebe de esta landing es `public/kimi-gratis/hebe-equipo.webp` (el equipo en la recepción, 7-nov-2026); `/kimi/hebe-testimonio.jpg` de `main` es un placeholder de 22 KB y no se usa acá. **Franja y cierre (7-nov-2026):** la franja «IA · Redes sociales · Agenda por profesional» son tres tarjetas con el mismo margen e ícono (la primera tenía `padding-left:0`); el cierre dice «Crea tu cuenta GRATIS» con «gratis» en degradado grande, y el botón «Crea tu cuenta» + chip blanco «GRATIS» (Ricardo: «no pierde nada»), con «7 días gratis · Sin tarjeta de crédito · Sin costo de implementación». **URL principal `/prueba-gratis` (7-nov-2026, Ricardo):** sirve la misma landing (rewrite a `/kimi-gratis/index.html`, siempre, también con `?plan=`). Es el destino de «Regístrate gratis» (`REGISTRO_PATH` en `CtaPar.tsx`) y de la bio de Instagram. `/contrata` sigue sirviéndola para los anuncios y links que ya circulan (y el carrito con `?plan=`, `?carrito=` o `?pago=`). **Más marketera (7-nov-2026, Ricardo aplicó 1, 2, 4, 5 y 6):** el chat del hero se escribe solo y termina con la cita «Pagada ✓» cayendo en la agenda (animación CSS en loop, quieta con reducir movimiento); píldora «🔥 Prueba gratis de noviembre · quedan N días» calculada en el navegador hasta el 30-nov 23:59 de Chile y escondida después; sección «Antes y con Clinera» (sin cifras inventadas); cada botón principal dice «Crea tu cuenta GRATIS» (chip «GRATIS»; Flux y Hex «Pruébalo GRATIS») y lleva al lado «✓ Sin tarjeta de crédito · ✓ Sin costo de implementación» (el registro de app.clinera.io dice «Sin tarjeta de crédito»). La barra móvil la pinta también el JS (`barBtn.innerHTML`). **Celular (7-nov-2026, para filtrar leads falsos):** largo exacto por país (Chile 9 dígitos que empiezan con 9), sin cortar en silencio lo que sobra; mientras escribe, el campo solo acepta dígitos hasta ese largo y saca el `+56` si lo pegan (sin `maxlength` en el HTML, que cortaría el pegado); se rechazan números de relleno (todos iguales, 12345678, 87654321 tras el primer dígito) con un mensaje que dice cuántos dígitos van. Hasta que el equipo de Clinera programe ese webhook, StartTrial y UsoReal no salen. Guardianes: `tests/kimi-gratis.spec.ts`,
`tests/contrata.spec.ts`, `tests/clinera-app-eventos.spec.ts`.

# `/contrata`: el relato del celular no es sticky (8-dic-2026)

El bloque «Así trabaja Clinera» de `public/kimi-gratis/index.html` (lo que sirven `/contrata`, `/prueba-gratis` y `/kimi-gratis`) se rompía en el WebView de Instagram en iPhone: la ventana era `position: sticky` y ~56vh, tapaba el paso activo, y los trozos absolutos movidos con `transform` (AURA · IA, Pagada, la ficha) no los recortaba `overflow: hidden` una vez que `sticky` y el `overflow-x: hidden` de la página los promovían a capa. En ≤900px esa ventana se esconde y cada paso lleva su tarjeta en el flujo (`.r-mini`); el escritorio sigue con la escena sticky. No reponer `vh`, `sticky` ni `transform` en esa variante. La barra fija suma la clase `mcta-tapa` cuando un botón queda en la franja de abajo. Se sacaron de esta landing las secciones que repetían lo mismo (cifras del hero, antes/después, el banner negro, «Cómo funciona» e Intelligence suelto); `/contrata-mx` es otra copia y no cambió. Guardián: `tests/kimi-gratis.spec.ts`.

# Dos CTA en todo el sitio: «Regístrate gratis» y «Solicita asistencia» (Ricardo, 7-nov-2026)

Reemplaza «Contratar Hex» + «Hablar con ventas» (4-nov) y «Agendar reunión» (20-oct). Todo sale de
`src/components/cta/CtaPar.tsx` (`CtaPar`, `CtaRegistro`, `CtaAsistencia`); una sección nueva usa eso.
- **Principal «Regístrate gratis»** → `/contrata` (la landing de la demo de 7 días) con la query de la visita,
  **sin** `plan`, `pago`, `carrito` ni `session_id`: con esas claves `/contrata` abre el carrito de Flux.
- **Secundario «Solicita asistencia»** → el formulario de `/crear-cuenta`, como enlace de texto (desde el 25-dic-2026; ver al final).
- Menú, pie, barra fija del celular (en escritorio solo el principal; el `display:none` lleva `!important` porque el
  botón trae display en línea), home, landings `software-vertical`, blog y secciones que ya usaban el par.
- Fuera de la regla, igual que antes: formularios (`/agenda`, `/reserva-tu-hora`, `/reunion`), partners, `/oferta-clinicas-esteticas`,
  `/super-promo`, `/promo`, decks, `/kimi`, `/home-nuevo`, `/go/exito`, `/firma`, `/gracias`.

**Planes con prueba gratis: Flux US$ 79 · Hex US$ 129 · Xcale US$ 149** (Flux era US$ 49 con 2 profesionales hasta el 16-nov-2026; ahora 3 profesionales) (Xcale = ex Vortex, recomendado). Fuente única
`src/content/planes-trial.ts`; los usan `/planes` (`PlanesTrial h1`), la sección de planes del home y el JSON-LD
(`softwareOffers` de `schemas.ts`). Los mismos números están escritos a mano en `public/kimi-gratis/index.html`. Cada tarjeta
dice «Regístrate gratis»; cada tarjeta trae además «o paga <plan> ahora» con su Payment Link, pelado con `data-plan*` (Xcale desde el 7-nov; Flux y Hex desde el 23-nov-2026, URLs en `planes-trial.ts`; lo que cobra cada link no está verificado: la llave de Stripe no lee Payment Links). `/planes`
ya no lleva PMFC ni la boleta del Ecosistema. `/planes2`, `/promo`, el carrito de `/contrata?plan=` y `checkout.ts` no se tocaron.
El home: hero «Tú atiendes pacientes. Clinera responde el WhatsApp, agenda y cobra la evaluación», sin el bloque «Qué contratas»
(precios del Ecosistema) y con el FAQ de la prueba gratis (`home-faq.ts`). Siguen PMFC, casos, historia y convenio.
**Pendiente:** la banda `AgenteIABanda` de landings y blog todavía nombra Vortex y Ecosistema en su texto.
Guardianes: `home2.spec`, `planes-vigentes.spec`, `clinica-estetica.spec`, `sitio-dos-productos.spec`, `agente-ia-banda.spec`.

# Franja con pulso y tarjeta «Activa tu cuenta gratis» (Ricardo, 7-nov-2026, inspiradas en loops.so)

- **Franja:** cuatro bandas azul → violeta → magenta en el borde derecho que crecen al cargar (el pulso de
  electrocardiograma se sacó el mismo día, a pedido de Ricardo). En el home es `src/components/franja/FranjaPulso.tsx`;
  en `/prueba-gratis` (`public/kimi-gratis/index.html`) es la copia en HTML `.franja`. Decorativa (`pointer-events:none`), encima del contenido (`z-index:47`; detrás, los bordes de las secciones la cruzaban como líneas blancas) y debajo sólo del cierre y el pie (`z-index:48`) y del menú,
  44 px desde 1280 px de ancho y 10 px debajo; quieta con reducir movimiento.
- **Tarjeta flotante oscura** (escritorio y celular): íconos de WhatsApp, Facebook, Instagram y agenda, «Activa tu cuenta
  gratis», «7 días · sin tarjeta» y el botón. En el sitio Next reemplaza a la barra de dos botones de `StickyMobileCTA`
  (mismo componente y mismas rutas escondidas; en el celular suma «Solicita asistencia»). En `/prueba-gratis` es la misma
  `#mobile-cta` de antes, ahora `.flota`: conserva `[data-bar-accion]` y las clases `mcta-arriba`/`mcta-fin`, que ahora
  también la esconden en escritorio. La «×» la cierra por la visita (`sessionStorage`).
- **Sección del médico** de `/prueba-gratis`: cada fila es problema → «Lo que te cuesta» → «Con Clinera». Los
  `data-testid` `feat-*` se mantienen.

# Tarjetas en fila: todo alineado (Ricardo, 7-nov-2026)

Orden de Ricardo: «así en toda la página web, siempre los elementos alineados». En una fila de tarjetas (planes,
pasos, beneficios) el título, el precio, la lista, los íconos y sobre todo el botón quedan a la misma altura en todas,
aunque una tenga más líneas o un link extra abajo. En `PlanesTrial` (home y `/planes`) se hace con `subgrid`: cada
`.card` ocupa 7 filas del grid de `.planes` y la fila del link de pago queda vacía en Flux y Hex. En `/prueba-gratis`
el título y el botón de `.pcard` tienen alto fijo. Una fila de tarjetas nueva sigue la misma regla.

# Home solo software: prueba gratis, planes y blog (Ricardo, 7-nov-2026)

El sitio vende solo el software (sin marketing). Orden del home: hero → logos → «Empieza hoy. En 3 pasos» (prueba
gratis) → funciones del software → demo → planes (`PlanesTrial`) → testimonios → blog (3 artículos, `HOME2_BLOG.slugs`)
→ convenio → historia → fundador → preguntas → cierre «Pruébalo 7 días gratis». Contenido en `src/content/home2.ts`.
- **PMFC y los casos de campañas no se borraron: están escondidos.** `HOME2_MOSTRAR = { pmfc, casos }` en `home2.ts`
  y `MENU_PMFC` en `src/components/brand-v3/Nav.tsx`; cambiarlos a `true` los vuelve a mostrar. `/ecosistema` y el
  artículo de PMFC siguen publicados (no están enlazados desde el menú).
- **Menú: Software · Planes · Blog** (`/novedades`).
- **Metricads y «Meta y Google partner» también escondidos** (`HOME2_MOSTRAR.metricads`): el paso 2017 de la historia, el cargo, las credenciales y la tarjeta del canal de YouTube. Queda CNN Chile.
- Los artículos del blog del home no pueden nombrar competidores (prueba de `home2.spec`) ni las clínicas de la red.

# «Regístrate gratis» abre el modal de registro; /prueba-gratis es solo para anuncios (Ricardo, 7-nov-2026)

Todo enlace con `data-cta-registro` del sitio Next (menú, home, `/planes`, tarjeta flotante, landings) abre
`src/components/registro/RegistroModal.tsx`, montado en `layout.tsx`: un listener de clic global lo intercepta, así que
un CTA nuevo hecho con `CtaRegistro` lo hereda solo. El `href` a `/prueba-gratis` queda de respaldo sin JS. El modal
copia el contrato del de la landing: celular con largo exacto por país y sin números de relleno (`src/lib/registro-fono.ts`,
copia de la regla de `public/kimi-gratis/index.html`: si cambia una, cambia la otra), `Lead` US$ 3 al pixel y a CAPI con el
mismo `event_id` (`lead_web_…`, `content_name: web_registro`; el CAPI sale antes de cambiar de página), lead a `/api/wizard`
(`fuente: "Web <ruta> — registro <plan>"`) y después `app.clinera.io/auth/register` con los datos, el plan (`data-plan-elegido`
de la tarjeta; por defecto xcale), `lead_event_id`, fbp/fbc y utm. Guardián: `tests/registro-modal.spec.ts`.

(Reemplazado el 25-dic-2026: ver al final.) **«Solicita asistencia» también abre el modal (Ricardo, 7-nov-2026)**, en modo asistencia: título «Solicita asistencia»,
pide los mismos datos, manda `Lead` (`content_name: web_asistencia`) y el lead (`fuente: "Web <ruta> — asistencia"`) y
recién ahí abre WhatsApp de ventas. Solo se intercepta el enlace con `data-cta-asistencia` cuyo href es exactamente
`https://wa.me/56985581524?text=necesito%20asistencia`: `/oferta-clinicas-esteticas` y `/super-promo` tienen su propio
mensaje (es su atribución) y siguen directo a WhatsApp.

**Home sin cifras: las tarjetas y la caja de logos de /prueba-gratis (Ricardo, 7-nov-2026).** El hero ya no lleva «+1.500 · 3 sedes · Prepago» ni la franja `ClinicasLogos`: van las tres tarjetas IA · Redes sociales · Agenda por profesional (`IncluyeClinera`) y la caja de 3 filas de logos en movimiento junto a «El sistema que ocupan las grandes redes de clínicas del país» (`MarcasCaja`), en `src/components/home2/IncluyeYMarcas.tsx`. Las filas viven en `src/content/marcas-filas.ts`, copiadas de `public/kimi-gratis/index.html`: si cambia un logo en la landing, cambia en los dos. `HOME2_CIFRAS` sigue en `home2.ts` sin uso.

**`/agenda` parte directo en los datos, sin la boleta del ahorro (Ricardo, 7-nov-2026).** `/agenda` y `/agenda-google` abren en «Tus datos» (Paso 1 de 3) y siguen con «Tu clínica» y el calendario; ya no hay «Quiero ahorrar» ni botón «Volver». Desde el mismo día tampoco la lleva `/oferta-clinicas-esteticas` ni `/agenda?oferta=estetica379`: `conBoleta = false` en `AgendaWizard.tsx` (el paso 1 queda escondido, no borrado). La oferta de US$ 379 sigue en el texto de la landing y viaja al CRM en `servicio_interes_label`. Internamente los pasos siguen numerados 1–4 (`data-agenda-paso`): sin boleta se parte en el 2. El `ViewContent` de «Quiero ahorrar» ya no sale en `/agenda`. Esto reemplaza el paso 1 de las secciones «`/agenda` en 4 pasos» y «Modelo vigente».

**`/prueba-gratis` lleva la etiqueta de Google y es el destino de Google Ads (Ricardo, 7-nov-2026).** Los anuncios de Google van a `/prueba-gratis`, ya no a `/agenda-google`. `public/kimi-gratis/index.html` carga gtag (GA4 `G-FB5YV66KKJ` + Google Ads `AW-17578193353`, el mismo id de `/leads` e `/infraestructura`), con el corte de localhost y `*.vercel.app` del pixel. No es GTM a propósito: el contenedor GTM trae el pixel de Meta y la página ya lo carga escrito, así que GTM contaría cada PageView doble. Al registrarse sale `generate_lead` (US$ 3, `transaction_id` = el `event_id` del Lead de Meta) y `user_data` con correo y celular para las conversiones mejoradas. En Google Ads falta crear (o importar desde GA4) la conversión «generate_lead» y marcarla primaria: no vive en este repo.

**Xcale: «Clinera Intelligence» a secas y «Agente IA» con los logos de los modelos (Ricardo, 8-nov-2026).** En `planes-trial.ts` Xcale ya no dice «Clinera Intelligence · 5000 créditos»: dice «Clinera Intelligence» y suma «Agente IA» (`AGENTE_IA`), que `PlanesTrial` pinta con los logos de `MODELOS_IA` (Anthropic, Gemini, Z.ai, OpenAI y Moonshot AI, la de Kimi; SVG en `public/brand/ia/`, de lobehub/icons). La misma lista está escrita a mano en `public/kimi-gratis/index.html`, con los mismos logos desde el 8-nov (si se suma un modelo, va en los dos). Ojo: `src/content/ia-stack.ts` no nombra OpenAI; los logos los pidió Ricardo. Los 5000 créditos siguen solo como adicional (US$ 25).

**`/prueba-gratis`: inicio «Haz crecer tu clínica con inteligencia artificial» (Ricardo, 9-nov-2026).** Reemplaza «Crea tu cuenta gratis» en el hero (`.hero-ia`): etiqueta «Prueba gratis de 7 días · Sin riesgo», bajada «Conecta tus canales y empieza a atender con IA hoy», botón «Prueba gratis SIN RIESGO» (sigue abriendo el modal) y tres pasos (`data-testid="pasos-hero"`). El chat animado va a la derecha, grande y con los logos de los canales; el testimonio de la Dra. María del Valle bajó a la franja `.testi-franja`. La barra flotante y el cierre siguen diciendo «Crea tu cuenta GRATIS».

**`/prueba-gratis`: demo viva en el inicio (Ricardo, 9-nov-2026).** La visita es de doctores y clínicas de todo tipo y tiene que salir queriendo probar. La caja del chat (`[data-demo-viva]`) pide el nombre de la clínica y el tipo (estética, médica, dental, kinesiología, psicología, otra) y repite la conversación con ese nombre («WhatsApp de X», «soy la asistente de X»). Termina en «Actívalo en tu clínica GRATIS», que abre el formulario con la clínica ya escrita. Todo ocurre en el navegador (textos con `textContent`, sin enviar nada; solo un `demo_viva` al dataLayer). La tarjeta flotante se esconde mientras la demo está en pantalla (`mcta-demo`), porque tapaba ese botón en el celular. Solo estética y dental dicen «Paga tu evaluación»; el resto, «Confirma tu hora». Guardián: última prueba de `tests/kimi-gratis.spec.ts`.

**`/prueba-gratis`: titular que apunta al dolor (Ricardo, 9-nov-2026).** El h1 pasó de «Haz crecer tu clínica con inteligencia artificial» a «Mientras atiendes, un paciente te escribió y nadie le respondió»; la bajada responde con la solución («Con Clinera, la IA le responde en segundos y le agenda la hora»). El resto del inicio no cambió.

**`/prueba-gratis`: el titular vuelve a la prueba gratis (Ricardo, 9-nov-2026, 3.ª vuelta).** Ricardo pidió enfocarse en la prueba gratis: el h1 es «Prueba gratis sin riesgo y haz crecer tu clínica» y la bajada «Conecta tus canales y empieza a atender con inteligencia artificial» (su frase original). El titular del dolor («…nadie le respondió») duró unas horas y se sacó; la idea quedó en la segunda línea de la bajada.

# Aviso a Comercial por cada registro de la prueba gratis (Ricardo, 10-nov-2026)

Cada registro o «Solicita asistencia» de `/prueba-gratis`, `/contrata` y el modal del sitio publica en
[Clinera] Comercial «X (clínica) completó el formulario», con celular, correo, plan y origen. Antes sólo
avisaba el lead que agendaba (`Filtrar agendamiento wizard`), y un registro no agenda. Son dos nodos del
Wizard (`A3wOPmhQjit8VswM`), al final de «Solo etapa de contacto»: «Filtrar registro landing» →
«Chat - Registro landing». **El filtro lee `servicio_interes_label`** («… demo 7 días» / «Solicita
asistencia»): si cambia esa etiqueta en la landing o en `RegistroModal.tsx`, el aviso deja de salir sin
error. Aplicador: `integrations/n8n/aplicar_wizard_aviso_registro.py` (simulacro; `--aplicar`;
`--deshacer`); copia la URL de la sala del nodo vivo, no va en el repo. La fuente canónica del Wizard
vive en `baserow/sales/n8n/`: un aplicador de allá que reemplace el workflow entero borra estos nodos.

# `/agenda` abre la prueba gratis; ventas vive en `/hablar-con-ventas` (Ricardo, 10-nov-2026)

El QR impreso para la expo apunta a `clinera.io/agenda` y no se puede cambiar. Por eso **`/agenda`
redirige a `/prueba-gratis`** (307, conserva la query) y el formulario de ventas (`AgendaWizard`) se
mudó a **`/hablar-con-ventas`**: todos los enlaces, redirecciones (`/reunion`, `/clinica-estetica`…),
sitemap, `llms*.txt` y pruebas apuntan ahí. Las secciones de arriba que dicen `/agenda` describen ese
mismo formulario. No volver a enlazar `/agenda` desde el sitio: quien haga clic caería en la prueba gratis.
- `/agenda-google`, `/oferta-clinicas-esteticas` y `/reserva-tu-hora` no cambiaron.
- `source_path` de los leads pasa a `/hablar-con-ventas`. En n8n (Wizard) dos nodos reconocían el
  formulario por la URL «/agenda» («Notify Google Chat» y «Twenty - Crear Lead»): el sitio ahora manda
  `paso1_pregunta: "necesidad"` para que el aviso siga igual; la nota de origen de Twenty ya no dice
  «clinera.io/agenda» hasta que se actualice ese nodo (cosmético).
- Un anuncio que todavía apunte a `/agenda` lleva a la prueba gratis.
- El 307 es a propósito: terminada la expo se puede devolver `/agenda` sin que los navegadores recuerden el desvío.

# «Prueba gratis» va directo a app.clinera.io, sin formulario previo (Ricardo, 10-nov-2026)

Con el webhook de la plataforma andando (`account_created` → n8n `mETMBrWPCelwvOuy`: StartTrial a Meta,
negocio en Trial, aviso a Comercial, Loops), el formulario intermedio sobra. Todo botón de registro
(`[data-abrir-cuenta]` / `[data-elegir]` en `public/kimi-gratis/index.html`, `a[data-cta-registro]` en el
sitio) hace `location.assign` a `app.clinera.io/auth/register?plan=…` con utm, fbclid, gclid, fbp y fbc
(y `clinica` si la escribieron en la demo viva). Reemplaza «Regístrate gratis abre el modal» del 7-nov.
- **«Solicita asistencia» sigue abriendo el formulario** (landing y `RegistroModal`): ese sí es un lead.
- **Ya no salen desde el registro:** el `Lead` de Meta (pixel + CAPI), el `generate_lead` de Google ni el
  POST a `/api/wizard`. El aviso «Registro en la prueba gratis» del Wizard queda sólo para asistencia.
  Sale `InitiateCheckout` (pixel) y `prueba_gratis_ir_app` / `registro_ir_app` (dataLayer) al hacer clic.
- **Quien no termina el registro en la plataforma ya no queda en el CRM.**
- El celular del lead depende de que el webhook mande `telefono` (el 10-nov llegó vacío en la prueba).
- El código del formulario de registro sigue en los dos archivos, sin uso: volver atrás es quitar el
  `irAlta()` de `abrirCuenta` y el `location.assign` del listener de `RegistroModal`.

# `/voz`: tres llamadas reales del agente de voz para la expo (Ricardo, 11-nov-2026)

Tres grabaciones de Sofía (agente de voz de la red) a leads que agendaron, en `public/voz/*.mp3` (64 kbps, mono),
con la ficha de cada una en `src/content/voz-casos.ts`. **Son pacientes reales** y en el audio se oye su nombre de
pila y la marca de la clínica: Ricardo confirmó que se publican (11-nov). La página es `noindex`, va en
`robots-txt.ts` y no entra al sitemap; el texto no nombra pacientes ni clínicas. Las grabaciones salen de la API de
Vapi (`GET api.vapi.ai/call/<id>` → `artifact.presignedMonoUrl`; el `recordingUrl` sin firmar da 400).
Guardián: `tests/voz.spec.ts`.

**Build de producción caído por Google Fonts (11-nov-2026).** El merge de `/voz` (#465) quedó en `ERROR` en
`clinera-website` porque el build no pudo bajar JetBrains Mono de Google Fonts (`module-not-found` en
`[next]/internal/font/google/...`), mientras `clinera-web-preview` compiló el mismo SHA sin problema. Es una falla
de red de Vercel, no del código: se arregla con otro build (un merge nuevo a `main`). Si un link nuevo da 404 más de
15 min después del merge, revisa primero `GET api.vercel.com/v6/deployments?target=production`: `state: ERROR` es esto.

Se repitió el 24-dic-2026 con el merge #524: `clinera-website` falló a los 22 s y `clinera-web-preview` compiló el
mismo SHA; la vista previa del mismo árbol también había compilado en `clinera-website`. No se leyó el registro del
build, así que la causa no está confirmada. **Se puede ver sin acceso a Vercel:** `GET /repos/{repo}/commits/{sha}/status`
en GitHub trae el resultado de cada proyecto. Mientras falla, clinera.io sigue en la versión anterior.

Otra vez el 30-dic-2026 con el merge #567. Desde ese día nadie usa `next/font/google`: las páginas de partners eran las únicas
y ahora toman JetBrains Mono de `src/app/fonts.css` (Outfit no se alcanzaba a ver: `partners.css` ya la pisaba con Inter). **No volver a importarlo.**

# Prueba social del inicio: probada y retirada (Ricardo, 11-nov-2026)

El mismo día se puso y se sacó una píldora verde «La IA atiende 21.000 conversaciones y agenda 2.100 citas al
día» (promedios de Ricardo, estilo vita.lat) sobre el titular del home y de `/prueba-gratis`. Ricardo pidió
quitarla completa; volvieron el eyebrow del home y «Prueba gratis de 7 días · Sin riesgo» en la landing. Si se
repone: en celular la frase larga parte en dos y el punto queda suelto; usar una versión corta en una línea.

# `/nace`: propuesta para Clínica Nace (Ricardo, 12-nov-2026)

Página estática (`public/nace/index.html`, rewrite en `next.config.ts`) para la reunión con Nace del 19-nov.
El foco es **un solo número de WhatsApp para las 4 sucursales** (Santiago, San Miguel, La Florida, Providencia):
AURA consulta las 4 agendas antes de responder, y cada persona del equipo ve en la bandeja solo lo suyo
(coordinación central, recepción por sucursal, médico). Las animaciones son CSS + un poco de JS, sin librerías.
Cotización: Xcale + 240 profesionales extra (50 % de descuento) + 1 sucursal + 23.000 conversaciones =
**US$ 2.342/mes** (lista US$ 3.422), y encima un **descuento adicional de 50 % los primeros 6 meses: US$ 1.171/mes**,
desde el mes 7 US$ 2.342 (Ricardo, 12-nov: «nuestro objetivo es trabajar con ellos»). Escrita a mano: si cambian los
precios de `planes-trial.ts`, no se actualiza sola. La portada (`#dolor`) muestra el logo de Nace y una foto de su propio
sitio (`public/nace/assets/`) en formato de publicación: Instagram y Facebook piden iniciar sesión y no dejan bajar fotos.
Pacientes y médicos de la animación son de ejemplo. `noindex`, en `robots-txt.ts` y fuera del sitemap.
Guardián: `tests/nace.spec.ts`.

# Home enfocado en la prueba gratis (Ricardo, 12-nov-2026)

El inicio del home es el de `/prueba-gratis`: «Prueba gratis sin riesgo y haz crecer tu clínica», un botón grande
«Crea tu cuenta GRATIS» (directo a `app.clinera.io/auth/register`), la línea «7 días gratis · Sin tarjeta de crédito ·
Sin costo de implementación» y «Solicita asistencia» como link chico. A la derecha va la **demo viva**
(`src/components/home2/DemoViva.tsx`, copia de la caja `[data-demo-viva]` de `public/kimi-gratis/index.html`: si cambia
el guion en una, cambia en la otra). Su botón final lleva `data-clinica` y `RegistroModal` lo agrega a la URL de alta.
- **Orden:** hero → 3 pasos → tarjetas IA/redes/agenda → logos → funciones → video → planes → testimonios → preguntas →
  blog → historia → fundador → convenio → cierre. Historia, fundador y convenio bajaron; no se borró nada.
- **El texto global «Regístrate gratis» no cambió** (menú, landings, blog). `CtaRegistro` tiene la prop `texto` y
  `PlanesTrial` la prop `ctaTexto`: solo el home dice «Crea tu cuenta GRATIS» y «Pruébalo gratis 7 días». `/planes` sigue igual.
- La tarjeta flotante se esconde mientras la demo está en pantalla (`StickyMobileCTA`).
- `HOME2_HERO.formula` quedó en `home2.ts` sin uso.
- `tests/analytics.spec.ts` 1) ya fallaba antes: busca `#meta-pixel`, que salió cuando el pixel pasó a GTM (16-oct).
- Guardián: `tests/home2.spec.ts` (orden, textos y la demo viva hasta el alta).

# Eventos con valor y campaña de tráfico en Chile (Ricardo, 13-nov-2026)

Ricardo quiere hacerse conocido en Chile y que la venta sea automática (prueba gratis → pago). El sitio manda
tres eventos con valor al dataset `2251201709002818`, por pixel y por `/api/meta/capi` con el mismo `event_id`:
**`VisitaWeb` US$ 1** (primera página de la sesión), **`NavegacionProfunda` US$ 5** (3 páginas distintas, o pasó
por `/planes`, o 60 s activos; una vez cada 30 días por navegador) y **`Contact` US$ 7** (clic a WhatsApp, una vez
por sesión; incluye «Solicita asistencia», que abre el modal y después WhatsApp). Reglas puras en
`src/lib/eventosValor.ts`, disparo en `src/components/EventosValor.tsx` (montado en `layout.tsx`), mismo corte de
hosts que el pixel. Los dos primeros son eventos propios (`trackCustom`); Contact es estándar.
- La prueba gratis (`StartTrial`) y el MQL/SQL no salen del sitio: los manda n8n (repo `baserow`).
- Campañas: «Tráfico · Chile» (`OUTCOME_TRAFFIC`, $30.000/día, visitas a la página, sólo Chile) llena el público
  «Navegación profunda - 30 dias», que el «Remarketing» usa para optimizar la prueba gratis. La regla de escalado
  `2944517402572367` quedó **pausada** (medía MQL de la campaña Frío). Ids y estado: `baserow/CLAUDE.md`.
- Guardián: `tests/eventos-valor.spec.ts`.

# Testimonio en video de la Dra. María del Valle en el home (Ricardo, 14-nov-2026)

Prueba social justo después de la caja de logos: video vertical de Vimeo `1246716129` (9:16), su cita, su foto
(`/kimi/maria-del-valle.webp`) y su Instagram `@dramariadelvalle_cirujana` con enlace. Contenido en
`HOME2_TESTIMONIO_VIDEO` (`src/content/home2.ts`), sección en `src/components/home2/TestimonioVideo.tsx`.
No hay logo de su clínica en el repo ni en la web: si Ricardo lo manda, va junto al nombre. Desde el entorno de
Claude el reproductor de Vimeo responde 401 a todo (también al de CNN): se verifica en un navegador real.
El mismo bloque está en `/prueba-gratis` (`public/kimi-gratis/index.html`, `.testi-video`, en la franja del testimonio), escrito a mano: si cambia la cita o el video, cambia en los dos.
Guardianes: `tests/home2.spec.ts` y `tests/kimi-gratis.spec.ts`.

# Embudo de 5 eventos, mismo nombre en Meta y Loops (Ricardo, 15-nov-2026)

Reemplaza los valores de «Eventos con valor y campaña de tráfico» (13-nov). Meta (dataset `2251201709002818`)
aprende solo de: **Lead US$ 3** (sitio: asistencia y formulario de ventas) · **Videollamada = `Schedule` US$ 5**
(n8n, flujo de Meet) · **Trial = `StartTrial` US$ 10** y **Uso real US$ 20** (n8n, aviso de app.clinera.io; Uso real
= conectó WhatsApp, ya no exige la primera conversación) · **Contrata = `Purchase`** (Stripe). Tabla completa y
quién manda qué: `baserow/CLAUDE.md`, «Embudo de Clinera: 5 eventos».
- `VisitaWeb`, `NavegacionProfunda` y `Contact` siguen saliendo de `eventosValor.ts`, **sin valor** (`VALOR_USD` en 0):
  son señales para públicos, no conversiones.
- **El sitio ya no manda `Schedule` al confirmar la hora** (`VentasLanding.tsx`): la Videollamada sale de n8n, que también
  ve lo que agenda la IA. Si el navegador la mandara, contaría doble.
- En Loops los nombres son `lead`, `videollamada`, `trial`, `uso_real` y `contrata` (`integrations/n8n/clinera-app-eventos/loops-evento.js`
  manda solo `trial` y `uso_real`).
- Guardianes: `tests/eventos-valor.spec.ts`, `tests/reserva-tu-hora.spec.ts`, `tests/clinera-app-eventos.spec.ts`.

# Festejo en Team 2027 cuando un cliente logra Uso real (Ricardo, 16-nov-2026)

Cuando app.clinera.io avisa `whatsapp_connected`, el flujo `mETMBrWPCelwvOuy` publica en Team 2027 «🎉 ¡USO REAL!» con
nombre, clínica, plan, celular y cuántos días pasaron desde el alta. Una vez por cuenta (`festejados` en staticData, que n8n
solo guarda en producción). Código: `integrations/n8n/clinera-app-eventos/festejo-uso-real.js`; nodos «Festejo uso real» →
«Festejar en Team 2027» (la URL del webhook se copia del nodo «Avisar a Comercial», no va en el repo).
**Hasta el 16-nov-2026 app.clinera.io solo había mandado `account_created`** (11 StartTrial y 0 UsoReal en Meta desde el
1-nov): si nunca llega `whatsapp_connected`, el festejo y el Uso real de Meta no salen. Lo programa el equipo de Clinera.
Guardián: última prueba de `tests/clinera-app-eventos.spec.ts`.

# Tutorial de la maqueta del trial: Meta US$ 15 y Loops (Ricardo, 16-nov-2026)

La prueba gratis va a abrir con una maqueta con datos de ejemplo (Linear OACG-1111). Cuando la clínica termina su tutorial,
app.clinera.io manda `tutorial_completed` al webhook `clinera-app-eventos`. n8n (`mETMBrWPCelwvOuy`) envía a Meta el evento
`Tutorial` US$ 15, una vez por cuenta, entre Trial (10) y Uso real (20). A Loops lo manda como `tutorial`, con
`tutorialCompletado: true`. Sigue la misma regla que Uso real: hasta que la app mande el aviso no sale nada. Aplicado al vivo el 16-nov.
Guardián: `tests/clinera-app-eventos.spec.ts`.

# `/home-mix`: vista previa del home con recursos de heymark.ai (Ricardo, 19-nov-2026)

Página estática `public/home-mix/index.html` (rewrite en `next.config.ts`, `noindex`, en `robots-txt.ts`, fuera del
sitemap). Mezcla nuestra marca (blanco, degradado azul → violeta → magenta, Plus Jakarta Sans + Geist Mono) con
recursos de heymark.ai: trazos a mano que se dibujan solos (círculo en el titular y en «7 días gratis»), íconos de
canales y modelos de IA flotando, relato con scroll (pasos a la izquierda, una pantalla fija de Clinera a la derecha
que cambia: chat → agenda → pago → ficha → Intelligence) con cursores con nombre («AURA · IA», «Dra. Paz») y
tarjetas oscuras con la pregunta que se escribe sola. También se ve en `/home2` (rewrite al mismo archivo, 19-nov-2026; antes `/home2` redirigía a `/` con un 308, que algunos navegadores recuerdan: si alguien ve el home, que abra `/home2` en una ventana privada). Cifras y pacientes de las pantallas son de ejemplo. No reemplaza
`/` hasta que Ricardo apruebe; los precios están escritos a mano (Flux 79 · Hex 129 · Xcale 149).

# Formato de diseño Clinera × heymark: el formato de referencia (Ricardo, 19-nov-2026)

Ricardo aprobó el diseño de `/home2` y pidió guardarlo como formato: **fondo blanco y degradado de marca + trazos a mano que
se dibujan solos, íconos flotando, relato con scroll con pantalla fija de Clinera, cursores con nombre y tarjetas oscuras
que se escriben solas.** Todo nuevo diseño de Clinera (páginas, landings, piezas de redes) parte de ahí. Detalle y reglas:
`docs/formato-diseno-clinera.md`; código fuente: `public/home-mix/index.html`.

`/prueba-gratis` (`public/kimi-gratis/index.html`) ya lo lleva (19-nov): círculo a mano en «Prueba gratis», «GRATIS» de los
planes y «gratis» del cierre, flecha al botón del hero y el relato con scroll (`#relato`, clases con prefijo `r-` para no
chocar con las de la landing) después de las tarjetas IA / redes / agenda, cerrando con «Actívalo en tu clínica GRATIS».
En el celular la tarjeta flotante se esconde mientras se ven los pasos (`mcta-relato`). Todo lo demás de la landing no cambió.

# El home (`/`) es «La nueva forma de atender tu clínica» (Ricardo, 19-nov-2026)

Ricardo vio el primer intento (círculo y relato encima del home anterior) y pidió el home completo de `/home2`.
`src/app/page.tsx` monta `src/components/formato/HomeNuevo.tsx` + las preguntas (`Faq`) entre `NavV3` y
`FooterV3`, con la metadata y el JSON-LD de siempre (se indexa).
- **`HomeNuevo.tsx` es generado** desde `public/home-mix/index.html` con `tools/formato/generar_home_nuevo.py`:
  si cambia la página de `/home2`, se vuelve a correr. No editarlo a mano.
- El generador encapsula el CSS bajo `.hm` (la página traía reglas sueltas para `nav`, `h1`, `*`, que se habrían
  filtrado al menú y a los modales), cambia `overflow-x:hidden` por `clip` (con `hidden` el relato pierde la pantalla
  fija), saca el menú y el pie propios, cambia su `<header>` por `<section>` (dos `header` rompen las pruebas del menú),
  reemplaza la fila de nombres por la caja de logos reales (`MarcasCaja`) y marca los botones de registro con
  `data-cta-registro` para que `RegistroModal` sume los utm.
- **Quedaron fuera del home** (siguen en otras páginas): el video de la demo (`/plataforma`), el blog, la historia, el
  fundador, el convenio y el link de pago de Xcale (`/planes`). `Home2.tsx`, `Relato.tsx` y `MarcaMano.tsx` quedan sin uso en `/`.
- Pruebas que ya fallaban en `main` antes: `aeo-entidad.spec.ts` (2) y `planes-vigentes.spec.ts` «/planes: prueba gratis…»
  y «/planes y la presentación lo muestran».
- Guardianes: `tests/home2.spec.ts`, `sitio-dos-productos.spec.ts`, `clinica-estetica.spec.ts`, `planes-vigentes.spec.ts`,
  `podcast.spec.ts`, `dispositivos-moviles.spec.ts`.

# app.clinera.io: cuatro eventos y avisos repetidos (Ricardo, 24-nov-2026)

Jorge Quispe (equipo de Clinera, 20-nov) confirmó los eventos que manda la app al webhook `clinera-app-eventos`:
`account_created`, `tutorial_completed`, `whatsapp_connected` y `whatsapp_first_message_received` (el nombre real de lo
que el código llamaba `first_conversation`; se aceptan los dos). Todos traen `account_id`, nombre, plan y la atribución
(utm, fbclid, gclid, fbp, fbc, lead_event_id); solo `account_created` trae correo y teléfono.
El primer nodo después del webhook es «Filtrar repetidos» (`integrations/n8n/clinera-app-eventos/filtrar-repetidos.js`):
un aviso con un `event_id` ya visto (o, sin `event_id`, el mismo evento de la misma cuenta) no sigue a Meta, Twenty, Loops
ni al contacto de Clinera. Antes, Loops y el contacto de Clinera se procesaban de nuevo con cada reenvío.

# `/planes`: planes por profesional, estilo Notion (Ricardo, 25-nov-2026; público el 14-dic-2026)

Gratis 0 · Lux 15 · Vertex 29 · Clínicas grandes a medida, por profesional con agenda; anual −20 %.
Nombres (Ricardo, 30-nov-2026): Lux era «Esencial» y Vertex era «Pro»; los ids internos son `lux` y `vertex`.
Ricardo, 4-dic-2026: Clinera Intelligence va en «Todos los planes incluyen» (no en la tarjeta de Vertex) y Vertex trae
2.000 créditos IA por profesional (unas 100 a 200 conversaciones), en vez de «100 conversaciones por profesional, compartidas».
Gratis conecta WhatsApp, Instagram y Facebook; su único límite es 1 profesional (sin tope de sucursal). La bandeja ya no
aparece como algo que Lux suma.
Énfasis médico (Ricardo, 4-dic-2026): «Todo lo clínico, desde el plan Gratis» va ARRIBA de las tarjetas (`CLINICO_TODOS`:
agenda, fichas, recetas, consentimientos), con borde en degradado; Intelligence, cobros y datos en Chile van debajo (`INCLUYE_TODOS`).
Automatizaciones y webhooks van en Vertex; Clínicas grandes suma «API pública» (Ricardo, 4-dic-2026).
Vertex incluye «Constructor web con IA conectado a tu agenda» (Ricardo, 11-dic-2026).
Lux suma «Telemedicina» y «Conexión con Google Calendar»; Vertex los trae por «Todo lo de Lux, más» (Ricardo, 19-dic-2026).
**Desde el 14-dic-2026 este catálogo es `/planes`** (Ricardo: «actualiza los nuevos planes2 en clinera.io/planes»).
`/planes2` y `/planes-usuario` hacen 308 a `/planes` y conservan la query (`next.config.ts`). El 308 se cachea:
por eso no es 307. `/planes` se indexa, canonical `https://www.clinera.io/planes`, FAQPage y offers de Gratis, Lux
y Vertex salen de `faqPlanesUsuario()` y `PLANES_USUARIO`. `/planes2` sigue en `robots-txt.ts` (`STAR_DISALLOW`) y
fuera del sitemap: la URL canónica es `/planes`. El home, el JSON-LD `softwareOffers`, el OG «Desde USD» del layout,
las comparativas, `/promo` y `/presentacion` siguen con Flux/Hex/Xcale (`planes-trial.ts`) o con `planes.ts`. No se
movieron a propósito: el pedido era cambiar `/planes` y reportar el resto.
**Confirmado por Ricardo (25-nov):** sólo cobran los profesionales con agenda; recepción, administración y gerencia no pagan.
Agenda, fichas, recetas y consentimientos van una sola vez («Todos los planes incluyen»), no en cada tarjeta.
`planes-nuevos.ts` y `PlanesNuevos` siguen en el repo; `/planes` ya no los usa.
Fuente: `src/content/planes-usuario.ts`. Guardián: `tests/planes2.spec.ts`. Desde el 13-dic-2026 el bloque de planes de `/contrata` copia este catálogo (sección de abajo).
**Rediseño (dic-2026), mismas cifras:** tarjetas con subgrid (precio y botón a la misma altura en las cuatro, regla
«Tarjetas en fila»), solo Vertex con el degradado y las demás con el botón secundario, lo clínico como banda compacta
(sigue arriba de las tarjetas), franja de logos reales (`clinicas-logos.ts`), calculadora que avisa desde 15
profesionales y cierre con `CtaPar`. **Trampa de espacio:** `globals.css` pone `padding-top:112px` a
`main > div:first-child` (era para el header fijo viejo) y `NavV3` es sticky en el flujo: con el `paddingTop: 72` de
`<main>` el h1 quedaba a ~330 px del borde. `.page.page` del módulo gana por especificidad y `<main>` ya no lleva padding.
**No hay prueba de 7 días en `/planes` ni en `/contrata` (Ricardo, 13-dic-2026).** Los botones de registro dicen
«Empieza gratis» y abren la cuenta gratis (`plan=gratis`). El plan Gratis es para siempre; un plan de pago es para
cuando necesitas más profesionales. En `/planes`, Vertex sigue con el botón principal (degradado); Lux y Gratis, el
secundario. `planDeAlta` (`src/lib/plan-de-alta.ts`, lo usa `RegistroModal`) conserva `flux`/`hex`/`xcale` y el
default `xcale` fuera de `/planes`. En `/planes` (y en `/planes2`, por si el clic llega antes del redirect), `lux` y
`vertex` pasan a `gratis`. En `/contrata` cualquier alta es `gratis`, también si el clic trae `lux`, `vertex` o
`xcale`. `/prueba-gratis` y `/kimi-gratis` sirven el mismo HTML (`public/kimi-gratis/index.html`), así que cambian
juntos. `/contrata-mx` es otro archivo y no.
**El único adicional de /planes y /contrata es el pack de créditos (Ricardo, 15-dic-2026).**
«1.000 conversaciones por US$ 48» salió de la FAQ y de «Puedes sumar»: contradecía el pack de
10.000 créditos. Ese US$ 48 sigue en el home (`planes-trial.ts`, Flux/Hex/Xcale) y en `/nace`.
El US$ 98 de `planes.ts` y `planes-nuevos.ts` tampoco se publica aquí. Guardián: `tests/planes2.spec.ts`.
**Créditos IA extra en /planes y /contrata: US$ 50 por 10.000 (Ricardo, 15-dic-2026).** El mismo
precio rinde la mitad de créditos y el rango de conversaciones sube a 500–600. La fuente de este
catálogo es `PACK_CREDITOS_USUARIO` en `planes-usuario.ts` (`textoPackCreditosUsuario()`: «US$ 50 por
10.000 créditos IA (aprox. 500 a 600 conversaciones)»). Lo muestran `/planes` (franja «Puedes sumar»
y la FAQ) y `/contrata` (a mano, el mismo HTML que `/prueba-gratis` y `/kimi-gratis`). Vertex no
cambió: 2.000 créditos por profesional, unas 100 a 200 conversaciones.
**El pack de 20.000 quedó en `pack-creditos-ia.ts` a propósito.** Lo siguen el home
(`ADICIONALES_TRIAL`, Flux/Hex/Xcale), `/contrata-mx`, `llms.txt`, `planes-faq.ts` y la línea de
extras de `planes.ts`. No se unificaron en este cambio: esas landings tienen otro catálogo. El de
5.000 créditos por US$ 25 ya no se vende en `/planes`. **No es el de los contratos:**
`EXTRA_CREDIT_PACK_*` en `pricing.ts` sigue en 5.000 créditos por US$ 15 porque entra en la
cotización firmada. El blog no se tocó (`creditos-clinera-como-funcionan-costos-planes.mdx` sigue
diciendo US$ 15). Guardián: `tests/planes2.spec.ts` y `tests/planes-vigentes.spec.ts`.

# `/contrata-mx`: landing de prueba gratis para México (Ricardo, 28-nov-2026)

Copia de `public/kimi-gratis/index.html` (lo que sirve `/contrata`) en `public/contrata-mx/index.html`, con rewrite en
`next.config.ts`. El 13-dic-2026 el HTML de Chile pasó al catálogo de `/planes2` y esta copia no. Español neutro mexicano, celular por defecto +52 (10 dígitos), precios en USD (Flux 79 · Hex 129 · Xcale 149),
mismo pixel `2251201709002818` y registro directo a app.clinera.io. Sin lógica de días hábiles de Chile ni banner de noviembre.
Mantiene el WhatsApp de ventas de Chile y los testimonios chilenos. `noindex` en tres capas (meta, `robots-txt.ts`, fuera del sitemap).
Es una copia: un cambio en la landing de Chile no se refleja solo. El 13-dic-2026 `/contrata` dejó la prueba de
7 días y esta copia no: sigue diciendo «Prueba gratis 7 días» porque no comparte el HTML. Guardián: `tests/contrata-mx.spec.ts`.

# Comparativas y fichas clínicas: SEO de diciembre (Ricardo, 3-dic-2026)

- **`/comparativas` es la landing «Clinera vs la competencia»** y apunta a «agenda médica» y «sistema de
  agendamiento» (title, H1, apertura, tabla resumen, FAQ con `FAQPage`). La tabla resumen sale de las tablas de
  cada comparativa (materiales públicos de abril 2026): si cambias una, cambia la otra.
- **Las comparativas directas titulan «Clinera vs X»** (Reservo, AgendaPro, Medilink, Dentalink) y toman el precio de
  `planes-trial.ts` (`DESDE_USD`, `PLANES_PROSA`); el banner de migración usa Xcale (ex Vortex). Quedan con USD 279
  sin tocar: `manual`, `sacmed`, `medifolios`, `saludtools`, `doctocliq` y la descripción por defecto del layout.
- **Bloque «Ficha clínica de Clinera»** (`src/components/ficha/FichaClineraBloque.tsx`, contenido en
  `src/content/ficha-clinera.ts`): en `/novedades/fichas-clinicas`, `/comparativas` y cada comparativa directa (no en
  `manual`). La comparación con la competencia es una lista de preguntas para cualquier proveedor con la respuesta
  de Clinera; no afirma nada de otros productos. «Servidores físicos en la Octava Región» y «Ley Marco de
  Ciberseguridad» los pidió Ricardo y no estaban en `/seguridad`: si cambian, se cambian en los dos lados.
- Guardián: `tests/seo-comparativas-fichas.spec.ts`.

# `/contrata`: el bloque de planes es el de `/planes2` (13-dic-2026)

La landing que sirven `/contrata`, `/prueba-gratis` y `/kimi-gratis` (`public/kimi-gratis/index.html`, rewrites en `next.config.ts`) seguía con Flux · Hex · Xcale. Un anuncio a `/contrata` mostraba un precio que `/planes2` ya no vende.

El HTML estático no importa TypeScript. Las frases que tienen que coincidir (qué suma cada plan, el precio visible, la nota, el botón y el adicional) viven en helpers de `src/content/planes-usuario.ts`, los mismos que usa `PlanesUsuario`. El bloque las repite a mano. Guardián: `tests/kimi-gratis.spec.ts` («el bloque de planes de /contrata coincide con planes-usuario.ts»).

**Sin prueba de 7 días (Ricardo, 13-dic-2026, el mismo día).** El marco ya no dice «Pruébalos GRATIS 7 días». El plan Gratis es para siempre; Lux y Vertex son para cuando necesitan más profesionales. `textoCta` devuelve «Empieza gratis» en los tres, y el JS de la landing (`urlAlta`) fija `plan=gratis` aunque el botón esté en la tarjeta de Lux o Vertex. El hero, el cierre y la barra flotante dicen lo mismo y abren la misma cuenta. Clínicas grandes sigue en «Solicita asistencia». El estilo de la tarjeta recomendada (wash y botón negro) y el anual por defecto no cambiaron. No se copió la calculadora ni el FAQ. «Puedes sumar» repite solo el pack de créditos de `planes-usuario.ts` (US$ 50 por 10.000, aprox. 500 a 600 conversaciones). Ya no dice «1.000 conversaciones por US$ 48» (Ricardo, 15-dic-2026). Guardián: `tests/kimi-gratis.spec.ts` («/contrata no menciona una prueba de 7 días»).

Siguen con Flux / Hex / Xcale, a propósito: `/contrata-mx`, `/home2` y `/home-mix`, `/presentacion`, `/presentacion-tecnica`, `/nace`, `/kimi` y `/home-nuevo` (estos dos son el carrito Flux, otro catálogo), `/planes` y el home (`planes-trial.ts`), `public/llms.txt` y `llms-full.txt`. `/contrata?plan=`, `?carrito=` y `?pago=` siguen siendo el carrito de Flux.

# Registro gratuito y conversión (15-dic-2026)

En el sitio principal, «Prueba gratis sin tarjeta» abre una cuenta Gratis permanente para un profesional. El inicio, /planes y sus datos estructurados usan planes-usuario.ts. El botón de registro sin selección también abre Gratis. Conservar el catálogo React si se regenera HomeNuevo. El interés en Lux o Vertex se registra en dataLayer, nunca como plan de alta. El evento registro_ir_app mide clics. Medir cuentas creadas con account_created. Pruebas en tests/registro-modal.spec.ts. Los carritos y la campaña mexicana mantienen su configuración independiente.

## /contrata como landing de registro (15-dic-2026)

El HTML compartido por /contrata, /prueba-gratis y /kimi-gratis conserva noindex. La cabecera fija reemplaza la tarjeta flotante y se respeta Atrás. La demostración de Vertex se puede personalizar sin pasar por un formulario antes del registro. El evento prueba_gratis_ir_app conserva el plan de alta gratis y distingue ubicación y plan de interés. Usar account_created para medir el alta real. Si la portada adopta esta estructura, mantener la ruta / de Next con sus metadatos y el catálogo compartido. No redirigir / a la landing publicitaria.

### Portada y registro (15-dic-2026)
(La portada cambió el 24-dic-2026: ver al final.) **Video obligatorio antes del alta (Ricardo, 19-dic-2026): desde el 24-dic-2026 solo en las landings HTML; en las páginas de Next el registro es `/crear-cuenta` (ver al final).** Antes, todo «Regístrate gratis» del sitio abría el pop up «Mira este video y luego crea tu cuenta» con el video de 30 s (`public/videos/clinera-30.mp4`, voz y subtítulos). El alta se habilita solo al terminarlo entero, sin saltos; si el celular no deja partir con sonido, parte en silencio con «Activar sonido». Vive en `public/js/video-registro.js` (/prueba-gratis, /contrata, /kimi-gratis, /contrata-mx, /home2), que también frena cualquier enlace a app.clinera.io/auth/register. Los eventos registro_ir_app y prueba_gratis_ir_app (más InitiateCheckout en las landings) se disparan al continuar. Se sacó el desplegable «Ver demo de Clinera · 30 s» de /planes y /prueba-gratis: el video vive solo en el pop up. Guardianes: `tests/registro-modal.spec.ts`, `tests/kimi-gratis.spec.ts`.


# Un solo ancho de contenido: 1200 px (Ricardo, 19-dic-2026)

Menú (`NavV3`), pie (`FooterV3`), home (`.hm .wrap` de `public/home-mix/index.html` y `Portada.module.css`) y `/planes`
(`PlanesUsuario.module.css`) miden 1200 px de contenido. Antes el menú medía 1040 y en `/planes` el logo y los botones
quedaban más adentro que las tarjetas. Una sección nueva usa el mismo ancho. En el celular el margen lateral es 16–20 px
(antes `/funciones`, el blog y el pie usaban 32 px). El menú marca la página actual con `aria-current` y una línea en
degradado; los botones del par (`data-cta-registro`, `data-cta-asistencia`) tienen hover y toque en `globals.css`.
**Fuentes del home:** Plus Jakarta Sans y Geist Mono se sirven desde `src/app/fonts.css`; el generador del home ya no
mete el `@import` a Google (encadenaba una petición más y bajaba Plus Jakarta dos veces).

# `/crear-cuenta`: registro paso a paso (Ricardo, 24-dic-2026)

Página de llegada de anuncios y registro del sitio a la vez, para quien se implementa solo. Orden (25-dic-2026): sitio web → lo que encontramos →
sus datos → demo de 20 s → cuatro pasos → «Crear cuenta gratis», que abre `app.clinera.io/auth/register?plan=gratis` con utm, fbclid, gclid, fbp
y fbc. La otra salida es «Solicita asistencia», un enlace que manda el lead por `/api/wizard`.
- **Asistencia:** el cuerpo sale de `cuerpoLead` (`RegistroModal.tsx`), más la campaña, `sitio_web` y `necesidad` con lo leído del sitio. Solo dice
  «Recibimos tu solicitud» si el servidor respondió bien. Si después crea su cuenta, va con el mismo correo, celular y `lead_event_id`.
- **Sus datos se guardan al enviarlos, antes de la demo (Ricardo, 25-dic-2026):** nombre, correo y celular, con el aviso de privacidad al lado y sin
  casilla; la clínica se pregunta solo si no salió de su sitio. Se avisa una vez por cada dato distinto. `POST /api/registro-iniciado` avisa a su propio flujo de n8n (`clinera-registro-iniciado`, no el del wizard) y devuelve un código cifrado que
  vence en 30 min; va después del «#» como `pre=`. La app lo cambia por los datos en `/api/registro-iniciado/precarga` (solo su origen, por POST).
  Mientras la app no lo use, todo sigue igual y la persona escribe sus datos allá. **Nunca poner correo, celular ni nombre en la dirección.**
- Todo `a[data-cta-registro]` de las páginas de Next llega acá (`REGISTRO_PATH`); `RegistroModal.tsx` le suma la campaña, `plan_interes`,
  `desde` y el nombre escrito en la demo viva. Las landings HTML siguen con su video y su propio registro.
- **Pantalla partida:** a la izquierda, lo que la persona hace; a la derecha, la agenda de ejemplo con los tratamientos y el equipo que leímos de su sitio.
- `?sitio=` llega desde el cierre de la portada y se lee sin volver a pedirlo.
- **«www.» fijo (Ricardo, 25-dic-2026):** va delante del campo y no se puede borrar; la persona escribe solo el resto. Pegar la dirección completa
  o repetir «www.» queda bien (`restoSitio` / `conPrefijo`), y si el sitio solo abre sin «www.» se guarda sin él.
- **Los cuatro pasos no se saltan (Ricardo, 25-dic-2026):** cada uno pasa con «Siguiente» y «Comenzar» sale recién en el cuarto. No avanzan solos,
  tocar un paso no lleva ahí, un doble clic avanza uno, «Atrás» vuelve de a uno y recargar parte de nuevo. No reponer «Saltar» ni el avance automático.
- **La pantalla de la demo va en negro** (Ricardo, 26-dic-2026), como otra pantalla: se nota que ahí toca mirar un video. Solo esa; las demás siguen en blanco.
- **La demo de 20 s es obligatoria** (`DemoInicio.tsx`, `DEMO_INICIO.obligatoria`): «Siguiente» se activa al terminar. Si el video no parte, se pega, o la
  persona pidió menos movimiento o ahorro de datos, deja seguir. Muestra los cuatro pasos: si cambian, hay que rehacer `public/videos/demo-inicio*`.
- **La demo parte en silencio y «Activar sonido» le pone voz (Ricardo, 26-dic-2026):** el toque la muestra desde el principio, y lo ya visto cuenta: «Siguiente» no se
  reinicia (`visto`, no `currentTime`). Después el botón queda como ícono para silenciar. Al terminar, cambiar de paso o salir de la pantalla, el sonido se corta. Los videos
  (celular y computador), sus portadas y la imagen animada llevan el mismo ritmo: se reemplazan juntos y duran 20 segundos exactos.
- **En el celular cada paso es una pantalla fija (Ricardo, 25-dic-2026):** nada queda más abajo y el botón siempre se ve, también con el teclado abierto
  (`useAlto.ts`). Lo que va en `.medio` cede el espacio. Lo que en el computador va en el panel (la agenda, el
  aviso de los datos) ocupa en el celular el espacio hasta el botón (`Muestra`): no dejar huecos. Al sumar o alargar un texto, volver a medir desde 360×560. Privacidad y Términos van en la primera.
- Textos en `src/content/crear-cuenta.ts`; planes y precios salen de `planes-usuario.ts`. Los pasos describen lo que la app pide hoy.
- **Lectura del sitio:** `POST /api/leer-sitio`, portada más cuatro páginas. `comprobar` (`src/lib/ficha-clinica.ts`) bota todo lo que
  la IA diga y no esté escrito en esas páginas: no aflojar esa regla. En «Atienden» va solo quien trata pacientes (`losQueAtienden`): un dueño, fundador o gerente queda fuera salvo que el sitio diga que atiende. Si no se puede leer, la persona sigue igual. Queda 1 h en memoria, no en una base.
  Los topes viven en memoria: el techo de gasto es el límite de la llave en la consola de Anthropic.
- **No prometer que lo leído queda cargado:** hoy la app solo recibe la campaña (y el código de precarga, cuando lo lea). La persona escribe los datos de su clínica allá.
- **Medición:** `RegistroIniciado` (pixel y CAPI, sin valor) al terminar los 4 pasos y seguir a crear la cuenta, una vez por visita, con la huella de correo y celular; quien solo deja sus datos queda guardado y no sale a Meta, `SolicitaAsistencia` al quedar guardada la solicitud (nunca `Lead`), `registro_sitio` / `registro_paso` /
  `registro_datos` / `registro_demo_inicio` / `registro_demo_fin` / `registro_ir_app` en dataLayer y directo en GA4 (`window.clineraGa4`), sin datos de la persona. La cuenta creada es `StartTrial`: sale de n8n cuando la app avisa `account_created`, después de crear la clínica.
- **Recorrido (26-dic-2026):** `src/lib/recorrido.ts` cuenta hasta qué pantalla llega cada visita, los segundos en cada una y qué campo dio error, y lo manda a
  `POST /api/recorrido` → n8n `clinera-recorrido`. Id al azar por pestaña, sin cookie; **nunca** nombre, correo, celular ni sitio web. En la portada solo cuenta a quien llega
  por un anuncio. Solo escribe en producción (`VERCEL_ENV`). Una pantalla nueva se agrega en `PASOS` aquí y en `n8n/recorrido-registro/logica.js` del repo de los paneles, en el
  mismo orden. `/api/recorrido/comprobar` es para que n8n confirme la firma antes de crear una fila. Probar con `?utm_source=prueba`.
- Guardianes: `tests/crear-cuenta.spec.ts`, `tests/ficha-clinica.spec.ts`, `tests/registro-modal.spec.ts`, `tests/recorrido.spec.ts`.

# A quién le habla el sitio (Ricardo, 27-dic-2026)

**«La IA para clínicas estéticas».** Clínicas estéticas de todos los tamaños, y enfermeras, médicos y kinesiólogos que se dedican a la estética, también si trabajan solos.
- Portada, registro, planes, menú, pie, entidad (`entidad.ts`) y `llms.txt` dicen eso. Los ejemplos son de estética facial y corporal.
- `/software-medico`, `/software-dental` y las de otras especialidades **siguen en línea y en el sitemap**: salieron del pie y se llega por `/software-para-clinicas`. No redirigirlas sin mirar antes cuántas visitas traen.
- Nada que excluya a los clientes médicos o dentales. Sus logos siguen en `/planes` y `/plataforma`; la portada muestra los de estética (`otra: true` en `clinicas-logos.ts` los deja fuera).
- **Los tratamientos precargados no se ofrecen todavía.**

# La portada (`/`) desde el 24-dic-2026

`src/components/portada/`: hero con **un solo botón** («Empieza gratis»), «El día de tu clínica», preguntas a la
clínica, testimonio y logos, planes por profesional, FAQ y cierre con el sitio web de la persona. Reemplaza a `HomeNuevo.tsx`.
- **La demo de 20 s va solo en `/crear-cuenta`** (Ricardo, 26-dic-2026): en la portada se veía dos veces el mismo video.
- **La animación de 30 s, narrada, va arriba en `/planes`, no aquí** (Ricardo, 30-dic-2026: en la portada repetía el recorrido por el plano). `src/components/video-dia/` y
  `public/videos/dia-clinica-voz*.mp4`: la clínica con volumen y narración (voz de narrador elegida por Ricardo, 30-dic-2026; no es la suya), con las portadas `dia-clinica-volumen*.webp`. Parte en silencio y «Activar sonido» la muestra desde el principio. `dia-clinica-volumen*.mp4` es la misma sin voz y `dia-clinica*` a secas es la versión plana, guardada y sin uso. Muestra casi
  nada de la app, para que no quede vieja cuando cambie la interfaz. Está hecha con código: si cambian los planes o los pasos, se rehace. `clinera-30.mp4` lo siguen usando las landings HTML (`public/js/video-registro.js`): no borrarlo. Guardián: `tests/planes2.spec.ts`.
- En el celular el botón de la barra aparece cuando el del titular quedó atrás (`data-lejos` en `Nav.tsx`), para no ver dos iguales juntos.
- **El plano ilustrado** (`Plano.tsx`) es dibujo propio en SVG. Con el scroll, la cámara va a la pieza de cada paso y se dibuja el camino.
  Las pantallas de cada pieza están en `Escenas.tsx`; son de ejemplo. Un paso nuevo pide su texto en `RECORRIDO`, su pieza en `PIEZAS` y su escena.
- **La IA se nombra solo «con Vertex»**: la cuenta Gratis no la trae.
- **Precios desde `planes-usuario.ts`**, nunca escritos a mano. La calculadora vive en `/planes`.
- **Testimonio (Ricardo, 29-dic-2026):** foto grande y frase debajo. Solo clientes reales, con foto y frase autorizadas por Ricardo antes de subirlas: este repo es público.
- **Logos:** solo los de `clinicas-logos.ts`, clínicas reales. CNN queda como enlace.
- **SEO:** `page.tsx` conserva título, descripción, canonical, JSON-LD, frase de entidad y FAQ. El H1 es «La IA para clínicas estéticas.» (27-dic-2026).
- `NavV3 simple` es el menú de la portada: sin barra superior, «Iniciar sesión» y un botón. «Solicita asistencia» sigue en planes, cierre y pie.
- Guardián: `tests/portada.spec.ts`.

# Los anuncios de Google llegan a la portada (Ricardo, 24-dic-2026)

`/prueba-gratis` con `gclid`, `gbraid`, `wbraid`, `gad_source` o `utm_source=google` redirige a `/` (307, con la query completa):
`redirects()` de `next.config.ts`. Reemplaza lo del 7-nov-2026 («los anuncios de Google van a `/prueba-gratis`»). Sin esas marcas,
`/prueba-gratis` sigue sirviendo la landing: la usan los enlaces que ya circulan.
En la portada mide GTM: etiqueta de Google Ads, enlazador de conversiones y los eventos del dataLayer hacia GA4 (`registro_ir_app` incluido).
Guardián: `tests/google-portada.spec.ts`.

# Nadie agenda solo: cuenta o formulario (Ricardo, 25-dic-2026)

«La idea es que no agenden de una, si no que envien una solicitud por correo y que llegue a mi, luego si en la conversacion quieren
reunirse lo hacemos, pero la idea es evitar la videollamada».
- **El formulario es el de asistencia de `/crear-cuenta`**, que se abre directo con `?asistencia=1`. Al guardar la solicitud, n8n le manda
  a la persona un correo de Ricardo que le pregunta qué necesita. `servicio_interes_label` es exactamente «Solicita asistencia»: n8n parte de ahí.
- **`?desde=/ruta`** dice qué página la trajo: viaja en `fuente` y `source_path`. `RegistroModal.tsx` ya no es un modal: suma la campaña y
  `desde` a los botones `data-cta-registro` y `data-cta-asistencia`. «Solicita asistencia» ya no abre WhatsApp ni manda `Lead` (manda `SolicitaAsistencia`).
- **`/agenda`, `/hablar-con-ventas`, `/agenda-google`, `/ventas`, `/reserva-tu-hora` y `/contacto`** redirigen a crear la cuenta (307, con la query); el formulario queda como segunda salida.
  Con `?calendario=1` se ve la página de siempre: es para las pruebas, no para enlazar. Volver atrás es borrar ese bloque de `next.config.ts`.
- Una sección nueva no ofrece reunión, demo ni videollamada: dice que respondemos por correo.
- Siguen con su propio botón a WhatsApp `/super-promo` y `/oferta-clinicas-esteticas`: no dicen «Solicita asistencia» y son la atribución de sus anuncios.
- Guardianes: `tests/registro-modal.spec.ts`, `tests/crear-cuenta.spec.ts`, `tests/oferta-clinicas-esteticas.spec.ts`.

# La cuenta primero, el formulario después (Ricardo, 25-dic-2026)

Lo principal del sitio es crear la cuenta; quien prefiera ayuda nos escribe por el formulario y le respondemos por correo.
- **«Crear cuenta gratis» es el botón; «Solicita asistencia» es un enlace de texto** (`CtaAsistencia`). El botón con borde (`boton`) queda solo donde
  no hay cuenta que crear, como los equipos grandes de `/planes`. No poner los dos con el mismo peso ni repartir a la gente al azar.
- **«¿Por qué quieres contactarnos?»** va primero en el formulario, es obligatorio (15 a 2.000 caracteres) y viaja como `motivo`; el mismo texto abre
  `necesidad`, que es lo que se ve en el CRM. El tope es el del CRM: si sube, subir los dos juntos.
- **Medición:** `registro_elige` (`opcion: cuenta | asistencia`) en dataLayer; en Meta, `RegistroIniciado` contra `SolicitaAsistencia`.

# `/conectar-whatsapp`: qué revisar en Meta antes de conectar (Ricardo, 25-dic-2026)

Guía de pantallas cortas: conectar WhatsApp pide un Facebook con acceso total al portafolio de la clínica en Meta, y muchas veces lo tiene la agencia.
- **Los nombres de menús y permisos son los de la ayuda oficial de Meta** (enlaces en `src/content/guia-whatsapp.ts`). Si Meta los cambia, se cambian ahí.
- No pide datos ni suma pasos al registro. `noindex`, en `robots-txt.ts`, fuera del sitemap y sin la barra fija (`StickyMobileCTA`).
- Cada pantalla cabe sin desplazarse desde 320×568: al alargar un texto, volver a medirlo.
- Mide `guia_whatsapp` en dataLayer (pantalla y quién administra el Facebook). Falta su etiqueta en Tag Manager.

# `/planes` es una landing (Ricardo, 30-dic-2026)

`src/components/planes-landing/`: titular de valor → video de 30 s → lo que trae todo plan → planes → soporte dedicado → calculadora → testimonio y logos → preguntas → cierre.
- **El video arriba y los planes abajo**, a todo el ancho y con poco texto. Precios, planes, adicionales y preguntas salen de `planes-usuario.ts`, nunca escritos a mano.
- **«Menos de US$ 1 al día por profesional»** es cuenta, no promesa: Vertex mes a mes son US$ 29 × 12 / 365 = US$ 0,95. Si sube un precio, `tests/planes2.spec.ts` avisa.
- **Soporte dedicado:** recomendado con la primera suscripción; es el único link de pago de la página.
- `PlanesUsuario` sigue vivo solo con `portada`, en `/demo` y `/plataforma`.
