"use strict";
const clients = new Map([
  ["surge", ["Surge", "sgmodule", "surge:///install-module?url="]],
  ["loon", ["Loon", "plugin", "loon://import?plugin="]],
  ["egern", ["Egern", "yaml", "egern:/modules/new?url="]],
  ["stash", ["Stash", "stoverride", "stash://install-override?url="]],
  ["shadowrocket", ["Shadowrocket", "srmodule", "shadowrocket://install?module="]],
  ["qx", ["Quantumult X", "snippet", "quantumult-x:///add-resource?remote-resource="]]
]);
const query = new URLSearchParams(location.search);
const list = document.getElementById("list");
const install = document.getElementById("install");
const copy = document.getElementById("copy");
const hint = document.getElementById("hint");
const manual = document.getElementById("manual");
const input = manual.querySelector("input");
const notice = document.getElementById("notice");
const intro = hint.textContent;
let copying = false;
let selected;
let timer;

function setMode(value) {
  copying = value;
  install.setAttribute("aria-pressed", String(!value));
  copy.setAttribute("aria-pressed", String(value));
  hint.textContent = value ? "点模块名复制订阅地址，再到客户端手动导入。" : intro;
  manual.hidden = true;
  notice.textContent = "";
  for (const link of list.querySelectorAll("a")) {
    link.href = value ? link.dataset.source : link.dataset.launch;
  }
}
install.onclick = () => setMode(false);
copy.onclick = () => setMode(true);
input.onclick = () => input.select();

for (const [key, [name, ext, scheme]] of clients) {
  const group = document.createElement("section");
  const heading = document.createElement("h2");
  const format = document.createElement("small");
  heading.textContent = name;
  format.textContent = "." + ext;
  heading.append(format);
  const actions = document.createElement("div");
  actions.className = "actions";
  group.append(heading, actions);
  list.append(group);
  for (const id of ["Enhanced", "ADBlock", "Redirect"]) {
    if (id === "Redirect" && ["qx", "shadowrocket"].includes(key)) continue;
    const stem = id === "Enhanced" ? "Biliverse" : "BiliBili";
    const source = "https://raw.githubusercontent.com/Micvad/Universe/dev/" + id + "/dist/" + stem + "." + id + "." + ext;
    const payload = key === "qx" ? JSON.stringify({rewrite_remote: [source + ", tag=t-MyUniverse-" + id + ", enabled=true"]}) : source;
    const link = document.createElement("a");
    link.className = id;
    link.textContent = id;
    link.setAttribute("aria-label", name + " · " + id);
    link.dataset.source = source;
    link.href = link.dataset.launch = scheme + encodeURIComponent(payload);
    link.onclick = async event => {
      if (!copying) return;
      event.preventDefault();
      manual.hidden = true;
      try {
        await navigator.clipboard.writeText(source);
        notice.textContent = "已复制 " + name + " · " + id;
        clearTimeout(timer);
        timer = setTimeout(() => { notice.textContent = ""; }, 2200);
      } catch {
        manual.hidden = false;
        input.value = source;
        input.focus();
        input.select();
      }
    };
    actions.append(link);
    if (query.get("app") === key && query.get("module") === id) {
      selected = link;
      link.classList.add("selected");
      list.prepend(group);
      document.title = id + " · " + name + " | MyUniverse 测试版";
    }
  }
}
if (selected && query.get("open") === "1") location.assign(selected.href);
