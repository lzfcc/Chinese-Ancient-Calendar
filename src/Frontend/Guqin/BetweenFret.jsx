import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import SingleSelectMenu from "../SingleSelectMenu";
import {
  TuningOptions,
  GenList,
  BetweenFret as betweenFret
} from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { checkString, ToggleBox } from "./common";
import messages from "./messages";

export default function BetweenFret() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [mode, setMode] = useState("1");
  const [temp, setTemp] = useState("5");
  const [n, setN] = useState("");
  const [isSimple, setIsSimple] = useState("0");

  const handle = () =>
    tool.run(() => {
      checkString(check, n, t("gongString"));
      // 宮弦留空时传 undefined，让计算函数使用默认值；传空字符串会导致除以零
      return betweenFret(mode, temp, n === "" ? undefined : n, isSimple);
    });

  return (
    <div>
      <h3>{t("betweenFretTitle")}</h3>
      <span className="year-select">
        <span>
          {t("tuningMode")}
          <SingleSelectMenu
            Calendars={TuningOptions}
            onSelect={setMode}
            selected={mode}
          />
        </span>
        <span>
          {t("temperament")}
          <SingleSelectMenu
            Calendars={GenList}
            onSelect={setTemp}
            selected={temp}
          />
        </span>
        <Field
          label={` ${t("gongString")}`}
          className="width1"
          value={n}
          onChange={(e) => setN(e.target.value)}
        />
        <ToggleBox
          label={t("simple")}
          value={isSimple}
          onChange={setIsSimple}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {t("btnBetweenFret")}
      </button>
      <PrecisionBadge kind="n/d" />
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
