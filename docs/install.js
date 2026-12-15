"use strict";
const clients = new Map([
  ["surge", ["Surge", "sgmodule", "surge:///install-module?url="]],
  ["loon", ["Loon", "plugin", "loon://import?plugin="]],
  ["egern", ["Egern", "yaml", "egern:/modules/new?url="]],
  ["stash", ["Stash", "stoverride", "stash://install-override?url="]],
  ["shadowrocket", ["Shadowrocket", "srmodule", "shadowrocket://install?module="]],
  ["qx", ["Quantumult X", "snippet", "quantumult-x:///add-resource?remote-resource="]]
]);
const projects = [
  ["Enhanced", "界面与导航", '<path d="M4 7h7m4 0h5M4 17h3m4 0h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'],
  ["ADBlock", "广告与横幅过滤", '<path d="M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5Z"/><path d="m9 12 2 2 4-4"/>'],
  ["Redirect", "视频 CDN 重定向", '<path d="M4 19v-5a8 8 0 0 1 8-8h8m-5-4 5 4-5 5M4 14h6l5 5h5m-3-3 3 3-3 3"/>']
];
const branch = document.documentElement.dataset.branch;
if (branch !== "main" && branch !== "dev") throw new Error("Invalid release channel");
const testing = branch === "dev";
const query = new URLSearchParams(location.search);
const choices = document.getElementById("clients");
const list = document.getElementById("list");
const manual = document.getElementById("manual");
const input = manual.querySelector("input");
const notice = document.getElementById("notice");
let timer;
input.onclick = () => input.select();

async function copyAddress(source, name, id) {
  clearTimeout(timer);
  notice.textContent = "";
  manual.hidden = true;
  try {
    await navigator.clipboard.writeText(source);
    notice.textContent = "已复制 " + name + " · " + id;
    timer = setTimeout(() => { notice.textContent = ""; }, 2000);
  } catch {
    manual.hidden = false;
    input.value = source;
    input.focus();
    input.select();
  }
}

function render(key, target) {
  const [name, ext, scheme] = clients.get(key);
  document.title = name + " | MyUniverse " + (testing ? "测试版" : "正式版");
  document.getElementById("title").textContent = "安装到 " + name;
  for (const button of choices.children) button.setAttribute("aria-pressed", String(button.value === key));
  list.replaceChildren();
  manual.hidden = true;
  notice.textContent = "";
  let selected;
  for (const [id, description, icon] of projects) {
    const available = id !== "Redirect" || !["qx", "shadowrocket"].includes(key);
    const row = document.createElement("div");
    row.className = "row";
    const link = document.createElement(available ? "a" : "div");
    link.className = "module";
    link.innerHTML = '<span class="symbol ' + id + '"><svg aria-hidden="true" viewBox="0 0 24 24">' + icon +
      '</svg></span><span><strong>' + id + '</strong><small>' + description +
      '</small></span><span class="action">' + (available ? "安装 ↗" : "暂不支持") + '</span>';
    row.append(link);
    list.append(row);
    if (!available) {
      row.classList.add("unavailable");
      continue;
    }
    const stem = id === "Enhanced" ? "Biliverse" : "BiliBili";
    const source = "https://raw.githubusercontent.com/Micvad/Universe/" + branch + "/" + id + "/dist/" + stem + "." + id + "." + ext;
    const payload = key === "qx" ? JSON.stringify({rewrite_remote: [source + ", tag=" + (testing ? "t-" : "") + "MyUniverse-" + id + ", enabled=true"]}) : source;
    link.href = scheme + encodeURIComponent(payload);
    link.setAttribute("aria-label", "在 " + name + " 中安装 " + id);
    const copy = document.createElement("button");
    copy.title = "复制 " + id + " 订阅地址";
    copy.setAttribute("aria-label", copy.title);
    copy.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v8a2 2 0 0 0 2 2"/></svg>';
    copy.onclick = () => copyAddress(source, name, id);
    row.append(copy);
    if (target === id) {
      selected = link;
      row.classList.add("selected");
    }
  }
  try { localStorage.setItem("MyUniverse.client", key); } catch {}
  return selected;
}

for (const [key, [name]] of clients) {
  const button = document.createElement("button");
  button.value = key;
  button.textContent = name;
  button.onclick = () => {
    render(key);
    history.replaceState(null, "", "?app=" + key);
  };
  choices.append(button);
}
let saved;
try { saved = localStorage.getItem("MyUniverse.client"); } catch {}
const app = query.get("app");
const valid = clients.has(app);
const selected = render(valid ? app : clients.has(saved) ? saved : "surge", valid ? query.get("module") : null);
if (selected && query.get("open") === "1") {
  history.replaceState(null, "", "?app=" + app + "&module=" + query.get("module"));
  location.assign(selected.href);
}
