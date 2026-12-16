// @ts-check
// 連分數與漸進分數。原 src/Cal/congruence/continued-frac.mjs（分數）與 continued-frac1.mjs（小數）。
// 小數的連分數已改用 fraction.js（用戶要求，2026-12-16）；分數的連分數暫照原代碼，修正步驟中再統一。
import { big } from "../../../Cal/parameter/functions.mjs";
import { toFiniteNumber } from "../shared/input.js";
import { Fraction, decimalText, fromDecimal } from "../shared/fraction.js";

/** 連分數項數上限：十進制輸入有 n 位時至多約 2.4n 項，這裏只防意外 */
const MAX_TERMS = 1000;

/** @typedef {import("decimal.js").default} Decimal */

/**
 * 分數 a/b 的連分數與各漸進分數（輾轉相除，Decimal 計算）。參考 https://chaoli.club/index.php/2756/0
 * @param {number | string} a 分子
 * @param {number | string} b 分母
 */
export const ContinuedFrac = (a, b) => {
  let gcd = big.abs(a);
  let n = big.abs(b);
  /** @type {number | Decimal} */ let t = 1;
  /** @type {Decimal[]} */
  const z = [];
  /** @type {(Decimal | number)[]} */
  const p = [];
  /** @type {(Decimal | number)[]} */
  const q = [];
  let Result = "";
  // 漸進分數 pᵢ/qᵢ：pᵢ = zᵢ·pᵢ₋₁ + pᵢ₋₂，qᵢ = zᵢ·qᵢ₋₁ + qᵢ₋₂
  for (let i = 0; big(t).gt(0); i++) {
    t = big.mod(gcd, n);
    z[i] = big.floor(big.div(gcd, n));
    gcd = big(n);
    n = big(t);
    if (i === 0) {
      p[i] = big(z[i]);
      q[i] = 1;
    } else if (i === 1) {
      p[i] = big.mul(z[0], z[i]).add(1);
      q[i] = big(z[i]);
    } else {
      p[i] = big.mul(z[i], p[i - 1]).add(p[i - 2]);
      q[i] = big.mul(z[i], q[i - 1]).add(q[i - 2]);
    }
    // Decimal 與字符串用「+」拼接（調用 valueOf），不要改成模板字符串
    if (i === 0) Result = big(p[i]) + "\n";
    else Result = Result + "　(" + i + ") " + p[i] + "/" + q[i] + "\n";
  }
  const zPrint = a + "/" + b + " = [" + z + "]";
  return { z, zPrint, Result: "漸進分數：" + Result };
};

/**
 * 小數的連分數 [a₀; a₁, a₂, …] 與各漸進分數，以 fraction.js 精確計算。
 * a₀ = floor(x)，其後每次取倒數的整數部分；負數如 -3.25 = [-4; 1, 3]。
 * 原代碼用普通浮點數做分數運算，小數位數多時漸進分數出錯；負數按 −3 + 0.25 處理，結果也錯（suspected-bugs #70）。
 * @param {number | string} xRaw 十進制小數，如 "3.14159265358979"
 */
export const ContinuedFrac1 = (xRaw) => {
  toFiniteNumber(xRaw);
  const text = String(xRaw).trim();
  const x = fromDecimal(text);
  /** @type {string[]} 各項用整數字符串，大數不失真 */
  const ans = [];
  const steps = [];
  // 漸進分數 pᵢ/qᵢ：pᵢ = aᵢ·pᵢ₋₁ + pᵢ₋₂，qᵢ = aᵢ·qᵢ₋₁ + qᵢ₋₂（p₋₂ = 0、p₋₁ = 1，q₋₂ = 1、q₋₁ = 0）
  let [p0, p1] = [new Fraction(0), new Fraction(1)];
  let [q0, q1] = [new Fraction(1), new Fraction(0)];
  let rest = x;
  for (let i = 0; i < MAX_TERMS; i++) {
    const a = rest.floor();
    ans.push(a.toFraction());
    [p0, p1] = [p1, a.mul(p1).add(p0)];
    [q0, q1] = [q1, a.mul(q1).add(q0)];
    steps.push(
      i === 0
        ? decimalText(p1) + "\n"
        : "　(" + i + ") " + p1.toFraction() + "/" + q1.toFraction() + "\n"
    );
    const remainder = rest.sub(a);
    if (remainder.equals(0)) break;
    rest = remainder.inverse();
  }
  return {
    ansPrint: text + " = [" + ans + "]",
    ans,
    step: "漸進分數：" + steps.join("")
  };
};
