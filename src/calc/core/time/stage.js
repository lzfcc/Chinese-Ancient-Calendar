// @ts-check
// 度數小數 ⇒ 古代分段名。原 src/Cal/time/decimal2clock.mjs 的 Deci2Stage。
// 按輸入的十進制寫法精確計算（如 1.75 恰爲「太」的起點），不受浮點誤差影響。
import { TwelveList, FourList } from "../../../Cal/parameter/constants.mjs";
import { checkNonNegative, toFiniteNumber } from "../shared/input.js";
import { Fraction, floorInt, frac, fromDecimal } from "../shared/fraction.js";

/** 十二段制、三段制（以四分之一度爲單位：半弱、半、半彊）；三段 B 先加八分之一度，即四捨五入到四分之一 */
const TWELVE = 12;
const QUARTERS = 4;
const HALF_QUARTER = new Fraction(1, 8);

/**
 * 度數 ⇒ 十二段（彊、少弱……）與三段（半弱、半、半彊）兩種寫法。
 * 末段歸入下一度：十二段的第 12 段、三段 B（四捨五入到四分之一）的第 4 段。
 * @param {number | string} DegRaw 度數（≥ 0），如 1.65
 * @returns {{ title: string, data: string }[]}
 */
export const Deci2Stage = (DegRaw) => {
  checkNonNegative(toFiniteNumber(DegRaw));
  const deg = fromDecimal(String(DegRaw));
  // 度數保持分數（大於 2^53 時轉成 number 會失真），只有段的下標轉成 number
  const Order = deg.floor();
  const Frac = frac(deg);
  const Twelve = floorInt(Frac.mul(TWELVE));
  const Four = floorInt(Frac.mul(QUARTERS));
  const FourB = floorInt(Frac.add(HALF_QUARTER).mul(QUARTERS));
  const Order12 = Twelve === TWELVE - 1 ? Order.add(1) : Order;
  const Order4B = FourB === QUARTERS ? Order.add(1) : Order;
  return [
    {
      title: "十二段",
      data: `${Order12.toFraction()} 度${TwelveList[Twelve]}`
    },
    { title: "三段A", data: `${Order.toFraction()} 度${FourList[Four]}` },
    { title: "三段B", data: `${Order4B.toFraction()} 度${FourList[FourB]}` }
  ];
};
