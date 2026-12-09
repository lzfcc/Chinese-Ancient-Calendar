import { Fragment, useState } from "react";
import { MansSystemList } from "engine/params.js";
import SingleSelectMenu from "../SingleSelectMenu";
import MyWorker from "workers/worker_modern.mjs?worker";
import { useTranslation } from "../ui/i18n";
import { useWorker } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import commonMessages from "../ui/common-messages";
import { isBlank, isInteger, isNumber } from "../ui/validate";
import messages from "./messages";

const MIN_YEAR = -2000;
const MAX_YEAR = 2500;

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
  const { t } = useTranslation(messages);
  return (
    <td style={{ minWidth: "1.5em" }}>
      {SIDE_ROWS.map((key, index) => (
        <p key={index} className={index === 0 ? "Sc" : undefined}>
          {key ? t(key) : "\u00a0"}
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
          // 值为 0 的项不显示（作者原有处理，待作者确认是否有意，见 docs/frontend-audit.md M6）
          const spans = Object.entries(obj).filter(
            ([, subValue]) => subValue !== 0 && subValue !== undefined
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
  const { t } = useTranslation(messages);
  const { t: tc } = useTranslation(commonMessages);
  const worker = useWorker(() => new MyWorker());
  const [year, setYear] = useState("");
  const [longitude, setLongitude] = useState("116.428");
  const [latitude, setLatitude] = useState("39.906");
  const [height, setHeight] = useState("0.06");
  const [mansSystem, setMansSystem] = useState("Shi");
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");

  const validate = () => {
    if (!isBlank(year) && !isInteger(year)) return t("yearMustBeInteger");
    for (const [value, name] of [
      [longitude, "longitudeName"],
      [latitude, "latitudeName"],
      [height, "heightName"]
    ]) {
      if (!isNumber(value)) return tc("mustBeNumber", { field: t(name) });
    }
    if (Math.abs(Number(latitude)) > 90)
      return tc("outOfRange", { field: t("latitudeName"), min: -90, max: 90 });
    return "";
  };

  const compute = async () => {
    setError("");
    const message = validate();
    if (message) return setError(message);
    // 未填年份：按今年计算
    const YearStart = isBlank(year)
      ? new Date().getFullYear()
      : parseInt(year, 10);
    setYear(String(YearStart));
    if (YearStart < MIN_YEAR || YearStart > MAX_YEAR)
      return setError(t("ephYearRange"));
    try {
      const data = await worker.call({
        eventName: "Eph",
        YearStart,
        Longitude: longitude,
        Latitude: latitude,
        h: height,
        MansSystem: mansSystem
      });
      setOutput(data);
    } catch (err) {
      setOutput(null);
      setError(worker.describeError(err));
    }
  };

  return (
    <>
      <h2>{t("ephTitle")}</h2>
      <span className="year-select">
        <Field
          aria-label={t("year")}
          value={year}
          inputMode="numeric"
          onChange={(e) => setYear(e.target.value)}
          suffix={t("ephYearUnit")}
        />
        <Field
          label={t("ephLongitude")}
          className="width3"
          value={longitude}
          inputMode="decimal"
          onChange={(e) => setLongitude(e.target.value)}
        />
        <Field
          label={t("latitude")}
          className="width3"
          value={latitude}
          inputMode="decimal"
          onChange={(e) => setLatitude(e.target.value)}
        />
        <Field
          label={t("height")}
          className="width2"
          value={height}
          inputMode="decimal"
          onChange={(e) => setHeight(e.target.value)}
          suffix={t("kmMansSystem")}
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
        {t("ephCompute")}
      </button>
      <Status loading={worker.loading} error={error} onCancel={worker.cancel} />
      <p>
        {LEGEND.map(([className, key], index) => (
          <Fragment key={key}>
            {index > 0 ? "\u00a0" : null}
            <span className={className}>{t(key)}</span>
          </Fragment>
        ))}
      </p>
      <article>
        <ul>
          {SITES.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ul>
      </article>
      {output ? <DayTableList data={output} /> : null}
    </>
  );
}
