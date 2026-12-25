import type { NextConfig } from "next";
import { getPartnerPublicPath, listPartners } from "./src/lib/partners";

const nextConfig: NextConfig = {
  trailingSlash: false,
  turbopack: {
    root: __dirname,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    // CSP — allowlist permanente de los terceros que el stack usa o puede
    // usar a futuro. Si se integra un vendor nuevo que no esta abajo, hay
    // que agregarlo aca antes de pushear, o el browser lo bloquea.
    // 'unsafe-inline' / 'unsafe-eval' son necesarios para Next.js sin
    // nonce middleware.
    //
    // ┌──────────────────────────────────────────────────────────────────┐
    // │ ALLOWLIST DE TERCEROS — preautorizados                          │
    // ├──────────────────────────────────────────────────────────────────┤
    // │ Vendor              │ Directiva(s)                               │
    // │ ──────────────────  │ ─────────────────────────────────────────  │
    // │ GTM                 │ script-src                                 │
    // │ Google Analytics    │ script-src + img-src + connect-src         │
    // │ Meta Pixel / CAPI   │ script-src + img-src                       │
    // │ Microsoft Clarity   │ script-src + connect-src                   │
    // │ Hotjar              │ script-src + frame-src + connect-src       │
    // │ LinkedIn Insight    │ script-src                                 │
    // │ ChatGPT Ads (OpenAI)│ script-src (bzrcdn.openai.com)             │
    // │ Stripe              │ script-src + frame-src (js.stripe.com)     │
    // │ Cal.com             │ script-src + frame-src (app.cal.com)       │
    // │ Calendly            │ script-src + frame-src (*.calendly.com)    │
    // │ SavvyCal            │ script-src + frame-src (embed.savvycal.com)│
    // │ Google Calendar     │ frame-src              (calendar.google)   │
    // │ Vimeo               │ script-src + frame-src + media-src         │
    // │ YouTube             │ frame-src                                  │
    // │ Google Fonts        │ style-src + font-src                       │
    // │ app.clinera.io      │ script-src + frame-src + connect-src       │
    // │ n8n / Make / Zapier │ connect-src (cubierto por https: wildcard) │
    // └──────────────────────────────────────────────────────────────────┘
    const csp = [
      "default-src 'self'",
      [
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
        // Vercel infra
        "https://*.vercel-scripts.com https://vercel.live",
        // GTM + GA + Google
        "https://*.googletagmanager.com https://*.google-analytics.com https://www.google-analytics.com https://www.google.com https://www.gstatic.com",
        // Meta Pixel
        "https://*.facebook.net https://connect.facebook.net",
        // Microsoft Clarity
        "https://www.clarity.ms https://*.clarity.ms",
        // Hotjar
        "https://*.hotjar.com https://*.hotjar.io",
        // LinkedIn Insight Tag
        "https://snap.licdn.com",
        // Vimeo player
        "https://player.vimeo.com",
        // Stripe
        "https://js.stripe.com",
        // Cal.com inline embed
        "https://app.cal.com https://*.cal.com",
        // Calendly inline embed
        "https://assets.calendly.com https://*.calendly.com",
        // SavvyCal embed
        "https://embed.savvycal.com https://*.savvycal.com",
        // ChatGPT Ads pixel (OpenAI); los eventos van a bzr.openai.com por connect-src https:
        "https://bzrcdn.openai.com",
        // App propia (Clinera dashboard)
        "https://app.clinera.io",
      ].join(" "),
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://assets.calendly.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https:",
      // Vimeo (videos) + Vapi storage (grabaciones de voz de CAMILA en /presentacion)
      "media-src 'self' https://*.vimeo.com https://storage.vapi.ai",
      "connect-src 'self' https: wss:",
      [
        "frame-src 'self'",
        // Video
        "https://player.vimeo.com https://www.youtube.com https://www.youtube-nocookie.com",
        // Google (reCAPTCHA / DoubleClick)
        "https://www.google.com https://td.doubleclick.net",
        // Hotjar surveys
        "https://*.hotjar.com",
        // Stripe checkout
        "https://js.stripe.com https://hooks.stripe.com https://*.stripe.com",
        // Schedulers
        "https://app.cal.com https://*.cal.com",
        "https://*.calendly.com",
        "https://embed.savvycal.com https://*.savvycal.com",
        "https://calendar.google.com",
        // App propia
        "https://app.clinera.io",
      ].join(" "),
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
      "upgrade-insecure-requests",
    ].join("; ");

    const securityHeaders = [
      // Anti-clickjacking. frame-ancestors en CSP cubre browsers modernos;
      // X-Frame-Options sigue siendo el fallback para clientes viejos.
      { key: "X-Frame-Options", value: "DENY" },
      // Bloquea MIME-sniffing de contenido.
      { key: "X-Content-Type-Options", value: "nosniff" },
      // Limita info de Referer hacia terceros.
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      // Apaga features sensibles que no usamos a nivel landing.
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
      },
      // HSTS: ya estaba activo desde Vercel; lo declaro explicito para
      // dejar el tope de subdominios + preload.
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      },
      // Override del CORS `*` que Vercel emite por default. Limitamos a
      // mismo dominio (no exponemos APIs publicas en este host).
      {
        key: "Access-Control-Allow-Origin",
        value: "https://www.clinera.io",
      },
      { key: "Vary", value: "Origin" },
      // Content Security Policy.
      { key: "Content-Security-Policy", value: csp },
    ];

    return [
      // Aplica a todas las rutas excepto assets estaticos de Next (los
      // _next/static necesitan CORS abierto para que los CDN funcionen).
      {
        source: "/((?!_next/static|_next/image|favicon.ico).*)",
        headers: securityHeaders,
      },
      // Fuerza descarga de archivos en /downloads/* (workflows, templates, etc).
      // Sin esto, el browser intenta renderizar el JSON inline en vez de descargarlo.
      // El nombre del archivo lo controla el atributo HTML download del <a> que
      // dispara la descarga (ver DownloadCTA.tsx).
      {
        source: "/downloads/:path*",
        headers: [
          { key: "Content-Disposition", value: "attachment" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
        ],
      },
      // Fuentes self-hosted (src/app/fonts.css): los woff2 son inmutables
      // (nombres con hash de Google Fonts), cache de 1 año como servia Google.
      {
        source: "/fonts/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      // Única ruta que lee otro origen: la app cambia el código de precarga por el correo y el celular del registro.
      { source: "/api/registro-iniciado/precarga", headers: [{ key: "Access-Control-Allow-Origin", value: "https://app.clinera.io" }] },
    ];
  },
  async rewrites() {
    return {
      // /contrata muestra la landing de la cuenta gratis (el mismo HTML que /prueba-gratis). Va antes de las
      // rutas de la app porque /contrata también es una página de Next: la que recibe la vuelta de
      // Stripe (?pago=ok|cancelado&session_id=…). Esa vuelta y la entrada con ?plan= siguen en FluxCarrito.
      beforeFiles: [
        {
          source: '/contrata',
          // ?plan= es la entrada al carrito de Flux desde /kimi y /home-nuevo; ?pago= es la vuelta de Stripe.
          missing: [
            { type: 'query', key: 'pago' },
            { type: 'query', key: 'plan' },
            // ?carrito=1 abre el carrito vacío (las pruebas y quien quiera armarlo desde cero).
            { type: 'query', key: 'carrito' },
          ],
          destination: '/kimi-gratis/index.html',
        },
      ],
      afterFiles: [
      {
        source: '/support',
        destination: '/support/index.html',
      },
      {
        source: '/webinars-presentacion',
        destination: '/webinars-presentacion/index.html',
      },
      {
        source: '/presentacion',
        destination: '/presentacion/index.html',
      },
      // Ricardo, 12-nov-2026: propuesta para Clínica Nace (un número para 4 sucursales). noindex.
      {
        source: '/nace',
        destination: '/nace/index.html',
      },
      // Ricardo, 22-oct-2026: dos versiones del deck. /presentacion-facil es la misma
      // que /presentacion (para doctores); /presentacion-tecnica trae ROAS, CPA y el detalle.
      {
        source: '/presentacion-facil',
        destination: '/presentacion/index.html',
      },
      {
        source: '/presentacion-tecnica',
        destination: '/presentacion-tecnica/index.html',
      },
      {
        source: '/presentacion-partners',
        destination: '/presentacion-partners/index.html',
      },
      {
        source: '/nueva-reunion',
        destination: '/presentacion-venta-2-reuniones.html',
      },
      {
        source: '/nuevodiscurso',
        destination: '/presentacion-nuevo-discurso.html',
      },
      {
        source: '/ventas2026',
        destination: '/presentacion-campana-mql.html',
      },
      {
        source: '/internal/mi-clinera',
        destination: '/internal/mi-clinera/especificacion.html',
      },
      {
        source: '/internal/mi-clinera/especificacion',
        destination: '/internal/mi-clinera/especificacion.html',
      },
      {
        source: '/internal/mi-clinera/mockup',
        destination: '/internal/mi-clinera/mockup.html',
      },
      {
        source: '/monterrey',
        destination: '/monterrey/index.html',
      },
      {
        source: '/mid-market',
        destination: '/mid-market/index.html',
      },
      {
        source: '/futuro',
        destination: '/futuro/index.html',
      },
      {
        source: '/chat',
        destination: '/chat/index.html',
      },
      {
        source: '/lopez',
        destination: '/lopez/index.html',
      },
      {
        source: '/test-prompt',
        destination: '/test-prompt/index.html',
      },
      {
        source: '/workers',
        destination: '/workers/index.html',
      },
      {
        source: '/prompt',
        destination: '/prompt/index.html',
      },
      {
        source: '/update',
        destination: '/update/index.html',
      },
      {
        source: '/ckd',
        destination: '/ckd/index.html',
      },
      {
        source: '/videotoloza',
        destination: '/videotoloza/index.html',
      },
      {
        source: '/franco',
        destination: '/franco/index.html',
      },
      {
        source: '/brian',
        destination: '/brian/index.html',
      },
      {
        source: '/rebeca',
        destination: '/rebeca/index.html',
      },
      {
        source: '/estructura',
        destination: '/estructura/index.html',
      },
      {
        source: '/gcp',
        destination: '/gcp/index.html',
      },
      {
        source: '/fonasa2026',
        destination: '/fonasa2026/index.html',
      },
      {
        source: '/convenio',
        destination: '/convenio/index.html',
      },
      {
        source: '/kimi',
        destination: '/kimi/index.html',
      },
      // Home renovado (vista previa sin indexar, noviembre 2026): HTML estático con el sistema visual de /kimi.
      {
        source: '/home-nuevo',
        destination: '/home-nuevo/index.html',
      },
      // Vista previa del home mezclado con recursos de heymark.ai (Ricardo, 19-nov-2026).
      {
        source: '/home-mix',
        destination: '/home-mix/index.html',
      },
      // /home2 muestra la misma vista previa (Ricardo, 19-nov-2026). Antes redirigía a /.
      {
        source: '/home2',
        destination: '/home-mix/index.html',
      },
      // Cuenta gratis (sin prueba de 7 días). También se sirve en /contrata y /prueba-gratis.
      {
        source: '/kimi-gratis',
        destination: '/kimi-gratis/index.html',
      },
      // Landing para México (28-nov-2026), noindex.
      {
        source: '/contrata-mx',
        destination: '/contrata-mx/index.html',
      },
      // Misma landing que /contrata y /kimi-gratis (cuenta gratis). /contrata-mx es otra copia.
      {
        source: '/prueba-gratis',
        destination: '/kimi-gratis/index.html',
      },
      ],
    };
  },
  async redirects() {
    return [
      // Ricardo, 25-nov-2026: el Ecosistema se retiró del sitio.
      { source: '/ecosistema', destination: '/planes', permanent: true },
      { source: '/ecosistema/:path+', destination: '/planes', permanent: true },
      // Ricardo, 14-dic-2026: el catálogo por profesional es /planes. Las vistas previas redirigen.
      { source: '/planes2', destination: '/planes', permanent: true },
      { source: '/planes-usuario', destination: '/planes', permanent: true },
      // Programa partner: la URL pública es /partners. /agencias queda
      // como redirect permanente para no romper links, OG y menús viejos.
      {
        source: '/agencias',
        destination: '/partners',
        permanent: true,
      },
      {
        source: '/presentacion-agencia',
        destination: '/presentacion-partners',
        permanent: true,
      },
      {
        source: '/presentacion-agencia/:path*',
        destination: '/presentacion-partners',
        permanent: true,
      },
      // Playbook interno de venta en dos reuniones. La URL corta es la
      // que se le manda al equipo; el path largo nunca se publicó.
      {
        source: '/presentacion-venta-2-reuniones',
        destination: '/nueva-reunion',
        permanent: true,
      },
      {
        source: '/presentacion-nuevo-discurso',
        destination: '/nuevodiscurso',
        permanent: true,
      },
      {
        source: '/presentacion-campana-mql',
        destination: '/ventas2026',
        permanent: true,
      },
      // El modo Eficiente y el modo Agentic Pro dejaron de existir: Clinera
      // opera solo en modo Agentic. El post de los 3 modos se reescribio con
      // slug nuevo, este redirect preserva el link equity del anterior.
      {
        source: '/blog/modos-agendamiento-ia-eficiente-agentic-agentic-flash',
        destination: '/blog/modo-agentic-agendamiento-ia-clinicas',
        permanent: true,
      },
      // Comparación local: la estructura Hebe ya es /hablar-con-ventas.
      {
        source: '/agenda-hebe',
        destination: '/hablar-con-ventas',
        permanent: false,
      },
      // Ricardo, 18-oct-2026: /hablar-con-ventas es la única puerta de entrada (wizard de 3
      // pasos → videollamada). Las rutas que probamos ese día y los enlaces
      // viejos de anuncios y correos redirigen acá con la query (utm, gclid,
      // fbclid), que Next conserva. /reunion-comercial era el wizard viejo con
      // calendario: el redirect gana sobre su página.
      {
        source: '/activar-cuenta',
        destination: '/hablar-con-ventas',
        permanent: true,
      },
      {
        source: '/clinica-estetica',
        destination: '/hablar-con-ventas',
        permanent: true,
      },
      {
        source: '/clinica-estetica/activar-cuenta',
        destination: '/hablar-con-ventas',
        permanent: true,
      },
      {
        source: '/reunion-comercial',
        destination: '/hablar-con-ventas',
        permanent: true,
      },
      // Se retiraron los planes viejos (Flux/Hurricane/Atlas/Summit/Go!) y sus
      // páginas: planes-pro y la calculadora de consumo iban atadas a las bolsas de
      // créditos de esos planes. /go/exito queda: el Payment Link de Go! ya emitido
      // vuelve ahí.
      {
        source: '/planes-pro',
        destination: '/planes',
        permanent: true,
      },
      {
        source: '/calculadora-de-consumo',
        destination: '/planes',
        permanent: true,
      },
      {
        source: '/activa',
        destination: '/hablar-con-ventas',
        permanent: false,
      },
      {
        source: '/go',
        destination: '/hablar-con-ventas',
        permanent: false,
      },
      // El constructor de cotizaciones vive en finanzas.oacg.cl/cotizacion
      // (Ricardo, 20-oct-2026; antes cotizacion.oacg.cl, que ya no se usa).
      // Cotiza las tres marcas. La ruta local queda solo como redirect: el
      // codigo de src/app/cotizacion sigue en el repo pero ya no se sirve.
      // Redirect temporal (307): el destino ya cambio una vez y un 308 queda
      // guardado en el navegador.
      {
        source: '/cotizacion',
        destination: 'https://finanzas.oacg.cl/cotizacion',
        permanent: false,
      },
      {
        source: '/cotizacion/:path*',
        destination: 'https://finanzas.oacg.cl/cotizacion',
        permanent: false,
      },
      {
        source: '/cdk',
        destination: '/ckd',
        permanent: true,
      },
      {
        source: '/cdk/:path*',
        destination: '/ckd/:path*',
        permanent: true,
      },
      {
        source: '/software',
        destination: '/funciones',
        permanent: true,
      },
      {
        source: '/funcionalidades',
        destination: '/funciones',
        permanent: true,
      },
      // Hub de casos: la URL que un modelo busca para verificar claims
      // 404-eaba. El directorio vivo es /clinicas.
      {
        source: '/casos-de-exito',
        destination: '/clinicas',
        permanent: true,
      },
      {
        source: '/casos-de-exito/:path*',
        destination: '/clinicas',
        permanent: true,
      },
      {
        source: '/casos/km-estetica',
        destination: '/casos/katherine-meza',
        permanent: true,
      },
      // URL antigua indexada ("Clinera AI") — 404 sin 301 hasta sept 2026.
      {
        source: '/precios/software.html',
        destination: '/planes',
        permanent: true,
      },
      {
        source: '/precios/:path*',
        destination: '/planes',
        permanent: true,
      },
      // /contrata dejó de redirigir el 4-nov-2026: ahora es la landing L2 «Software».
      {
        source: '/contrata/:path+',
        destination: '/planes',
        permanent: true,
      },
      {
        source: '/gracias.html',
        destination: '/gracias',
        permanent: true,
      },
      {
        source: '/planes.html',
        destination: '/planes',
        permanent: true,
      },
      {
        source: '/activar.html',
        destination: '/planes',
        permanent: true,
      },
      {
        source: '/ayuda.html',
        destination: '/ayuda',
        permanent: true,
      },
      {
        source: '/blog.html',
        destination: '/novedades',
        permanent: true,
      },
      {
        source: '/blog',
        destination: '/novedades',
        permanent: true,
      },
      {
        source: '/index.html',
        destination: '/',
        permanent: true,
      },
      {
        source: '/nosotros.html',
        destination: '/',
        permanent: true,
      },
      {
        source: '/software.html',
        destination: '/funciones',
        permanent: true,
      },
      {
        source: '/start',
        destination: '/planes',
        permanent: true,
      },
      {
        source: '/inicia',
        destination: '/planes',
        permanent: true,
      },
      {
        source: '/reunion',
        destination: '/hablar-con-ventas',
        permanent: true,
      },
      // Ricardo, 25-dic-2026: nadie agenda solo. «que envien una solicitud por correo y que llegue a mi»; la reunión se ve
      // en la conversación. Las páginas que abrían un calendario llevan a crear la cuenta, con «Solicita asistencia» como segunda
      // salida («que el 80% vaya a crear su cuenta y el 20% formulario»). Temporal (307) y con la query.
      // /agenda es el QR impreso de la expo (antes abría /prueba-gratis). `?calendario=1` deja ver la página de siempre:
      // lo usan las pruebas. Para volver atrás, se borra este bloque y se devuelve /agenda a /prueba-gratis.
      ...['/agenda', '/hablar-con-ventas', '/agenda-google', '/ventas', '/reserva-tu-hora', '/contacto'].map((source) => ({
        source,
        missing: [{ type: 'query' as const, key: 'calendario' }],
        destination: `/crear-cuenta?desde=${source}`,
        permanent: false,
      })),
      // Ricardo, 24-dic-2026: quien llega desde un anuncio de Google a /prueba-gratis abre la portada.
      // Solo Google: un enlace directo sigue viendo la landing. Temporal y con la
      // query completa, para no perder el clic (gclid, gbraid, wbraid) ni los utm.
      ...[
        { type: 'query' as const, key: 'gclid' },
        { type: 'query' as const, key: 'gbraid' },
        { type: 'query' as const, key: 'wbraid' },
        { type: 'query' as const, key: 'gad_source' },
        { type: 'query' as const, key: 'utm_source', value: 'google' },
      ].map((marca) => ({
        source: '/prueba-gratis',
        has: [marca],
        destination: '/',
        permanent: false,
      })),
      // /organigrama es el nombre por el que la gente busca la presentacion de
      // estructura operativa. Redirige en vez de servir el mismo HTML en dos
      // rutas, asi la pagina indexable sigue siendo una sola.
      {
        source: '/organigrama',
        destination: '/estructura',
        permanent: true,
      },
      // Partners con vanity (`/partner/km`): el slug `/p/{slug}` redirige.
      ...listPartners().flatMap((partner) => {
        if (!partner.vanity) return [];
        const dest = getPartnerPublicPath(partner);
        return [
          { source: `/p/${partner.slug}`, destination: dest, permanent: true },
          {
            source: `/p/${partner.slug}/kit`,
            destination: `${dest}/kit`,
            permanent: true,
          },
        ];
      }),
    ];
  },
};

export default nextConfig;
