"use strict";
const clients = new Map([
  ["surge", ["Surge", "sgmodule", "surge:///install-module?url="]],
  ["loon", ["Loon", "plugin", "loon://import?plugin="]],
  ["egern", ["Egern", "yaml", "egern:/modules/new?url="]],
  ["stash", ["Stash", "stoverride", "stash://install-override?url="]],
  ["shadowrocket", ["Shadowrocket", "srmodule", "shadowrocket://install?module="]],
  ["qx", ["Quantumult X", "snippet", "quantumult-x:///add-resource?remote-resource="]]
]);
const projects = new Map([
  ["Enhanced", "界面与导航"],
  ["ADBlock", "广告与横幅过滤"],
  ["Redirect", "视频 CDN 重定向"]
]);
const query = new URLSearchParams(location.search);
const client = document.getElementById("client");
const project = document.getElementById("project");
const launch = document.getElementById("launch");
const raw = document.getElementById("raw");
const url = document.getElementById("url");
const copy = document.getElementById("copy");
const help = document.getElementById("help");
const intro = help.textContent;
for (const [id, [name]] of clients) client.add(new Option(name, id));
if (clients.has(query.get("app"))) client.value = query.get("app");
function showProjects(selected) {
  project.replaceChildren();
  for (const [id, description] of projects) {
    if (id === "Redirect" && ["qx", "shadowrocket"].includes(client.value)) continue;
    project.add(new Option(id + " · " + description, id));
  }
  if ([...project.options].some(option => option.value === selected)) project.value = selected;
}
function render() {
  const [name, ext, scheme] = clients.get(client.value);
  const id = project.value;
  const stem = id === "Enhanced" ? "Biliverse" : "BiliBili";
  const source = "https://raw.githubusercontent.com/Micvad/Universe/dev/" + id + "/dist/" + stem + "." + id + "." + ext;
  const payload = client.value === "qx" ? JSON.stringify({rewrite_remote:[source + ", tag=t-MyUniverse-" + id + ", enabled=true"]}) : source;
  url.value = raw.href = source;
  launch.href = scheme + encodeURIComponent(payload);
  launch.textContent = "在 " + name + " 中安装 " + id + " ↗";
  document.title = id + " · " + name + " | MyUniverse 测试版";
  help.textContent = intro;
}
showProjects(query.get("module"));
render();
function update() {
  render();
  history.replaceState(null, "", "?app=" + client.value + "&module=" + project.value);
}
client.onchange = () => { showProjects(project.value); update(); };
project.onchange = update;
url.onclick = () => url.select();
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(url.value);
    help.textContent = "已复制订阅地址，请在 " + clients.get(client.value)[0] + " 中手动导入。";
  } catch {
    url.focus();
    url.select();
    help.textContent = "已选中地址，请长按选择“复制”。";
  }
};
if (query.get("open") === "1" && query.get("app") === client.value && query.get("module") === project.value) {
  location.assign(launch.href);
}
