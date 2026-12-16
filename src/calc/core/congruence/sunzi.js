// @ts-check
// 大衍總數術（孫子定理，秦九韶元數化定母）：x ≡ r₁ (mod m₁), x ≡ r₂ (mod m₂), …。原 src/Cal/congruence/origin.mjs 的 Sunzi。
// 出處：張述信、張志尚《一次同余式組的程序求解》，《吉林工程技術師範學院學報》2006；
// 沈康身《數書九章大衍類算題中的數論命題》，《杭州大學學報》1986。
// 化定母仍用把「奇」當作第一個數的舊解釋；《秦九韶“历家虽用, 用而不知”解》有正確的解釋（作者原註）。
import { big } from "../../../Cal/parameter/functions.mjs";
import { Deci2Int } from "../../../Cal/equation/math.mjs";
import { GcdLcm } from "./gcd.js";
import { CongruenceModulo } from "./qiuyi.js";

/**
 * 兩組數去掉順序後是否相同。
 * @param {number[]} a
 * @param {number[]} b
 */
const sameMembers = (a, b) => {
  if (a.length !== b.length) return false;
  const x = [...a].sort((p, q) => p - q);
  const y = [...b].sort((p, q) => p - q);
  return x.every((v, i) => v === y[i]);
};

/**
 * 元數化爲兩兩互質的定母：對每一對，先約去公因數，再把剩下的公因數移到前一個上。
 * @param {number[]} Yuan 元數
 */
const toDingmu = (Yuan) => {
  const Ding = Yuan.slice();
  for (let round = 0; round < Yuan.length; round++) {
    for (let k = Yuan.length - 1 - round; k >= 1; k--) {
      for (let j = k - 1; j >= 0; j--) {
        let gcd = GcdLcm(Ding[k], Ding[j]).gcd;
        Ding[j] = big.div(Ding[j], gcd).toNumber();
        gcd = GcdLcm(Ding[k], Ding[j]).gcd;
        while (big(gcd).gt(1)) {
          Ding[j] = big.mul(Ding[j], gcd).toNumber();
          Ding[k] = big.div(Ding[k], gcd).toNumber();
          gcd = GcdLcm(Ding[k], Ding[j]).gcd;
        }
      }
    }
  }
  return Ding;
};

/**
 * 大衍總數術。輸入「餘數,元數;餘數,元數;…」，可有小數（先按最多的小數位數放大成整數）。
 * @param {string} InputRaw
 * @returns {{ S: string, Print: string, DingPrint: string, x: string }} S 衍母（元數的最小公倍數），x 最小非負解
 */
export const Sunzi = (InputRaw) => {
  const { Int: Input, Portion } = Deci2Int(InputRaw);
  const i = Input.length;
  if (i % 2 === 1) {
    throw new Error(
      "[大衍總數] 參數數量應爲偶數！" + Input[0] + ", " + Input[1]
    );
  }
  // 從輸入中拆分出元數、餘數
  /** @type {number[]} */
  const Yuan = [];
  /** @type {number[]} */
  const rRaw = [];
  for (let j = 0; j <= i / 2 - 1; j++) {
    Yuan.push(Input[2 * j + 1]);
    rRaw.push(Input[2 * j]);
  }
  // 原代碼用默認的 sort（按字符串排序），報告的重複值是字符串順序中的第一個
  const check = Yuan.slice().sort();
  for (let ci = 0; ci < check.length; ci++) {
    if (check[ci] === check[ci + 1]) {
      throw new Error("[大衍總數] 元數 " + check[ci] + " 有重複，無解！");
    }
  }
  const DingRaw = toDingmu(Yuan);
  // 把定母爲 1 的全部捨去，不影響結果
  const Ding = [];
  const r = [];
  for (let j = 0; j <= i / 2 - 1; j++) {
    if (DingRaw[j] > 1) {
      Ding.push(DingRaw[j]);
      r.push(rRaw[j]);
    }
  }
  // 有解的充要條件：任兩個元數的最大公因數整除相應兩餘數之差。須用約化前的元數檢查：
  // 定母已兩兩互質，在定母上檢查永遠成立（suspected-bugs #28）
  for (let a = 0; a < Yuan.length; a++) {
    for (let b = a + 1; b < Yuan.length; b++) {
      const gcd = Number(GcdLcm(Yuan[a], Yuan[b]).gcd);
      if ((rRaw[a] - rRaw[b]) % gcd !== 0) {
        throw new Error(
          "【大衍總數｜元數】" +
            Yuan[a] +
            "," +
            Yuan[b] +
            "不滿足 (a,b)|c，無解！"
        );
      }
    }
  }
  // 定母相乘爲衍母；衍數 = 衍母 / 定母；大衍求一得用數；用數乘餘數併之，滿衍母去之
  let product = big(1);
  for (let k = 0; k < Ding.length; k++) {
    product = product.mul(Ding[k]);
  }
  const Yanmu = product.toString();
  let sum = big(0);
  for (let k = 0; k < Ding.length; k++) {
    const Yan = big.div(Yanmu, Ding[k]);
    const Yong = CongruenceModulo(Yan, Ding[k]).Yong; // 大衍求一可以檢查是否互質
    sum = sum.add(big.mul(Yong, r[k]));
  }
  const x = big.mod(sum, Yanmu).div(Portion).toString();
  const S = big.div(Yanmu, Portion).toString();
  const Print = `x = ${x} + ${S}n (n = 0, 1, 2 ...)`;
  const DingPrint = sameMembers(Yuan, DingRaw)
    ? "定母 = 元數"
    : "定母 " + DingRaw;
  return { S, Print, DingPrint, x };
};
