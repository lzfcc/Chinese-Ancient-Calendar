import { useState } from "react";
import {
  MAX_DISPLAY_TABLES,
  MAX_FILE_TABLES,
  NameList,
  Para,
  countNewmTables
} from "calc/engine/params.js";
import MultiSelectMenu from "./MultiSelectMenu";
import { TabText, useI18n } from "./ui/i18n";
import { useCompute } from "./ui/hooks";
import { Checkbox, Field } from "./ui/Field";
import { Status } from "./ui/Status";
import { isBlank, isInteger } from "./ui/validate";
import { useHelp } from "./ui/Help";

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
  const i18n = useI18n();
  return (
    <table style={{ border: "none", textAlign: "right" }}>
      <thead>
        <tr>
          <td></td>
          <td>{i18n.translate("colMeanNewMoonFromSolstice")}</td>
          <td>{i18n.translate("colAnomaly")}</td>
          <td>{i18n.translate("colDraconic")}</td>
          <td>{i18n.translate("colMeanFullMoonFromSolstice")}</td>
          <td>{i18n.translate("colAnomaly")}</td>
          <td>{i18n.translate("colDraconic")}</td>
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
  const i18n = useI18n();
  if (!(rows || []).length) return null;
  return (
    <table style={{ border: "none", textAlign: "right" }}>
      <thead>
        <tr>
          <td></td>
          <td>{i18n.translate("colMagnitude")}</td>
          <td>{i18n.translate("colSunriseSunset")}</td>
          <td>{i18n.translate("colFirstContact")}</td>
          <td>{i18n.translate("colMaximum")}</td>
          <td>{i18n.translate("colLastContact")}</td>
          <td>{i18n.translate("colSunriseSunset")}</td>
          <td>{i18n.translate("colLongitudeAtMaximum")}</td>
          <td>{i18n.translate("colEclipticLatitude")}</td>
          <td>{i18n.translate("colRightAscension")}</td>
          <td>{i18n.translate("colDeclination")}</td>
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
  const i18n = useI18n();
  return (
    <table>
      <tbody>
        {Object.entries(info).map(([key, value]) =>
          Array.isArray(value) && value.length > 0 && key in TableRowNameMap ? (
            <tr key={key} className={key}>
              <th>
                {TableRowNameMap[key]
                  ? i18n.translate(TableRowNameMap[key])
                  : " "}
              </th>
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

function NewmTool() {
  const i18n = useI18n();
  const helpToggle = useHelp("newm", i18n.translate("tabNewm"));
  const worker = useCompute();
  // 用户开始填写（聚焦或点按表单中任一控件）时，先把古曆计算代码载入 worker，
  // 填写的几秒内下载完，第一次点「計算」不必再等；不用朔閏表的访客不会多下载
  const prefetch = () => worker.warm("calendar");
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
      return { error: i18n.translate("startMustBeInteger") };
    if (!isBlank(yearEnd) && !isInteger(yearEnd))
      return { error: i18n.translate("endMustBeInteger") };
    // 只填一个年份时只算这一年；起止颠倒时自动交换
    const start = parseInt(isBlank(yearStart) ? yearEnd : yearStart, 10);
    const end = parseInt(isBlank(yearEnd) ? yearStart : yearEnd, 10);
    return { years: [Math.min(start, end), Math.max(start, end)] };
  };

  // 校验不合法时清掉上一次的结果，以免误把旧表当作这次输入的结果
  const fail = (message) => {
    setOutput(null);
    setError(message);
  };

  const compute = async () => {
    setError("");
    if (calendars.length === 0 && !isAuto)
      return fail(i18n.translate("chooseCalendarOrAuto"));
    const { years, error: yearError } = resolveYears();
    if (yearError) return fail(yearError);
    const [start, end] = years;
    const [min, max] = isAuto ? [-721, 1913] : [-3807, 9999]; // -3808 爲景初曆上元
    if (start < min || end > max)
      return fail(i18n.translate(isAuto ? "autoRange" : "yearRange"));
    // 個別曆法外推過遠會出錯，參數中定有適用下限（YearMin）
    const tooEarly = calendars.find((name) => Para[name]?.YearMin > start);
    if (tooEarly)
      return fail(
        i18n.translate("calendarYearMin", {
          calendar: NameList[tooEarly],
          year: Para[tooEarly].YearMin
        })
      );
    setYearStart(String(start));
    setYearEnd(String(end));

    // 按实际份数计（含首尾年，逐年合并手选与自动选择的曆法），与 worker 中的限制相同
    const limit = saveFile ? MAX_FILE_TABLES : MAX_DISPLAY_TABLES;
    if (countNewmTables(start, end, isAuto, calendars, limit) > limit)
      return fail(
        saveFile
          ? i18n.translate("tooManyForFile", { max: limit })
          : i18n.translate("tooMany")
      );

    try {
      const data = saveFile
        ? await worker.call(
            "calendar.outputFileText",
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
      <div className="one-row" onFocus={prefetch} onPointerDown={prefetch}>
        <div>
          <span>
            <MultiSelectMenu
              Calendars={NameList}
              placeholder={i18n.translate("calendarPlaceholder")}
              onSelect={setCalendars}
            />
          </span>
          <Checkbox
            label={i18n.translate("autoCalendar")}
            name="isAuto"
            checked={isAuto}
            onChange={(e) => setIsAuto(e.target.checked)}
          />
          <span style={{ marginLeft: "10px" }}>
            <Checkbox
              label={i18n.translate("detail")}
              name="isDetail"
              checked={isDetail}
              onChange={(e) => setIsDetail(e.target.checked)}
            />
          </span>
        </div>
        <div>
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
              {i18n.translate("yearUnit") ? (
                <span>{i18n.translate("yearUnit")}</span>
              ) : null}
            </span>
          </span>
          <button
            onClick={compute}
            className="button1"
            disabled={worker.loading}
          >
            {i18n.translate("compute")}
          </button>
          <Checkbox
            label={i18n.translate("saveMarkdown")}
            name="download-file"
            checked={saveFile}
            onChange={(e) => setSaveFile(e.target.checked)}
          />
          {helpToggle.button}
        </div>
        <Status
          loading={worker.loading}
          error={error}
          onCancel={worker.cancel}
        />
      </div>
      {helpToggle.panel}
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

// 本 tab 的命名空间：文字与说明在 src/app/locales/<语言>/newm.yaml
export default function Newm() {
  return (
    <TabText namespace="newm">
      <NewmTool />
    </TabText>
  );
}
