// @ts-check
// 大衍求一術：a·x ≡ 1 (mod b)，求乘率 x。原 src/Cal/congruence/qiuyi.mjs。
// 秦九韶《數書九章》：置奇數於右上、定母於右下，立天元一於左上；以右上除右下，所得商乘左上一，併入左下；
// 又以右下除右上……直到右上餘一。這與擴展輾轉相除求模逆元相同，乘率取 1 至定母之間的值。
// 參考 https://zhuanlan.zhihu.com/p/272302805 。以 fraction.js 精確計算。
import { CalcInputError } from "../shared/errors.js";
import { modInverse, toBigInteger } from "../shared/number-theory.js";

/**
 * 大衍求一。
 * @param {number | string} aRaw 奇數（衍數），整數
 * @param {number | string} bRaw 定母，大於 1 的整數
 * @returns {{ Print: string, SmallNumer: string, Result: string, Yong: string }}
 *   Result 乘率（1 ≤ 乘率 < 定母），Yong 用數（= 衍數 × 乘率），SmallNumer = (用數 − 1)/定母
 */
export const CongruenceModulo = (aRaw, bRaw) => {
  const a = toBigInteger(aRaw);
  const b = toBigInteger(bRaw);
  if (b.compare(2) < 0) {
    throw new CalcInputError("outOfRange", {
      value: String(bRaw),
      min: 2,
      max: "∞"
    });
  }
  const x = modInverse(a, b);
  if (!x) {
    throw new CalcInputError("notCoprime", {
      a: String(aRaw),
      b: String(bRaw)
    });
  }
  const Yong = a.mul(x);
  const Print =
    a.toFraction() +
    " × " +
    x.toFraction() +
    " = " +
    Yong.toFraction() +
    " ≡ 1 (mod " +
    b.toFraction() +
    ")";
  return {
    Print,
    SmallNumer: Yong.sub(1).div(b).toFraction(),
    Result: x.toFraction(),
    Yong: Yong.toFraction()
  };
};
