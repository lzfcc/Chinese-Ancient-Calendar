import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

describe("architecture", () => {
  it("UI and worker entries reach the calculation code only through src/engine", () => {
    const files = [
      ...walk("src/Frontend"),
      "src/workers/compute.js",
      "src/workers/compute.worker.js",
      "src/workers/client.js"
    ].filter((f) => /\.(m?js|jsx)$/.test(f));

    const offenders = files.filter((f) =>
      /(from|import\()\s*['"]([^'"]*\/)?Cal(\/[^'"]*)?['"]|(from|import\()\s*['"]\.\/main\.mjs['"]/.test(
        readFileSync(f, "utf8")
      )
    );
    expect(offenders).toEqual([]);
  });
});
