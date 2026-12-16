// @ts-check
// 推演紀上元、入元年。原 src/Cal/congruence/origin.mjs 的 OriginModulo、OriginModulo2。
// 出處：汪曉勤《數書九章大衍類算題的若干註記》，《浙江師大學報》1997(2)；王翼勛《秦九韶演紀積年法初探》，《自然科學史研究》1997(1)；
// 曲安京《唐宋曆法演紀上元實例及算法分析》，《自然科學史研究》1991(4)。
// 兩者都歸結爲關於積年 N 的一次同餘式組，以 fraction.js 精確求最小解（原代碼中途截斷取整，條件不滿足時
// 給出錯誤的年數；OriginModulo 還把天正閏餘當字符串拼接，suspected-bugs #71）。
import { CalcInputError } from "../shared/errors.js";
import { Fraction, denominator } from "../shared/fraction.js";
import {
  combineCongruences,
  mod,
  solveLinearCongruence,
  toBigInteger,
  toPositiveInteger,
  toRational
} from "../shared/number-theory.js";
import { qinDecompose } from "./indeterminate.js";

/**
 * 「干支序數+小餘/分母」⇒ 距甲子的日數（干支序數從 1 起，故減 1），如 "34+3/4" ⇒ 33.75。也可只寫干支序數。
 * @param {unknown} raw
 */
export const parseSexagenaryDay = (raw) => {
  const match = /^\s*(\d+)\s*(?:[+\s]\s*(\d+)\s*\/\s*(\d+))?\s*$/.exec(
    String(raw)
  );
  if (
    !match ||
    Number(match[1]) < 1 ||
    (match[3] !== undefined && /^0+$/.test(match[3]))
  ) {
    throw new CalcInputError("mixedFraction", { value: String(raw) });
  }
  const day = toBigInteger(match[1]).sub(1);
  return match[2] === undefined
    ? day
    : day.add(toBigInteger(match[2]).div(toBigInteger(match[3])));
};

/**
 * 解 Σ「a·N ≡ c (mod m)」，得最小的正整數 N 與週期；無解時拋 noSolution。各量須爲整數。
 * @param {[Fraction, Fraction, Fraction][]} conditions [a, c, m]
 */
const solveYears = (conditions) => {
  const congruences = conditions.map(([a, c, m]) => {
    const s = solveLinearCongruence(a, c, m);
    if (!s) throw new CalcInputError("noSolution");
    return { r: s.r, m: s.period };
  });
  const solution = combineCongruences(congruences);
  if (!solution) throw new CalcInputError("noSolution");
  return {
    N: solution.r.equals(0) ? solution.m : solution.r,
    period: solution.m
  };
};

/**
 * 換成以 1/unit 日爲單位的整數；不是整數時說明分母與日法不合。
 * @param {Fraction} days
 * @param {Fraction} unit
 * @param {unknown} raw
 */
const inUnits = (days, unit, raw) => {
  const x = days.mul(unit);
  if (!x.equals(x.floor())) {
    throw new CalcInputError("denominatorMismatch", {
      value: String(raw),
      denom: unit.toFraction()
    });
  }
  return x;
};

/**
 * 四分、魏晉南北朝曆推算入元年：積年 N 使冬至距甲子 OriginConst 日、天正經朔距甲子 FirstConst 日。
 * 以 X = N × 歲實：X ≡ 冬至 (mod 60)，且 X 除以朔策的餘數（閏餘）≡ 冬至 − 經朔 (mod 60)，
 * 閏餘小於朔策，故即等於 (冬至 − 經朔) mod 60。
 * @param {number | string} SolarFracRaw 歲實小分
 * @param {number | string} SolarDenomRaw 歲實分母
 * @param {number | string} LunarFracRaw 朔實小分
 * @param {number | string} DenomRaw 日法
 * @param {string} OriginConstRaw 冬至，「干支序數+小餘/分母」如 "34+3/4"
 * @param {string} FirstConstRaw 天正經朔，如 "11+410/940"
 */
export const OriginModulo2 = (
  SolarFracRaw,
  SolarDenomRaw,
  LunarFracRaw,
  DenomRaw,
  OriginConstRaw,
  FirstConstRaw
) => {
  const solar = toRational(SolarFracRaw)
    .div(toPositiveInteger(SolarDenomRaw))
    .add(365);
  const lunar = toRational(LunarFracRaw)
    .div(toPositiveInteger(DenomRaw))
    .add(29);
  if (lunar.compare(0) <= 0 || lunar.compare(60) >= 0) {
    throw new CalcInputError("outOfRange", {
      value: lunar.toFraction(),
      min: 0,
      max: 60
    });
  }
  const origin = parseSexagenaryDay(OriginConstRaw);
  const first = parseSexagenaryDay(FirstConstRaw);
  const leap = mod(origin.sub(first), new Fraction(60));
  if (leap.compare(lunar) >= 0) throw new CalcInputError("noSolution");
  // 換成整數單位：各分母的最小公倍數
  const unit = [solar, lunar, origin, leap].reduce(
    (u, x) => u.lcm(denominator(x)),
    new Fraction(1)
  );
  const s = solar.mul(unit);
  const { N } = solveYears([
    [s, origin.mul(unit), unit.mul(60)],
    [s, leap.mul(unit), lunar.mul(unit)]
  ]);
  return "入元 " + N.toFraction() + " 年（算外）";
};

/**
 * 秦九韶演紀積年法：由日法、斗分與實測的冬至、天正閏餘求上元積年。
 * 朔餘由何承天彊弱率（26/49、9/17）調日法求得。積年 N 爲 60 的倍數，且
 * N × 歲實 ≡ 冬至 (mod 60 日)、N × 歲實 ≡ 閏餘 (mod 朔策)；取最小者，寫成「元率 × 元數 + 入元歲」。
 * @param {number | string} DenomRaw 日法
 * @param {number | string} SolarFracRaw 斗分（歲實小分）
 * @param {string} OriginConstRaw 實測冬至，「干支序數+小餘/日法」如 "12+7540/16900"（開禧氣定骨）
 * @param {string} FirstConstRaw 實測天正閏餘，寫法同上（開禧閏泛骨）
 */
export const OriginModulo = (
  DenomRaw,
  SolarFracRaw,
  OriginConstRaw,
  FirstConstRaw
) => {
  const Denom = toPositiveInteger(DenomRaw);
  const SolarFrac = toBigInteger(SolarFracRaw);
  if (SolarFrac.compare(0) < 0 || SolarFrac.compare(Denom) >= 0) {
    throw new CalcInputError("outOfRange", {
      value: String(SolarFracRaw),
      min: 0,
      max: Denom.sub(1).toFraction()
    });
  }
  const OriginConst = inUnits(
    parseSexagenaryDay(OriginConstRaw),
    Denom,
    OriginConstRaw
  );
  const FirstConst = inUnits(
    parseSexagenaryDay(FirstConstRaw),
    Denom,
    FirstConstRaw
  );
  const LunarFrac = qinDecompose(
    new Fraction(49),
    new Fraction(17),
    Denom
  ).LunarFrac;
  const SolarNumer = Denom.mul(365).add(SolarFrac);
  const LunarNumer = Denom.mul(29).add(LunarFrac);
  const { N: Origin } = solveYears([
    [new Fraction(1), new Fraction(0), new Fraction(60)],
    [SolarNumer, OriginConst, Denom.mul(60)],
    [SolarNumer, FirstConst, LunarNumer]
  ]);
  const gcd = SolarFrac.gcd(Denom).gcd(OriginConst); // 斗分、日法與冬至的公因數：等數
  const BuRange = Denom.div(gcd); // 蔀率
  const YuanRange = BuRange.mul(60); // 元率
  const YuanYear = Origin.mod(YuanRange); // 入元歲
  const YuanAccum = Origin.sub(YuanYear).div(YuanRange); // 元數
  const t = (/** @type {Fraction} */ x) => x.toFraction();
  const OriginPrint =
    "演紀上元距今 " +
    t(Origin) +
    " 年 = 元率 " +
    t(YuanRange) +
    " × 元數 " +
    t(YuanAccum) +
    " + 入元歲 " +
    t(YuanYear) +
    "。\n等數 " +
    t(gcd) +
    "，蔀率 " +
    t(BuRange);
  return { Origin: t(Origin), OriginPrint };
};
