// time 领域的输入校验：不合法的输入抛 CalcInputError（带错误码），边界上的合法输入照常计算。
import { describe, expect, it } from "vitest";
import { Clock2Deci, BindClock1 } from "../../src/calc/core/time/clock.js";
import { BindNightClock } from "../../src/calc/core/time/night-clock.js";
import { Deci2Stage } from "../../src/calc/core/time/stage.js";
import { date2Jd, Jd2DatePrint } from "../../src/calc/core/time/jd2date.js";
import { EraConvert, YearScConvert } from "../../src/calc/core/time/era.js";
import {
  CALC_ERRORS,
  CalcInputError
} from "../../src/calc/core/shared/errors.js";

const codeOf = (fn) => {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(CalcInputError);
    expect(Object.keys(CALC_ERRORS)).toContain(error.code);
    return error.code;
  }
  return null;
};

describe("time 输入校验", () => {
  it.each([
    [() => Clock2Deci(" 初"), "clockFormat"], // suspected-bugs #68
    [() => Clock2Deci(" 時"), "clockFormat"],
    [() => Clock2Deci("子正五刻"), "clockFormat"],
    [() => Clock2Deci(42), "clockFormat"],
    [() => BindClock1("12a"), "notDigits"],
    [() => BindClock1(""), "notDigits"],
    [() => BindClock1(-5), "notDigits"],
    // 位數過多、指數極大的寫法在解析時就拒絕（原需約 18 秒才報錯，頁面卡住）
    [() => BindClock1("1".repeat(41)), "tooManyDigits"],
    [() => BindNightClock("8", "25", "1e-300000000"), "tooManyDigits"],
    [() => BindNightClock("8", "25", "x"), "notNumber"],
    [() => BindNightClock("8", "2", 30), "noNight"],
    [() => BindNightClock("5", "25", 2.5), "notNight"],
    [() => Deci2Stage("abc"), "notNumber"],
    [() => Deci2Stage(Infinity), "notNumber"],
    [() => date2Jd("", "1", "1", "", "", "", ""), "notInteger"],
    [() => date2Jd("2000", "1", "1", "0", "60", "0", "0"), "outOfRange"],
    [() => date2Jd("2001", "2", "29", "", "", "", ""), "noSuchDate"],
    [() => date2Jd("1900", "2", "29", "", "", "", ""), "noSuchDate"],
    [() => date2Jd("2000", "4", "31", "", "", "", ""), "noSuchDate"],
    [() => date2Jd("2000", "0", "1", "", "", "", ""), "outOfRange"],
    [() => date2Jd("2000.5", "1", "1", "", "", "", ""), "notInteger"],
    [() => Jd2DatePrint("abc", 0), "notNumber"],
    [() => Jd2DatePrint(2451545, 200), "outOfRange"],
    [() => EraConvert(1.5), "notInteger"],
    [() => EraConvert("abc"), "notInteger"],
    [() => YearScConvert("甲丑"), "unknownSexagenary"]
  ])("%#: 拒绝并给出错误码 %s", (fn, code) => {
    expect(codeOf(fn)).toBe(code);
  });

  it.each([
    () => Clock2Deci("子正初刻"),
    () => Clock2Deci("亥時八刻"),
    () => BindClock1("0"),
    () => BindClock1(2345),
    () => BindNightClock("8", "25", "2.5"),
    () => Deci2Stage("1.65"),
    () => date2Jd("1600", "2", "29", "", "", "", ""), // 格里曆閏年
    () => date2Jd("1500", "2", "29", "", "", "", ""), // 儒略曆每四年一閏
    () => date2Jd("-4", "2", "29", "", "", "", ""),
    () => date2Jd("1582", "10", "10", "", "", "", ""), // 不存在的十日照舊加 10 天（R50-3）
    () => date2Jd(" 2000 ", "12", "31", "23", "59", "59", "999"),
    () => Jd2DatePrint("2451545", -180),
    () => EraConvert("-104"),
    () => YearScConvert("癸亥")
  ])("%#: 合法输入照常计算", (fn) => {
    expect(codeOf(fn)).toBe(null);
  });
});
