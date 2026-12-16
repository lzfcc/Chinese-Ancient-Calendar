// 朔閏表的份数：界面与 worker 用同一计数（format/newm-list.mjs），须与实际生成的份数一致。
import { describe, expect, it } from "vitest";
import {
  MAX_DISPLAY_TABLES,
  countNewmTables
} from "../../src/calc/engine/params.js";
import {
  outputFile,
  outputFileText,
  outputNewmWeb
} from "../../src/calc/engine/calendar.js";

const generated = (data) => data.flat().length;

describe("朔閏表份数", () => {
  it("单年、手选与自动选择重合时与实际生成的份数相同", () => {
    expect(countNewmTables(1281, 1281, false, ["Shoushi"])).toBe(1);
    for (const args of [
      [1281, 1282, true, ["Shoushi"]],
      [1100, 1102, true, ["Dayan", "Jiyuan"]],
      [-104, -100, true, []]
    ]) {
      expect(countNewmTables(...args)).toBe(generated(outputNewmWeb(...args)));
    }
  }, 60000);

  it("逐年计数：复核意见中的两个例子", () => {
    expect(countNewmTables(1000, 1200, true, [])).toBe(306);
    expect(
      countNewmTables(-586, 1913, true, [
        "Xia",
        "XiaB",
        "Yin",
        "Zhou",
        "ZhouB",
        "Huangdi"
      ])
    ).toBe(18092);
  });

  it("超过上限时 worker 入口拒绝，恰好等于上限时放行", () => {
    expect(countNewmTables(1000, 1199, false, ["Dayan"])).toBe(
      MAX_DISPLAY_TABLES
    );
    expect(countNewmTables(1000, 1200, false, ["Dayan"], 200)).toBe(201);
    expect(() => outputNewmWeb(1000, 1200, false, ["Dayan"])).toThrow(
      expect.objectContaining({ code: "tooManyTables" })
    );
    expect(() =>
      outputFile(1, -3000, 9999, false, ["Dayan", "Shoushi"])
    ).toThrow(expect.objectContaining({ code: "tooManyTables" }));
  });

  it("保存的文件：年份与正文分行，各份之间没有逗号", () => {
    const text = outputFileText(1, 1281, 1282, false, ["Shoushi"]);
    expect(text.startsWith("公元 1281 年 辛巳\n授時 距曆元0年")).toBe(true);
    expect(text).toContain("\n\n公元 1282 年 壬午\n授時 距曆元1年");
    expect(text).not.toMatch(/\n,|年 [^\n]*,授時/);
  });
});
