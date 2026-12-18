import { Fragment, useState } from "react";
import { MansSystemList } from "calc/engine/params.js";
import SingleSelectMenu from "../SingleSelectMenu";
import { useI18n } from "../ui/i18n";
import { useCompute } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { isBlank, isInteger, isNumber } from "../ui/validate";
import { ToolHeading } from "../ui/Help";

const MIN_YEAR = -2000;
// 年曆的朔閏用 DE 曆表，算一年要用到下一年的資料，資料止於 2500-01-01（suspected-bugs #47）
const MAX_YEAR = 2497;

// 日格两侧的标签列，逐行对齐日格中的各段文字；null 为空行
const SIDE_LABELS = {
  2: "sideSun",
  7: "sideMoon",
  12: "sideSaturn",
  17: "sideJupiter",
  22: "sideMars",
  27: "sideVenus",
  32: "sideMercury",
  37: "sideDawn",
  38: "sideDusk"
};
const SIDE_ROWS = Array.from({ length: 39 }, (_, i) => SIDE_LABELS[i] ?? null);

const LEGEND = [
  ["Hori", "legendHori"],
  ["SunEqua", "legendEqua"],
  ["SunCec", "legendCec"],
  ["SunEclp", "legendEclp"],
  ["Morningstar", "legendMorning"]
];

const SITES = [
  "siteNanjing",
  "siteChangan",
  "siteYangcheng",
  "siteLuoyang",
  "siteYuetai",
  "siteDadu"
];

// 每行显示的日数
const COL = 10;

function ColorTable({ rows }) {
  return (
    <table>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, colIndex) => {
              const [key, value] = Object.entries(cell)[0];
              return (
                <td key={colIndex} className={key}>
                  {value}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SideColumn() {
  const i18n = useI18n();
  return (
    <td style={{ minWidth: "1.5em" }}>
      {SIDE_ROWS.map((key, index) => (
        <p key={index} className={index === 0 ? "Sc" : undefined}>
          {key ? i18n.translate(key) : "\u00a0"}
        </p>
      ))}
    </td>
  );
}

function DayDetail({ day }) {
  const entries = Object.entries(day).filter(
    ([key, value]) => key !== "MonColor" && value !== undefined
  );
  return (
    <div>
      {entries.map(([key, value]) => {
        if (!Array.isArray(value))
          return (
            <p key={key} className={key}>
              <span className={key}>{value}</span>
            </p>
          );
        return value.map((obj, index) => {
          if (!obj) return null;
          // 值为 0 的项也显示（作者确认，author-review R13）
          const spans = Object.entries(obj).filter(
            ([, subValue]) => subValue !== undefined
          );
          if (spans.length === 0) return null;
          return (
            <p key={`paragraph-${key}-${index}`} className={key}>
              {spans.map(([subKey, subValue], spanIndex) => (
                <Fragment key={subKey}>
                  <span className={subKey}>{`${subValue}`}</span>
                  {spanIndex !== spans.length - 1 && " "}
                </Fragment>
              ))}
            </p>
          );
        });
      })}
    </div>
  );
}

function MonthTable({ month, info }) {
  const rows = [];
  for (let start = 1; start < info.length; start += COL) {
    const end = Math.min(start + COL - 1, info.length - 1);
    const cells = [];
    for (let k = start; k <= end; k++) {
      cells.push(
        <td key={`${month}-${k}`} className="day-table-cell">
          <DayDetail day={info[k]} />
        </td>
      );
    }
    rows.push(
      <tr key={`row-${start}`}>
        <SideColumn />
        {cells}
        <SideColumn />
      </tr>
    );
  }
  return (
    <div className="day-table">
      <table>
        <tbody>{rows}</tbody>
      </table>
    </div>
  );
}

function DayTableList({ data }) {
  const {
    MonName,
    MonInfo,
    MonColor,
    DayData,
    Era,
    Title,
    DayAccum,
    YearGod,
    YearColor
  } = data;
  const list = DayData.slice(1);
  if (!list.length) return null;
  return (
    <section className="day-render">
      <div className="daytitle-wrap">
        <h2>
          <span className="daytitle-1">{Era}</span>
          <br />
          {Title}
        </h2>
        <p className="DayAccum">{DayAccum}</p>
        <p>{YearGod}</p>
        {YearColor && (
          <div className="YearColor">
            <ColorTable rows={YearColor} />
          </div>
        )}
      </div>
      <hr />
      {list.map((info, index) => (
        <div className="single-cal" key={index}>
          <h3>{MonName[index + 1]}</h3>
          <p>{MonInfo[index + 1]}</p>
          {MonColor[index + 1] && (
            <span className="YearColor">
              <ColorTable rows={MonColor[index + 1]} />
            </span>
          )}
          <div>
            <MonthTable month={index + 1} info={info} />
          </div>
        </div>
      ))}
    </section>
  );
}

export default function Eph() {
  const i18n = useI18n();
  const worker = useCompute();
  const [year, setYear] = useState("");
  const [longitude, setLongitude] = useState("116.428");
  const [latitude, setLatitude] = useState("39.906");
  const [height, setHeight] = useState("0.06");
  const [mansSystem, setMansSystem] = useState("Shi");
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");

  const validate = () => {
    if (!isBlank(year) && !isInteger(year))
      return i18n.translate("yearMustBeInteger");
    for (const [value, name] of [
      [longitude, "longitudeName"],
      [latitude, "latitudeName"],
      [height, "heightName"]
    ]) {
      if (!isNumber(value))
        return i18n.translate("mustBeNumber", { field: i18n.translate(name) });
    }
    if (Math.abs(Number(latitude)) > 90)
      return i18n.translate("outOfRange", {
        field: i18n.translate("latitudeName"),
        min: -90,
        max: 90
      });
    return "";
  };

  // 校验不合法时清掉上一次的结果，以免误把旧表当作这次输入的结果
  const fail = (message) => {
    setOutput(null);
    setError(message);
  };

  const compute = async () => {
    setError("");
    const message = validate();
    if (message) return fail(message);
    // 未填年份：按今年计算，并写回输入框；计算用的就是框中的文字
    const YearStart = isBlank(year)
      ? new Date().getFullYear()
      : parseInt(year, 10);
    const yearText = String(YearStart);
    setYear(yearText);
    if (YearStart < MIN_YEAR || YearStart > MAX_YEAR)
      return fail(i18n.translate("ephYearRange"));
    try {
      const data = await worker.call(
        "modern.outputEphModernWeb",
        yearText,
        longitude,
        latitude,
        height,
        mansSystem
      );
      setOutput(data);
    } catch (err) {
      setOutput(null);
      setError(worker.describeError(err));
    }
  };

  return (
    <>
      <ToolHeading as="h2" title={i18n.translate("ephTitle")} help="eph" />
      <span className="year-select">
        <Field
          aria-label={i18n.translate("year")}
          value={year}
          inputMode="numeric"
          onChange={(e) => setYear(e.target.value)}
          suffix={i18n.translate("ephYearUnit")}
        />
        <Field
          label={i18n.translate("ephLongitude")}
          className="width3"
          value={longitude}
          inputMode="decimal"
          onChange={(e) => setLongitude(e.target.value)}
        />
        <Field
          label={i18n.translate("latitude")}
          className="width3"
          value={latitude}
          inputMode="decimal"
          onChange={(e) => setLatitude(e.target.value)}
        />
        <Field
          label={i18n.translate("height")}
          className="width2"
          value={height}
          inputMode="decimal"
          onChange={(e) => setHeight(e.target.value)}
          suffix={i18n.translate("kmMansSystem")}
        />
      </span>
      <span>
        <SingleSelectMenu
          Calendars={MansSystemList}
          selected={mansSystem}
          onSelect={setMansSystem}
        />
      </span>
      <button onClick={compute} className="button2" disabled={worker.loading}>
        {i18n.translate("ephCompute")}
      </button>
      <Status loading={worker.loading} error={error} onCancel={worker.cancel} />
      <p>
        {LEGEND.map(([className, key], index) => (
          <Fragment key={key}>
            {index > 0 ? "\u00a0" : null}
            <span className={className}>{i18n.translate(key)}</span>
          </Fragment>
        ))}
      </p>
      <article>
        <ul>
          {SITES.map((key) => (
            <li key={key}>{i18n.translate(key)}</li>
          ))}
        </ul>
      </article>
      {output ? <DayTableList data={output} /> : null}
    </>
  );
}
