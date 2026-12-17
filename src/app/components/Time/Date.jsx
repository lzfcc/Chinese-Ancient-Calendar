import { useState } from "react";
import { date2Jd } from "calc/engine/time.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { isBlank } from "../ui/validate";
import { useChecks } from "../ui/checks";

// [state 鍵, 輸入框後的單位, 讀屏用字段名, class, 下限, 上限]
const FIELDS = [
  ["yy", "year", "yearName", "width2"],
  ["mm", "month", "monthName", "width1", 1, 12],
  ["dd", "day", "dayName", "width1", 1, 31],
  ["h", "hourUnit", "hour", "width1", 0, 23],
  ["m", "minuteUnit", "minute", "width1", 0, 59],
  ["s", "secondUnit", "second", "width1", 0, 59],
  ["ms", "msUnit", "millisecond", "width2", 0, 999]
];

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

// 計算函數以 1582-10-04 爲界，之前用儒略曆，之後用格里曆
const daysInMonth = (year, month) => {
  if (month !== 2) return MONTH_DAYS[month - 1];
  const leap =
    year <= 1582
      ? year % 4 === 0
      : (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  return leap ? 29 : 28;
};

export default function DateToJd() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [values, setValues] = useState({
    yy: "",
    mm: "1",
    dd: "1",
    h: "0",
    m: "0",
    s: "0",
    ms: "000"
  });

  const updateValue = (key) => (e) => {
    const value = e.target.value;
    setValues((current) => {
      const next = { ...current, [key]: value };
      if (key === "yy" || key === "mm") {
        const year = Number.isInteger(Number(next.yy)) ? Number(next.yy) : 0;
        const lastDay = daysInMonth(year, Number(next.mm));
        next.dd = String(Math.min(Number(current.dd), lastDay));
      }
      return next;
    });
  };

  const handle = () =>
    run(() => {
      check.integer(values.yy, i18n.translate("yearName"));
      for (const [key, , name, , min, max] of FIELDS.slice(1))
        if (!isBlank(values[key]))
          check.integer(values[key], i18n.translate(name), { min, max });
      const year = +values.yy;
      const month = isBlank(values.mm) ? 1 : +values.mm;
      const day = isBlank(values.dd) ? 1 : +values.dd;
      if (day > daysInMonth(year, month))
        check.fail(i18n.translate("noSuchDay", { year, month, day }));
      const { yy, mm, dd, h, m, s, ms } = values;
      return {
        jd: date2Jd(yy, mm, dd, h, m, s, ms),
        gregorianGap: year === 1582 && month === 10 && day >= 5 && day <= 14
      };
    });

  return (
    <div>
      <span className="year-select width2">
        {FIELDS.map(([key, unit, name, className, min, max]) => {
          if (key === "yy")
            return (
              <Field
                key={key}
                aria-label={i18n.translate(name)}
                suffix={i18n.translate(unit)}
                className={className}
                value={values[key]}
                inputMode="numeric"
                onChange={updateValue(key)}
              />
            );
          if (key === "ms")
            return (
              <Field
                key={key}
                type="number"
                min={min}
                max={max}
                step="1"
                aria-label={i18n.translate(name)}
                suffix={i18n.translate(unit)}
                className={className}
                value={values[key]}
                onChange={updateValue(key)}
              />
            );

          const fieldMax =
            key === "dd"
              ? daysInMonth(
                  Number.isInteger(Number(values.yy)) ? Number(values.yy) : 0,
                  Number(values.mm)
                )
              : max;
          return (
            <span className="date-select" key={key}>
              <select
                aria-label={i18n.translate(name)}
                className={className}
                value={values[key]}
                onChange={updateValue(key)}
              >
                {Array.from({ length: fieldMax - min + 1 }, (_, index) => {
                  const value = min + index;
                  return (
                    <option key={value} value={value}>
                      {String(value).padStart(2, "0")}
                    </option>
                  );
                })}
              </select>
              <span>{i18n.translate(unit)}</span>
            </span>
          );
        })}
      </span>
      <button onClick={handle} className="button4-8">
        {i18n.translate("date2JdButton")}
      </button>
      <Status error={error} />
      {output !== null ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>
            {i18n.translate("julianDay")} {output.jd}
          </p>
          {output.gregorianGap ? <p>{i18n.translate("gregorianGap")}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
