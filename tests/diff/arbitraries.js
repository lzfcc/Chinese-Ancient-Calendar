// 差分测试用的输入生成器。
// 新旧实现最容易出现差别的地方是分段边界：浮点运算顺序稍有不同，恰在边界上的值就会落进相邻的段。
// 纯随机的浮点数几乎碰不到边界，所以这里专门生成「边界本身、边界前后几个最小浮点间隔、边界的十进制近似」。
import fc from "fast-check";

const f64 = new Float64Array(1);
const i64 = new BigInt64Array(f64.buffer);

/** x 向上（steps > 0）或向下移动 |steps| 个最小浮点间隔 */
export const nudge = (x, steps) => {
  if (!Number.isFinite(x) || steps === 0) return x;
  if (x === 0) return steps * Number.MIN_VALUE;
  f64[0] = x;
  i64[0] += BigInt(x > 0 ? steps : -steps);
  return f64[0];
};

/**
 * 在给定值附近取值：原值；前后 1–3 个最小浮点间隔；或加减 k·10^-e（e 为 6–15），
 * 后者对应代码中 1e-9、1e-10 一类的微小偏移量。
 */
export const nearby = (arb) =>
  fc.oneof(
    arb,
    fc
      .tuple(arb, fc.integer({ min: -3, max: 3 }))
      .map(([x, steps]) => nudge(x, steps)),
    fc
      .tuple(
        arb,
        fc.integer({ min: -9, max: 9 }),
        fc.integer({ min: 6, max: 15 })
      )
      .map(([x, k, e]) => x + k * 10 ** -e)
  );

/** 单一分段制的格点 k/N（以及错开半辰 1/24 的格点），N 取自 denominators */
export const grid = (denominators) =>
  fc
    .tuple(
      fc.constantFrom(...denominators),
      fc.integer({ min: 0, max: 1 << 30 }),
      fc.boolean()
    )
    .map(([n, k, shifted]) => {
      const x = (k % (n + 1)) / n + (shifted ? 1 / 24 : 0);
      return x - Math.floor(x);
    });

/**
 * 由若干「每份 1/N」的整数倍相加、取 0–1 之间的小数部分得到的值，例如 a/12 + b/100 - 1/24。
 * 各种日内分段（十二辰、百刻、初正、刻下之分）的边界都在这类格点上。
 * @param {number[]} denominators
 */
export const lattice = (denominators) =>
  fc
    .tuple(
      ...denominators.map((n) =>
        fc.oneof(fc.constant(0), fc.integer({ min: -2, max: n }))
      )
    )
    .map((coefs) => {
      const sum = coefs.reduce((acc, k, i) => acc + k / denominators[i], 0);
      return sum - Math.floor(sum);
    });

/** 日内各种分段的边界（以日为单位，0–1） */
const DAY_DIVISIONS = [12, 24, 100, 96, 108, 120, 144, 288, 600, 1440, 6000];
export const dayBoundary = nearby(
  fc.oneof(grid(DAY_DIVISIONS), lattice(DAY_DIVISIONS))
);

/**
 * 0–1 之间的小数 ⇒ 小数点后的数字串（界面中「輸入小數點後的數字」的写法），取 1–17 位，
 * 所以既有边界的精确值（若为有限小数），也有边界两侧的近似值。
 */
export const fractionDigits = (fraction) =>
  fc
    .tuple(fraction, fc.integer({ min: 1, max: 17 }))
    .map(([f, d]) => f.toFixed(d).split(".")[1] ?? "0");
