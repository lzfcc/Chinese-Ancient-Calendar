import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize, relative, sep } from "node:path";

// 分层：src/app（界面）只能经 src/calc/engine 取计算代码；计算层（src/calc 与旧代码 src/Cal）不依赖界面、React 与 DOM。

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
const code = (dir) => walk(dir).filter((f) => /\.(m?js|jsx)$/.test(f));
const posix = (p) => p.split(sep).join("/");

const SPECIFIER = /(?:\bfrom|\bimport\s*\(|^\s*import)\s*["']([^"']+)["']/gm;

/** 文件中的 import 目标：相对路径与 src 下的别名（jsconfig 的 baseUrl）解析为仓库内路径，包名原样返回 */
const imports = (file) =>
  [
    ...readFileSync(file, "utf8")
      .replace(/^\s*\/\/.*$/gm, "")
      .matchAll(SPECIFIER)
  ].map(([, spec]) => {
    if (spec.startsWith("."))
      return posix(normalize(join(dirname(file), spec)));
    const alias = join("src", spec);
    const top = alias.split(sep).slice(0, 2).join(sep);
    return existsSync(top) ? posix(normalize(alias)) : spec;
  });

const violations = (files, isBad) =>
  files.flatMap((file) =>
    imports(file)
      .filter(isBad)
      .map((target) => `${posix(relative(".", file))} → ${target}`)
  );

const dependencies = (entry) => {
  const files = new Set([entry]);
  for (const file of files) {
    for (const target of imports(file)) {
      if (target.startsWith("src/")) files.add(target);
    }
  }
  return [...files];
};

describe("architecture", () => {
  it("朔閏表和曆書不加载现代历表的大型数据表", () => {
    expect(
      dependencies("src/calc/engine/calendar.js").filter((file) =>
        /(?:de44|vsop87a|elp2000-82b)_list\.mjs$/.test(file)
      )
    ).toEqual([]);
  });

  it("现代历表新核心只从旧 modern 目录读取数据表", () => {
    expect(
      dependencies("src/calc/core/modern/index.js").filter(
        (file) =>
          file.startsWith("src/Cal/modern/") && !/_list1?\.mjs$/.test(file)
      )
    ).toEqual([]);
  });

  it("src/app reaches the calculation code only through src/calc/engine", () => {
    const bad = (target) =>
      target.startsWith("src/Cal/") ||
      (target.startsWith("src/calc/") &&
        !target.startsWith("src/calc/engine/"));
    expect(violations(code("src/app"), bad)).toEqual([]);
  });

  it("the calculation layer does not depend on the UI, React or the DOM", () => {
    const files = [...code("src/calc"), ...code("src/Cal")];
    const bad = (target) =>
      target.startsWith("src/app/") ||
      target.startsWith("src/docs/") ||
      /^react(-dom)?(\/|$)/.test(target);
    expect(violations(files, bad)).toEqual([]);

    const dom = files.filter((f) =>
      /\b(document|window|localStorage|navigator)\./.test(
        readFileSync(f, "utf8").replace(/\/\/.*$/gm, "")
      )
    );
    expect(dom).toEqual([]);
  });

  it("every src/calc/core file opts into type checking", () => {
    const unchecked = code("src/calc/core").filter(
      (f) => !readFileSync(f, "utf8").startsWith("// @ts-check")
    );
    expect(unchecked).toEqual([]);
  });
});
