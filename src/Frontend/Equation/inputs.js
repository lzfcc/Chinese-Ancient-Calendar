// 招差頁各工具共用的輸入校驗。校驗不通過時拋出 InputError，由 useTool 就地顯示。
// 通過校驗的值原樣返回，傳給計算函數的參數與改寫前相同。
import { useMemo } from "react";
import { InputError } from "../ui/hooks";
import { useTranslation } from "../ui/i18n";
import { isBlank, isInteger, isNumber } from "../ui/validate";
import commonMessages from "../ui/common-messages";
import messages from "./messages";

// 與原來一致：逗號、分號、句號、豎線（含全角）與空白都可分隔
const SEPARATOR = /\s*[;,，。；｜|]\s*|\s+/;

export function useChecks() {
  const { t: tc } = useTranslation(commonMessages);
  const { t } = useTranslation(messages);
  return useMemo(() => {
    const fail = (text) => {
      throw new InputError(text);
    };
    const field = (key) => ({ field: t("quoted", { name: t(key) }) });

    const required = (value, key) => {
      if (isBlank(value)) fail(tc("required", field(key)));
      return value;
    };

    const number = (value, key) => {
      required(value, key);
      if (!isNumber(value)) fail(tc("mustBeNumber", field(key)));
      return value;
    };

    // min 爲 0 時要求非負，爲 1 時要求正整數
    const integer = (value, key, min) => {
      number(value, key);
      if (!isInteger(value)) fail(tc("mustBeInteger", field(key)));
      if (min === 0 && Number(value) < 0)
        fail(t("mustBeNonNegativeInteger", field(key)));
      if (min === 1 && Number(value) < 1)
        fail(t("mustBePositiveInteger", field(key)));
      return value;
    };

    // 數字列表：首尾多餘的分隔符忽略；中間的空項報錯（原來會被悄悄丟掉，導致系數錯位）
    const list = (text, key, minCount = 1) => {
      const items = String(text ?? "")
        .trim()
        .split(SEPARATOR);
      while (items.length && items[0] === "") items.shift();
      while (items.length && items[items.length - 1] === "") items.pop();
      if (!items.length) fail(tc("required", field(key)));
      if (items.includes("")) fail(t("emptyItem", field(key)));
      if (!items.every(isNumber)) fail(t("itemNotNumber", field(key)));
      if (items.length < minCount)
        fail(t("tooFewItems", { ...field(key), count: minCount }));
      return items.map((x) => Number(x));
    };

    return { fail, required, number, integer, list };
  }, [t, tc]);
}
