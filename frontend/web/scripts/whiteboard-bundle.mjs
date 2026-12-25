// 白板（@retainpdf/whiteboard/reading，里面是 Excalidraw 0.18.1）打进网页时去掉的东西。产物要做到：不开白板一个字节都不下载，
// 开了也不向外面的网站要任何东西。Excalidraw 换版本时这几处要重新对一遍（认不出来会直接报错，不会悄悄漏）。
//
// - 样式：Excalidraw 的和白板自己的，变成一段插 <style> 的 JS，跟着白板那一块走；自带字体的 @font-face 去掉（板上只用系统字体）。
// - 语言包：几十种只留中文，别的指到英文（英文本来就在主包里）。
// - 字体兜底地址 esm.sh：换成本站地址，一次外部请求都没有。
// - 导出 SVG 时裁字体的部分（1.8MB 的 wasm）：只导出 PNG，用不到。
// - 打包工具留下的 `typeof require` 垫片：网页里本来就走不到，留着会让全站共用的那一小块运行时多一个函数、换个名字，几千个产物文件跟着改名。
// - Mermaid（画流程图）：第一版不要。粘贴一段像 Mermaid 的字时它会试着转，转不了就当普通文字贴上——换成空的正好走这条路。
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const PROD = /@excalidraw[\\/]excalidraw[\\/]dist[\\/]prod[\\/]/;
const FALLBACK = /`https:\/\/esm\.sh\/[^;]*?\/dist\/prod\/`/;

/** 样式 → 插 <style> 的 JS。 */
export function cssAsScript(css) {
  return `const style=document.createElement("style");style.dataset.whiteboard="";style.textContent=${JSON.stringify(css)};document.head.append(style);`;
}

export function withoutFontFaces(css) {
  return css.replace(/@font-face\s*\{[^}]*\}/g, "");
}

export function withoutFontFallback(source) {
  if (!source.includes("https://esm.sh/")) return source;
  const next = source.replace(FALLBACK, "document.baseURI");
  if (next.includes("https://esm.sh/")) throw new Error("Excalidraw 的字体兜底地址（esm.sh）没认出来，换过版本？见 scripts/whiteboard-bundle.mjs");
  return next;
}

/** 文件里自己声明一个空的 require，esbuild 就不用给它配全局的那个。 */
export function withoutRequire(source) {
  return /typeof require\b/.test(source) ? `var require;${source}` : source;
}

export function whiteboardBundlePlugin() {
  return {
    name: "whiteboard-bundle",
    setup(build) {
      const { minify } = build.initialOptions;
      build.onResolve({ filter: /^@excalidraw\/excalidraw\/index\.css$/ }, (args) => ({
        path: path.join(path.dirname(createRequire(path.join(args.resolveDir, "_")).resolve("@excalidraw/excalidraw")), "index.css"),
      }));
      build.onResolve({ filter: /^@excalidraw\/mermaid-to-excalidraw$/ }, (args) => ({ path: args.path, namespace: "no-mermaid" }));
      build.onLoad({ filter: /.*/, namespace: "no-mermaid" }, () => ({ contents: "export async function parseMermaidToExcalidraw() { throw new Error('没有带 Mermaid'); }", loader: "js" }));
      build.onLoad({ filter: /(@excalidraw[\\/]excalidraw[\\/]dist[\\/]prod[\\/]index|whiteboard[\\/]styles[\\/]reading-board)\.css$/ }, async (args) => {
        const css = withoutFontFaces(await fs.promises.readFile(args.path, "utf8"));
        const { code } = await build.esbuild.transform(css, { loader: "css", minify: Boolean(minify) });
        return { contents: cssAsScript(code.trim()), loader: "js" };
      });
      build.onLoad({ filter: /[\\/]node_modules[\\/]pica[\\/]dist[\\/]pica\.js$/ }, async (args) => ({ contents: withoutRequire(await fs.promises.readFile(args.path, "utf8")), loader: "js", resolveDir: path.dirname(args.path) }));
      build.onLoad({ filter: PROD }, async (args) => {
        const file = args.path.split(PROD)[1];
        if (/^locales[\\/]/.test(file) && !/^locales[\\/](zh-CN|en)-/.test(file)) return { contents: "export {}; export default {};", loader: "js" };
        if (/^subset-(shared|worker)\.chunk\.js$/.test(file)) return { contents: "export const subsetWoff2GlyphsByCodepoints = undefined, subsetToBase64 = undefined, WorkerUrl = undefined, toBase64 = undefined;", loader: "js" };
        if (!file.endsWith(".js")) return undefined;
        return { contents: withoutRequire(withoutFontFallback(await fs.promises.readFile(args.path, "utf8"))), loader: "js", resolveDir: path.dirname(args.path) };
      });
    },
  };
}
