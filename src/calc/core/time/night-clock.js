// @ts-check
// 夜中時刻 ⇒ 更點、夜籌。原 src/Cal/time/decimal2clock.mjs 的 BindNightClock。
// 用精確的分數運算：時刻、日出直接由小數點後的數字化爲分數，昏明刻數由十進制寫法化爲分數，
// 恰在更、籌分界上的時刻歸入後一段。
import { StemList, QuarList } from "../../../Cal/parameter/constants.mjs";
import { CalcInputError } from "../shared/errors.js";
import {
  checkRange,
  toFiniteNumber,
  toFractionDigits
} from "../shared/input.js";
import {
  Fraction,
  floorInt,
  fromDecimal,
  fromFractionDigits,
  toFixed
} from "../shared/fraction.js";

const GengList = "初二三四五";
/** 一夜五更，一更五籌（點） */
const GENG = 5;
const CHOU = 5;
/** 一日百刻 */
const DAY_KE = 100;
/** 內中更點每更減二刻（0.02 日） */
const INNER_GENG_CUT = new Fraction(2, 100);
/** 攢點在日出前十刻（0.1 日）；內中更點止於次日明前十刻（1 − 0.1 日） */
const ZAN_BEFORE_RISE = new Fraction(1, 10);
const INNER_END_AFTER_DAWN = new Fraction(9, 10);

/**
 * x 在 [0, width)、[width, 2·width) … 共 count 段中的第幾段（0 起），不在其中爲 -1。
 * @param {Fraction} x
 * @param {Fraction} width 正數
 * @param {number} count
 */
const slotOf = (x, width, count) =>
  x.gte(0) && x.lt(width.mul(count)) ? floorInt(x.div(width)) : -1;

/**
 * 夜中時刻 ⇒ 唐制夜籌、宋以後更點、宋以後內中更點。夜自昏至明，分五更，每更五籌（點）。
 * @param {string | number} DeciRaw 時刻：小數點後的數字，如 "8" 表示 0.8 日
 * @param {string | number} Rise 日出：小數點後的數字
 * @param {string | number} LightRange 昏明距日出入的刻數（1 刻 = 0.01 日），如 2.5
 * @returns {{ title: string, data: string }[]}
 */
export const BindNightClock = (DeciRaw, Rise, LightRange) => {
  const Time = fromFractionDigits(toFractionDigits(DeciRaw));
  const RiseDeci = fromFractionDigits(toFractionDigits(Rise));
  checkRange(toFiniteNumber(LightRange), 0, DAY_KE);
  const Light = fromDecimal(String(LightRange)).div(DAY_KE);
  const Dawn = RiseDeci.sub(Light);
  const Dusk = new Fraction(1).sub(RiseDeci).add(Light);
  const Night = RiseDeci.sub(Light).mul(2);
  // 夜長須能分五更，且內中每更減二刻後仍有長度：十刻 < 夜長 < 一日
  if (!(Night.gt(INNER_GENG_CUT.mul(GENG)) && Night.lt(1))) {
    throw new CalcInputError("noNight");
  }
  if (Time.gt(Dawn) && Time.lt(Dusk)) throw new CalcInputError("notNight");
  // 自昏起算的時長。恰在「明」時（Time = Dawn）爲負數，見下（R49-8）
  const Deci = (Time.lt(Dawn) ? Time.add(1) : Time).sub(Dusk);

  const GengRange = Night.div(GENG);
  const ChouRange = Night.div(GENG * CHOU);
  const Geng = Math.max(slotOf(Deci, GengRange, GENG), 0);
  const Chou = Deci.lt(0)
    ? 0
    : slotOf(Deci.mod(GengRange), ChouRange, CHOU) + 1;
  const Tang =
    Chou === 1
      ? StemList[Geng + 1] + "辰刻"
      : StemList[Geng + 1] + "夜" + QuarList[Chou - 1] + "籌";
  // 恰在「明」時找不到所在籌（Chou 爲 0），唐制、宋制都不顯示（R49-8）
  const Print =
    Chou > 0
      ? [
          { title: "唐", data: Tang },
          {
            title: "宋以後",
            data: GengList[Geng] + "更" + QuarList[Chou] + "點"
          }
        ]
      : [];

  // 內中：每更減二刻，止於次日明前十刻；之後計「攢點後」若干刻（自日出前十刻起）
  let Print3 = "";
  if (Deci.gte(0) && Deci.add(Dusk).lt(INNER_END_AFTER_DAWN.add(Dawn))) {
    const GengRange3 = GengRange.sub(INNER_GENG_CUT);
    const Geng3 = Math.max(slotOf(Deci, GengRange3, GENG), 0);
    const Chou3 = slotOf(Deci.mod(GengRange3), ChouRange, CHOU) + 1;
    Print3 = GengList[Geng3] + "更" + QuarList[Chou3] + "點";
  } else {
    const KeAfterZan = Time.sub(RiseDeci.sub(ZAN_BEFORE_RISE)).mul(DAY_KE);
    // 明前十刻至日出前十刻之間得負數，不顯示（R49-8）
    if (KeAfterZan.gte(0)) Print3 = "攢點後" + toFixed(KeAfterZan, 2) + "刻";
  }
  if (Print3) Print.push({ title: "宋以後內中", data: Print3 });
  return Print;
};
