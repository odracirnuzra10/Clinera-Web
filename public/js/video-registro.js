/*
 * Video obligatorio antes del alta (Ricardo, 19-dic-2026): «cuando alguien le da en registrar debe ver el
 * video de 30 segundos sí o sí antes de poder registrar su cuenta gratuita».
 * Copia en JS simple del pop up de src/components/registro/RegistroModal.tsx (TourRegistro) para las landings
 * HTML (/prueba-gratis, /contrata, /kimi-gratis, /contrata-mx, /home2). Si cambia uno, cambia el otro.
 *
 * Uso: window.clineraVideoRegistro(function(){ location.assign(url) })  → abre el pop up y llama la función
 * solo cuando el video terminó entero, sin saltos. Además, cualquier enlace a app.clinera.io/auth/register
 * de la página pasa por el pop up antes de navegar.
 */
(function () {
  if (window.clineraVideoRegistro) return;
  var DURACION = 30;
  var abierto = null;

  // Solo cuenta lo reproducido sin huecos desde el segundo cero.
  function visto(v) {
    var r = v.played, fin = 0;
    for (var i = 0; i < r.length; i++) {
      if (r.start(i) > fin + 0.05) break;
      fin = r.end(i);
    }
    return fin;
  }

  function estilos() {
    if (document.getElementById("cvr-css")) return;
    var st = document.createElement("style");
    st.id = "cvr-css";
    st.textContent =
      "dialog.cvr{width:min(800px,96vw);max-width:96vw;max-height:94dvh;margin:auto;padding:0;border:0;border-radius:20px;background:#fff;color:#111125;font-family:Inter,system-ui,sans-serif}" +
      "dialog.cvr::backdrop{background:rgba(12,11,34,.7)}" +
      ".cvr-in{padding:12px clamp(12px,3vw,24px) 20px;text-align:center}" +
      ".cvr-top{display:flex;align-items:center;justify-content:space-between;gap:8px}" +
      ".cvr-top h2{font-size:clamp(17px,3.4vw,24px);line-height:1.2;margin:0;text-align:left;font-weight:800;letter-spacing:-.02em}" +
      ".cvr-x{border:0;background:transparent;color:inherit;cursor:pointer;font-size:28px;min-width:44px;min-height:44px}" +
      ".cvr video{display:block;width:100%;aspect-ratio:8/5;max-height:54dvh;border-radius:12px;background:#111125;margin-top:8px}" +
      ".cvr-son{margin-top:10px;min-height:40px;padding:8px 16px;border-radius:999px;border:1.5px solid #ddd6fe;background:#fff;color:#5b21b6;font-weight:700;font-size:14px;cursor:pointer}" +
      ".cvr-st{font-size:14px;line-height:1.4;margin:14px 0;color:#4b5563}" +
      ".cvr-go{position:relative;overflow:hidden;width:100%;max-width:400px;min-height:54px;border-radius:30px;border:0;background:#efedfb;font-size:clamp(14px,3.3vw,16px);font-weight:700;color:#352363;cursor:not-allowed;padding:0;font-family:inherit}" +
      ".cvr-go:not(:disabled){cursor:pointer}" +
      ".cvr-go span{display:block;padding:14px 4px}" +
      ".cvr-go .cvr-fill{position:absolute;inset:0;display:grid;place-items:center;color:#fff;background:linear-gradient(110deg,#2563eb,#7136df,#ab21c3);transition:clip-path .22s linear}";
    document.head.appendChild(st);
  }

  function abrir(continuar) {
    if (abierto) return;
    estilos();
    var d = document.createElement("dialog");
    d.className = "cvr";
    d.setAttribute("data-tour-registro", "");
    d.setAttribute("aria-labelledby", "cvr-tit");
    d.innerHTML =
      '<div class="cvr-in"><div class="cvr-top"><h2 id="cvr-tit">Mira este video y luego crea tu cuenta</h2>' +
      '<button type="button" class="cvr-x" aria-label="Cerrar video">×</button></div>' +
      '<video src="/videos/clinera-30.mp4" controls playsinline preload="metadata" controlslist="noplaybackrate" disablepictureinpicture ' +
      'aria-label="Demo de Clinera con datos simulados. Inicio, mensajes, agenda, fichas, equipo, ventas e IA.">' +
      '<track kind="captions" src="/videos/clinera-30.es.vtt" srclang="es" label="Español"></video>' +
      '<button type="button" class="cvr-son" data-activar-sonido hidden>🔊 Activar sonido</button>' +
      '<div class="cvr-st" role="status">Al terminar el video podrás crear tu cuenta gratis.</div>' +
      '<button type="button" class="cvr-go" data-continuar-alta disabled><span class="cvr-base"></span><span class="cvr-fill" aria-hidden="true"></span></button></div>';
    document.body.appendChild(d);
    abierto = d;
    var v = d.querySelector("video"), go = d.querySelector(".cvr-go"), base = go.querySelector(".cvr-base"),
      fill = go.querySelector(".cvr-fill"), st = d.querySelector(".cvr-st"), son = d.querySelector(".cvr-son");
    var completo = false, pausado = false, cargando = true, fallo = false, seg = 0;
    var overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function pintar() {
      var faltan = Math.max(1, Math.ceil(DURACION - seg));
      var pct = completo ? 100 : Math.min(99, seg * 100 / DURACION);
      var txt = completo ? "Crear mi cuenta gratis →" : fallo ? "Registro pendiente" :
        pausado ? "Video en pausa · " + faltan + " s restantes" : cargando ? "Cargando video…" : "Registro disponible en " + faltan + " s";
      base.textContent = txt;
      fill.textContent = txt;
      fill.style.clipPath = "inset(0 " + (100 - pct) + "% 0 0)";
      go.disabled = !completo;
      if (completo) { st.textContent = "Ya puedes crear tu cuenta gratis, sin tarjeta."; son.hidden = true; }
      else if (fallo) st.innerHTML = 'No se pudo cargar el video. <button type="button" data-reintentar>Volver a intentar</button>';
      else st.textContent = pausado ? "Pulsa reproducir para continuar." : "Al terminar el video podrás crear tu cuenta gratis.";
    }
    function reproducir() {
      var p = v.play();
      if (p && p.catch) p.catch(function () {
        if (v.error) { fallo = true; pintar(); return; }
        // Si el navegador no deja partir con sonido, parte en silencio con el botón para activarlo.
        v.muted = true;
        son.hidden = false;
        var p2 = v.play();
        if (p2 && p2.catch) p2.catch(function () { if (v.error) fallo = true; else if (v.paused) pausado = true; pintar(); });
      });
    }
    function limitar() {
      if (completo) return;
      var fin = visto(v);
      if (v.currentTime > fin + 0.05) v.currentTime = Math.max(0, fin - 0.1);
    }
    function cerrar() {
      if (!abierto) return;
      v.pause();
      document.removeEventListener("visibilitychange", oculto);
      if (d.close) try { d.close(); } catch (e) {}
      d.remove();
      document.body.style.overflow = overflow;
      abierto = null;
    }
    function oculto() { if (document.hidden) v.pause(); }

    v.addEventListener("playing", function () { cargando = false; pausado = false; pintar(); });
    v.addEventListener("waiting", function () { cargando = true; pintar(); });
    v.addEventListener("pause", function () { if (!v.ended) { pausado = true; pintar(); } });
    v.addEventListener("timeupdate", function () { if (!v.seeking && !completo) { seg = visto(v); pintar(); } });
    v.addEventListener("seeking", limitar);
    v.addEventListener("ratechange", function () { if (v.playbackRate > 1) v.playbackRate = 1; });
    v.addEventListener("volumechange", function () { son.hidden = completo || !(v.muted || v.volume === 0); });
    v.addEventListener("error", function () { fallo = true; pintar(); });
    v.addEventListener("ended", function () {
      if (completo) return;
      if (Math.abs(v.duration - DURACION) < 0.1 && visto(v) >= v.duration - 0.05) { completo = true; pintar(); }
      else limitar();
    });
    son.addEventListener("click", function () { v.muted = false; if (v.volume === 0) v.volume = 1; if (v.paused) reproducir(); });
    st.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest("[data-reintentar]")) return;
      fallo = false; seg = 0; pausado = false; cargando = true; pintar(); v.load(); reproducir();
    });
    go.addEventListener("click", function () { if (!completo) return; cerrar(); continuar(); });
    d.querySelector(".cvr-x").addEventListener("click", cerrar);
    d.addEventListener("cancel", function (e) { e.preventDefault(); cerrar(); });
    d.addEventListener("click", function (e) { if (e.target === d) cerrar(); });
    document.addEventListener("visibilitychange", oculto);

    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
    pintar();
    if (!window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) reproducir();
    else { pausado = true; pintar(); }
  }

  window.clineraVideoRegistro = abrir;

  // Enlaces directos al alta: pasan por el pop up antes de navegar (los listeners propios de la página ya corrieron).
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href*="app.clinera.io/auth/register"]') : null;
    if (!a) return;
    e.preventDefault();
    var href = a.href;
    abrir(function () { location.assign(href); });
  });
})();
