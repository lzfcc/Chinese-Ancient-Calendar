import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import SingleSelectMenu from "../SingleSelectMenu";
import {
  TuningOptions,
  BetweenFret as betweenFret
} from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { checkString, ToggleBox, useTuningSelection } from "./common";
import { ToolHeading } from "../ui/Help";

export default function BetweenFret() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const { mode, setMode, temp, setTemp, temps } = useTuningSelection();
  const [n, setN] = useState("");
  const [isSimple, setIsSimple] = useState("0");

  const handle = () =>
    tool.run(() => {
      checkString(check, n, i18n.translate("gongString"));
      // 宮弦留空时传 undefined，让计算函数使用默认值；传空字符串会导致除以零
      return betweenFret(mode, temp, n === "" ? undefined : n, isSimple);
    });

  return (
    <div>
      <ToolHeading
        title={i18n.translate("betweenFretTitle")}
        help="betweenFret"
      />
      <span className="year-select">
        <span>
          {i18n.translate("tuningMode")}
          <SingleSelectMenu
            Calendars={TuningOptions}
            onSelect={setMode}
            selected={mode}
          />
        </span>
        <span>
          {i18n.translate("temperament")}
          <SingleSelectMenu
            Calendars={temps}
            onSelect={setTemp}
            selected={temp}
          />
        </span>
        <Field
          label={` ${i18n.translate("gongString")}`}
          className="width1"
          value={n}
          onChange={(e) => setN(e.target.value)}
        />
        <ToggleBox
          label={i18n.translate("simple")}
          value={isSimple}
          onChange={setIsSimple}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {i18n.translate("btnBetweenFret")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionBetweenFret" />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans table2" style={{ whiteSpace: "nowrap" }}>
          <div className="rowline">
            <ResultTable rows={tool.output} html />
          </div>
        </div>
      ) : null}
    </div>
  );
}
