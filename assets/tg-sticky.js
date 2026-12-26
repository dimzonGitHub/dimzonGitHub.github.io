/* Плавающая плашка TG Uploader (RU и EN). Стили: /assets/tg-sticky.css */
(function () {
  "use strict";

  var hero = document.querySelector(".hero .dl-big");
  var winLink = document.querySelector('.hero [data-dl="windows"]');
  var macLink = document.querySelector('.hero [data-dl="mac"]');
  if (!hero || !winLink || !macLink || !("IntersectionObserver" in window)) return;

  var en = document.documentElement.lang === "en";
  var T = en ? {
    sub: "Free to try",
    windows: "Download for Windows",
    mac: "Download for Mac",
    mobile: "Send to computer",
    other: "Windows or Mac",
    bar: "Get TG Uploader",
    title: "Send to your computer",
    tg: "Via Telegram",
    tgHint: "Choose “Saved Messages”, then open Telegram on your computer and tap the link.",
    share: "AirDrop and more",
    copy: "Copy link",
    copied: "Copied",
    copyFail: "Select the address below and copy it",
    close: "Close",
    shareText: "TG Uploader — download on your computer",
    address: "dimzon.ru/en/tg-uploader"
  } : {
    sub: "Пробуешь бесплатно",
    windows: "Скачать для Windows",
    mac: "Скачать для Mac",
    mobile: "Отправить на компьютер",
    other: "Windows или Mac",
    bar: "Скачать TG Uploader",
    title: "Отправить на компьютер",
    tg: "В Telegram",
    tgHint: "Выбери «Избранное», на компьютере открой Telegram и нажми ссылку.",
    share: "AirDrop и другое",
    copy: "Скопировать ссылку",
    copied: "Скопировано",
    copyFail: "Выдели адрес ниже и скопируй",
    close: "Закрыть",
    shareText: "TG Uploader — скачать на компьютер",
    address: "dimzon.ru/tg-uploader"
  };
  var pageUrl = "https://" + T.address + "/";

  /* По устройству, а не по ширине окна. iPadOS выдаёт себя за Mac, но у него есть касания. */
  function detectDevice() {
    var nav = window.navigator;
    var ua = nav.userAgent || "";
    var data = nav.userAgentData;
    if ((data && data.mobile) || /Android|iPhone|iPad|iPod|Mobile|Silk/i.test(ua)) return "mobile";
    var system = (data && data.platform) || ua;
    if (/Mac/i.test(system)) return nav.maxTouchPoints > 1 ? "mobile" : "mac";
    if (/Win/i.test(system)) return "windows";
    if (window.matchMedia("(pointer: coarse) and (hover: none)").matches) return "mobile";
    return "other";
  }

  function track(name) {
    if (typeof window.goal === "function") window.goal(name);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  var device = detectDevice();

  /* ---------- плашка ---------- */
  var bar = el("aside", "tgs");
  bar.setAttribute("aria-label", T.bar);
  bar.setAttribute("inert", "");
  bar.setAttribute("data-device", device);

  var dot = el("span", "tgs-dot");
  dot.setAttribute("aria-hidden", "true");
  var text = el("span", "tgs-text");
  text.appendChild(el("span", "tgs-name", "TG Uploader"));
  text.appendChild(el("span", "tgs-sub", T.sub));

  var action;
  if (device === "windows" || device === "mac") {
    action = el("a", "btn tgs-btn", T[device]);
    action.href = (device === "mac" ? macLink : winLink).href;
    action.setAttribute("data-dl", device);
    action.addEventListener("click", function () { track("sticky_download"); });
  } else if (device === "mobile") {
    action = el("button", "btn tgs-btn", T.mobile);
    action.type = "button";
    action.setAttribute("aria-haspopup", "dialog");
    action.addEventListener("click", openSheet);
  } else {
    action = el("a", "btn tgs-btn", T.other);
    action.href = "#cta";
  }
  bar.appendChild(dot);
  bar.appendChild(text);
  bar.appendChild(action);
  document.body.appendChild(bar);

  /* ---------- видимость ---------- */
  var heroPassed = false;
  var onScreen = new Map();

  function update() {
    var show = heroPassed && !Array.from(onScreen.values()).some(Boolean);
    bar.classList.toggle("is-on", show);
    if (show) bar.removeAttribute("inert");
    else bar.setAttribute("inert", "");
  }

  /* Нижняя граница root отодвинута вниз: «не пересекается» значит «кнопки ушли вверх», даже после прыжка по якорю. */
  new IntersectionObserver(function (entries) {
    heroPassed = !entries[entries.length - 1].isIntersecting;
    update();
  }, { rootMargin: "0px 0px 1000000px 0px" }).observe(hero.parentElement);

  var endObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) { onScreen.set(entry.target, entry.isIntersecting); });
    update();
  });
  Array.prototype.forEach.call(document.querySelectorAll("#cta, footer"), function (node) { endObserver.observe(node); });

  /* ---------- меню «Отправить на компьютер» ---------- */
  var overlay;
  var closeButton;
  var copyButton;
  var status;
  var copyTimer;

  function legacyCopy() {
    var area = el("textarea");
    area.value = pageUrl;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    overlay.appendChild(area);
    area.select();
    area.setSelectionRange(0, pageUrl.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    overlay.removeChild(area);
    copyButton.focus();
    return ok;
  }

  function showCopyResult(ok) {
    window.clearTimeout(copyTimer);
    copyButton.textContent = ok ? T.copied : T.copy;
    status.textContent = ok ? T.copied : T.copyFail;
    /* при успехе подтверждение видно на кнопке, а live-область нужна только скринридеру */
    status.classList.toggle("tgs-sr", ok);
    if (!ok) return;
    copyTimer = window.setTimeout(function () {
      copyButton.textContent = T.copy;
      status.textContent = "";
    }, 2500);
  }

  function copyLink() {
    track("sticky_send_copy");
    var clipboard = window.navigator.clipboard;
    if (clipboard && clipboard.writeText) {
      clipboard.writeText(pageUrl).then(
        function () { showCopyResult(true); },
        function () { showCopyResult(legacyCopy()); }
      );
    } else {
      showCopyResult(legacyCopy());
    }
  }

  function buildSheet() {
    overlay = el("div", "tgs-ov");
    var sheet = el("div", "tgs-sheet");
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-labelledby", "tgs-title");

    closeButton = el("button", "tgs-x", "×");
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", T.close);
    closeButton.addEventListener("click", closeSheet);

    var title = el("h2", "", T.title);
    title.id = "tgs-title";

    var telegram = el("a", "tgs-act is-main", T.tg);
    telegram.href = "https://t.me/share/url?url=" + encodeURIComponent(pageUrl) + "&text=" + encodeURIComponent(T.shareText);
    telegram.target = "_blank";
    telegram.rel = "noopener";
    telegram.setAttribute("aria-describedby", "tgs-hint");
    telegram.addEventListener("click", function () { track("sticky_send_tg"); });

    var hint = el("p", "tgs-hint", T.tgHint);
    hint.id = "tgs-hint";

    var share = el("button", "tgs-act", T.share);
    share.type = "button";
    share.hidden = typeof window.navigator.share !== "function";
    share.addEventListener("click", function () {
      track("sticky_send_share");
      window.navigator.share({ title: "TG Uploader", text: T.shareText, url: pageUrl }).catch(function () {});
    });

    copyButton = el("button", "tgs-act", T.copy);
    copyButton.type = "button";
    copyButton.addEventListener("click", copyLink);

    status = el("p", "tgs-hint");
    status.setAttribute("role", "status");

    [closeButton, title, telegram, hint, share, copyButton, status, el("p", "tgs-url", T.address)]
      .forEach(function (node) { sheet.appendChild(node); });
    overlay.appendChild(sheet);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeSheet();
    });
    document.body.appendChild(overlay);
  }

  function onKey(e) {
    if (e.key === "Escape" || e.key === "Esc") {
      e.preventDefault();
      closeSheet();
      return;
    }
    if (e.key !== "Tab") return;
    var items = Array.prototype.filter.call(overlay.querySelectorAll("button, a[href]"), function (node) { return !node.hidden; });
    var first = items[0];
    var last = items[items.length - 1];
    var inside = overlay.contains(document.activeElement);
    if (e.shiftKey && (!inside || document.activeElement === first)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
      e.preventDefault();
      first.focus();
    }
  }

  function openSheet() {
    if (!overlay) buildSheet();
    track("sticky_send_open");
    void overlay.offsetWidth;
    overlay.classList.add("is-open");
    document.documentElement.classList.add("tgs-lock");
    document.addEventListener("keydown", onKey);
    closeButton.focus();
  }

  function closeSheet() {
    overlay.classList.remove("is-open");
    document.documentElement.classList.remove("tgs-lock");
    document.removeEventListener("keydown", onKey);
    action.focus({ preventScroll: true });
  }
})();
