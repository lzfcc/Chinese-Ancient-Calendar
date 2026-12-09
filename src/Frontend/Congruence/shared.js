// 同餘页各工具共用的小工具：输入校验、延后执行的同步计算。
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "../ui/i18n";
import { InputError, useTool } from "../ui/hooks";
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

/**
 * 与 useTool 相同，但先显示"計算中……"再执行。用于会卡住页面数秒的穷举计算：
 * 等浏览器画出提示后（下一帧之后）才开始同步计算。
 */
export function useDeferredTool() {
  const tool = useTool();
  const { run: runNow } = tool;
  const [loading, setLoading] = useState(false);
  const run = useCallback(
    (compute) => {
      setLoading(true);
      requestAnimationFrame(() =>
        setTimeout(() => {
          runNow(compute);
          setLoading(false);
        }, 0)
      );
    },
    [runNow]
  );
  return { ...tool, run, loading };
}
