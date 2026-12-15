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
        .readFileSync(resolve(__dirname, `src/app/partials/${name}.html`), "utf8")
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

// https://vitejs.dev/config/
export default defineConfig({
  base: "/",
  // 同时运行多个开发服务器时可各用一个缓存目录，避免互相覆盖
  cacheDir: process.env.VITE_CACHE_DIR || "node_modules/.vite",
  // 计算引擎开关：VITE_ENGINE=legacy 时所有迁移单元退回旧实现（src/calc/engine/registry.js）
  define: { __ENGINE__: JSON.stringify(process.env.VITE_ENGINE || "") },
  plugins: [react(), tsconfigPaths(), htmlPartials(), yamlModules()],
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
