// 琴律页各工具共用的部件与校验。
import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { useTranslation } from "../ui/i18n";
import { InputError, useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { isBlank, isInteger } from "../ui/validate";
import messages from "./messages";

// 正数，可写作整数、小数、分数（3/2）或带分数（13 1/9）；返回数值，不合法时返回 NaN
const RATIO =
  /^\s*(?:(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)|(\d+)\s+(\d+)\s*\/\s*(\d+))\s*$/;
export const parseRatio = (value) => {
  const m = RATIO.exec(String(value ?? ""));
  if (!m) return NaN;
  if (m[1] !== undefined) return Number(m[1]);
  if (m[2] !== undefined) return Number(m[2]) / Number(m[3]);
  return Number(m[4]) + Number(m[5]) / Number(m[6]);
};

// 校验正数（可为分数）；不合法时抛 InputError
export const requirePositive = (value, message) => {
  if (!(parseRatio(value) > 0)) throw new InputError(message);
};

// 宮弦、徵弦：可留空（用默认值），否则须为 1 至 7 的整数
export const checkString = (value, message) => {
  if (isBlank(value)) return;
  if (!isInteger(value) || +value < 1 || +value > 7)
    throw new InputError(message);
};

// 计算结果表格。rows 为 [{ title, data }]；html 为真时单元格内容按 HTML 渲染（来自计算函数）
export function ResultTable({ headers, rows, html = false, showTitle = true }) {
  return (
    <table>
      {headers ? (
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th key={index}>{header}</th>
            ))}
          </tr>
        </thead>
      ) : null}
      <tbody>
        {(rows || []).map((row, rowIndex) => (
          <tr key={rowIndex}>
            {showTitle ? <td className="RowTitle">{row.title}</td> : null}
            {row.data.map((cell, index) =>
              html ? (
                <td key={index} dangerouslySetInnerHTML={{ __html: cell }}></td>
              ) : (
                <td key={index}>{cell}</td>
              )
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// 带样式的复选框（簡潔、嚴格），沿用原有的 checkbox-label 结构；值为 "1"/"0"
export function ToggleBox({ label, value, onChange }) {
  return (
    <span className="checkbox-group">
      <label className={`checkbox-label ${value === "1" ? "active" : ""}`}>
        <input
          type="checkbox"
          className="hidden-input"
          checked={value === "1"}
          onChange={(e) => onChange(e.target.checked ? "1" : "0")}
        />
        <span className="custom-checkbox">{label}</span>
      </label>
    </span>
  );
}

/**
 * 生律类工具：一个输入框（黃鐘或始發律）、一个按钮、若干结果表格。
 * compute(value) 返回 [{ headers, rows }]；初值沿用原代码（有的是数字，有的是字符串），原样传给计算函数。
 */
export function GenerationTool({
  title,
  label,
  initial,
  inputClass = "width2",
  buttonText,
  badges,
  vertical = false,
  html = false,
  compute
}) {
  const { t } = useTranslation(messages);
  const tool = useTool();
  const [value, setValue] = useState(initial);

  const handle = () =>
    tool.run(() => {
      requirePositive(value, t("mustBePositive", { field: label }));
      return compute(value);
    });

  return (
    <div>
      <h4>{title}</h4>
      <span className="year-select">
        <Field
          label={label}
          className={inputClass}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-3">
        {buttonText}
      </button>
      {badges.map((kind) => (
        <PrecisionBadge key={kind} kind={kind} />
      ))}
      <Status error={tool.error} />
      {tool.output ? (
        <div
          className={`ans table2${vertical ? " table-vertical" : ""}`}
          style={{ whiteSpace: "nowrap" }}
        >
          {tool.output.map((table, index) => (
            <ResultTable
              key={index}
              headers={table.headers}
              rows={table.rows}
              html={html}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

// 律名表头：律名 + 音名，如「黃鐘C」
export const pitchHeaders = (t, list) =>
  list.map(([key, note]) =>
    key ? t("pitchHeader", { name: t(key), note }).trim() : note
  );
