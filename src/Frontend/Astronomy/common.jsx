// 天文页各工具共用的校验与表格部件
import { useMemo } from "react";
import { useTranslation } from "../ui/i18n";
import { InputError } from "../ui/hooks";
import { isBlank, isInteger, isNumber } from "../ui/validate";
import messages from "./messages";

// 由标签得到用于提示的字段名："冬至小分0." → "冬至小分"，" 距冬至日數" → "距冬至日數"
const fieldName = (label) =>
  label
    .trim()
    .replace(/\s*\d+\.$/, "")
    .replace(/[：:]$/, "");

/**
 * 输入校验，不合法时抛出 InputError（由 useTool 显示）。
 * 只检查，不转换：计算函数收到的仍是原来的值。
 */
export function useCheck() {
  const { t } = useTranslation(messages);
  return useMemo(() => {
    const fail = (key, label) => {
      throw new InputError(t(key, { field: fieldName(label) }));
    };
    const filled = (value, label) => {
      if (isBlank(value)) fail("required", label);
    };
    return {
      filled,
      number: (value, label) => {
        filled(value, label);
        if (!isNumber(value)) fail("mustBeNumber", label);
      },
      integer: (value, label) => {
        filled(value, label);
        if (!isInteger(value)) fail("mustBeInteger", label);
      },
      // 计算函数按 +`.${value}` 解析，只能是小数点后的数字
      digits: (value, label) => {
        filled(value, label);
        if (!/^\d+$/.test(String(value))) fail("digitsOnly", label);
      },
      chosen: (value, messageKey) => {
        if (!value) throw new InputError(t(messageKey));
      }
    };
  }, [t]);
}

/** 首列为行名（row.title）、其余为 row.data 的结果表 */
export function RowTable({ headers, rows, titleAs = "td", rowStyle }) {
  const TitleCell = titleAs;
  return (
    <table>
      <thead>
        <tr>
          <th></th>
          {headers.map((header, index) => (
            <th key={index}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {(rows || []).map((row, rowIndex) => (
          <tr key={rowIndex} style={rowStyle}>
            {titleAs === "td" ? (
              <td className="RowTitle">{row.title}</td>
            ) : (
              <TitleCell>{row.title}</TitleCell>
            )}
            {row.data.map((cell, index) => (
              <td key={index}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 宿鈐：二维数组，单元格保留换行 */
export function GridTable({ rows }) {
  return (
    <table>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, index) => (
              <td key={index} style={{ whiteSpace: "pre-wrap" }}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 表头中的高亮前缀，如「日」偏心率 */
export function Tag({ children }) {
  return <bc>{children}</bc>;
}
