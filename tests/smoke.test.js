import { describe, expect, it } from "vitest";
import CalNewm from "../src/Cal/newmoon/index.mjs";

// 金标准快照（阶段 1）的前提：同一输入多次计算结果完全相同，且不受之前调用影响。
describe("legacy core is deterministic", () => {
  it("CalNewm returns identical results across repeated and interleaved calls", () => {
    const first = CalNewm("Shoushi", 1281, 1282);
    CalNewm("Dayan", 729, 730);
    const second = CalNewm("Shoushi", 1281, 1282);

    expect(first).toHaveLength(2);
    expect(second).toEqual(first);
  });
});
