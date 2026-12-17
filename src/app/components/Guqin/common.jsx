// 琴律页各工具共用的部件与校验。
import { useMemo, useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { AvailableTemps, GenList } from "calc/engine/guqin.js";
import { useTool } from "../ui/hooks";
import { useChecks } from "../ui/checks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { ResultTable } from "../ui/tables";
import { isBlank } from "../ui/validate";
import { ToolHeading } from "../ui/Help";
import { useI18n } from "../ui/i18n";

// 正数，可写作整数、小数（含 .5、1. 这类省略写法）、分数（3/2）或带分数（13 1/9）；返回数值，不合法时返回 NaN。
// exponent 为真时另接受科学计数（1e2），只用于计算函数本身能解析它的工具（等程律、中庸律、音分）：
// fraction.js 不认科学计数，其余工具传入会报错（suspected-bugs #25）。
const DECIMAL = String.raw`(?:\d+(?:\.\d*)?|\.\d+)`;
const RATIO = new RegExp(
  String.raw`^\s*(?:(${DECIMAL})|(${DECIMAL})\s*\/\s*(${DECIMAL})|(\d+)\s+(\d+)\s*\/\s*(\d+))\s*$`
);
const SCIENTIFIC = new RegExp(String.raw`^\s*${DECIMAL}[eE][+-]?\d+\s*$`);
export const parseRatio = (value, { exponent = false } = {}) => {
  const text = String(value ?? "");
  if (exponent && SCIENTIFIC.test(text)) return Number(text);
  const m = RATIO.exec(text);
  if (!m) return NaN;
  if (m[1] !== undefined) return Number(m[1]);
  if (m[2] !== undefined) return Number(m[2]) / Number(m[3]);
  return Number(m[4]) + Number(m[5]) / Number(m[6]);
};
export const parseRatioOrExponent = (value) =>
  parseRatio(value, { exponent: true });

/** 宮弦、徵弦：可留空（用默认值），否则须为 1 至 7 的整数 */
export const checkString = (check, value, field) => {
  if (!isBlank(value)) check.integer(value, field, { min: 1, max: 7 });
};

/**
 * 品弦法与律制下拉框：律制只列出该品弦法有资料的选项（如徽法日傳平調只有徽法一）。
 * 换品弦法时，若原律制不可用，改选第一个可用的律制。
 */
export function useTuningSelection(initialMode = "1", initialTemp = "5") {
  const [mode, setModeState] = useState(initialMode);
  const [temp, setTemp] = useState(initialTemp);
  const temps = useMemo(
    () =>
      Object.fromEntries(
        AvailableTemps(mode).map((key) => [key, GenList[key]])
      ),
    [mode]
  );
  const setMode = (next) => {
    setModeState(next);
    const allowed = AvailableTemps(next);
    if (!allowed.includes(temp)) setTemp(allowed[0]);
  };
  return { mode, setMode, temp, setTemp, temps };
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
 * compute(value) 返回 [{ headers, rows }]；headers 可以是 (i18n) => 表头，在显示时按当前语言生成，切换语言不必重算（suspected-bugs #26）。
 * exponent：计算函数能解析科学计数时设为真。maxDigits：每个数的位数上限（默认同全站 40 位）。初值沿用原代码（有的是数字，有的是字符串），原样传给计算函数。
 */
export function GenerationTool({
  title,
  help,
  label,
  initial,
  inputClass = "width2",
  buttonText,
  badges = [],
  precisionNote,
  exponent = false,
  maxDigits,
  vertical = false,
  html = false,
  compute
}) {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [value, setValue] = useState(initial);

  const handle = () =>
    tool.run(() => {
      check.positive(value, label, {
        parse: exponent ? parseRatioOrExponent : parseRatio,
        allowFraction: true
      });
      if (maxDigits)
        String(value)
          .split(/[\s/]+/)
          .forEach((part) => check.withinDigits(part, label, maxDigits));
      return compute(value);
    });

  return (
    <div>
      <ToolHeading as="h4" title={title} help={help} />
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
        <PrecisionBadge key={kind} kind={kind} note={precisionNote} />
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
              headers={
                typeof table.headers === "function"
                  ? table.headers(i18n)
                  : table.headers
              }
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
export const pitchHeaders = (i18n, list) =>
  list.map(([key, note]) =>
    key
      ? i18n
          .translate("pitchHeader", { name: i18n.translate(key), note })
          .trim()
      : note
  );
