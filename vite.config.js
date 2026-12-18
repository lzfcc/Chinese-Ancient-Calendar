import fs from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import { parse as parseYaml } from "yaml";

const { version } = JSON.parse(
  fs.readFileSync(resolve(__dirname, "package.json"), "utf8")
);

// 多个页面共用的 HTML 片段（页脚、统计代码）：页面里写 <!-- @partial 名稱 -->，构建时替换为 src/app/partials/名稱.html；
// 片段中的 {{version}} 替换为 package.json 的版本号
const htmlPartials = () => ({
  name: "html-partials",
  transformIndexHtml: (html) =>
    html.replace(/<!-- @partial ([\w-]+) -->/g, (_, name) =>
      fs
        .readFileSync(
          resolve(__dirname, `src/app/partials/${name}.html`),
          "utf8"
        )
        .replaceAll("{{version}}", version)
    )
});

// 界面文字与说明（src/app/locales/**/*.yaml）在构建时转成 JS 对象，网页中不需要 YAML 解析器。
// 用 YAML 1.2 核心规则（yes/no 不当作布尔值）；语法错误时构建失败并指出文件与行号
const yamlModules = () => ({
  name: "yaml-modules",
  transform(code, id) {
    if (!/\.ya?ml$/.test(id)) return null;
    const data = parseYaml(code, { schema: "core", prettyErrors: true });
    return { code: `export default ${JSON.stringify(data)};`, map: null };
  }
});

// MathJax 由本站提供，不走 jsDelivr（jsDelivr 在国内时好时坏）。只发布用到的文件：组合包、CHTML 字体，
// 以及遇到新命令时按需自动加载的 TeX 扩展。放在带版本号的目录下，public/_headers 设长期缓存。
const MATHJAX_DIR = resolve(__dirname, "node_modules/mathjax/es5");
const { version: mathjaxVersion } = JSON.parse(
  fs.readFileSync(
    resolve(__dirname, "node_modules/mathjax/package.json"),
    "utf8"
  )
);
const MATHJAX_BASE = `/vendor/mathjax/${mathjaxVersion}/`;
const MATHJAX_FILES = [
  "tex-mml-chtml.js",
  "output/chtml/fonts/woff-v2",
  "input/tex/extensions"
];
const listFiles = (relative) => {
  const absolute = resolve(MATHJAX_DIR, relative);
  if (!fs.statSync(absolute).isDirectory()) return [relative];
  return fs
    .readdirSync(absolute)
    .flatMap((name) => listFiles(`${relative}/${name}`));
};
const CONTENT_TYPES = { ".js": "text/javascript", ".woff": "font/woff" };
const mathjaxFiles = () => ({
  name: "mathjax-files",
  // 开发服务器：直接从 node_modules 提供
  configureServer(server) {
    server.middlewares.use(MATHJAX_BASE, (req, res, next) => {
      const relative = decodeURIComponent(req.url.split("?")[0]).replace(
        /^\//,
        ""
      );
      const file = resolve(MATHJAX_DIR, relative);
      if (!file.startsWith(MATHJAX_DIR) || !fs.existsSync(file)) return next();
      const type = CONTENT_TYPES[file.slice(file.lastIndexOf("."))];
      if (type) res.setHeader("Content-Type", type);
      fs.createReadStream(file).pipe(res);
    });
  },
  // 构建：复制到 dist/vendor/mathjax/<版本>/，保持原目录结构（MathJax 按脚本所在目录找字体与扩展）
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: `${MATHJAX_BASE.slice(1)}LICENSE`,
      source: fs.readFileSync(resolve(MATHJAX_DIR, "../LICENSE"))
    });
    for (const relative of MATHJAX_FILES.flatMap(listFiles)) {
      this.emitFile({
        type: "asset",
        fileName: `${MATHJAX_BASE.slice(1)}${relative}`,
        source: fs.readFileSync(resolve(MATHJAX_DIR, relative))
      });
    }
  }
});

// https://vitejs.dev/config/
export default defineConfig({
  base: "/",
  // 同时运行多个开发服务器时可各用一个缓存目录，避免互相覆盖
  cacheDir: process.env.VITE_CACHE_DIR || "node_modules/.vite",
  define: {
    // 计算引擎开关：VITE_ENGINE=legacy 时所有迁移单元退回旧实现（src/calc/engine/registry.js）
    __ENGINE__: JSON.stringify(process.env.VITE_ENGINE || ""),
    // MathJax 脚本地址（见上方 mathjaxFiles）
    __MATHJAX_URL__: JSON.stringify(`${MATHJAX_BASE}tex-mml-chtml.js`)
  },
  plugins: [
    react(),
    tsconfigPaths(),
    htmlPartials(),
    yamlModules(),
    mathjaxFiles()
  ],
  // 计算 worker 按领域动态 import 引擎模块，需要 ES 模块格式才能拆分代码
  // worker 单独打包，不继承上面的 plugins；src/Cal 中有路径别名（如 "Cal/…"），需要同样的解析插件
  worker: { format: "es", plugins: () => [tsconfigPaths()] },
  build: {
    rollupOptions: {
      // 首页（编制器）与说明文档两个页面
      input: {
        main: resolve(__dirname, "index.html"),
        docs: resolve(__dirname, "docs.html")
      }
    }
  },
  test: {
    include: ["tests/**/*.test.{js,mjs}"],
    testTimeout: 60000
  }
});
