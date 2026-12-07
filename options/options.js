const ext = globalThis.browser ?? globalThis.chrome;
const DEF = { max: 5, font: 21, theme: "auto", digits: false };
const $ = id => document.getElementById(id);
let custom = {};

function showTab() {
  const t = ["general", "words", "wordlist", "guide", "about"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "general";
  for (const s of document.querySelectorAll("main section")) s.hidden = s.id !== t;
  for (const a of document.querySelectorAll("nav a")) a.classList.toggle("on", a.dataset.t === t);
}
addEventListener("hashchange", showTab); showTab();

async function load() {
  const v = await ext.storage.local.get({ settings: {}, custom: {} });
  const s = { ...DEF, ...v.settings }; custom = v.custom;
  $("max").value = s.max; $("font").value = s.font; $("theme").value = s.theme; $("digits").checked = s.digits;
  preview(); draw();
}
function preview() {
  $("fontv").textContent = $("font").value + " px";
  $("pv").style.fontSize = $("font").value + "px";
  document.documentElement.style.colorScheme = $("theme").value === "auto" ? "light dark" : $("theme").value;
}
function save() {
  preview();
  ext.storage.local.set({ settings: { max: +$("max").value, font: +$("font").value, theme: $("theme").value, digits: $("digits").checked } });
}
["max", "font", "theme", "digits"].forEach(i => $(i).addEventListener("input", save));

function draw() {
  const l = $("list"); l.textContent = "";
  const ks = Object.keys(custom).sort();
  if (!ks.length) { l.className = "hint"; l.textContent = "No custom words yet."; return; }
  l.className = "";
  for (const k of ks) {
    const row = document.createElement("div"), r = document.createElement("span"), u = document.createElement("span"), x = document.createElement("button");
    row.className = "w"; u.className = "u"; r.textContent = k; u.textContent = custom[k]; x.textContent = "×"; x.title = "Delete";
    x.onclick = async () => { delete custom[k]; await ext.storage.local.set({ custom }); draw(); };
    row.append(r, u, x); l.append(row);
  }
}
$("addw").onclick = async () => {
  const r = $("rw").value.trim().toLowerCase().replace(/[^a-z]/g, ""), u = $("uw").value.trim();
  if (!r || !u) { $("msg").textContent = "Enter both the Roman and the Urdu spelling."; return; }
  custom[r] = u; await ext.storage.local.set({ custom });
  $("rw").value = $("uw").value = ""; $("msg").textContent = ""; draw();
};
$("exp").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(custom, null, 2)], { type: "application/json" }));
  a.download = "urdu-typer-words.json"; a.click();
};
$("imp").onchange = async e => {
  try {
    const data = JSON.parse(await e.target.files[0].text()); let n = 0;
    for (const [k, v] of Object.entries(data)) if (/^[a-z]+$/.test(k) && typeof v === "string" && v) { custom[k] = v; n++; }
    await ext.storage.local.set({ custom }); draw(); $("msg").textContent = `Imported ${n} words.`;
  } catch { $("msg").textContent = "That file is not valid JSON."; }
};
$("clr").onclick = async () => { await ext.storage.local.set({ prefs: {} }); $("msg").textContent = "Learned choices were reset."; };
function parseWords(text) {
  const f = new Map(); let counts = false;
  for (const line of text.split(/\r?\n/)) {
    const p = line.trim().split(/[\s$,;]+/), w = p[0];
    if (!/^[\u0621-\u06D3]+$/.test(w)) continue;
    const c = parseInt(p[1], 10) || 0; if (c) counts = true;
    f.set(w, (f.get(w) || 0) + c);
  }
  const list = [...f.entries()];
  if (counts) list.sort((a, b) => b[1] - a[1]);
  return list.slice(0, 100000).map(x => x[0]);
}
async function showWl() {
  const { userWords } = await ext.storage.local.get({ userWords: [] });
  $("wlcount").textContent = userWords.length ? `${userWords.length.toLocaleString()} words imported.` : "No word list imported.";
}
$("wlimp").onchange = async e => {
  const list = parseWords(await e.target.files[0].text());
  if (!list.length) { $("wlmsg").textContent = "No Urdu words found. Use one word per line."; return; }
  await ext.storage.local.set({ userWords: list }); $("wlmsg").textContent = ""; showWl();
};
$("wlclr").onclick = async () => { await ext.storage.local.remove("userWords"); $("wlmsg").textContent = "Imported list removed."; showWl(); };
$("ver").textContent = "v" + ext.runtime.getManifest().version;
showWl();
load();
