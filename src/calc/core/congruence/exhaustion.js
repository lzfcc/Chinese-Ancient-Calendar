// @ts-check
// 暴力搜索日法、上元積年、轉終等常數。原 src/Cal/congruence/exhaustion.mjs。
// 精確計算：各量換成整數單位後比較，不經浮點數（原代碼以浮點數取餘，積年上億時誤差可達 1e-5 日）。
// 一億次的循環用普通 number 做整數運算（先檢查不超出安全整數範圍），逐年累加餘數，不做乘法與取餘。
import { CalcInputError } from "../shared/errors.js";
import {
  Fraction,
  denominator,
  fromDecimal,
  fromFractionDigits,
  toFixed
} from "../shared/fraction.js";
import { toFractionDigits } from "../shared/input.js";
import {
  modInverse,
  toPositiveInteger,
  toRational
} from "../shared/number-theory.js";

/** 搜索日法的範圍 [500, 40000) */
const DENOM_MIN = 500;
const DENOM_MAX = 40000;
/** 搜索上元積年的範圍 [1e5, 1e8) */
const YEARS_MIN = 100000;
const YEARS_MAX = 100000000;
/** 搜索轉終分子增量的次數 */
const CONST_STEPS = 20000;
/** 上元積年至多列出的個數（條件寬時符合的年份可達上千萬個） */
export const MAX_YEARS_LISTED = 1000;

/** 下限不大於上限 */
const bounds = (
  /** @type {unknown} */ lowerRaw,
  /** @type {unknown} */ upperRaw
) => {
  const lower = toRational(lowerRaw);
  const upper = toRational(upperRaw);
  if (lower.compare(upper) > 0) {
    throw new CalcInputError("lowerAboveUpper", {
      lower: String(lowerRaw),
      upper: String(upperRaw)
    });
  }
  return { lower, upper };
};

const toNumber = (/** @type {Fraction} */ x) => Number(x.valueOf());

/**
 * 在朔策小數部分介於 lower 與 upper 之間的日法中，找能被 End 整除的（以何承天彊弱率 26/49、9/17 調日法求朔餘）。
 * @param {number | string} lowerRaw 朔策小數部分下限
 * @param {number | string} upperRaw 上限
 * @param {number | string} EndRaw 日法末位：1、10、100 或 1000
 * @returns {string} 「朔餘/日法, 」相連
 */
export const ExhauDenom = (lowerRaw, upperRaw, EndRaw) => {
  const End = Number(String(EndRaw).trim());
  if (![1, 10, 100, 1000].includes(End)) throw new CalcInputError("endChoices");
  const { lower, upper } = bounds(lowerRaw, upperRaw);
  // 日法 i = 49x + 17y（0 ≤ y < 49），朔餘 = 26x + 9y；y ≡ i × (17 對 49 的乘率) (mod 49)
  const inverse = toNumber(
    /** @type {Fraction} */ (modInverse(new Fraction(17), new Fraction(49)))
  );
  let Denom = "";
  for (let i = Math.ceil(DENOM_MIN / End) * End; i < DENOM_MAX; i += End) {
    const y = (i * inverse) % 49;
    const x = (i - 17 * y) / 49;
    if (x < 0) continue;
    const LunarFrac = 26 * x + 9 * y;
    const Lunar = new Fraction(LunarFrac, i);
    if (Lunar.compare(lower) > 0 && Lunar.compare(upper) < 0) {
      Denom += LunarFrac + "/" + i + ", ";
    }
  }
  return Denom;
};

/**
 * 在積年 [1e5, 1e8) 中找冬至大餘、天正經朔大餘都落在給定範圍（開區間）內的年份（如會天曆 1256 年中冬至癸丑卯正初刻）。
 * 歲實小餘由小數按日法四捨五入爲整數斗分。
 * @param {number | string} SolarRaw 歲實小數點後的數字
 * @param {number | string} LunarNumerRaw 朔餘
 * @param {number | string} DenomRaw 日法
 * @param {number | string} OriginLowerRaw 冬至大餘下限
 * @param {number | string} OriginUpperRaw 上限
 * @param {number | string} FirstLowerRaw 經朔大餘下限
 * @param {number | string} FirstUpperRaw 上限
 */
export const ExhauOrigin = (
  SolarRaw,
  LunarNumerRaw,
  DenomRaw,
  OriginLowerRaw,
  OriginUpperRaw,
  FirstLowerRaw,
  FirstUpperRaw
) => {
  const Denom = toPositiveInteger(DenomRaw);
  const SolarNumer = fromFractionDigits(toFractionDigits(SolarRaw))
    .mul(Denom)
    .round();
  const solar = SolarNumer.div(Denom).add(365);
  const lunar = toRational(LunarNumerRaw).div(Denom).add(29);
  if (lunar.compare(0) <= 0) {
    throw new CalcInputError("notPositive", { value: String(LunarNumerRaw) });
  }
  const origin = bounds(OriginLowerRaw, OriginUpperRaw);
  const first = bounds(FirstLowerRaw, FirstUpperRaw);
  // 以 1/unit 日爲單位：歲實 S、朔策 L、60 日 M 都是整數
  const unit = denominator(solar).lcm(denominator(lunar));
  const M = unit.mul(60);
  const S = solar.mul(unit);
  const L = lunar.mul(unit);
  // 循環中的中間量（r60 + stepM < 2M，rL + stepL < 2L，r60 − rL > −L）都不超過 4M + S + 2L；朔策可遠大於 60 日
  if (!Number.isSafeInteger(toNumber(M.mul(4).add(S).add(L.mul(2))))) {
    throw new CalcInputError("tooManyDigits", {
      value: String(DenomRaw),
      max: 12
    });
  }
  // 整數 r 落在 (lower·unit, upper·unit) 內 ⇔ floor(lower·unit) < r < ceil(upper·unit)；夾到 [-1, M] 以免超出安全整數
  const clamp = (/** @type {Fraction} */ x) =>
    toNumber(x.compare(-1) < 0 ? new Fraction(-1) : x.compare(M) > 0 ? M : x);
  const range = (/** @type {{ lower: Fraction, upper: Fraction }} */ b) => [
    clamp(b.lower.mul(unit).floor()),
    clamp(b.upper.mul(unit).ceil())
  ];
  const [oLow, oHigh] = range(origin);
  const [fLow, fHigh] = range(first);
  const m = toNumber(M);
  const l = toNumber(L);
  const stepM = toNumber(S.mod(M));
  const stepL = toNumber(S.mod(L));
  // 冬至距甲子 r60 = i·S mod M，閏餘 rL = i·S mod L，經朔距甲子 = (r60 − rL) mod M
  let r60 = toNumber(S.mul(YEARS_MIN).mod(M));
  let rL = toNumber(S.mul(YEARS_MIN).mod(L));
  /** @type {number[]} */
  const years = [];
  for (let i = YEARS_MIN; i < YEARS_MAX; i++) {
    if (r60 > oLow && r60 < oHigh) {
      // 朔策可大於 60 日，r60 − rL 可小於 −m，須完整取模
      let firstAccum = (r60 - rL) % m;
      if (firstAccum < 0) firstAccum += m;
      if (firstAccum > fLow && firstAccum < fHigh) {
        years.push(i);
        if (years.length >= MAX_YEARS_LISTED) break;
      }
    }
    r60 += stepM;
    if (r60 >= m) r60 -= m;
    rL += stepL;
    if (rL >= l) rL -= l;
  }
  if (years.length === 0) return "沒有符合條件的上元";
  const more =
    years.length >= MAX_YEARS_LISTED
      ? "……（符合的年份太多，只列出前 " + MAX_YEARS_LISTED + " 個）"
      : "";
  return (
    "該年積年 " +
    years.join(", ") +
    ", " +
    more +
    "歲實 365+" +
    SolarNumer.toFraction() +
    "/" +
    Denom.toFraction()
  );
};

/**
 * 已知積年，在參考值附近搜索轉終（近點月）等常數：分子從參考值起每次加 step，入轉日落在 (lower, upper) 內者列出。
 * @param {number | string} SolarNumerRaw 歲實小分
 * @param {number | string} DenomRaw 日法
 * @param {number | string} yearRaw 積年
 * @param {number | string} xRaw 參考值（正數，如 27.21222）
 * @param {number | string} RangeRaw 參考值前後的範圍
 * @param {number | string} lowerRaw 入轉日下限
 * @param {number | string} upperRaw 上限
 * @param {number | string} stepRaw 分子增量，正數
 */
export const ExhauConst = (
  SolarNumerRaw,
  DenomRaw,
  yearRaw,
  xRaw,
  RangeRaw,
  lowerRaw,
  upperRaw,
  stepRaw
) => {
  const Denom = toPositiveInteger(DenomRaw);
  const year = toPositiveInteger(yearRaw);
  const SolsAccum = toRational(SolarNumerRaw).div(Denom).add(365).mul(year);
  const x = toRational(xRaw);
  if (x.compare(0) <= 0)
    throw new CalcInputError("notPositive", { value: String(xRaw) });
  const Range = toRational(RangeRaw);
  const step = toRational(stepRaw);
  if (step.compare(0) <= 0) {
    throw new CalcInputError("notPositive", { value: String(stepRaw) });
  }
  const { lower, upper } = bounds(lowerRaw, upperRaw);
  const Int = x.floor();
  const FracInt = x.sub(Int).mul(Denom).floor();
  const [low, high] = [x.sub(Range), x.add(Range)];
  const t = Int.toFraction();
  let result = "";
  for (let i = 1; i <= CONST_STEPS; i++) {
    const numer = FracInt.add(step.mul(i));
    const Anoma = numer.div(Denom).add(Int);
    if (Anoma.compare(low) <= 0 || Anoma.compare(high) >= 0) continue;
    const c = SolsAccum.mod(Anoma);
    if (c.compare(lower) > 0 && c.compare(upper) < 0) {
      const numerText = toFixed(numer, 4);
      result +=
        t +
        "+" +
        numerText +
        "/" +
        Denom.toFraction() +
        " ≈ " +
        toFixed(fromDecimal(numerText).div(Denom).add(Int), 8) +
        " 入日" +
        toFixed(c, 4) +
        "\n";
    }
  }
  if (result === "") return "沒有符合條件的參數";
  return "冬至積日" + toFixed(SolsAccum, 4) + "\n" + result;
};
