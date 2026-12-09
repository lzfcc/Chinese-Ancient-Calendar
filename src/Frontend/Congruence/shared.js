// 同餘页各工具共用的小工具：输入校验与字段名。
import { useMemo } from "react";
import { useTranslation } from "../ui/i18n";
import { InputError } from "../ui/hooks";
import { isBlank, isInteger, isNumber } from "../ui/validate";
import commonMessages from "../ui/common-messages";
import messages from "./messages";

// 最大公因數、分數最小公倍數的分隔符（逗号、分号、句号、竖线、空格，含全角）
export const LIST_SEPARATOR = /;|,|，|。|；|｜| /;

// 英文字段名用小写，放在句首时首字母大写
export const capitalize = (text) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : text;

/** 同餘页的文字 t、字段名 field(key)（首字母大写，用作 aria-label）与校验函数 */
export function useCongruenceText() {
  const { t } = useTranslation(messages);
  const { t: tc } = useTranslation(commonMessages);
  return useMemo(() => {
    const field = (key) => capitalize(t(key));
    const fail = (message) => {
      throw new InputError(capitalize(message));
    };
    const check = (value, key, test, messageKey) => {
      if (isBlank(value)) fail(tc("required", { field: t(key) }));
      if (!test(value)) fail(tc(messageKey, { field: t(key) }));
    };
    return {
      t,
      tc,
      field,
      fail,
      filled: (value, key) => {
        if (isBlank(value)) fail(tc("required", { field: t(key) }));
      },
      number: (value, key) => check(value, key, isNumber, "mustBeNumber"),
      integer: (value, key) => check(value, key, isInteger, "mustBeInteger")
    };
  }, [t, tc]);
}
