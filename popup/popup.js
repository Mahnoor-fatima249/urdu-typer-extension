const ext = globalThis.browser ?? globalThis.chrome;
const $ = id => document.getElementById(id);
$("opts").onclick = () => { ext.runtime.openOptionsPage(); window.close(); };
(async () => {
  const [tab] = await ext.tabs.query({ active: true, currentWindow: true });
  let host = ""; try { host = new URL(tab.url).hostname; } catch {}
  const v = await ext.storage.local.get({ enabled: true, off: [] });
  const on = $("on"), site = $("site");
  on.checked = v.enabled; site.checked = !v.off.includes(host); site.disabled = !host;
  $("host").textContent = host || "(this page is not supported)";
  const paint = () => { document.body.classList.toggle("off", !on.checked); $("state").textContent = on.checked ? "On" : "Off"; };
  paint();
  on.onchange = () => { ext.storage.local.set({ enabled: on.checked }); paint(); };
  site.onchange = async () => {
    const { off } = await ext.storage.local.get({ off: [] }), s = new Set(off);
    site.checked ? s.delete(host) : s.add(host);
    ext.storage.local.set({ off: [...s] });
  };
  const perm = { origins: ["<all_urls>"] };
  try { $("warn").hidden = await ext.permissions.contains(perm); } catch {}
  $("allow").onclick = async () => { if (await ext.permissions.request(perm)) $("warn").hidden = true; };
  try {
    const r = await ext.tabs.sendMessage(tab.id, { ping: 1 });
    $("st").textContent = r && r.active ? "Active on this page" : "Turned off on this page";
  } catch { $("st").textContent = "Not loaded on this page. Reload it (F5)."; }
  $("boxbtn").onclick = async () => {
    try { await ext.tabs.sendMessage(tab.id, { openBox: 1 }); window.close(); }
    catch { $("st").textContent = "Reload the page (F5) and try again."; }
  };
})();
