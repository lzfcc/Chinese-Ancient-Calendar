// astronomy 领域：已迁移的现代宿积度表。
import fc from "fast-check";
import { describe, vi } from "vitest";
import { bindMansAccumModernList as legacy } from "../../src/Cal/astronomy/bind.mjs";
import { bindMansAccumModernList as core } from "../../src/calc/core/astronomy/mans-modern.js";
import { diffTest } from "./run.js";

vi.mock("../../src/Cal/modern/vsop.mjs", async (importOriginal) =>
  (await import("./core-velocity.js")).withCoreVelocity(await importOriginal())
);

const SYSTEMS = ["Shanggu", "Shi", "Chongzhen", "Xinfa", "Lingtai", "Yixiang"];

describe("astronomy.mansModern", () => {
  diffTest(
    "bindMansAccumModernList",
    legacy,
    core,
    fc.tuple(
      fc.oneof(
        fc.constantFrom(...SYSTEMS),
        fc.constantFrom(undefined, "", "unknown", "toString")
      ),
      fc.oneof(
        fc.double({ min: 0, max: 4e6, noNaN: true }),
        fc.double({ min: 0, max: 4e6, noNaN: true }).map(String),
        fc.constantFrom("2451545.5abc", "", "abc", " 2451545"),
        fc.double()
      )
    ),
    {
      numRuns: 200,
      examples: [
        ["Shi", 2451627],
        ["Chongzhen", "2424222"],
        ["Shi", NaN],
        ["Shi", Infinity]
      ]
    }
  );
});
