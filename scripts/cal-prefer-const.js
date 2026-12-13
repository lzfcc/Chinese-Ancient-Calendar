// 把 src/Cal 中從未重新賦值的 let 改爲 const（ESLint prefer-const 的自動修復，docs/cal-refactor-guide.md 第三節第 2 條）。
// 只改這一條規則，不重排版、不動其他代碼；可重複執行。
// 上游合併衝突時：先取作者的版本（git checkout --theirs <文件>），再重跑 `node scripts/cal-prefer-const.js`。
import { ESLint } from "eslint";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const eslint = new ESLint({
  cwd: root,
  fix: true,
  overrideConfigFile: true,
  overrideConfig: {
    languageOptions: { ecmaVersion: "latest", sourceType: "module" },
    // 解構時只要有一個變量會被重新賦值，整句保留 let
    rules: { "prefer-const": ["error", { destructuring: "all" }] }
  },
  ignorePatterns: [
    "**/*_list.mjs",
    "**/*ARCHIVE*",
    "**/tmp*.mjs",
    "**/test*.mjs"
  ]
});

const results = await eslint.lintFiles(["src/Cal/**/*.mjs"]);
await ESLint.outputFixes(results);
const fixed = results.filter((r) => r.output !== undefined);
console.log(
  fixed.map((r) => r.filePath.slice(root.length + 1)).join("\n") ||
    "沒有需要修改的 let"
);
const errors = results.flatMap((r) =>
  r.messages.filter((m) => m.fatal).map((m) => `${r.filePath}: ${m.message}`)
);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
}
