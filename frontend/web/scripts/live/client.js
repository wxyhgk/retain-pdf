// 开发页面的自动更新：样式原地换；脚本重新载入。正在打字时先不动，右下角提示，点一下再载入。
const events = new EventSource("/__live/events");
const page = document.querySelector('script[type="module"][src*="dist/"]')?.src.match(/dist\/(\w+)\.bundle/)?.[1];
let notice = null;

function say(text, onClick) {
  notice?.remove();
  notice = document.createElement("div");
  notice.textContent = text;
  notice.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:2147483646;max-width:560px;padding:6px 12px;border-radius:10px;background:#1c1b19;color:#fff;font:12px/1.6 system-ui;white-space:pre-wrap;cursor:pointer";
  notice.onclick = onClick;
  document.body.append(notice);
}

const typing = () => {
  const active = document.activeElement;
  return Boolean(active?.isContentEditable || (active?.matches("input, textarea") && active.value));
};

events.addEventListener("style", ({ data }) => {
  const { name } = JSON.parse(data);
  for (const link of document.querySelectorAll('link[rel="stylesheet"]')) {
    if (!link.href.includes(`/dist/css/${name}`)) continue;
    const next = link.cloneNode();
    next.href = `./dist/css/${name}?v=${Date.now()}`;
    next.onload = () => link.remove();
    link.after(next);
  }
});
events.addEventListener("script", ({ data }) => {
  if (`${JSON.parse(data).out}` !== `${page}.bundle`) return;
  if (typing()) say("有新改动，点一下更新", () => location.reload());
  else location.reload();
});
events.addEventListener("broken", ({ data }) => say(`编译没过：\n${JSON.parse(data).message}`, () => notice.remove()));
events.addEventListener("fixed", () => notice?.remove());
