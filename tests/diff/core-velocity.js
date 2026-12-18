// R56 只修正新引擎的 VSOP87A 速度。差分测试把旧版 vsop87XV 的速度换成新版的，
// 位置仍由旧版独立计算，以便逐位核对其余计算与输出。速度本身由 modern.test.js 对照 VSOP87 检验表。
// 用法（vi.mock 会被提升到文件顶部，只能在工厂函数里动态引入本文件）：
//   vi.mock("../../src/Cal/modern/vsop.mjs", async (importOriginal) =>
//     (await import("./core-velocity.js")).withCoreVelocity(await importOriginal()));
import { vsop87XV } from "../../src/calc/core/modern/vsop.js";

export const withCoreVelocity = (original) => ({
  ...original,
  vsop87XV(planet, jd) {
    const { X } = original.vsop87XV(planet, jd);
    const { V } = vsop87XV(planet, jd);
    return { X, V };
  }
});
