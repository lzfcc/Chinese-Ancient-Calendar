import { useState } from "react";
import { NameList } from "engine/params.js";
import MultiSelectMenu from "./MultiSelectMenu";
import { useTranslation } from "./ui/i18n";
import { useCompute } from "./ui/hooks";
import { Checkbox, Field } from "./ui/Field";
import { Status } from "./ui/Status";
import { isBlank, isInteger } from "./ui/validate";
import messages from "./Newm.messages";

// 曆表各行的行名（messages 中的键）；空白行名表示与上一行同属一组
const TableRowNameMap = {
  MonthPrint: "",
  NewmAvgScPrint: "rowMeanNewMoon",
  NewmAvgDeciPrint: "",
  NewmScPrint: "rowTrueNewMoon",
  NewmNowlineDeciPrint: "rowAlmanac",
  NewmAcrDeciPrint: "rowEclipse",
  NewmDeci3Print: "rowCubic",
  NewmDeci2Print: "rowQuadratic",
  NewmDeci1Print: "rowLinear",
  NewmEquaPrint: "rowEquator",
  NewmEclpPrint: "rowEcliptic",
  SyzygyScPrint: "rowFullMoon",
  SyzygyNowlineDeciPrint: "rowAlmanac",
  SyzygyDeciPrint: "",
  TermUpNamePrint: "rowSolarTerm",
  TermUpScPrint: "rowMeanTerm",
  TermUpDeciPrint: "",
  TermUpAcrScPrint: "rowTrueTerm",
  TermUpAcrDeciPrint: "",
  TermUpNowDeciPrint: "rowIterative",
  TermUpEquaPrint: "rowEquator",
  TermUpEclpPrint: "rowEcliptic",
  TermDownNamePrint: "rowSolarTerm",
  TermDownScPrint: "rowConstantTerm",
  TermDownDeciPrint: "",
  TermDownAcrScPrint: "rowTrueTerm",
  TermDownAcrDeciPrint: "",
  TermDownNowDeciPrint: "rowIterative",
  TermDownEquaPrint: "rowEquator",
  TermDownEclpPrint: "rowEcliptic"
};

// 超过此数量（曆法数 × 年数）时不在页面上展示，改为下载 .md 文件
const MAX_DISPLAY_UNITS = 200;

const SYMBOL_CLASSES = {
  "+": "NewmPlus",
  "-": "SyzygySub",
  "●": "eclipse-symbol",
  "◐": "eclipse-symbol",
  "◔": "eclipse-symbol"
};

// 计算结果中的进朔"+"、退望"-"、交食符号加上样式，如"10+"变成"10<span>+</span>"
const wrapSymbols = (text) =>
  String(text)
    .split(/(\+|-|●|◐|◔)/g)
    .map((part, index) =>
      SYMBOL_CLASSES[part] ? (
        <span key={index} className={SYMBOL_CLASSES[part]}>
          {part}
        </span>
      ) : (
        part
      )
    );

function YearInfo({ items }) {
  if (!Array.isArray(items)) return null;
  return items.filter(Boolean).flatMap((item, itemIndex) => {
    const entries = Object.entries(item);
    return entries.flatMap(([key, value], index) => [
      <span key={`${key}-${itemIndex}`} className={key}>
        {value}
      </span>,
      index < entries.length - 1 ? " " : null
    ]);
  });
}

function MonthInfo({ rows }) {
  const { t } = useTranslation(messages);
  return (
    <table style={{ border: "none", textAlign: "right" }}>
      <thead>
        <tr>
          <td></td>
          <td>{t("colMeanNewMoonFromSolstice")}</td>
          <td>{t("colAnomaly")}</td>
          <td>{t("colDraconic")}</td>
          <td>{t("colMeanFullMoonFromSolstice")}</td>
          <td>{t("colAnomaly")}</td>
          <td>{t("colDraconic")}</td>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, cellIndex) => (
              <td key={cellIndex}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function EclipseInfo({ rows }) {
  const { t } = useTranslation(messages);
  if (!(rows || []).length) return null;
  return (
    <table style={{ border: "none", textAlign: "right" }}>
      <thead>
        <tr>
          <td></td>
          <td>{t("colMagnitude")}</td>
          <td>{t("colSunriseSunset")}</td>
          <td>{t("colFirstContact")}</td>
          <td>{t("colMaximum")}</td>
          <td>{t("colLastContact")}</td>
          <td>{t("colSunriseSunset")}</td>
          <td>{t("colLongitudeAtMaximum")}</td>
          <td>{t("colEclipticLatitude")}</td>
          <td>{t("colRightAscension")}</td>
          <td>{t("colDeclination")}</td>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, cellIndex) => (
              <td key={cellIndex}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function CalendarTable({ info }) {
  const { t } = useTranslation(messages);
  return (
    <table>
      <tbody>
        {Object.entries(info).map(([key, value]) =>
          Array.isArray(value) && value.length > 0 && key in TableRowNameMap ? (
            <tr key={key} className={key}>
              <th>{TableRowNameMap[key] ? t(TableRowNameMap[key]) : " "}</th>
              {value.map((cell, index) => (
                <td key={index}>{wrapSymbols(cell)}</td>
              ))}
            </tr>
          ) : null
        )}
      </tbody>
    </table>
  );
}

const fileTimestamp = () => {
  const date = new Date();
  return [
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
    date.getHours(),
    date.getMinutes()
  ]
    .map((n, i) => (i === 0 ? String(n) : String(n).padStart(2, "0")))
    .join("");
};

const download = (blob, fileName) => {
  const link = document.createElement("a");
  link.download = fileName;
  link.href = URL.createObjectURL(blob);
  link.click();
  URL.revokeObjectURL(link.href);
};

export default function Newm() {
  const { t } = useTranslation(messages);
  const worker = useCompute();
  const [calendars, setCalendars] = useState([]);
  const [yearStart, setYearStart] = useState("");
  const [yearEnd, setYearEnd] = useState("");
  const [isAuto, setIsAuto] = useState(false);
  const [isDetail, setIsDetail] = useState(false);
  const [saveFile, setSaveFile] = useState(false);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");

  // 校验并补全年份；返回 [起始年, 终止年]，不合法时返回错误提示
  const resolveYears = () => {
    if (isBlank(yearStart) && isBlank(yearEnd)) {
      const year = new Date().getFullYear();
      return { years: [year, year] };
    }
    if (!isBlank(yearStart) && !isInteger(yearStart))
      return { error: t("startMustBeInteger") };
    if (!isBlank(yearEnd) && !isInteger(yearEnd))
      return { error: t("endMustBeInteger") };
    // 只填一个年份时只算这一年；起止颠倒时自动交换
    const start = parseInt(isBlank(yearStart) ? yearEnd : yearStart, 10);
    const end = parseInt(isBlank(yearEnd) ? yearStart : yearEnd, 10);
    return { years: [Math.min(start, end), Math.max(start, end)] };
  };

  const compute = async () => {
    setError("");
    if (calendars.length === 0 && !isAuto)
      return setError(t("chooseCalendarOrAuto"));
    const { years, error: yearError } = resolveYears();
    if (yearError) return setError(yearError);
    const [start, end] = years;
    const [min, max] = isAuto ? [-721, 1913] : [-3807, 9999]; // -3808 爲景初曆上元
    if (start < min || end > max)
      return setError(t(isAuto ? "autoRange" : "yearRange"));
    setYearStart(String(start));
    setYearEnd(String(end));

    // 自动模式下每年至少一部曆法，也要计入，否则全范围查询会一次渲染数千张表
    const units = (calendars.length + (isAuto ? 1 : 0)) * (end - start);
    if (!saveFile && units > MAX_DISPLAY_UNITS) return setError(t("tooMany"));

    try {
      const data = saveFile
        ? await worker.call(
            "calendar.outputFile",
            1,
            start,
            end,
            isAuto,
            calendars
          )
        : await worker.call(
            "calendar.outputNewmWeb",
            start,
            end,
            isAuto,
            calendars
          );
      if (saveFile) {
        setOutput(null);
        download(
          new Blob([data]),
          `calendar_${calendars}_${start}_${end}_${fileTimestamp()}.md`
        );
      } else {
        setOutput(data);
      }
    } catch (err) {
      setOutput(null);
      setError(worker.describeError(err));
    }
  };

  return (
    <>
      <div className="one-row">
        <div>
          <span>
            <MultiSelectMenu
              Calendars={NameList}
              placeholder={t("calendarPlaceholder")}
              onSelect={setCalendars}
            />
          </span>
          <Checkbox
            label={t("autoCalendar")}
            name="isAuto"
            checked={isAuto}
            onChange={(e) => setIsAuto(e.target.checked)}
          />
          <span style={{ marginLeft: "10px" }}>
            <Checkbox
              label={t("detail")}
              name="isDetail"
              checked={isDetail}
              onChange={(e) => setIsDetail(e.target.checked)}
            />
          </span>
        </div>
        <div>
          <span className="year-select">
            <Field
              aria-label={t("startYear")}
              value={yearStart}
              inputMode="numeric"
              onChange={(e) => setYearStart(e.target.value)}
            />
            <span className="year-end">
              <span>—</span>
              <Field
                aria-label={t("endYear")}
                value={yearEnd}
                inputMode="numeric"
                onChange={(e) => setYearEnd(e.target.value)}
              />
              {t("yearUnit") ? <span>{t("yearUnit")}</span> : null}
            </span>
          </span>
          <button
            onClick={compute}
            className="button1"
            disabled={worker.loading}
          >
            {t("compute")}
          </button>
          <Checkbox
            label={t("saveMarkdown")}
            name="download-file"
            checked={saveFile}
            onChange={(e) => setSaveFile(e.target.checked)}
          />
        </div>
        <Status
          loading={worker.loading}
          error={error}
          onCancel={worker.cancel}
        />
      </div>
      {output ? (
        <section className="main-render">
          {output.map((yearData, index) =>
            yearData.map((info, index2) => (
              <div key={`cal-${index}-${index2}`} className="single-cal">
                <h3>{info.Era}</h3>
                <p>
                  <YearInfo items={info.YearInfo} />
                </p>
                <EclipseInfo rows={info.EcliInfo} />
                {isDetail ? <MonthInfo rows={info.MonthInfo} /> : null}
                <CalendarTable info={info} />
              </div>
            ))
          )}
        </section>
      ) : null}
    </>
  );
}
