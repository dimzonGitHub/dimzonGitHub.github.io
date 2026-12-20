/* Анкета-бриф на странице «Сайты» (/sites/ и /en/sites/).
   Вопросы лежат в HTML страницы; этот файл только раскрывает анкету, проверяет поля и отправляет ответы
   тем же способом, что «Заказать звонок» (callback-modal.js): POST в Apps Script, тип заявки kind = "brief". */
(function () {
  "use strict";
  var form = document.getElementById("brief-form");
  var box = document.getElementById("brief-d");
  if (!form || !box) return;
  var EN = form.getAttribute("data-lang") === "en";
  var CB = {
    webhook: "https://script.google.com/macros/s/AKfycbxNJ595Sb12f0fuDAj5VODjOjcYG7VQ5RYTsCufaZKedjw85b7jSEQh25eo3-evKRWlUQ/exec",
    metrikaId: 114701590,
    metrikaHost: "dimzon.ru,www.dimzon.ru,dimzongithub.github.io",
    timeoutMs: 30000,
    chunk: 900 /* Apps Script режет text до 1500 знаков: длинный бриф уходит несколькими сообщениями */
  };
  var T = EN
    ? { sending: "Sending…", eFields: "Fill in your name and contact", eAgree: "Consent to personal data processing is required", title: "Website brief", name: "Name", contact: "Contact", none: "(no answer)" }
    : { sending: "Отправляю…", eFields: "Укажите имя и контакт", eAgree: "Нужно согласие на обработку персональных данных", title: "Бриф на создание сайта", name: "Имя", contact: "Контакт", none: "(нет ответа)" };

  var btn = form.querySelector(".bq-send"), okMsg = form.querySelector(".bq-m.ok"), failMsg = form.querySelector(".bq-m.fail");
  var err = document.getElementById("bq-err"), agree = document.getElementById("bq-agree"), hp = document.getElementById("bq-hp");
  var busy = false;

  function goal(name, params) {
    try {
      if (CB.metrikaHost.split(",").indexOf(location.hostname.toLowerCase()) !== -1 && typeof window.ym === "function") window.ym(CB.metrikaId, "reachGoal", name, params);
    } catch (e) {}
  }

  /* кнопки «Хочу сайт»: раскрыть анкету и показать её */
  function openBrief(e) {
    var t = e.target && e.target.closest && e.target.closest("[data-brief-open]");
    if (!t) return;
    e.preventDefault();
    box.open = true;
    var sec = document.getElementById("brief");
    if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    goal("brief_open");
  }
  document.addEventListener("click", openBrief);
  if (location.hash === "#brief") box.open = true;
  window.addEventListener("hashchange", function () { if (location.hash === "#brief") box.open = true; });

  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  function firstTouch() {
    var now = { utm: {}, referrer: "" };
    try {
      var q = new URLSearchParams(location.search);
      UTM_KEYS.forEach(function (k) { var v = (q.get(k) || "").trim(); if (v) now.utm[k] = v.slice(0, 100); });
    } catch (e) {}
    try { var r = document.referrer; if (r && new URL(r).host !== location.host) now.referrer = r.slice(0, 500); } catch (e) {}
    try {
      var saved = JSON.parse(sessionStorage.getItem("firstTouch"));
      if (saved && saved.utm && typeof saved.referrer === "string" && (Object.keys(saved.utm).length || saved.referrer)) return saved;
    } catch (e) {}
    return now;
  }

  function answers() {
    var lines = [];
    Array.prototype.forEach.call(form.querySelectorAll(".bq"), function (q) {
      var label = q.getAttribute("data-q");
      var vals = [];
      var field = q.querySelector("input[type=text],textarea");
      if (field) { var v = field.value.trim(); if (v) vals.push(v); }
      else Array.prototype.forEach.call(q.querySelectorAll("input:checked"), function (c) { vals.push(c.value); });
      if (vals.length) lines.push(label + ": " + vals.join(", "));
    });
    return lines;
  }

  function split(lines) {
    var parts = [], cur = "";
    lines.forEach(function (ln) {
      while (ln.length > CB.chunk) { /* очень длинную строку режем */
        if (cur) { parts.push(cur); cur = ""; }
        parts.push(ln.slice(0, CB.chunk)); ln = ln.slice(CB.chunk);
      }
      if (cur && (cur.length + ln.length + 1) > CB.chunk) { parts.push(cur); cur = ""; }
      cur += (cur ? "\n" : "") + ln;
    });
    if (cur) parts.push(cur);
    return parts;
  }

  async function post(body) {
    var timer;
    try {
      var abort = new AbortController();
      timer = setTimeout(function () { abort.abort(); }, CB.timeoutMs);
      var res = await fetch(CB.webhook, { method: "POST", keepalive: true, signal: abort.signal, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body });
      if (!res.ok) return false;
      var a = await res.json();
      return !!a && a.ok === true;
    } catch (e) { return false; } finally { clearTimeout(timer); }
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (busy) return;
    okMsg.hidden = true; failMsg.hidden = true; err.textContent = "";
    var nameEl = document.getElementById("bq1"), contactEl = document.getElementById("bq2");
    var name = nameEl.value.trim(), contact = contactEl.value.trim();
    var bad = false;
    [nameEl, contactEl].forEach(function (el) {
      var empty = !el.value.trim();
      el.setAttribute("aria-invalid", empty ? "true" : "false");
      if (empty) bad = true;
    });
    if (bad) { err.textContent = T.eFields; (name ? contactEl : nameEl).focus(); return; }
    if (!agree.checked) { err.textContent = T.eAgree; agree.focus(); return; }
    if (hp.value) { okMsg.hidden = false; form.reset(); return; } /* бот: молча «успех» */

    var ft = firstTouch();
    var lines = answers().filter(function (l) { return l.indexOf((EN ? "Your name" : "Как вас зовут")) !== 0 && l.indexOf((EN ? "How to reach you" : "Как с вами связаться")) !== 0; });
    var parts = split(lines);
    if (!parts.length) parts = [T.none];
    busy = true; btn.disabled = true; var label = btn.textContent; btn.textContent = T.sending;
    var ok = true;
    for (var i = 0; i < parts.length && ok; i++) {
      var head = T.title + (parts.length > 1 ? " (" + (i + 1) + "/" + parts.length + ")" : "") + " · " + (EN ? "page" : "страница") + ": " + location.pathname + "\n" + T.name + ": " + name + "\n" + T.contact + ": " + contact + "\n";
      var body = JSON.stringify({ kind: "brief", text: head + parts[i], nick: name, contact: contact, lang: EN ? "en" : "ru", page: location.href, referrer: ft.referrer, utm: ft.utm });
      ok = await post(body);
    }
    busy = false; btn.disabled = false; btn.textContent = label;
    if (ok) { okMsg.hidden = false; goal("brief_submit"); goal("form_success", { form: "brief" }); form.reset(); }
    else failMsg.hidden = false;
  });
})();
