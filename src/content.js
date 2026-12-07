(() => {
  "use strict";
  const ext = globalThis.browser ?? globalThis.chrome;
  const UT = globalThis.UT;
  const PUNCT = new Map([[",", "،"], ["?", "؟"], [";", "؛"], [".", "۔"]]);
  const ARABIC = /[\u0600-\u06FF۔]/;
  const DEF = { max: 5, font: 21, theme: "auto", digits: false };
  const state = { enabled: true, off: [], prefs: {}, custom: {}, settings: { ...DEF } };
  const site = location.hostname;
  const active = () => state.enabled && !state.off.includes(site);

  /* ---------- dictionary index (sorted keys + binary search = scales to 10k+ words) ---------- */
  const entries = new Map(), rank = new Map();
  UT.DICT.forEach(([urdu, romans], idx) => {
    for (const r of romans.split(" ")) {
      if (!entries.has(r)) { entries.set(r, []); rank.set(r, idx); }
      const list = entries.get(r);
      if (!list.includes(urdu)) list.push(urdu);
    }
  });
  const keys = [...entries.keys()].sort();
  function lowerBound(p) {
    let lo = 0, hi = keys.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (keys[m] < p) lo = m + 1; else hi = m; }
    return lo;
  }
  // typed spelling -> likely dictionary spelling (kitaab -> kitab, kyaaa -> kya, kay -> ke)
  const variants = w => [w.replace(/(.)\1+/g, "$1"), w.replace(/aa/g, "a").replace(/ee/g, "i").replace(/oo/g, "u"),
    w.replace(/ay/g, "e").replace(/ai/g, "e")].filter(v => v !== w);
  const skel = k => k.replace(/[aeiouyh]/g, "").replace(/(.)\1+/g, "$1");      // consonant skeleton
  const skelIdx = new Map();
  for (const k of keys) { const sk = skel(k); if (sk) { if (!skelIdx.has(sk)) skelIdx.set(sk, []); skelIdx.get(sk).push(k); } }
  /* ---- optional frequency word list (personal build): consonant skeleton + vowel signature ---- */
  const UMAP = { ب:"b",پ:"p",ت:"t",ٹ:"t",ط:"t",ث:"s",س:"s",ص:"s",ش:"s",ج:"j",چ:"c",خ:"k",ک:"k",ق:"k",د:"d",ڈ:"d",
    ذ:"z",ز:"z",ض:"z",ظ:"z",ژ:"z",ر:"r",ڑ:"r",غ:"g",گ:"g",ف:"f",ل:"l",م:"m",ن:"n",ں:"n" };
  const UVOW = { ا:"A",آ:"A",ی:"I",ے:"I",ئ:"I",و:"U",ؤ:"U" }, RVOW = { a:"A",e:"I",i:"I",y:"I",o:"U",u:"U",w:"U",v:"U" };
  const uskel = w => [...w].map(c => UMAP[c] || "").join("").replace(/(.)\1+/g, "$1");
  const rskel = w => w.toLowerCase().replace(/ch/g, "c").replace(/sh/g, "s").replace(/kh/g, "k").replace(/gh/g, "g")
    .replace(/[aeiouyhwv']/g, "").replace(/q/g, "k").replace(/x/g, "ks").replace(/(.)\1+/g, "$1");
  // vowel signature: list of [class, optional]. Single short a/i/u/e are often not written in Urdu, so they are optional.
  const usig = w => { const o = []; for (const c of w) { const k = UVOW[c]; if (k && (!o.length || o[o.length - 1][0] !== k)) o.push([k, k === "A"]); } return o; };
  const rsig = w => {
    const toks = []; let cur = null, prevCons = true;
    for (const c of w.toLowerCase()) {
      const k = RVOW[c];
      if (k) { if (cur && cur.k === k && !prevCons) cur.l += c; else toks.push((cur = { k, l: c })); prevCons = false; }
      else prevCons = true;
    }
    const o = [];
    for (const t of toks) if (!o.length || o[o.length - 1][0] !== t.k) o.push([t.k, "aiue".includes(t.l) && t.l.length === 1]);
    return o;
  };
  function sigDist(a, b) {
    const cost = x => (x[1] ? 0.3 : 1);
    const d = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 1; i <= a.length; i++) d[i][0] = d[i - 1][0] + cost(a[i - 1]);
    for (let j = 1; j <= b.length; j++) d[0][j] = d[0][j - 1] + cost(b[j - 1]);
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + cost(a[i - 1]), d[i][j - 1] + cost(b[j - 1]), d[i - 1][j - 1] + (a[i - 1][0] === b[j - 1][0] ? 0 : 1.2));
    return Math.round(d[a.length][b.length] * 100) / 100;
  }
  let wlRank = new Map(), wlIdx = new Map();
  function buildWl(list) {
    wlRank = new Map(); wlIdx = new Map();
    list.forEach(w => {
      if (wlRank.has(w)) return;
      wlRank.set(w, wlRank.size); const k = uskel(w);
      if (!wlIdx.has(k)) wlIdx.set(k, []); wlIdx.get(k).push(w);
    });
  }
  // built-in list (personal build only) + the list the user imported in Settings
  const setUserWords = arr => buildWl([...new Set([...(UT.WORDS || []), ...(arr || [])])]);
  setUserWords([]);
  function wlCands(word) {
    const t = rsig(word), sc = new Map();
    const list = (wlIdx.get(rskel(word)) || []).slice();
    for (const w of list) sc.set(w, sigDist(t, usig(w)));
    list.sort((a, b) => sc.get(a) - sc.get(b) || wlRank.get(a) - wlRank.get(b));
    return { list, best: list.length ? sc.get(list[0]) : 9 };
  }
  function candidates(word) {
    const w = word.toLowerCase(), out = [], max = state.settings.max;
    const add = u => { if (u && !out.includes(u)) out.push(u); };
    add(state.prefs[w]); add(state.custom[w]);
    let exact = entries.get(w);
    if (!exact) for (const v of variants(w)) if ((exact = entries.get(v))) break;
    const wl = wlCands(word);
    if (exact) exact.forEach(add);
    else {
      const rule = UT.romanToUrdu(word);
      // a close skeleton match beats the rule guess unless the rule output is already a real word
      if (wl.list.length && !wlRank.has(rule) && wl.best <= 0.6) add(wl.list[0]);
      add(rule); add(wl.list[0]);
    }
    const found = [];
    for (let i = lowerBound(w); i < keys.length && keys[i].startsWith(w) && found.length < 200; i++) found.push(keys[i]);
    found.sort((x, y) => rank.get(x) - rank.get(y));
    for (const k of found) { entries.get(k).forEach(add); if (out.length >= max) break; }
    wl.list.forEach(add);
    for (const k of skelIdx.get(skel(w)) || []) entries.get(k).forEach(add);     // last: similar-sounding words
    return out.slice(0, max);
  }

  /* ---------- learning: remember the user's non-default choices ---------- */
  let saveTimer;
  function learn(word, urdu, idx) {
    const w = word.toLowerCase();
    if (idx === 0 && !state.prefs[w]) return;
    state.prefs[w] = urdu;
    const ks = Object.keys(state.prefs);
    if (ks.length > 3000) delete state.prefs[ks[0]];
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => ext.storage.local.set({ prefs: state.prefs }), 500);
  }

  /* ---------- field helpers ---------- */
  function isEditable(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.tagName === "TEXTAREA") return !el.readOnly && !el.disabled;
    if (el.tagName === "INPUT") return ["text", "search"].includes(el.type) && !el.readOnly && !el.disabled && el.autocomplete !== "email";
    return el.isContentEditable;
  }
  // Roman word right before the caret, plus a function that selects it so we can replace it.
  function getCtx(el) {
    let node = null, off, text;
    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
      if (el.selectionStart !== el.selectionEnd) return null;
      off = el.selectionStart; text = el.value.slice(0, off);
    } else {
      const s = getSelection();
      if (!s.rangeCount || !s.isCollapsed) return null;
      node = s.anchorNode;
      if (!node || node.nodeType !== 3) return { word: "", prev: "", select() {} };
      off = s.anchorOffset; text = node.data.slice(0, off);
    }
    const m = /[A-Za-z]+$/.exec(text), word = m ? m[0] : "", start = off - word.length;
    return { word, prev: text[start - 1] || "", select() {
      if (!word) return;
      if (node) { const r = document.createRange(); r.setStart(node, start); r.setEnd(node, off);
        const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      else el.setSelectionRange(start, off);
    } };
  }
  // Leave emails, URLs, hashtags, acronyms alone.
  const skip = c => /[@\/:#\\_.\d]/.test(c.prev) || /^[A-Z]{2,}$/.test(c.word) || /^(https?|www|com|org|net)$/i.test(c.word);

  function insert(el, text) {
    if (document.execCommand("insertText", false, text)) return;   // keeps undo history + fires events editors expect
    if (el.setRangeText) {
      el.setRangeText(text, el.selectionStart, el.selectionEnd, "end");
      el.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }));
    }
  }
  function caretPoint(el) {
    if (el.isContentEditable) {
      const s = getSelection();
      if (s.rangeCount) {
        const r = s.getRangeAt(0).cloneRange(); r.collapse(false);
        const b = r.getClientRects()[0] || r.getBoundingClientRect();
        if (b && (b.width || b.height || b.top)) return { x: b.left, top: b.top, bottom: b.bottom };
      }
    } else if (el.selectionStart != null) {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect(), d = document.createElement("div");
      for (const p of ["font", "letterSpacing", "textTransform", "wordSpacing", "textIndent", "paddingTop", "paddingRight",
        "paddingBottom", "paddingLeft", "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
        "boxSizing", "lineHeight", "tabSize"]) d.style[p] = cs[p];
      Object.assign(d.style, { position: "fixed", visibility: "hidden", top: "0", left: "-9999px", width: r.width + "px",
        overflow: "hidden", wordWrap: "break-word", whiteSpace: el.tagName === "TEXTAREA" ? "pre-wrap" : "pre" });
      d.textContent = el.value.slice(0, el.selectionStart);
      const mk = document.createElement("span"); mk.textContent = "\u200b"; d.append(mk);
      document.body.append(d);
      const x = r.left + el.clientLeft + mk.offsetLeft - el.scrollLeft;
      const top = r.top + el.clientTop + mk.offsetTop - el.scrollTop;
      const p = { x, top, bottom: top + mk.offsetHeight };
      d.remove();
      return p;
    }
    const r = el.getBoundingClientRect();
    return { x: r.left, top: r.top, bottom: r.bottom };
  }

  /* ---------- suggestion bar (shadow DOM, styled via CSSOM so strict page CSP can't block it) ---------- */
  const PAL = { light: { bg: "#ffffff", fg: "#202124", bd: "#dadce0", mut: "#5f6368" },
                dark:  { bg: "#292a2d", fg: "#e8eaed", bd: "#3c4043", mut: "#9aa0a6" } };
  const ACC = "#1a73e8";
  const FONT = '"Noto Nastaliq Urdu","Jameel Noori Nastaleeq","Urdu Typesetting","Segoe UI",Tahoma,serif';
  const isDark = () => { const t = state.settings.theme; return t === "dark" || (t === "auto" && matchMedia("(prefers-color-scheme: dark)").matches); };
  const ui = (() => {
    const host = document.createElement("div");
    host.style.cssText = "all:initial;position:fixed;top:0;left:0;z-index:2147483647";
    const root = host.attachShadow({ mode: "closed" });
    const bar = document.createElement("div"), toast = document.createElement("div");
    bar.dir = "rtl";
    Object.assign(bar.style, { position: "fixed", display: "none", gap: "2px", padding: "4px", borderRadius: "10px",
      border: "1px solid", boxShadow: "0 2px 12px rgba(60,64,67,.3)", userSelect: "none", alignItems: "center" });
    Object.assign(toast.style, { position: "fixed", right: "16px", bottom: "16px", display: "none", padding: "9px 16px",
      borderRadius: "12px", background: "#202124", color: "#fff",
      font: "600 14px system-ui,sans-serif", boxShadow: "0 8px 24px rgba(0,0,0,.25)" });
    root.append(bar, toast);
    let items = [], visible = false, tt, colors = PAL.light;
    const api = {
      host, onPick: null,
      get visible() { return visible; },
      show(cands, sel, p, word) {
        if (!host.isConnected) document.documentElement.append(host);
        colors = PAL[isDark() ? "dark" : "light"];
        Object.assign(bar.style, { background: colors.bg, color: colors.fg, borderColor: colors.bd,
          font: `${state.settings.font}px/1.7 ${FONT}` });
        bar.textContent = "";
        items = cands.map((t, n) => {
          const d = document.createElement("div"), sm = document.createElement("small");
          Object.assign(d.style, { padding: "0 10px", borderRadius: "8px", cursor: "pointer", whiteSpace: "nowrap",
            display: "flex", alignItems: "center", gap: "8px" });
          Object.assign(sm.style, { font: "500 11px/1.4 system-ui,sans-serif" });
          sm.textContent = n + 1; d.append(t, sm);
          d.addEventListener("mousedown", e => { e.preventDefault(); api.onPick(n); });
          bar.append(d); return { d, sm };
        });
        const hint = document.createElement("div");
        hint.textContent = word || "";
        Object.assign(hint.style, { direction: "ltr", font: "600 12px system-ui,sans-serif", color: colors.mut, padding: "0 8px" });
        bar.append(hint);
        bar.style.display = "flex"; visible = true; api.select(sel);
        const h = bar.offsetHeight, w = bar.offsetWidth;
        let top = p.bottom + 4; if (top + h > innerHeight) top = Math.max(4, p.top - h - 4);
        bar.style.top = top + "px";
        bar.style.left = Math.max(4, Math.min(p.x, innerWidth - w - 4)) + "px";
      },
      select(i) { items.forEach(({ d, sm }, n) => {
        const on = n === i;
        d.style.background = on ? ACC : "transparent"; d.style.color = on ? "#fff" : "inherit";
        sm.style.color = on ? "rgba(255,255,255,.85)" : colors.mut; }); },
      hide() { bar.style.display = "none"; visible = false; },
      toast(t, ms = 1400) {
        if (!host.isConnected) document.documentElement.append(host);
        toast.textContent = t; toast.style.display = "block";
        clearTimeout(tt); tt = setTimeout(() => (toast.style.display = "none"), ms);
      }
    };
    return api;
  })();

  /* ---------- behaviour ---------- */
  let cur = { el: null, word: "", cands: [], i: 0 };
  const stop = e => { e.preventDefault(); e.stopPropagation(); };

  function refresh(el) {
    if (!active() || !isEditable(el)) return ui.hide();
    const ctx = getCtx(el);
    if (!ctx || !ctx.word || skip(ctx)) return ui.hide();
    cur = { el, word: ctx.word, cands: candidates(ctx.word), i: 0 };
    ui.show(cur.cands, 0, caretPoint(el), cur.word);
  }
  function accept(i, tail) {
    const el = cur.el, ctx = el && getCtx(el);
    if (!ctx || !ctx.word) return ui.hide();
    const text = cur.cands[i];
    learn(ctx.word, text, i);
    ctx.select(); insert(el, text + tail); ui.hide();
    if ((el.tagName === "INPUT" || el.tagName === "TEXTAREA") && !el.hasAttribute("dir")) el.setAttribute("dir", "auto");
  }
  ui.onPick = n => accept(n, "");

  function onKey(e) { try { onKeyInner(e); } catch (err) { console.warn("[Urdu Typer]", err); } }
  function onKeyInner(e) {
    if (e.isComposing) return;
    if (e.altKey && e.shiftKey && e.code === "KeyU") {                      // global on/off hotkey
      state.enabled = !state.enabled;
      ext.storage.local.set({ enabled: state.enabled });
      ui.hide(); ui.toast(state.enabled ? "Urdu typing ON" : "Urdu typing OFF");
      return stop(e);
    }
    if (e.altKey && e.shiftKey && e.code === "KeyK") { openBox(); return stop(e); }   // Urdu box
    const el = e.composedPath()[0], k = e.key;
    if (!active() || !isEditable(el)) return;
    const mod = e.ctrlKey || e.metaKey || e.altKey;

    if (ui.visible && cur.el === el && !mod) {
      if (k === "ArrowDown" || k === "ArrowUp") {
        cur.i = (cur.i + (k === "ArrowDown" ? 1 : -1) + cur.cands.length) % cur.cands.length;
        ui.select(cur.i); return stop(e);
      }
      if (k === "Escape") { ui.hide(); return stop(e); }
      if (/^[1-5]$/.test(k) && +k <= cur.cands.length) { accept(+k - 1, ""); return stop(e); }
      if (k === "Tab" && !e.shiftKey) { accept(cur.i, ""); return stop(e); }
    }
    if (state.settings.digits && !mod && /^[0-9]$/.test(k)) {
      const c = getCtx(el);
      if (c && !c.word && (!c.prev || /[\s\u0600-\u06FF۰-۹۔،]/.test(c.prev))) {
        stop(e); insert(el, String.fromCharCode(0x06F0 + +k)); ui.hide(); return;
      }
    }
    if (mod || !(k === " " || k === "Enter" || PUNCT.has(k))) return;

    const ctx = getCtx(el);
    if (!ctx) return;
    const hasWord = ctx.word && !skip(ctx);
    const afterUrdu = !ctx.word && ARABIC.test(ctx.prev) && PUNCT.has(k);   // Urdu punctuation after Urdu text
    if (!hasWord && !afterUrdu) return ui.hide();
    stop(e);
    if (hasWord) {
      if (!ui.visible || cur.el !== el || cur.word !== ctx.word) cur = { el, word: ctx.word, cands: candidates(ctx.word), i: 0 };
      // Enter only converts (press it again to send/newline) so chat apps never send half-converted text.
      accept(cur.i, k === "Enter" ? "" : (PUNCT.get(k) ?? k));
    } else { insert(el, PUNCT.get(k)); ui.hide(); }
  }

  addEventListener("keydown", onKey, true);
  addEventListener("input", e => { const el = e.composedPath()[0]; if (isEditable(el)) refresh(el); }, true);
  addEventListener("keyup", e => {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) { const el = e.composedPath()[0]; if (isEditable(el)) refresh(el); }
  }, true);
  addEventListener("focusout", () => ui.hide(), true);
  addEventListener("scroll", () => ui.hide(), true);
  addEventListener("mousedown", e => { if (!e.composedPath().includes(ui.host)) ui.hide(); }, true);

  /* ---------- Urdu box: typing pad for pages we cannot type into (Google Docs) ---------- */
  let box = null;
  function openBox() {
    if (window !== top) { try { top.postMessage({ urduTyperBox: 1 }, "*"); } catch {} return; }
    if (box && box.host.isConnected) { box.ta.focus(); return; }
    const dk = matchMedia("(prefers-color-scheme: dark)").matches;
    const host = document.createElement("div");
    host.style.cssText = "all:initial;position:fixed;right:16px;bottom:16px;z-index:2147483646";
    const root = host.attachShadow({ mode: "open" });          // open, so our key handlers can see the textarea
    const wrap = document.createElement("div"), head = document.createElement("div");
    const ta = document.createElement("textarea"), row = document.createElement("div");
    Object.assign(wrap.style, { width: "340px", padding: "10px", borderRadius: "14px", background: dk ? "#292a2d" : "#ffffff",
      color: dk ? "#e8eaed" : "#202124", border: "1px solid #dadce0", boxShadow: "0 10px 32px rgba(0,0,0,.28)",
      font: "13px system-ui,sans-serif" });
    head.textContent = "Urdu box: type here, click Copy, then paste with Ctrl+V";
    Object.assign(head.style, { marginBottom: "6px", fontWeight: "600" });
    ta.dir = "rtl"; ta.placeholder = "Type Roman Urdu here…";
    Object.assign(ta.style, { width: "100%", height: "120px", boxSizing: "border-box", padding: "8px", resize: "vertical",
      borderRadius: "8px", border: "1px solid #dadce0", background: dk ? "#202124" : "#ffffff", color: "inherit",
      font: '20px/1.8 "Noto Nastaliq Urdu","Jameel Noori Nastaleeq","Urdu Typesetting","Segoe UI",Tahoma,serif' });
    row.style.marginTop = "8px";
    const mk = (label, fn, main) => {
      const b = document.createElement("button"); b.textContent = label;
      Object.assign(b.style, { padding: "6px 12px", marginInlineEnd: "6px", border: "1px solid #1a73e8", borderRadius: "8px",
        cursor: "pointer", background: main ? "#1a73e8" : "transparent", color: main ? "#fff" : "#1a73e8", font: "600 13px system-ui,sans-serif" });
      b.addEventListener("click", fn); row.append(b); return b;
    };
    const copyBtn = mk("Copy", async () => {
      try { await navigator.clipboard.writeText(ta.value); } catch { ta.select(); document.execCommand("copy"); }
      copyBtn.textContent = "Copied ✓"; setTimeout(() => (copyBtn.textContent = "Copy"), 1200);
    }, true);
    mk("Clear", () => { ta.value = ""; ta.focus(); });
    mk("Close", () => host.remove());
    wrap.addEventListener("keydown", e => e.stopPropagation());   // keep the page's own shortcuts out
    wrap.append(head, ta, row); root.append(wrap);
    document.documentElement.append(host); ta.focus(); box = { host, ta };
  }
  addEventListener("message", e => { if (window === top && e.data && e.data.urduTyperBox === 1) openBox(); });
  if (window === top && site === "docs.google.com") setTimeout(() => ui.toast("Google Docs: press Alt+Shift+K to open the Urdu box", 4000), 1500);

  ext.runtime.onMessage.addListener((m, _s, reply) => {
    if (m && m.openBox) { openBox(); reply({ ok: true }); }
    else if (m && m.ping) reply({ ok: true, active: active() });
  });

  /* ---------- settings sync with the popup ---------- */
  ext.storage.local.get({ enabled: true, off: [], prefs: {}, custom: {}, settings: {}, userWords: [] })
    .then(v => { Object.assign(state, v, { settings: { ...DEF, ...v.settings } }); setUserWords(v.userWords); });
  ext.storage.onChanged.addListener(ch => {
    for (const k in ch) {
      if (k === "userWords") { setUserWords(ch[k].newValue); continue; }
      if (ch[k].newValue === undefined) continue;
      state[k] = k === "settings" ? { ...DEF, ...ch[k].newValue } : ch[k].newValue;
    }
    if (!active()) ui.hide();
  });
})();
