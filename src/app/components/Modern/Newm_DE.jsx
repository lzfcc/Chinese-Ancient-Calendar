import { useState } from "react";
import { useI18n } from "../ui/i18n";
import { useCompute } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { isBlank, isInteger, isNumber } from "../ui/validate";
import { ToolHeading } from "../ui/Help";

// 结果字段 → 行名（messages 中的键）；" " 为不显示行名的行
const TableRowNameMap = {
  MonthPrint: " ",
  NewmScPrint: "rowNewmSc",
  NewmMmddPrint: "rowMmdd",
  NewmUT1DeciPrint: "rowUT1",
  NewmEquaPrint: "rowEqua",
  NewmEclpPrint: "rowEclp",
  SyzygyScPrint: "rowSyzygySc",
  SyzygyMmddPrint: "rowMmdd",
  SyzygyUT1DeciPrint: "rowUT1",
  TermUpNamePrint: "rowTermName",
  TermUpAcrScPrint: "rowTermAcrSc",
  TermUpAcrMmddPrint: "rowMmdd",
  TermUpAcrDeciPrint: "rowUT1",
  TermUpEquaPrint: "rowEqua",
  TermUpEclpPrint: "rowEclp",
  TermDownNamePrint: "rowTermName",
  TermDownAcrScPrint: "rowTermAcrSc",
  TermDownAcrMmddPrint: "rowMmdd",
  TermDownAcrDeciPrint: "rowUT1",
  TermDownEquaPrint: "rowEqua",
  TermDownEclpPrint: "rowEclp"
};

// 每算一年都要用到前後兩年的曆表：DE 資料自公元前 2500 年（-2499）起，至公元 2500 年 1 月 1 日止
const MIN_YEAR = -2498;
const MAX_YEAR = 2497;
const MAX_YEARS = 200;

function YearInfo({ items }) {
  if (!Array.isArray(items)) return null;
  const elements = [];
  items.forEach((obj, objIndex) => {
    if (!obj) return;
    const entries = Object.entries(obj);
    entries.forEach(([key, value], keyIndex) => {
      elements.push(
        <span key={`${key}-${objIndex}-${keyIndex}`} className={key}>
          {value}
        </span>
      );
      if (keyIndex < entries.length - 1) elements.push(" ");
    });
    if (objIndex < items.length - 1)
      elements.push(<br key={`br-${objIndex}`} />);
  });
  return elements;
}

function CalendarTable({ info }) {
  const i18n = useI18n();
  return (
    <table>
      <tbody>
        {Object.entries(info).map(([key, value]) =>
          Array.isArray(value) && value.length > 0 && TableRowNameMap[key] ? (
            <tr key={key} className={key}>
              <th>
                {TableRowNameMap[key] === " "
                  ? " "
                  : i18n.translate(TableRowNameMap[key])}
              </th>
              {value.map((cell, index) => (
                <td key={index}>{cell}</td>
              ))}
            </tr>
          ) : null
        )}
      </tbody>
    </table>
  );
}

export default function Newm_DE() {
  const i18n = useI18n();
  const worker = useCompute();
  const [yearStart, setYearStart] = useState("");
  const [yearEnd, setYearEnd] = useState("");
  const [longitude, setLongitude] = useState("116.428");
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");

  // 两框都空时按今年；只填一个时只算这一年；起止颠倒时自动交换
  const resolveYears = () => {
    if (isBlank(yearStart) && isBlank(yearEnd)) {
      const year = new Date().getFullYear();
      return { years: [year, year] };
    }
    if (!isBlank(yearStart) && !isInteger(yearStart))
      return { error: i18n.translate("startMustBeInteger") };
    if (!isBlank(yearEnd) && !isInteger(yearEnd))
      return { error: i18n.translate("endMustBeInteger") };
    const start = parseInt(isBlank(yearStart) ? yearEnd : yearStart, 10);
    const end = parseInt(isBlank(yearEnd) ? yearStart : yearEnd, 10);
    return { years: [Math.min(start, end), Math.max(start, end)] };
  };

  const compute = async () => {
    setError("");
    const { years, error: yearError } = resolveYears();
    if (yearError) return setError(yearError);
    const [YearStart, YearEnd] = years;
    if (YearStart < MIN_YEAR || YearEnd > MAX_YEAR)
      return setError(i18n.translate("newmYearRange"));
    // 补全、排序后的年份写回输入框，计算用的就是框中的文字
    const start = String(YearStart);
    const end = String(YearEnd);
    setYearStart(start);
    setYearEnd(end);
    if (YearEnd - YearStart > MAX_YEARS)
      return setError(i18n.translate("newmTooMany"));
    if (!isNumber(longitude))
      return setError(
        i18n.translate("mustBeNumber", {
          field: i18n.translate("longitudeName")
        })
      );
    try {
      const data = await worker.call(
        "modern.outputNewmWeb_DE",
        start,
        end,
        longitude
      );
      setOutput(data);
    } catch (err) {
      setOutput(null);
      setError(worker.describeError(err));
    }
  };

  return (
    <>
      <ToolHeading as="h2" title={i18n.translate("newmTitle")} help="newmDE" />
      <span className="year-select">
        <Field
          aria-label={i18n.translate("startYear")}
          value={yearStart}
          inputMode="numeric"
          onChange={(e) => setYearStart(e.target.value)}
        />
        <span className="year-end">
          <span>—</span>
          <Field
            aria-label={i18n.translate("endYear")}
            value={yearEnd}
            inputMode="numeric"
            onChange={(e) => setYearEnd(e.target.value)}
          />
          <span>{i18n.translate("yearUnit")}</span>
        </span>
        <Field
          label={i18n.translate("longitude")}
          className="width3"
          value={longitude}
          inputMode="decimal"
          onChange={(e) => setLongitude(e.target.value)}
        />
      </span>
      <button onClick={compute} className="button1" disabled={worker.loading}>
        {i18n.translate("newmCompute")}
      </button>
      <Status loading={worker.loading} error={error} onCancel={worker.cancel} />
      {output ? (
        <section className="main-render">
          <p>{i18n.translate("newmNote")}</p>
          {output.map((yearData, index) =>
            yearData.map((info, index2) => (
              <div key={`cal-${index}-${index2}`} className="single-cal">
                <h3>{info.Era}</h3>
                <p>
                  <YearInfo items={info.YearInfo} />
                </p>
                <CalendarTable info={info} />
              </div>
            ))
          )}
        </section>
      ) : null}
    </>
  );
}
