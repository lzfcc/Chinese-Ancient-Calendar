// 對 src/Cal 做不改變計算結果的機械整理（docs/cal-refactor-guide.md 第三節、第四節）。可重複執行。
// 只改下面列出的、只動單個詞的規則，不重排版、不動其他代碼。no-lonely-if、no-else-return 會改變縮進層次，
// 而 src/Cal 不跑 prettier（避免與作者的修改衝突），留到遷移到 src/calc/core 時再做：
//   prefer-const         從未重新賦值的 let 改爲 const（解構時只要有一個變量會被重新賦值，整句保留 let）
//   object-shorthand     { a: a } 改爲 { a }
//   no-unneeded-ternary  x ? true : false 改爲 !!x
//   radix                parseInt(x) 補上 10（只有 "0x…" 這類字符串結果不同）
// 上游合併衝突時：先取作者的版本（git checkout --theirs <文件>），再重跑 `node scripts/cal-lint-fix.js`。
import { ESLint } from "eslint";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ignorePatterns = [
  "**/*_list*.mjs",
  "**/*ARCHIVE*",
  "**/tmp*.mjs",
  "**/test*.mjs"
];
const languageOptions = { ecmaVersion: "latest", sourceType: "module" };
const files = ["src/Cal/**/*.mjs"];
const changed = new Set();
const rel = (p) => p.slice(root.length + 1);

const fixer = new ESLint({
  cwd: root,
  fix: true,
  overrideConfigFile: true,
  overrideConfig: {
    languageOptions,
    rules: {
      "prefer-const": ["error", { destructuring: "all" }],
      "object-shorthand": ["error", "properties"],
      "no-unneeded-ternary": "error"
    }
  },
  ignorePatterns
});
const results = await fixer.lintFiles(files);
await ESLint.outputFixes(results);
for (const r of results)
  if (r.output !== undefined) changed.add(rel(r.filePath));

// radix 沒有自動修復，只有「補上 10」的建議；逐個應用，從文件末尾往前改，避免位置錯開
const radix = new ESLint({
  cwd: root,
  overrideConfigFile: true,
  overrideConfig: { languageOptions, rules: { radix: "error" } },
  ignorePatterns
});
for (const r of await radix.lintFiles(files)) {
  const fixes = r.messages
    .map((m) => m.suggestions?.find((s) => /10/.test(s.desc))?.fix)
    .filter(Boolean)
    .sort((a, b) => b.range[0] - a.range[0]);
  if (!fixes.length) continue;
  let text = readFileSync(r.filePath, "utf8");
  for (const { range, text: t } of fixes)
    text = text.slice(0, range[0]) + t + text.slice(range[1]);
  writeFileSync(r.filePath, text);
  changed.add(rel(r.filePath));
}

const errors = results.flatMap((r) =>
  r.messages.filter((m) => m.fatal).map((m) => `${r.filePath}: ${m.message}`)
);
console.log([...changed].sort().join("\n") || "沒有需要修改的地方");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
}
