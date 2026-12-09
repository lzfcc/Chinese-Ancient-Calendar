import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

// 已下线、未被任何页面引用的组件，见 docs/suspected-bugs.md 第 7 条
const DEAD_COMPONENTS = ["Deg2Mans.jsx", "Mans2Deg.jsx", "Polyfit.jsx"];

describe("architecture", () => {
  it("UI and worker entries reach the calculation code only through src/engine", () => {
    const files = [
      ...walk("src/Frontend"),
      "src/workers/compute.js",
      "src/workers/compute.worker.js",
      "src/workers/client.js"
    ].filter(
      (f) =>
        /\.(m?js|jsx)$/.test(f) && !DEAD_COMPONENTS.some((d) => f.endsWith(d))
    );

    const offenders = files.filter((f) =>
      /(from|import\()\s*['"]([^'"]*\/)?Cal(\/[^'"]*)?['"]|(from|import\()\s*['"]\.\/main\.mjs['"]/.test(
        readFileSync(f, "utf8")
      )
    );
    expect(offenders).toEqual([]);
  });
});
