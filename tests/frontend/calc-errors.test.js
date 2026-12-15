// 计算层的每个错误码都有界面文案，且文案的占位符与计算层的插值一致。
import { describe, expect, it } from "vitest";
import { CALC_ERRORS } from "../../src/calc/core/shared/errors.js";
import {
  CALC_ERROR_KEYS,
  describeCalcError
} from "../../src/app/components/ui/calcErrors.js";
import {
  createTranslator,
  defineMessages,
  placeholders
} from "../../src/app/components/ui/translate.js";
import zh from "../../src/app/locales/zh-Hant/common.yaml";
import en from "../../src/app/locales/en/common.yaml";

describe("计算层错误码的文案", () => {
  it("错误码与映射表一一对应", () => {
    expect(Object.keys(CALC_ERROR_KEYS).sort()).toEqual(
      Object.keys(CALC_ERRORS).sort()
    );
  });

  for (const [code, key] of Object.entries(CALC_ERROR_KEYS)) {
    it(`${code} ⇒ ${key}：两种语言都有，占位符与计算层一致`, () => {
      const expected = placeholders(CALC_ERRORS[code]).sort();
      for (const text of [zh.text[key], en.text[key]]) {
        expect(typeof text).toBe("string");
        expect(placeholders(text).sort()).toEqual(expected);
      }
    });
  }

  it("按错误码翻译，其他错误显示为计算出错", () => {
    const bundle = defineMessages("common", {
      en: en.text,
      "zh-Hant": zh.text
    });
    const i18n = { translate: createTranslator([bundle], "en") };
    const error = Object.assign(new Error("x"), {
      code: "outOfRange",
      params: { value: 200, min: -180, max: 180 }
    });
    expect(describeCalcError(error, i18n)).toBe(
      "“200” is out of range (-180 to 180)."
    );
    expect(describeCalcError(new Error("boom"), i18n)).toBe(
      "Calculation error: boom"
    );
  });
});
