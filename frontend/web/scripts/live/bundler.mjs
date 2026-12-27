// `npm run live` 的打包：同一份入口表和选项，产物写到缓存目录（不碰 dist/），改了源码几百毫秒内重出。
// 和正式构建的两处不同：组件包（@retainpdf/*）直接用源码，不用先各自 build；用 React 的开发版，带 source map，
// 这样「指点」（~/Code/zhidian，浏览器扩展）点页面上的元素能对到源码哪一行。
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { context } from "esbuild";

import { PAGE_BUNDLES, bundleOptions } from "../build-js-bundle.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const WEB_ROOT = path.resolve(HERE, "../..");
export const REPO_ROOT = path.resolve(WEB_ROOT, "../..");
const PACKAGES = path.join(REPO_ROOT, "frontend/packages");

/** `@retainpdf/ui/theme` → frontend/packages/ui/src/theme/index.ts：照 package.json 的 exports 找，dist 换成 src。 */
export function packageSource(specifier, packagesRoot = PACKAGES) {
  const [, name, ...rest] = specifier.split("/");
  const root = path.join(packagesRoot, name);
  const manifest = path.join(root, "package.json");
  if (!fs.existsSync(manifest)) return null;
  const entry = JSON.parse(fs.readFileSync(manifest, "utf8")).exports?.[rest.length ? `./${rest.join("/")}` : "."];
  const candidates = [entry?.import, entry?.types].filter((file) => /^\.\/dist\/.*\.(js|d\.ts)$/.test(file || ""));
  for (const file of candidates) {
    const base = path.join(root, file.replace("./dist/", "src/").replace(/(\.d\.ts|\.js)$/, ""));
    for (const ext of [".ts", ".tsx"]) if (fs.existsSync(base + ext)) return base + ext;
  }
  return null;
}

function livePlugin(onBuilt) {
  return {
    name: "retain-live",
    setup(build) {
      build.onResolve({ filter: /^@retainpdf\// }, (args) => {
        const file = packageSource(args.path);
        return file ? { path: file } : undefined;
      });
      build.onEnd((result) => onBuilt(result.errors));
    },
  };
}

export async function watchScripts(outdir, onBuilt) {
  return Promise.all(PAGE_BUNDLES.map(async (page) => {
    const options = bundleOptions(page);
    const ctx = await context({
      ...options,
      outdir,
      absWorkingDir: REPO_ROOT,
      jsxDev: true,
      minify: false,
      sourcemap: "linked",
      logLevel: "error",
      loader: { ...options.loader, ".webp": "dataurl", ".woff2": "dataurl", ".png": "dataurl", ".svg": "dataurl" },
      plugins: [livePlugin((errors) => onBuilt(page, errors)), ...options.plugins],
    });
    await ctx.watch();
    return ctx;
  }));
}

export function watchStyles(outdir, pages) {
  const local = path.join(WEB_ROOT, "node_modules/.bin/tailwindcss");
  const bin = fs.existsSync(local) ? local : path.join(REPO_ROOT, "node_modules/.bin/tailwindcss");
  return pages.map((page) => spawn(bin, [
    "-i", path.join(WEB_ROOT, `src/styles/entries/${page}.css`), "-o", path.join(outdir, `css/${page}.css`), "--watch=always",
  ], { cwd: WEB_ROOT, stdio: ["ignore", "ignore", "pipe"] }));
}
