// @ts-check
// 度數小數 ⇒ 古代分段名。原 src/Cal/time/decimal2clock.mjs 的 Deci2Stage。
import { TwelveList, FourList } from "../../../Cal/parameter/constants.mjs";
import { toFiniteNumber } from "../shared/errors.js";

/** 十二段制、三段制（以四分之一度爲單位：半弱、半、半彊）；三段 B 先加八分之一度，即四捨五入到四分之一 */
const TWELVE = 12;
const QUARTERS = 4;
const HALF_QUARTER = 0.125;

/**
 * 度數的小數部分 ⇒ 十二段（彊、少弱……）與三段（半弱、半、半彊）兩種寫法。
 * 末段歸入下一度：十二段的第 12 段、三段 B（四捨五入到四分之一）的第 4 段。
 * @param {number | string} DegRaw 度數，如 1.65
 * @returns {{ title: string, data: string }[]}
 */
export const Deci2Stage = (DegRaw) => {
  const Deci = toFiniteNumber(DegRaw);
  const Order = Math.trunc(Deci);
  const Frac = Deci - Order;
  const Twelve = Math.trunc(Frac * TWELVE);
  const Four = Math.trunc(Frac * QUARTERS);
  const FourB = Math.trunc((Frac + HALF_QUARTER) * QUARTERS);
  const Order12 = Twelve === TWELVE - 1 ? Order + 1 : Order;
  const Order4B = FourB === QUARTERS ? Order + 1 : Order;
  return [
    { title: "十二段", data: `${Order12} 度${TwelveList[Twelve]}` },
    { title: "三段A", data: `${Order} 度${FourList[Four]}` },
    { title: "三段B", data: `${Order4B} 度${FourList[FourB]}` }
  ];
};
