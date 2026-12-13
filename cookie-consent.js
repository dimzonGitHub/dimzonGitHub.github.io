/* Cookie-баннер dimzon.ru. Метрика и Clarity загружаются ТОЛЬКО после «Принять».
   Подключение: <script src="/cookie-consent.js" defer></script>
   Атрибуты тега (необязательные):
     data-counters="0"  страница без счётчиков (только баннер и запись выбора)
     data-clarity="1"   после согласия грузить ещё и Microsoft Clarity
     data-hosts="a,b"   домены, где счётчики разрешены (по умолчанию рабочие домены)
   Выбор: localStorage["cookie_consent"] = "accepted" | "declined". */
(function () {
  "use strict";
  var KEY = "cookie_consent";
  var METRIKA_ID = 114701590;
  var CLARITY_ID = "zmw5a15bcb";
  var DEFAULT_HOSTS = "dimzon.ru,www.dimzon.ru,dimzongithub.github.io";

  var me = document.currentScript || document.querySelector('script[src$="cookie-consent.js"]');
  var attr = function (n, d) { var v = me && me.getAttribute(n); return v === null || v === undefined ? d : v; };
  var countersEnabled = attr("data-counters", "1") !== "0";
  var withClarity = attr("data-clarity", "0") === "1";
  var hosts = attr("data-hosts", DEFAULT_HOSTS).toLowerCase().split(",");
  var hostOk = hosts.indexOf(location.hostname.toLowerCase()) !== -1;

  var mem = null; // запасной вариант, если localStorage недоступен
  function getChoice() {
    try { var v = localStorage.getItem(KEY); if (v === "accepted" || v === "declined") return v; } catch (e) { return mem; }
    return mem;
  }
  function setChoice(v) {
    mem = v;
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }

  var loaded = false;
  function loadCounters() {
    if (loaded || !countersEnabled || !hostOk) return;
    loaded = true;
    try {
      (function (m, e, t, r, i, k, a) {
        m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
        m[i].l = 1 * new Date();
        for (var j = 0; j < e.scripts.length; j++) { if (e.scripts[j].src === r) return; }
        k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
      })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
      window.ym(METRIKA_ID, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
    } catch (e) {}
    if (withClarity) {
      try {
        (function (c, l, a, r, i, t, y) {
          c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
          t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
          y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
        })(window, document, "clarity", "script", CLARITY_ID);
      } catch (e) {}
    }
  }

  // при отказе после согласия: стереть cookie счётчиков этого домена и перезагрузить страницу (скрипты уже в памяти)
  function dropCookies() {
    try {
      var names = document.cookie.split(";").map(function (c) { return c.split("=")[0].trim(); });
      var parts = location.hostname.split("."), doms = [location.hostname];
      if (parts.length > 2) doms.push(parts.slice(-2).join("."));
      names.forEach(function (n) {
        if (/^(_ym|_ym_|_clck|_clsk|CLID|ANONCHK|SM|MR|MUID|yabs-sid|yandexuid|i|ymex)/.test(n) && n) {
          doms.forEach(function (d) {
            document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=." + d;
            document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=" + d;
          });
          document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
        }
      });
    } catch (e) {}
  }

  var path = location.pathname;
  var en = /^\/(en|reposter\/en)(\/|$)/.test(path);
  var T = en
    ? { text: "We use cookies and Yandex Metrica to improve the site (statistics and session recording) only with your consent.",
        more: "Privacy policy", more2: "Consent", yes: "Accept", no: "Decline", change: "Change cookie choice",
        label: "Cookie consent" }
    : { text: "Мы используем cookie и Яндекс Метрику для статистики и улучшения сайта, только с вашего согласия.",
        more: "Политика конфиденциальности", more2: "Согласие на обработку данных", yes: "Принять", no: "Отклонить",
        change: "Изменить выбор cookie", label: "Согласие на cookie" };
  var polHref = "/politika/", conHref = "/consent/";

  var css = ".dzc{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:760px;margin:0 auto;" +
    "background:#fff;color:#16181d;border:1px solid #d9dce3;border-radius:14px;box-shadow:0 8px 32px rgba(0,0,0,.18);" +
    "padding:14px 16px;font:14px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center}" +
    ".dzc p{margin:0;flex:1 1 280px}.dzc a{color:inherit;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}" +
    ".dzc .dzc-b{display:flex;gap:8px;flex:0 0 auto}" +
    ".dzc button{font:inherit;font-weight:600;cursor:pointer;border-radius:10px;padding:9px 18px;border:1px solid #16181d;background:#fff;color:#16181d}" +
    ".dzc button.dzc-y{background:#16181d;color:#fff}.dzc button:focus-visible{outline:2px solid #3b82f6;outline-offset:2px}" +
    ".dzc-ch{background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}" +
    ".dzc-chp{margin-top:8px;font-size:13px}" +
    "@media (prefers-color-scheme:dark){.dzc{background:#1c1f26;color:#eceef3;border-color:#343944}.dzc button{background:#1c1f26;color:#eceef3;border-color:#eceef3}.dzc button.dzc-y{background:#eceef3;color:#16181d}}" +
    "html.dzc-open{scroll-padding-bottom:var(--dzc-h,0px)}" +
    "html.dzc-open body{padding-bottom:var(--dzc-h,0px)}" +
    "html.dzc-open .float{bottom:calc(var(--dzc-h, 0px) + 8px)}" +
    "@media (max-width:480px){.dzc{left:8px;right:8px;bottom:8px;padding:8px 10px;gap:8px;font-size:13px;line-height:1.3}.dzc .dzc-b{width:100%}.dzc button{flex:1;padding:8px 10px}}";

  var box = null;
  function esc(s) { return s; }
  function hide() {
    if (box && box.parentNode) box.parentNode.removeChild(box);
    box = null;
    document.documentElement.classList.remove("dzc-open");
    document.documentElement.style.removeProperty("--dzc-h");
  }
  function fitBanner() {
    if (!box) return;
    document.documentElement.style.setProperty("--dzc-h", (box.offsetHeight + 12) + "px");
    document.documentElement.classList.add("dzc-open");
  }
  function show() {
    if (box) return;
    box = document.createElement("div");
    box.className = "dzc";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", T.label);
    box.innerHTML = "<p>" + esc(T.text) + ' <a href="' + polHref + '">' + T.more + '</a>, <a href="' + conHref + '">' + T.more2 + "</a>.</p>" +
      '<div class="dzc-b"><button type="button" class="dzc-n">' + T.no + '</button><button type="button" class="dzc-y">' + T.yes + "</button></div>";
    box.querySelector(".dzc-y").addEventListener("click", function () {
      setChoice("accepted"); hide(); loadCounters();
    });
    box.querySelector(".dzc-n").addEventListener("click", function () {
      var was = loaded;
      setChoice("declined"); hide();
      if (was) { dropCookies(); location.reload(); } else { dropCookies(); }
    });
    document.body.appendChild(box);
    fitBanner();
  }

  function addFooterLink() {
    var f = document.querySelector("footer") || document.querySelector("main") || document.body;
    if (!f || f.querySelector(".dzc-ch")) return;
    var host = f.querySelector(".wrap") || f;
    var p = document.createElement("p");
    p.className = "dzc-chp";
    var b = document.createElement("button");
    b.type = "button"; b.className = "dzc-ch"; b.textContent = T.change;
    b.addEventListener("click", show);
    p.appendChild(b);
    host.appendChild(p);
  }

  function start() {
    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);
    window.addEventListener("resize", fitBanner);
    addFooterLink();
    var c = getChoice();
    if (c === "accepted") loadCounters();
    else if (c !== "declined") show();
  }

  window.dzConsent = { get: getChoice, open: function () { if (document.body) show(); } };

  // Согласие уже есть: грузим счётчики сразу, не дожидаясь DOM
  if (getChoice() === "accepted") loadCounters();

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
