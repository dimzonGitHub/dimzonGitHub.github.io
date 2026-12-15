/* Общий попап «Заказать звонок» + стили кнопки и значка Telegram в шапке.
   Подключение: <script src="/callback-modal.js" defer></script>
   Кнопка в шапке: <button data-callback-open>. Логика отправки та же, что в snippets/callback-form.html. */
(function () {
  "use strict";
  if (window.__cbmLoaded) return;
  window.__cbmLoaded = 1;

  var CB = {
    webhook: "https://script.google.com/macros/s/AKfycbxNJ595Sb12f0fuDAj5VODjOjcYG7VQ5RYTsCufaZKedjw85b7jSEQh25eo3-evKRWlUQ/exec",
    metrikaId: 114701590,
    metrikaHost: "dimzon.ru,www.dimzon.ru,dimzongithub.github.io",
    timeoutMs: 30000
  };
  var EN = /^\/en\//.test(location.pathname) || /^\/reposter\/en\//.test(location.pathname);
  var T = EN ? {
    lang: "en", title: "Request a call", text: "Leave your number and I will call you back.",
    phone: "Phone", ph: "+1 555 123 4567", agree: 'I agree to the <a href="https://dimzon.ru/consent/" target="_blank" rel="noopener">personal data processing</a>, the <a href="https://dimzon.ru/politika/" target="_blank" rel="noopener">privacy policy</a> and the <a href="https://dimzon.ru/offer/" target="_blank" rel="noopener">offer agreement</a>.',
    submit: "Call me back", sending: "Sending…", close: "Close",
    ok: "Thank you, I will call you back soon", fail: 'Could not send, message me on Telegram <a href="https://t.me/dimzonru" target="_blank" rel="noopener" data-cta>@dimzonru</a>',
    eEmpty: "Enter your phone number", eShort: "The number looks incomplete", eAgree: "Consent to personal data processing is required", pageLabel: "Callback request"
  } : {
    lang: "ru", title: "Заказать звонок", text: "Оставьте номер — перезвоню в ближайшее время.",
    phone: "Телефон", ph: "+7 (___) ___-__-__", agree: 'Согласен с&nbsp;<a href="https://dimzon.ru/consent/" target="_blank" rel="noopener">обработкой персональных данных</a>, <a href="https://dimzon.ru/politika/" target="_blank" rel="noopener">политикой конфиденциальности</a> и&nbsp;<a href="https://dimzon.ru/offer/" target="_blank" rel="noopener">договором оферты</a>.',
    submit: "Перезвоните мне", sending: "Отправляю…", close: "Закрыть",
    ok: "Спасибо, перезвоню в ближайшее время", fail: 'Не получилось отправить, напишите в&nbsp;Telegram <a href="https://t.me/dimzonru" target="_blank" rel="noopener" data-cta>@dimzonru</a>',
    eEmpty: "Введите номер телефона", eShort: "Номер неполный: нужно 10 цифр после +7", eAgree: "Нужно согласие на обработку персональных данных", pageLabel: "Обратный звонок"
  };

  /* ---------- стили: кнопка/значок в шапке + модал ---------- */
  var css = [
    ".cbm-hgrp{display:inline-flex;align-items:center;gap:8px;flex:none}",
    "header.top>.wrap>.cbm-hgrp{margin-right:12px}",
    "@media(max-width:1060px){header.top>.wrap>.cbm-hgrp{margin-left:auto}}",
    ".cbm-tg{display:inline-flex;align-items:center;justify-content:center;flex:none;width:48px;height:34px;border-radius:999px;background:#3d9ae8;color:#fff;text-decoration:none;transition:background .2s,transform .2s}",
    ".cbm-tg:hover{background:#56aaf2;transform:translateY(-1px)}",
    ".cbm-tg:focus-visible{outline:2px solid #fff;outline-offset:3px}",
    ".cbm-tg svg{width:20px;height:20px;fill:#fff;display:block}",
    "header.top .cbm-call{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 18px;border-radius:999px;border:1px solid var(--accent,#cfcf40);background:var(--accent,#cfcf40);color:#1c1c1a;font:700 14px/1.2 var(--body,'Manrope',system-ui,sans-serif);white-space:nowrap;cursor:pointer;transition:background .2s,transform .2s;margin:0}",
    "header.top .cbm-call:hover{background:#dcdc5a;border-color:#dcdc5a;transform:translateY(-1px)}",
    "@media(max-width:620px){.cbm-hgrp{gap:6px}.cbm-tg{width:40px;height:30px}.cbm-tg svg{width:17px;height:17px}header.top .cbm-call{min-height:36px;padding:6px 11px;font-size:12.5px}header.top>.wrap>.cbm-hgrp{margin-right:8px}}",
    "@media(max-width:380px){.cbm-tg{width:34px;height:28px}header.top .cbm-call{padding:6px 9px;font-size:12px}}",
    "@media(max-width:620px){header.top>.wrap>.cbm-hgrp~.hmob{margin-left:0;margin-right:0}header.top .hmob summary{padding:0 12px;min-height:36px;font-size:12px}header.top .hright{gap:6px}header.top .hright .ghost{font-size:13px}header.top .logo{font-size:16px;letter-spacing:.03em;gap:7px}header.top .logo img{width:28px;height:28px}header.top .burger{width:40px;height:40px;flex:none}}",
    "@media(max-width:620px){header.top .lang a{min-width:34px;min-height:34px;font-size:12px;letter-spacing:.06em}header.top .lang button{min-width:34px;min-height:34px;font-size:12px;letter-spacing:.06em}}",
    "@media(max-width:460px){header.top>.wrap{padding-left:10px;padding-right:10px;gap:6px}header.top .logo{font-size:14px;letter-spacing:.02em;gap:6px}header.top .logo img{width:26px;height:26px}header.top .hmob summary{padding:0 8px;font-size:11px;letter-spacing:.04em;min-height:34px}header.top .lang a,header.top .lang button{min-width:30px;min-height:32px}.cbm-tg{width:36px;height:28px}header.top .cbm-call{padding:6px 8px;font-size:12px}header.top .hright .ghost{font-size:12px}.cbm-hgrp{gap:5px}header.top>.wrap>.cbm-hgrp{margin-right:0}}",
    ".cbm-ov{position:fixed;inset:0;z-index:2147483100;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(10,10,9,.72);overflow-y:auto}",
    ".cbm-ov.cbm-open{display:flex}",
    "html.cbm-lock{overflow:hidden}",
    ".cbm-box{position:relative;width:100%;max-width:460px;margin:auto;background:var(--card,#232321);border:1px solid rgba(207,207,64,.4);border-radius:24px;padding:32px 28px 28px;color:var(--ink,#f5f3ef);font-family:var(--body,'Manrope',system-ui,sans-serif);box-shadow:0 20px 60px rgba(0,0,0,.5)}",
    ".cbm-x{position:absolute;right:12px;top:12px;width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:var(--muted,#9e9b96);font-size:26px;line-height:1;cursor:pointer}",
    ".cbm-x:hover{color:var(--accent,#cfcf40)}",
    ".cbm-x:focus-visible,.cbm-btn:focus-visible{outline:2px solid var(--accent,#cfcf40);outline-offset:2px}",
    ".cbm-h{margin:0 40px 8px 0;font:700 clamp(22px,5vw,28px)/1.15 var(--head,'Unbounded',system-ui,sans-serif);letter-spacing:-.02em}",
    ".cbm-t{margin:0 0 18px;color:var(--muted,#9e9b96);font-size:15px;line-height:1.5}",
    ".cbm-f{display:flex;flex-direction:column;gap:16px}",
    ".cbm-lb{display:block;font:500 12px/1.3 var(--mono,'JetBrains Mono',ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#9e9b96)}",
    ".cbm-in{display:block;width:100%;min-height:56px;margin-top:8px;padding:12px 18px;border-radius:16px;border:1.5px solid var(--line2,rgba(245,243,239,.22));background:var(--bg,#1c1c1a);color:var(--ink,#f5f3ef);font:700 20px/1.2 var(--body,'Manrope',system-ui,sans-serif);box-sizing:border-box}",
    ".cbm-in::placeholder{color:rgba(245,243,239,.3)}",
    ".cbm-in:focus-visible{outline:none;border-color:var(--accent,#cfcf40);box-shadow:0 0 0 3px rgba(207,207,64,.25)}",
    ".cbm-in[aria-invalid=true]{border-color:#E5484D}",
    ".cbm-ag{position:relative;display:flex;gap:12px;align-items:flex-start;font-size:13px;line-height:1.5;color:var(--muted,#9e9b96);cursor:pointer}",
    ".cbm-ag input{position:absolute;left:0;top:0;width:22px;height:22px;margin:0;opacity:0;cursor:pointer}",
    ".cbm-bx{flex:none;display:block;width:22px;height:22px;border-radius:6px;border:1.5px solid var(--line2,rgba(245,243,239,.3));background:var(--bg,#1c1c1a);position:relative;transition:.2s}",
    ".cbm-bx::after{content:'';position:absolute;left:6px;top:2px;width:6px;height:11px;border:solid #1c1c1a;border-width:0 2.5px 2.5px 0;transform:rotate(45deg) scale(0);transition:transform .15s}",
    ".cbm-ag input:checked+.cbm-bx{background:var(--accent,#cfcf40);border-color:var(--accent,#cfcf40)}",
    ".cbm-ag input:checked+.cbm-bx::after{transform:rotate(45deg) scale(1)}",
    ".cbm-ag input:focus-visible+.cbm-bx{outline:2px solid var(--accent,#cfcf40);outline-offset:3px}",
    ".cbm-ag input[aria-invalid=true]+.cbm-bx{border-color:#E5484D}",
    ".cbm-ag a,.cbm-m a{color:var(--accent,#cfcf40)}",
    ".cbm-e{margin:6px 0 0;font-size:13px;line-height:1.4;color:#ff7a7e}.cbm-e:empty{display:none}",
    ".cbm-btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;padding:14px 24px;border-radius:16px;border:1px solid var(--accent,#cfcf40);background:var(--accent,#cfcf40);color:#1c1c1a;font:800 17px/1.2 var(--body,'Manrope',system-ui,sans-serif);cursor:pointer;transition:.2s}",
    ".cbm-btn:hover{background:#dcdc5a;border-color:#dcdc5a}.cbm-btn:disabled{opacity:.6;cursor:progress}",
    ".cbm-m{margin:0;padding:12px 14px;border-radius:14px;font-weight:600;line-height:1.5;font-size:14px}.cbm-m[hidden]{display:none}",
    ".cbm-m.ok{background:rgba(15,169,104,.14);border:1px solid rgba(15,169,104,.5)}",
    ".cbm-m.fail{background:rgba(229,72,77,.12);border:1px solid rgba(229,72,77,.5)}",
    ".cbm-hp{position:absolute!important;left:-9999px;width:1px;height:1px;overflow:hidden;opacity:0}",
    "@media(max-width:480px){.cbm-box{padding:28px 18px 22px;border-radius:20px}}"
  ].join("\n");
  var st = document.createElement("style");
  st.id = "cbm-style";
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- аналитика, UTM ---------- */
  function goal(name, params) {
    try {
      if (CB.metrikaHost.split(",").indexOf(location.hostname.toLowerCase()) !== -1 && typeof window.ym === "function") window.ym(CB.metrikaId, "reachGoal", name, params);
    } catch (e) {}
  }
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  function readFirstTouch() {
    var now = { utm: {}, referrer: "" };
    try {
      var q = new URLSearchParams(location.search);
      UTM_KEYS.forEach(function (k) { var v = (q.get(k) || "").trim(); if (v) now.utm[k] = v.slice(0, 100); });
    } catch (e) {}
    try { var r = document.referrer; if (r && new URL(r).host !== location.host) now.referrer = r.slice(0, 500); } catch (e) {}
    function known(t) { return Object.keys(t.utm).length > 0 || t.referrer !== ""; }
    try {
      var saved = JSON.parse(sessionStorage.getItem("firstTouch"));
      if (saved && saved.utm && typeof saved.referrer === "string" && known(saved)) return saved;
    } catch (e) {}
    try { if (known(now)) sessionStorage.setItem("firstTouch", JSON.stringify(now)); } catch (e) {}
    return now;
  }
  var firstTouch = readFirstTouch();

  /* ---------- телефон ---------- */
  function digitsOf(v) {
    var d = String(v).replace(/\D/g, "");
    if (!EN) { if (d.charAt(0) === "7" || d.charAt(0) === "8") d = d.slice(1); return d.slice(0, 10); }
    return d.slice(0, 15);
  }
  function format(d) {
    if (EN) return d ? "+" + d : "";
    if (!d) return "";
    var s = "+7 (" + d.slice(0, 3);
    if (d.length >= 3) s += ")";
    if (d.length > 3) s += " " + d.slice(3, 6);
    if (d.length > 6) s += "-" + d.slice(6, 8);
    if (d.length > 8) s += "-" + d.slice(8, 10);
    return s;
  }

  /* ---------- модал ---------- */
  var ov, box, form, phone, agree, hp, btn, okMsg, failMsg, errPhone, errAgree, closeBtn;
  var opener = null, prev = "", busy = false;

  function build() {
    ov = document.createElement("div");
    ov.className = "cbm-ov";
    ov.innerHTML =
      '<div class="cbm-box" role="dialog" aria-modal="true" aria-labelledby="cbm-title" aria-describedby="cbm-text">' +
      '<button type="button" class="cbm-x" aria-label="' + T.close + '">&times;</button>' +
      '<h2 class="cbm-h" id="cbm-title">' + T.title + '</h2><p class="cbm-t" id="cbm-text">' + T.text + '</p>' +
      '<form class="cbm-f" novalidate>' +
      '<div><label class="cbm-lb" for="cbm-phone">' + T.phone + '</label>' +
      '<input class="cbm-in" id="cbm-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="' + T.ph + '" maxlength="' + (EN ? 20 : 18) + '" aria-describedby="cbm-ep">' +
      '<p class="cbm-e" id="cbm-ep" role="alert"></p></div>' +
      '<div class="cbm-hp" aria-hidden="true"><label for="cbm-hp">Do not fill</label><input type="text" id="cbm-hp" class="ym-disable-keys" name="hp_f7" tabindex="-1" autocomplete="off" data-1p-ignore data-lpignore="true" data-bwignore data-form-type="other"></div>' +
      '<div><label class="cbm-ag"><input type="checkbox" id="cbm-agree" aria-describedby="cbm-ea" aria-required="true"><span class="cbm-bx" aria-hidden="true"></span><span>' + T.agree + '</span></label>' +
      '<p class="cbm-e" id="cbm-ea" role="alert"></p></div>' +
      '<button class="cbm-btn" type="submit">' + T.submit + '</button>' +
      '<p class="cbm-m ok" role="status" hidden>' + T.ok + '</p>' +
      '<p class="cbm-m fail" role="alert" hidden>' + T.fail + '</p>' +
      '</form></div>';
    document.body.appendChild(ov);
    box = ov.firstChild;
    form = ov.querySelector("form");
    phone = ov.querySelector("#cbm-phone"); agree = ov.querySelector("#cbm-agree"); hp = ov.querySelector("#cbm-hp");
    btn = ov.querySelector(".cbm-btn"); okMsg = ov.querySelector(".cbm-m.ok"); failMsg = ov.querySelector(".cbm-m.fail");
    errPhone = ov.querySelector("#cbm-ep"); errAgree = ov.querySelector("#cbm-ea"); closeBtn = ov.querySelector(".cbm-x");

    closeBtn.addEventListener("click", close);
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) close(); });

    phone.addEventListener("input", function (e) {
      var d = digitsOf(phone.value);
      if (!EN && e.inputType && e.inputType.indexOf("delete") === 0 && d === prev && d) d = d.slice(0, -1);
      prev = d;
      phone.value = format(d);
      if (errPhone.textContent) validatePhone();
    });
    phone.addEventListener("focus", function () { if (!EN && !phone.value) phone.value = "+7 ("; });
    phone.addEventListener("blur", function () { if (digitsOf(phone.value).length === 0) { phone.value = ""; prev = ""; } });
    agree.addEventListener("change", validateAgree);
    form.addEventListener("submit", onSubmit);
  }

  function validatePhone() {
    var n = digitsOf(phone.value).length, msg = "";
    if (n === 0) msg = T.eEmpty;
    else if (n < (EN ? 7 : 10)) msg = T.eShort;
    errPhone.textContent = msg;
    phone.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }
  function validateAgree() {
    var ok = agree.checked;
    errAgree.textContent = ok ? "" : T.eAgree;
    agree.setAttribute("aria-invalid", ok ? "false" : "true");
    return ok;
  }

  async function sendLeadConfirmed(body) {
    if (!CB.webhook) return false;
    var timer;
    try {
      var abort = new AbortController();
      timer = setTimeout(function () { abort.abort(); }, CB.timeoutMs);
      var res = await fetch(CB.webhook, { method: "POST", keepalive: true, signal: abort.signal, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body });
      if (!res.ok) return false;
      var answer = await res.json();
      return !!answer && answer.ok === true;
    } catch (e) { return false; } finally { clearTimeout(timer); }
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (busy) return;
    okMsg.hidden = true; failMsg.hidden = true;
    var a = validatePhone(), b = validateAgree();
    if (!a) { phone.focus(); return; }
    if (!b) { agree.focus(); return; }
    if (hp.value) { okMsg.hidden = false; form.reset(); prev = ""; return; }  // бот: молча «успех», без отправки
    var contact = format(digitsOf(phone.value));
    var text = T.pageLabel + " · " + (EN ? "page" : "страница") + ": " + location.pathname + " · " + (EN ? "phone" : "телефон") + ": " + contact;
    var body = JSON.stringify({ kind: "callback", text: text, nick: "", contact: contact, lang: T.lang, page: location.href, referrer: firstTouch.referrer, utm: firstTouch.utm });
    busy = true; btn.disabled = true; var label = btn.textContent; btn.textContent = T.sending;
    var ok = await sendLeadConfirmed(body);
    busy = false; btn.disabled = false; btn.textContent = label;
    if (ok) { okMsg.hidden = false; goal("callback_request"); goal("form_success", { form: "callback" }); form.reset(); prev = ""; }
    else failMsg.hidden = false;
  }

  function focusables() {
    return Array.prototype.filter.call(box.querySelectorAll('button,a[href],input:not([tabindex="-1"]),select,textarea'), function (el) { return !el.disabled && el.offsetParent !== null; });
  }
  function onKey(e) {
    if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return;
    var f = focusables(); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !box.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  }
  function open(from) {
    if (!ov) build();
    opener = from || document.activeElement;
    okMsg.hidden = true; failMsg.hidden = true;
    ov.classList.add("cbm-open");
    document.documentElement.classList.add("cbm-lock");
    document.addEventListener("keydown", onKey, true);
    goal("callback_modal_open");
    setTimeout(function () { phone.focus(); }, 30);
  }
  function close() {
    if (!ov || !ov.classList.contains("cbm-open")) return;
    ov.classList.remove("cbm-open");
    document.documentElement.classList.remove("cbm-lock");
    document.removeEventListener("keydown", onKey, true);
    if (opener && opener.focus) { try { opener.focus(); } catch (e) {} }
  }
  window.cbmOpen = open;

  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest && e.target.closest("[data-callback-open]");
    if (t) { e.preventDefault(); open(t); return; }
  });
})();
