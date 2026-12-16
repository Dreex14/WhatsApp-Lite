// WhatsApp Lite — capa de personalización (solo presentación).
// No toca red, autenticación, sesión ni cifrado: únicamente añade una hoja de estilos
// y marca con data-wl-hide algunos botones/filas que el CSS oculta.
// Para volver a la interfaz original basta quitar la clase html.wl-lite
// (Ajustes → "Interfaz WhatsApp Lite", o window.__whatsappLite.off()).
(function () {
  "use strict";
  if (window.__whatsappLite) return;
  var CSS = window.__wlCss || "";
  var STYLE_ID = "wl-lite-style";
  var root = null; // se asigna en start(): el script corre antes de que exista <html>

  // Barra lateral: Chats, Llamadas, Canales y Perfil/Ajustes se conservan.
  // Se ocultan Estados, Comunidades, Meta AI, Muse y Contenido multimedia.
  // Las etiquetas están localizadas, así que se combinan: índice del elemento, tipo de icono
  // y palabras en varios idiomas. Lo que sea "Canales" o "Chats" nunca se oculta.
  var KEEP = /(^|\b)(chats?|conversaciones|llamadas?|calls?|canales?|channels?|canais|canal|قنوات|saluran|panggilan|مكالمات|دردشات|obrolan)(\b|$)/i;
  var HIDE = /(estados?|status|stories|historias|communit|comunidad|meta ai|muse|contenido multimedia|media|multimedia|حالة|مجتمع|komunitas|cerita)/i;
  var HIDE_INDEX = { "1": true, "3": true, "4": true, "5": true };

  function navItems() {
    return document.querySelectorAll("button[data-navbar-item]");
  }
  function hideNav() {
    navItems().forEach(function (b) {
      var label = b.getAttribute("aria-label") || "";
      var idx = b.getAttribute("data-navbar-item-index");
      var isHatch = !!b.querySelector('[data-testid="hatch-navbar-icon-image"]');
      var hide = false;
      if (KEEP.test(label)) hide = false;
      else if (isHatch || HIDE.test(label) || (idx !== null && HIDE_INDEX[idx] && !b.querySelector("img[alt]:not([alt=''])"))) hide = true;
      if (hide) b.setAttribute("data-wl-hide", "");
      else b.removeAttribute("data-wl-hide");
    });
    // Que el botón oculto no deje hueco ni tooltip: se oculta también el contenedor más alto
    // que ya no tenga ningún botón visible de la barra (sin salir de ella).
    var kept = function (el) { return el.querySelector("button[data-navbar-item]:not([data-wl-hide])"); };
    document.querySelectorAll("[data-wl-wrap]").forEach(function (w) {
      if (kept(w)) w.removeAttribute("data-wl-wrap");
    });
    navItems().forEach(function (b) {
      if (!b.hasAttribute("data-wl-hide")) return;
      var e = b;
      while (e.parentElement && e.parentElement.tagName !== "HEADER" && e.parentElement !== document.body && !kept(e.parentElement)) e = e.parentElement;
      if (e !== b) e.setAttribute("data-wl-wrap", "");
    });
  }
  // Filas de chat cuyo título es exactamente "Meta AI" (nombre propio, igual en todos los idiomas).
  function hideAiRows() {
    document.querySelectorAll('[data-testid="cell-frame-title"]').forEach(function (t) {
      if (/^meta ai$/i.test((t.textContent || "").trim())) {
        var row = t.closest('[role="row"],[role="listitem"]');
        if (row) row.setAttribute("data-wl-hide", "");
      }
    });
  }

  // Botón "Configuración" en la barra lateral, justo encima de la foto de la cuenta
  // (sustituye a la barra superior de whatRust). Abre el mismo panel de ajustes.
  var GEAR = "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"; // Lucide "settings" (ISC)
  // Contenedor más externo de un botón de la barra que no contiene a otros botones de la barra.
  function outerWrap(el) {
    while (el.parentElement && el.parentElement.tagName !== "HEADER" &&
           el.parentElement.querySelectorAll("button[data-navbar-item]").length === 1) el = el.parentElement;
    return el;
  }
  function ensureSettingsButton() {
    if (document.querySelector("[data-wl-settings]")) return;
    var items = Array.prototype.slice.call(navItems());
    if (items.length < 2) return;
    var profile = items[items.length - 1]; // "Tú": última de la barra
    var tmpl = items.filter(function (b) { return !b.hasAttribute("data-wl-hide") && b !== profile && b.querySelector("svg"); })[0];
    if (!tmpl) return;
    var pw = outerWrap(profile), tw = outerWrap(tmpl);
    if (!pw.parentElement || pw.contains(tmpl) || tw.contains(profile)) return;
    var clone = tw.cloneNode(true);
    var btn = clone.matches("button") ? clone : clone.querySelector("button");
    if (!btn) return;
    [clone, btn].forEach(function (n) {
      ["data-navbar-item", "data-navbar-item-selected", "data-navbar-item-index", "data-wl-hide", "data-wl-wrap", "aria-pressed"].forEach(function (a) { n.removeAttribute(a); });
    });
    var label = window.__WR_LANG === "en" ? "Settings" : "Configuración";
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
    clone.setAttribute("data-wl-settings", "");
    var svg = btn.querySelector("svg");
    if (!svg) return;
    // El clon no debe heredar contadores ni otros adornos del botón de origen:
    // se conserva solo la cadena de contenedores que lleva hasta el icono.
    Array.prototype.slice.call(clone.querySelectorAll("*")).forEach(function (n) {
      if (n === svg || svg.contains(n) || n.contains(svg) || !n.isConnected && false) return;
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", GEAR);
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
    btn.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      var t = window.__TAURI__;
      if (t && t.core) t.core.invoke("open_app_panel").catch(function () {});
    });
    pw.parentElement.insertBefore(clone, pw);
  }

  // Pantalla de inicio: acceso directo "Pregúntale a Meta AI".
  function hideAiTiles() {
    document.querySelectorAll('[data-testid="intro-panel-empty-state-action-tile-group"] button').forEach(function (b) {
      if (/meta ai/i.test(b.textContent || "")) b.setAttribute("data-wl-hide", "");
    });
  }

  // Una sola cuenta: oculta el selector de cuentas de whatRust (vive en un shadow DOM).
  // El código de cuentas sigue ahí; off() lo vuelve a mostrar.
  function hideAccountSwitcher(show) {
    var host = document.getElementById("__whatrust_controls");
    var sr = host && host.shadowRoot;
    var btn = sr && sr.querySelector("button.account");
    if (btn) btn.style.display = show ? "" : "none";
    if (host) host.style.minWidth = show ? "" : "0";
  }

  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(function () { pending = false; try { if (root.classList.contains("wl-lite") && !document.getElementById(STYLE_ID)) on(); hideNav(); ensureSettingsButton(); hideAiRows(); hideAiTiles(); } catch (e) {} }, 250);
  }

  function on() {
    if (!root) root = document.documentElement;
    if (!root) return;
    if (!document.getElementById(STYLE_ID)) {
      var st = document.createElement("style");
      st.id = STYLE_ID;
      st.textContent = CSS;
      (document.head || root).appendChild(st);
    }
    root.classList.add("wl-lite");
    schedule();
  }
  function off() {
    if (!root) return;
    root.classList.remove("wl-lite");
    var st = document.getElementById(STYLE_ID);
    if (st) st.remove();
    try { hideAccountSwitcher(true); } catch (e) {}
    var sb = document.querySelector("[data-wl-settings]"); if (sb) sb.remove();
    document.querySelectorAll("[data-wl-hide],[data-wl-wrap]").forEach(function (e) { e.removeAttribute("data-wl-hide"); e.removeAttribute("data-wl-wrap"); });
  }

  var enabled = true;      // false cuando se llama a off() (opción para volver a la interfaz original)
  var domObserver = null;
  function watch() {
    // Solo observa cambios del DOM; no lee ni envía contenido de mensajes.
    if (domObserver) domObserver.disconnect();
    domObserver = new MutationObserver(function () { if (enabled && root.classList.contains("wl-lite")) schedule(); });
    domObserver.observe(root, { childList: true, subtree: true });
  }
  var _on = on, _off = off;
  on = function () { enabled = true; _on(); };
  off = function () { enabled = false; _off(); };
  window.__whatsappLite = { on: function () { on(); }, off: function () { off(); } };
  function start() {
    root = document.documentElement;
    on();
    watch();
    // Red de seguridad: si WhatsApp reconstruye la página (cambia <html> o quita nuestros estilos),
    // se vuelve a aplicar la capa. Dos consultas baratas cada 2 s.
    setInterval(function () {
      try {
        if (!enabled) return;
        var r = document.documentElement;
        if (!r) return;
        if (r !== root) { root = r; watch(); }
        if (!r.classList.contains("wl-lite") || !document.getElementById(STYLE_ID)) { _on(); }
      } catch (e) {}
    }, 2000);
  }
  var started = false;
  function begin() { started = true; start(); }
  if (document.documentElement) begin();
  else {
    var wait = new MutationObserver(function () {
      if (document.documentElement) { wait.disconnect(); begin(); }
    });
    wait.observe(document, { childList: true });
  }
  // Si WhatsApp sustituye el elemento <html> completo, la capa se reaplica al instante
  // (sin esperar a la comprobación periódica).
  new MutationObserver(function () {
    if (!started || !enabled) return;
    var r = document.documentElement;
    if (r && r !== root) { root = r; watch(); _on(); }
  }).observe(document, { childList: true });
})();
