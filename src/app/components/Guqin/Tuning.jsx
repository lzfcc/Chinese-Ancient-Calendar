import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import SingleSelectMenu from "../SingleSelectMenu";
import { TuningOptions, Tuning as tuning } from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { checkString, parseRatio } from "./common";
import { ToolHeading } from "../ui/Help";

export default function Tuning() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [mode, setMode] = useState("1");
  const [freq, setFreq] = useState("432");
  const [n, setN] = useState("");

  const handle = () =>
    tool.run(() => {
      check.positive(freq, i18n.translate("baseFrequency"), {
        parse: parseRatio,
        allowFraction: true
      });
      checkString(check, n, i18n.translate("gongString"));
      // 宮弦留空时传 undefined，让计算函数使用默认值；传空字符串会导致除以零
      return tuning(mode, freq, n === "" ? undefined : n);
    });

  const headers = [
    "",
    <span key="zhun" className="bc">
      {i18n.translate("zhunfa")}
    </span>,
    i18n.translate("pitchName"),
    i18n.translate("solfegeName"),
    i18n.translate("frequency"),
    i18n.translate("adjacentCent"),
    <span key="hui1" className="bc">
      {i18n.translate("huifa1")}
    </span>,
    i18n.translate("pitchName"),
    i18n.translate("solfegeName"),
    i18n.translate("frequency"),
    i18n.translate("adjacentCent"),
    <span key="hui2" className="bc">
      {i18n.translate("huifa2")}
    </span>,
    i18n.translate("solfegeName"),
    <span key="hui3" className="bc">
      {i18n.translate("huifa3")}
    </span>,
    i18n.translate("solfegeName"),
    <span key="hui4" className="bc">
      {i18n.translate("huifa4")}
    </span>,
    i18n.translate("solfegeName"),
    <>
      <span className="bc">{i18n.translate("xinfaMilu")}</span>
      {i18n.translate("frequency")}
    </>
  ];

  return (
    <div>
      <ToolHeading title={i18n.translate("tuningTitle")} help="tuning" />
      <span className="year-select">
        <span>
          {i18n.translate("tuningMode")}
          <SingleSelectMenu
            Calendars={TuningOptions}
            onSelect={setMode}
            selected={mode}
          />
        </span>
        <Field
          label={` ${i18n.translate("baseFrequency")}`}
          className="width2"
          value={freq}
          onChange={(e) => setFreq(e.target.value)}
        />
        <Field
          label={` ${i18n.translate("gongString")}`}
          className="width1"
          value={n}
          onChange={(e) => setN(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {i18n.translate("btnTuning")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionTuning" />
      <Status error={tool.error} />
      {tool.output?.Print ? (
        <div className="ans table2" style={{ whiteSpace: "nowrap" }}>
          <h3>{tool.output.TuneName}</h3>
          <ResultTable headers={headers} rows={tool.output.Print} html />
        </div>
      ) : null}
    </div>
  );
}
