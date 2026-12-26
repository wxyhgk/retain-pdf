import { register } from "node:module";

// React 19 reads navigator.userAgent while react-dom/client is initialized.
// Node 21+ provides navigator, while the supported Node 20 line does not.
if (!("navigator" in globalThis)) {
  Object.defineProperty(globalThis, "navigator", {
    value: { userAgent: "node.js" },
    configurable: true,
    writable: true,
  });
}

register(new URL("./jsx-loader.mjs", import.meta.url));

// 笔记编辑器（Milkdown）装到一半时留着 3 秒的计时器，响的时候只摘监听。测试先把 jsdom 拆了的话，这里就没有这个函数，整个文件算失败。
globalThis.removeEventListener ??= () => {};
