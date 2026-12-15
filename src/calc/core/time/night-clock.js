// @ts-check
// 夜中時刻 ⇒ 更點、夜籌。原 src/Cal/time/decimal2clock.mjs 的 BindNightClock。
import { StemList, QuarList } from "../../../Cal/parameter/constants.mjs";
import {
  CalcInputError,
  checkRange,
  toFiniteNumber,
  toFractionDigits
} from "../shared/errors.js";

const GengList = "初二三四五";
/** 一夜五更，一更五籌（點） */
const GENG = 5;
const CHOU = 5;
/** 一日百刻 */
const DAY_KE = 100;
/** 內中更點每更減二刻（0.02 日） */
const INNER_GENG_CUT = 0.02;
/** 攢點在日出前十刻（0.1 日）；內中更點止於次日明前十刻（1 − 0.1 日） */
const ZAN_BEFORE_RISE = 0.1;
const INNER_END_AFTER_DAWN = 0.9;

/**
 * 在 [0, width)、[width, 2·width) … 共 count 段中找 x 所在的段（0 起），找不到爲 -1。
 * 逐段比較而不用除法，邊界判斷與原代碼的循環完全相同。
 * @param {number} x
 * @param {number} width
 * @param {number} count
 */
const slotOf = (x, width, count) => {
  for (let i = 0; i < count; i++) {
    if (x >= i * width && x < (i + 1) * width) return i;
  }
  return -1;
};

/**
 * 夜中時刻 ⇒ 唐制夜籌、宋以後更點、宋以後內中更點。夜自昏至明，分五更，每更五籌（點）。
 * @param {string | number} DeciRaw 時刻：小數點後的數字，如 "8" 表示 0.8 日
 * @param {string | number} Rise 日出：小數點後的數字
 * @param {string | number} LightRange 昏明距日出入的刻數（1 刻 = 0.01 日），如 2.5
 * @returns {{ title: string, data: string }[]}
 */
export const BindNightClock = (DeciRaw, Rise, LightRange) => {
  const Time = +("." + toFractionDigits(DeciRaw));
  const RiseDeci = +("." + toFractionDigits(Rise));
  const Light = checkRange(toFiniteNumber(LightRange), 0, DAY_KE) / DAY_KE;
  const Dawn = RiseDeci - Light;
  const Dusk = 1 - RiseDeci + Light;
  const Night = 2 * (RiseDeci - Light);
  if (!(Night > 0 && Night < 1)) throw new CalcInputError("noNight");
  if (Time > Dawn && Time < Dusk) throw new CalcInputError("notNight");
  // 自昏起算的時長
  let Deci = Time;
  if (Time < Dawn) {
    Deci += 1;
  }
  Deci -= Dusk;

  const GengRange = Night / GENG;
  const ChouRange = Night / (GENG * CHOU);
  const Geng = Math.max(slotOf(Deci, GengRange, GENG), 0);
  const Chou = slotOf(Deci % GengRange, ChouRange, CHOU) + 1;
  const GengName1 = StemList[Geng + 1] + "夜";
  const GengName2 = GengList[Geng] + "更";
  const Tang =
    Chou === 1
      ? StemList[Geng + 1] + "辰刻"
      : GengName1 + QuarList[Chou - 1] + "籌";
  // 恰在「明」時上面兩處都找不到所在籌（Chou 爲 0），唐制、宋制都不顯示（R49-8）
  const Print =
    Chou > 0
      ? [
          { title: "唐", data: Tang },
          { title: "宋以後", data: GengName2 + QuarList[Chou] + "點" }
        ]
      : [];

  // 內中：每更減二刻
  const GengRange3 = Night / GENG - INNER_GENG_CUT;
  const Geng3 = Math.max(slotOf(Deci, GengRange3, GENG), 0);
  const Chou3 = slotOf(Deci % GengRange3, ChouRange, CHOU) + 1;
  let Print3 = "";
  // 恰在「明」時 Deci 爲負，應歸入攢點之後（R49-8）
  if (Deci >= 0 && Deci + Dusk < INNER_END_AFTER_DAWN + Dawn) {
    Print3 = GengList[Geng3] + "更" + QuarList[Chou3] + "點";
  } else {
    const KeAfterZan = (Time - (RiseDeci - ZAN_BEFORE_RISE)) * DAY_KE;
    // 明前十刻至日出前十刻之間得負數，不顯示（R49-8）
    if (KeAfterZan >= 0) Print3 = "攢點後" + KeAfterZan.toFixed(2) + "刻";
  }
  if (Print3) Print.push({ title: "宋以後內中", data: Print3 });
  return Print;
};
