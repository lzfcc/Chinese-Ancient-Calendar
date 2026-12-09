import fs from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

const { version } = JSON.parse(
  fs.readFileSync(resolve(__dirname, "package.json"), "utf8")
);

// 多个页面共用的 HTML 片段（页脚、统计代码）：页面里写 <!-- @partial 名稱 -->，构建时替换为 src/partials/名稱.html；
// 片段中的 {{version}} 替换为 package.json 的版本号
const htmlPartials = () => ({
  name: "html-partials",
  transformIndexHtml: (html) =>
    html.replace(/<!-- @partial ([\w-]+) -->/g, (_, name) =>
      fs
        .readFileSync(resolve(__dirname, `src/partials/${name}.html`), "utf8")
        .replaceAll("{{version}}", version)
    )
});

// https://vitejs.dev/config/
export default defineConfig({
  base: "/",
  // 同时运行多个开发服务器时可各用一个缓存目录，避免互相覆盖
  cacheDir: process.env.VITE_CACHE_DIR || "node_modules/.vite",
  plugins: [react(), tsconfigPaths(), htmlPartials()],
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
