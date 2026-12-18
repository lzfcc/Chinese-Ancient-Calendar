import { Fragment, useRef, useState } from "react";
import { NameDayList, Para } from "calc/engine/params.js";
import SingleSelectMenu from "./SingleSelectMenu";
import { TabText, useI18n } from "./ui/i18n";
import { useCompute } from "./ui/hooks";
import { Field } from "./ui/Field";
import { Status } from "./ui/Status";
import { isBlank, isInteger } from "./ui/validate";
import { useHelp } from "./ui/Help";

const ORB_NAMES = ["黃", "靑", "白", "黑", "朱"];
const ORB_CLASSES = [
  "orb-yellow",
  "orb-green",
  "orb-white",
  "orb-black",
  "orb-red"
];

// 日格两侧的标签列，逐行对齐日格中的各段文字；null 为空行。各类曆法的行数不同
const SIDE_ROWS_TYPE13 = [
  null,
  null,
  "sideSun",
  null,
  null,
  "sideMoon",
  null,
  null,
  null,
  null,
  "sideDawn",
  "sideDusk"
];
const SIDE_ROWS_TYPE6 = [
  null,
  null,
  null,
  "sideSun",
  null,
  null,
  "sideMoon",
  null,
  null,
  null,
  "sideDawn",
  "sideDusk",
  "sideGods"
];
const SIDE_ROWS_OTHER = [
  null,
  null,
  null,
  "sideSun",
  null,
  null,
  "sideMoon",
  null,
  null,
  "sideDawn",
  "sideDusk",
  "sideGods"
];

const LEGEND = [
  ["ManGod", "legendJd"],
  ["Nayin", "legendNayin"],
  ["SunEqua", "legendEqua"],
  ["SunCec", "legendCec"],
  ["SunEclp", "legendEclp"],
  ["WhiteLon", "legendWhite"],
  ["MoonRise", "legendMoonRise"],
  ["Mapo", "legendMapo"],
  ["Rise", "legendRise"],
  ["HouName", "legendHou"],
  ["ManGod", "legendManGod"],
  ["Luck", "legendLuck"]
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

function SideColumn({ rows }) {
  const i18n = useI18n();
  return (
    <td style={{ minWidth: "1.5em" }}>
      {rows.map((key, index) => (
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
          const spans = Object.entries(obj).filter(
            ([, subValue]) => subValue !== undefined
          );
          if (spans.length === 0) return null;
          return (
            <p key={`paragraph-${key}-${index}`} className={key}>
              {spans.map(([subKey, subValue], spanIndex) => {
                // 七曜值日的颜色以序号表示，换成文字与对应样式
                const isOrb = subKey === "OrbColor";
                return (
                  <Fragment key={subKey}>
                    <span className={isOrb ? ORB_CLASSES[subValue] : subKey}>
                      {`${isOrb ? ORB_NAMES[subValue] : subValue}`}
                    </span>
                    {spanIndex !== spans.length - 1 && " "}
                  </Fragment>
                );
              })}
            </p>
          );
        });
      })}
    </div>
  );
}

function MonthTable({ month, info, sideRows }) {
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
        <SideColumn rows={sideRows} />
        {cells}
        <SideColumn rows={sideRows} />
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

function DayTableList({ data, calendar, titleRef }) {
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

  // 侧栏按结果所属的曆法画，计算后改选其他曆法不影响已显示的数据
  const { Type } = Para[calendar];
  const sideRows =
    Type === 13
      ? SIDE_ROWS_TYPE13
      : Type >= 6
        ? SIDE_ROWS_TYPE6
        : SIDE_ROWS_OTHER;

  return (
    <section className="day-render">
      <div className="daytitle-wrap">
        <h2 ref={titleRef} tabIndex={-1}>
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
            <MonthTable month={index + 1} info={info} sideRows={sideRows} />
          </div>
        </div>
      ))}
    </section>
  );
}

function EphemerisTool() {
  const i18n = useI18n();
  const helpToggle = useHelp("ephemeris", i18n.translate("tabEphemeris"));
  const worker = useCompute();
  const [calendar, setCalendar] = useState("");
  const [year, setYear] = useState("");
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");
  const titleRef = useRef(null);

  // 校验不合法时清掉上一次的结果，以免误把旧表当作这次输入的结果
  const fail = (message) => {
    setOutput(null);
    setError(message);
  };

  const compute = async () => {
    setError("");
    if (!calendar) return fail(i18n.translate("chooseCalendar"));
    if (isBlank(year)) return fail(i18n.translate("yearRequired"));
    if (!isInteger(year)) return fail(i18n.translate("yearMustBeInteger"));
    const YearStart = parseInt(year, 10);
    if (YearStart < -3807 || YearStart > 9999)
      return fail(i18n.translate("yearRange"));
    if (Para[calendar]?.YearMin > YearStart)
      return fail(
        i18n.translate("calendarYearMin", {
          calendar: NameDayList[calendar],
          year: Para[calendar].YearMin
        })
      );
    try {
      const data = await worker.call(
        "calendar.outputEphWeb",
        YearStart,
        calendar
      );
      if (!data?.DayData?.slice(1).some((month) => month?.length))
        return fail(i18n.translate("noAlmanacData"));
      setOutput({ data, calendar, year: YearStart });
    } catch (err) {
      setOutput(null);
      setError(worker.describeError(err));
    }
  };

  return (
    <>
      <div className="one-row">
        <span>
          <SingleSelectMenu
            Calendars={NameDayList}
            placeholder={i18n.translate("calendarPlaceholder")}
            onSelect={setCalendar}
          />
        </span>
        <span className="year-select">
          <Field
            aria-label={i18n.translate("year")}
            value={year}
            inputMode="numeric"
            onChange={(e) => setYear(e.target.value)}
            suffix={i18n.translate("yearUnit")}
          />
        </span>
        <button onClick={compute} className="button2" disabled={worker.loading}>
          {i18n.translate("compute")}
        </button>
        {helpToggle.button}
        <Status
          loading={worker.loading}
          error={error}
          onCancel={worker.cancel}
        />
        {output && !worker.loading && (
          <p className="form-status" aria-live="polite">
            <button
              type="button"
              className="link-button"
              onClick={() => {
                titleRef.current.focus({ preventScroll: true });
                titleRef.current.scrollIntoView({ block: "center" });
              }}
            >
              {i18n.translate("viewAlmanac", {
                calendar: NameDayList[output.calendar],
                year: output.year
              })}
            </button>
          </p>
        )}
      </div>
      {helpToggle.panel}
      <article>
        <ul>
          {LEGEND.map(([className, key]) => (
            <li key={key}>
              <span className={className}>{i18n.translate(key)}</span>
            </li>
          ))}
        </ul>
      </article>
      {output ? (
        <DayTableList
          data={output.data}
          calendar={output.calendar}
          titleRef={titleRef}
        />
      ) : null}
    </>
  );
}

// 本 tab 的命名空间：文字与说明在 src/app/locales/<语言>/ephemeris.yaml
export default function Ephemeris() {
  return (
    <TabText namespace="ephemeris">
      <EphemerisTool />
    </TabText>
  );
}
