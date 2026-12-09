import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import SingleSelectMenu from "../SingleSelectMenu";
import { TuningOptions, Tuning as tuning } from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { checkString, parseRatio } from "./common";
import messages from "./messages";

export default function Tuning() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [mode, setMode] = useState("1");
  const [freq, setFreq] = useState("432");
  const [n, setN] = useState("");

  const handle = () =>
    tool.run(() => {
      check.positive(freq, t("baseFrequency"), {
        parse: parseRatio,
        allowFraction: true
      });
      checkString(check, n, t("gongString"));
      // 宮弦留空时传 undefined，让计算函数使用默认值；传空字符串会导致除以零
      return tuning(mode, freq, n === "" ? undefined : n);
    });

  const headers = [
    "",
    <span key="zhun" className="bc">
      {t("zhunfa")}
    </span>,
    t("pitchName"),
    t("solfegeName"),
    t("frequency"),
    t("adjacentCent"),
    <span key="hui1" className="bc">
      {t("huifa1")}
    </span>,
    t("pitchName"),
    t("solfegeName"),
    t("frequency"),
    t("adjacentCent"),
    <span key="hui2" className="bc">
      {t("huifa2")}
    </span>,
    t("solfegeName"),
    <span key="hui3" className="bc">
      {t("huifa3")}
    </span>,
    t("solfegeName"),
    <span key="hui4" className="bc">
      {t("huifa4")}
    </span>,
    t("solfegeName"),
    <>
      <span className="bc">{t("xinfaMilu")}</span>
      {t("frequency")}
    </>
  ];

  return (
    <div>
      <h3>{t("tuningTitle")}</h3>
      <span className="year-select">
        <span>
          {t("tuningMode")}
          <SingleSelectMenu
            Calendars={TuningOptions}
            onSelect={setMode}
            selected={mode}
          />
        </span>
        <Field
          label={` ${t("baseFrequency")}`}
          className="width2"
          value={freq}
          onChange={(e) => setFreq(e.target.value)}
        />
        <Field
          label={` ${t("gongString")}`}
          className="width1"
          value={n}
          onChange={(e) => setN(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {t("btnTuning")}
      </button>
      <PrecisionBadge kind="n/d" />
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
