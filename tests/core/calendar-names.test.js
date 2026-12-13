// 計算代碼中用字符串判斷曆名（Name === "Dayan"、["Dayan", …].includes(Name)）。
// 曆名拼錯時分支會靜默地永遠不成立，這裏檢查每個曆名都是 calendars.mjs 中的鍵。
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import Para from "../../src/Cal/parameter/calendars.mjs";

// 已在 calendars.mjs 中註釋停用、代碼中仍保留分支的曆
const DISABLED = new Set(["Daming1", "Zhuanxu1"]);
// 這些文件裏的 Name 不是曆名（現代曆表的星表名）
const SKIP_FILES = new Set(["src/Cal/modern/mans.mjs"]);

const files = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f).replaceAll("\\", "/");
    if (statSync(p).isDirectory()) walk(p);
    else if (
      p.endsWith(".mjs") &&
      !/_list|ARCHIVE|\/tmp|\/test/.test(p) &&
      !SKIP_FILES.has(p)
    )
      files.push(p);
  }
};
walk("src/Cal");

const NAME = String.raw`\b(?:Name|NameRaw|CalName)\b`;
const EQ = new RegExp(String.raw`${NAME}\s*[!=]==?\s*"(\w+)"`, "g");
const INCLUDES = new RegExp(
  String.raw`\[((?:\s*"\w+"\s*,?)+)\]\.includes\(\s*${NAME}`,
  "g"
);

describe("曆名字符串", () => {
  it("都是 calendars.mjs 中存在的曆", () => {
    const unknown = [];
    for (const file of files) {
      readFileSync(file, "utf8")
        .split(/\r?\n/)
        .forEach((line, i) => {
          if (/^\s*\/\//.test(line)) return;
          const names = [
            ...[...line.matchAll(EQ)].map((m) => m[1]),
            ...[...line.matchAll(INCLUDES)].flatMap((m) =>
              [...m[1].matchAll(/"(\w+)"/g)].map((s) => s[1])
            )
          ];
          for (const name of names)
            if (!(name in Para) && !DISABLED.has(name))
              unknown.push(`${file}:${i + 1} ${name}`);
        });
    }
    expect(files.length).toBeGreaterThan(50);
    expect(unknown).toEqual([]);
  });
});
