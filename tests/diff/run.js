// 差分测试运行器：同一输入同时交给旧实现（src/Cal）与新实现（src/calc/core），结果必须逐位相同。
// 结果用金标准的编码（serialize.js）比较，能分辨 NaN、-0、undefined、数组空位与键的顺序；抛错时比较错误名与信息。
// 输入由 fast-check 随机生成，另附金标准中该函数的全部用例。每次运行的随机种子不同，失败时 fast-check 会打印
// seed 与最小化后的反例；DIFF_SEED=<seed> 可重现，DIFF_RUNS=<次数> 可加大次数做深度检查。
import fc from "fast-check";
import { expect, it } from "vitest";
import { groups } from "../golden/cases.js";
import { encode, firstDiff } from "../golden/serialize.js";

const RUNS = Number(process.env.DIFF_RUNS) || 2000;
const SEED = process.env.DIFF_SEED ? Number(process.env.DIFF_SEED) : undefined;

const outcome = (fn, args) => {
  try {
    return { result: encode(fn(...structuredClone(args))) };
  } catch (error) {
    return { error: { name: error?.name, message: error?.message } };
  }
};

const preview = (value) => {
  const text = JSON.stringify(value);
  return text?.length > 200 ? `${text.slice(0, 200)}…` : text;
};

/**
 * 比较一组参数下两边的结果，不同时抛出带差异位置的错误。
 * allowRejection 为真时，新实现的输入校验拒绝（CalcInputError）视为超出定义域，不比较，返回 "rejected"。
 */
export const assertSame = (legacy, core, args, allowRejection = false) => {
  const actual = outcome(core, args);
  if (allowRejection && actual.error?.name === "CalcInputError") {
    return "rejected";
  }
  const expected = outcome(legacy, args);
  if (JSON.stringify(expected) === JSON.stringify(actual)) return "same";
  const d = firstDiff(expected, actual);
  throw new Error(
    `新旧实现不一致 @ ${d?.path}\n  参数: ${preview(args)}\n  旧: ${preview(d?.expected)}\n  新: ${preview(d?.actual)}`
  );
};

/** 金标准中调用某函数的全部参数 */
export const goldenArgs = (fnName) =>
  Object.values(groups)
    .flat()
    .filter((c) => c.fn === fnName)
    .map((c) => c.args);

/**
 * 为一个函数生成差分测试。金标准用例、examples 与随机输入都要求逐位相同，被新实现的输入校验拒绝的除外（跳过）；
 * 随机输入至少要有一成通过校验，否则说明校验过严或生成器失效。
 * @param {string} name 函数名（同时用于从金标准中取固定样例）
 * @param {Function} legacy 旧实现
 * @param {Function} core 新实现
 * @param {import("fast-check").Arbitrary<unknown[]>} args 参数元组的生成器
 * @param {{ numRuns?: number, examples?: unknown[][] }} [options] numRuns 随机输入的次数（默认 2000 或 DIFF_RUNS），examples 为额外的固定样例
 */
export function diffTest(name, legacy, core, args, options = {}) {
  it(
    `${name}：新旧实现逐位相同`,
    () => {
      const examples = [...goldenArgs(name), ...(options.examples ?? [])];
      // 金标准中的不合法输入由快照锁定新实现的拒绝行为，这里同样跳过
      for (const example of examples) assertSame(legacy, core, example, true);
      const counts = { same: 0, rejected: 0 };
      fc.assert(
        fc.property(args, (sample) => {
          counts[assertSame(legacy, core, sample, true)]++;
        }),
        { numRuns: options.numRuns ?? RUNS, seed: SEED }
      );
      expect(
        counts.same,
        `通过校验的随机输入太少（${counts.same} 通过、${counts.rejected} 被拒绝）`
      ).toBeGreaterThanOrEqual((counts.same + counts.rejected) / 10);
      // 深度运行（DIFF_RUNS 很大）时按次数放宽超时
    },
    Math.max(60000, RUNS)
  );
}
