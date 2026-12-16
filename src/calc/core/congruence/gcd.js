// @ts-check
// 最大公因數、最小公倍數（含分數的最小公倍數）。原 src/Cal/congruence/gcdlcm.mjs。
// 用 Decimal 計算，結果爲字符串。
import { big } from "../../../Cal/parameter/functions.mjs";

/** @typedef {import("decimal.js").default} Decimal */
/** @typedef {number | string | Decimal} NumberLike */

/**
 * 兩數的最大公因數、最小公倍數（輾轉相除）。
 * @param {NumberLike} aRaw
 * @param {NumberLike} bRaw
 * @returns {{ gcd: string, lcm: string }}
 */
export const GcdLcm = (aRaw, bRaw) => {
  const a = big(aRaw);
  const b = big(bRaw);
  let gcd = big.abs(a);
  let n = big.abs(b);
  let t = big(1);
  while (t.toNumber()) {
    t = big.mod(gcd, n);
    gcd = big(n);
    n = big(t);
  }
  return {
    gcd: gcd.toString(),
    lcm: big.div(big.mul(a, b), gcd).toString()
  };
};

/**
 * 一組數的最大公因數、最小公倍數。
 * @param {NumberLike[]} Input
 */
export const GcdLcmGroup = (Input) => {
  /** @type {NumberLike} */ let lcm = big(Input[0]);
  /** @type {NumberLike} */ let gcd = big(Input[0]);
  for (let k = 0; k < Input.length - 1; k++) {
    lcm = GcdLcm(lcm, big(Input[k + 1])).lcm;
    gcd = GcdLcm(gcd, big(Input[k + 1])).gcd;
  }
  const Print = big(gcd).eq(1)
    ? `互質\nlcm(${Input}) = ${lcm}`
    : `gcd(${Input}) = ${gcd}\n lcm(${Input}) = ${lcm}`;
  return { lcm, gcd, Print };
};

/**
 * 分數的最小公倍數：先通分，求各分子的最小公倍數，再與公分母約分。
 * @param {NumberLike[]} Input 分子、分母交替排列：[n₁, d₁, n₂, d₂, …]
 * @returns {{ lcmFracPrint: string, lcmResult: string }}
 */
export const FracLcm1 = (Input) => {
  /** @type {NumberLike[]} */
  const Numer = [];
  /** @type {NumberLike[]} */
  const Denom = [];
  for (let j = 0; j <= Input.length / 2 - 1; j++) {
    Numer.push(Input[2 * j]);
    Denom.push(Input[2 * j + 1]);
  }
  const InputPrint = Numer.map((n, j) => n + "/" + Denom[j]);
  // 公分母：各分母之積
  /** @type {NumberLike} */ let S = big(1);
  for (let k = 0; k < Denom.length; k++) {
    S = big.mul(S, Denom[k]).toString();
  }
  const NumerComm = Denom.map((d, k) =>
    big.mul(Numer[k], big.div(S, d)).toString()
  );
  let lcmNumer = NumerComm[0];
  for (let k = 0; k < Denom.length - 1; k++) {
    lcmNumer = GcdLcm(lcmNumer, NumerComm[k + 1]).lcm;
  }
  // 結果化簡
  const gcdResult = GcdLcm(lcmNumer, S).gcd;
  lcmNumer = big.div(lcmNumer, gcdResult).toString();
  S = big.div(S, gcdResult).toString();
  const lcmResult = big.div(lcmNumer, S).toString();
  const remainder = big.mod(lcmNumer, S);
  // Decimal 與字符串用「+」拼接（調用 valueOf），不要改成模板字符串
  const lcmFracPrint =
    "lcm(" +
    InputPrint +
    ") = " +
    big.floor(big.div(lcmNumer, S)) +
    (remainder.eq(0) ? "" : " + " + remainder + " / " + S);
  return { lcmFracPrint, lcmResult };
};
