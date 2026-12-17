// 把 src/Cal 中 `Type === 13` 一类的曆法體系編號比較改寫爲 `Type === CalendarType.Shixian`（docs/cal-refactor-guide.md 第三節第 1 條）。
// 只做機械替換，不改分支結構；跳過註釋行；可重複執行（已替換的不再變）。
// 上游合併衝突時：先取作者的版本（git checkout --theirs <文件>），再重跑 `node scripts/cal-calendar-type.js`。
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { CalendarType } from "../src/calc/core/calendar-type.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const calDir = join(root, "src/Cal");
// 筮法的 Type 不是曆法體系（hexagram 目錄與 parameter/hexa.mjs 中是卦的分類）
const SKIP_DIRS = new Set(["hexagram"]);
const SKIP_FILE = /(_list|ARCHIVE|tmp|test)[^/\\]*\.mjs$|^hexa\.mjs$/;

const nameOf = Object.fromEntries(
  Object.entries(CalendarType).map(([name, value]) => [value, name])
);

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory())
      return SKIP_DIRS.has(name) ? [] : walk(path);
    return path.endsWith(".mjs") && !SKIP_FILE.test(name) ? [path] : [];
  });

const changed = [];
for (const file of walk(calDir)) {
  const source = readFileSync(file, "utf8");
  // 小寫 type 只在取自 Para[…].Type 的文件中替換
  const variable = /\bconst type = Para\[\w+\]\.Type\b/.test(source)
    ? "[Tt]ype"
    : "Type";
  const pattern = new RegExp(
    String.raw`\b(${variable})(\s*)(===|!==|==|!=|<=|>=|<|>)(\s*)(\d+)\b`,
    "g"
  );
  let count = 0;
  const lines = source.split("\n").map((line) =>
    /^\s*(\/\/|\*|\/\*)/.test(line)
      ? line
      : line.replace(pattern, (match, name, s1, op, s2, number) => {
          const constant = nameOf[number];
          if (!constant) return match;
          count++;
          return `${name}${s1}${op}${s2}CalendarType.${constant}`;
        })
  );
  if (!count) continue;
  let output = lines.join("\n");
  if (!/import \{ CalendarType \} from /.test(output)) {
    const target = relative(
      dirname(file),
      join(root, "src/calc/core/calendar-type.js")
    )
      .split("\\")
      .join("/");
    const eol = source.includes("\r\n") ? "\r\n" : "\n";
    output = `import { CalendarType } from "${target}";${eol}` + output;
  }
  writeFileSync(file, output);
  changed.push(`${relative(root, file)}: ${count}`);
}
console.log(changed.join("\n") || "沒有需要替換的比較");
