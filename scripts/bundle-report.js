// 统计 dist/assets 中各 JS 文件大小，并检查首屏入口包是否超出预算。
// 用法：npm run build 之后运行 node scripts/bundle-report.js
// 在 GitHub Actions 中会同时写入作业摘要（GITHUB_STEP_SUMMARY）。
import { appendFileSync, readFileSync, readdirSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";

// 阶段 5a 把首屏入口从 2.75 MB 降到约 156 KB，预算留出余量，防止无意中退回
const ENTRY_BUDGET_KB = 300;

const dist = new URL("../dist/", import.meta.url);
const html = readFileSync(new URL("index.html", dist), "utf8");
const entry = html.match(
  /<script type="module"[^>]*src="\/assets\/([^"]+\.js)"/
)?.[1];
if (!entry)
  throw new Error("dist/index.html 中找不到入口脚本，请先运行 npm run build");

const kb = (bytes) => (bytes / 1024).toFixed(1);
const assets = readdirSync(new URL("assets/", dist))
  .filter((name) => name.endsWith(".js"))
  .map((name) => {
    const buf = readFileSync(new URL(`assets/${name}`, dist));
    return {
      name,
      size: statSync(new URL(`assets/${name}`, dist)).size,
      gzip: gzipSync(buf).length
    };
  })
  .sort((a, b) => b.size - a.size);

const entrySize = assets.find((a) => a.name === entry).size;
const overBudget = entrySize / 1024 > ENTRY_BUDGET_KB;

const lines = [
  "## Bundle size",
  "",
  `首屏入口 \`${entry}\`：${kb(entrySize)} KB（预算 ${ENTRY_BUDGET_KB} KB）${overBudget ? " ❌ 超出预算" : " ✅"}`,
  "",
  "| 文件 | 大小 (KB) | gzip (KB) |",
  "| --- | ---: | ---: |",
  ...assets.map(
    (a) =>
      `| ${a.name === entry ? `**${a.name}**` : a.name} | ${kb(a.size)} | ${kb(a.gzip)} |`
  ),
  ""
];
const report = lines.join("\n");
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + "\n");

if (overBudget) {
  console.error(
    `首屏入口包 ${kb(entrySize)} KB 超出预算 ${ENTRY_BUDGET_KB} KB`
  );
  process.exit(1);
}
