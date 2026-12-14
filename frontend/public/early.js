// Puts a visitor's saved look on the page before it is first drawn, so a page opened in dark mode, or at a larger text size, never shows for a moment in the
// standard look and then switches. It does only what src/lib/display.js and ThemeContext.jsx would do a moment later, for the same saved choices.
(function () {
  try {
    var d = document.documentElement;
    // A big screen scales the whole page up to fill it (screenScale in src/lib/display.js, which says why), set here so that the page is never first drawn small.
    var screen = Math.min(window.innerWidth / 1440, window.innerHeight / 700, 2.4);
    screen = screen >= 1.03 && window.location.pathname.indexOf("/embed") !== 0 ? Math.floor(screen * 100) / 100 : 1;
    if (screen > 1) {
      var widthOf = function (extra) {
        var probe = document.createElement("div");
        probe.style.cssText = "position:absolute;visibility:hidden;width:100px;height:1px" + extra;
        d.appendChild(probe);
        var width = probe.getBoundingClientRect().width;
        d.removeChild(probe);
        return width;
      };
      if (Math.round((widthOf(";zoom:2") / widthOf("")) * 10) !== 20) screen = 1;
    }
    var set = function (zoom) { if (zoom > 1) { d.style.zoom = String(zoom); d.style.setProperty("--ui-zoom", String(zoom)); } };
    set(screen);
    if (localStorage.getItem("simple-politics-theme-choice") === "dark") d.setAttribute("data-theme", "dark");
    var p = JSON.parse(localStorage.getItem("simple-politics-display") || "null");
    if (!p || typeof p !== "object") return;
    ["readable", "spacing", "contrast", "links", "calm"].forEach(function (k) { if (p[k] === true) d.setAttribute("data-" + k, "on"); });
    var sizes = [1, 1.15, 1.3];
    if (Number.isInteger(p.size) && p.size > 0 && p.size < sizes.length) {
      d.setAttribute("data-text-size", String(p.size));
      var zoom = Math.max(1, Math.min(sizes[p.size], window.innerWidth / screen / 340));
      set(Math.round(screen * zoom * 1000) / 1000);
    }
  } catch { /* storage is blocked: the page opens in the standard look */ }
})();

// If the app never draws (a connection that dropped part-way, a script that could not be fetched or run, a browser too old for it) the page would stay empty or stay as
// its plain opening text. The loading bar and message in index.html (#dl-boot) show while the app starts; this takes them away as soon as it has drawn, and if it has not
// after a while turns the message into a plain explanation with a button that throws away every saved copy and tries again. (Kept here, not inline in the page: the site's
// security policy allows only scripts from its own files.)
(function () {
  // This script runs in the head, before the page below it exists, so everything is looked up when it is needed.
  // The app has drawn once the pages' opening text (.pre, see scripts/prerender.mjs) has been replaced by what React put into #root.
  function drawn() {
    var root = document.getElementById("root");
    return !!root && root.children.length > 0 && !root.querySelector(":scope > .pre");
  }
  // Where the loading screen covers the whole window, it also waits for the page's own figures, so there is one loading screen and then the finished page, not two
  // pictures one after the other. It never waits more than a few seconds past the app drawing: after that the app's own message about a slow page is the thing to show.
  var FIGURES_MS = 4000;
  var drawnAt = 0;
  var timer = setInterval(function () {
    var boot = document.getElementById("dl-boot");
    if (!boot || !drawn()) return;
    drawnAt = drawnAt || Date.now();
    var covering = document.documentElement.hasAttribute("data-blank");
    if (covering && document.querySelector("#root .loading-page") && Date.now() - drawnAt < FIGURES_MS) return;
    clearInterval(timer);
    boot.className += " dl-boot-out";
    setTimeout(function () { boot.remove(); document.documentElement.removeAttribute("data-blank"); }, 500);
  }, 100);
  setTimeout(function () { clearInterval(timer); }, 10 * 60 * 1000);
  function help(text) {
    if (drawn()) return;
    var msg = document.getElementById("dl-boot-msg");
    var box = document.getElementById("dl-boot-help");
    if (!msg || !box) return;
    msg.textContent = text;
    box.hidden = false;
  }
  var slow = function () { help("This is taking longer than it should. It may be your connection."); };
  var failed = function () { help("The page could not finish loading. Check your connection, then try again."); };
  setTimeout(slow, 9000);
  setTimeout(function () { if (!drawn()) failed(); }, 30000);
  // A script or stylesheet of the site that could not be fetched (an error on the element itself) or an error before the app has drawn anything.
  window.addEventListener("error", function (e) {
    var t = e && e.target;
    if (t && t !== window && (t.tagName === "SCRIPT" || t.tagName === "LINK") && /\/assets\//.test(t.src || t.href || "")) failed();
    else if (e && e.message) setTimeout(function () { if (!drawn()) failed(); }, 4000);
  }, true);
  window.addEventListener("unhandledrejection", function () { setTimeout(function () { if (!drawn()) failed(); }, 4000); });
  document.addEventListener("click", function (e) {
    var el = e.target;
    if (!el || el.id !== "dl-boot-retry") return;
    el.disabled = true;
    el.textContent = "Trying again\u2026";
    var done = false;
    function go() { if (done) return; done = true; location.reload(); }
    // With no connection the saved copy is all there is, so it is kept.
    if (navigator.onLine === false) { go(); return; }
    setTimeout(go, 1500);
    try {
      var work = [];
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) work.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
      if (window.caches && caches.keys) work.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
      Promise.all(work).then(go, go);
    } catch { go(); }
  });
})();
