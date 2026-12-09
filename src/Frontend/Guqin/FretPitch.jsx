import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import SingleSelectMenu from "../SingleSelectMenu";
import {
  TuningOptions,
  GenList,
  FretPitch as fretPitch
} from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { checkString } from "./common";
import messages from "./messages";

const FRETS = ["13", "12", "11", "10", "9", "8", "7", "6", "5", "4", "3"];
const FRETS_TAIL = ["2", "1", "卜"];

export default function FretPitch() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [mode, setMode] = useState("1");
  const [temp, setTemp] = useState("5");
  const [n, setN] = useState("");

  const handle = () =>
    tool.run(() => {
      checkString(check, n, t("gongString"));
      // 宮弦留空时传 undefined，让计算函数使用默认值；传空字符串会导致除以零
      const result = fretPitch(mode, temp, n === "" ? undefined : n);
      // 不支持的组合返回提示文字（"無此律制"）
      if (typeof result === "string")
        check.fail(t("noSuchTemperament", { temperament: GenList[temp] }));
      return result;
    });

  const stoppedHeaders = ["", t("open"), "卜卜", "卜", ...FRETS, ...FRETS_TAIL];
  const harmonicHeaders = ["", "卜卜", "卜", ...FRETS, ...FRETS_TAIL];
  const sevenLimitHeaders = ["", "◆6", "◆5", "◆4", "◆3", "◆2", "◆1"];
  const output = tool.output;

  return (
    <div>
      <h3>{t("fretPitchTitle")}</h3>
      <p className="note"></p>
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
      </span>
      <button onClick={handle} className="button4-1">
        {t("btnFretPitch")}
      </button>
      <PrecisionBadge kind="n/d" />
      <Status error={tool.error} />
      {output?.Print1 ? (
        <div className="ans table2" style={{ whiteSpace: "nowrap" }}>
          <div className="rowline">
            <h3>{t("stopped")}</h3>
            <ResultTable headers={stoppedHeaders} rows={output.Print1} html />
          </div>
          <div className="table-narrow">
            <ResultTable rows={output.Name1Print} html showTitle={false} />
          </div>
          <div className="rowline">
            <h3>{t("harmonics")}</h3>
            <ResultTable headers={harmonicHeaders} rows={output.Print2} html />
          </div>
          <div className="table-narrow">
            <ResultTable rows={output.Name2Print} html showTitle={false} />
          </div>
          <div className="rowline">
            <h3>{t("sevenLimit")}</h3>
            <ResultTable
              headers={sevenLimitHeaders}
              rows={output.Print3}
              html
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
