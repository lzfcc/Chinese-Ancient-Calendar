// @ts-check
// 大衍求一術：a·x ≡ 1 (mod b)，求乘率 x。原 src/Cal/congruence/qiuyi.mjs。
// 秦九韶《數書九章》：置奇數於右上、定母於右下，立天元一於左上；以右上除右下，所得商乘左上一，併入左下；
// 又以右下除右上……直到右上餘一。參考 https://zhuanlan.zhihu.com/p/272302805
import { big } from "../../../Cal/parameter/functions.mjs";

/** @typedef {import("decimal.js").default} Decimal */

/**
 * 大衍求一。
 * @param {number | string | Decimal} aRaw 奇數（衍數）
 * @param {number | string | Decimal} bRaw 定母
 * @returns {{ Print: string, SmallNumer: string, Result: string, Yong: string }}
 *   Result 乘率，Yong 用數（= 衍數 × 乘率），SmallNumer = (用數 − 1)/定母
 */
export const CongruenceModulo = (aRaw, bRaw) => {
  //   L1=1 | a奇數
  //   -----+-----
  //   L2=0 | b定母
  let a = big(aRaw);
  let b = big(bRaw);
  let sign = 1;
  if (a.lt(0)) {
    a = a.neg();
    sign = -1;
  }
  if (b.lt(0)) {
    b = b.neg();
  }
  if (a.gt(b)) {
    a = big.mod(a, b);
  }
  /** 大數除以小數的商（向下取整） */
  const quotient = () => big.floor(big.max(a, b).div(big.min(a, b)));
  const remainder = () => big.mod(big.max(a, b), big.min(a, b));
  let i = 0;
  /** @type {number | Decimal} */ let L1 = 1;
  /** @type {number | Decimal} */ let L2 = 0;
  // 偶數步在右上、奇數步在右下，直到該處餘 1
  while (i % 2 === 0 ? a.gt(1) : b.gt(1)) {
    if (i % 2 === 0) {
      L2 = big(L1).mul(quotient()).add(L2);
      b = remainder();
    } else {
      L1 = big(L2).mul(quotient()).add(L1);
      a = remainder();
    }
    i++;
  }
  let Result = big.mul(sign, L1);
  if (i % 2 === 1) {
    // 最後是右下先出現1的話，還要再算一步
    L1 = big(L2).mul(quotient()).add(L1);
    a = remainder();
    Result = big.sub(L1, L2).mul(sign);
  }
  if (!big.mul(aRaw, Result).mod(bRaw).eq(1)) {
    throw new Error("[大衍求一] 兩數不互質！");
  }
  const Yong = big.mul(aRaw, Result); // 乘率對乘衍數得泛用
  // Decimal 與字符串用「+」拼接（調用 valueOf），不要改成模板字符串
  const Print =
    aRaw +
    " × " +
    Result +
    " = " +
    Yong +
    " ≡ " +
    big.mod(Yong, bRaw) +
    " (mod " +
    bRaw +
    ")";
  const SmallNumer = big.sub(Yong, 1).div(bRaw).toNumber();
  return {
    Print,
    SmallNumer: SmallNumer.toString(),
    Result: Result.toString(),
    Yong: Yong.toString()
  };
};
