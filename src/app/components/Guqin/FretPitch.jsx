import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import SingleSelectMenu from "../SingleSelectMenu";
import { TuningOptions, FretPitch as fretPitch } from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { checkString, useTuningSelection } from "./common";
import { ToolHeading } from "../ui/Help";

const FRETS = ["13", "12", "11", "10", "9", "8", "7", "6", "5", "4", "3"];
const FRETS_TAIL = ["2", "1", "卜"];

export default function FretPitch() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const { mode, setMode, temp, setTemp, temps } = useTuningSelection();
  const [n, setN] = useState("");

  const handle = () =>
    tool.run(() => {
      checkString(check, n, i18n.translate("gongString"));
      // 宮弦留空时传 undefined，让计算函数使用默认值；传空字符串会导致除以零
      const result = fretPitch(mode, temp, n === "" ? undefined : n);
      // 不支持的组合返回提示文字（"無此律制"）
      if (typeof result === "string")
        check.fail(
          i18n.translate("noSuchTemperament", { temperament: temps[temp] })
        );
      return result;
    });

  const stoppedHeaders = [
    "",
    i18n.translate("open"),
    "卜卜",
    "卜",
    ...FRETS,
    ...FRETS_TAIL
  ];
  const harmonicHeaders = ["", "卜卜", "卜", ...FRETS, ...FRETS_TAIL];
  const sevenLimitHeaders = ["", "◆6", "◆5", "◆4", "◆3", "◆2", "◆1"];
  const output = tool.output;

  return (
    <div>
      <ToolHeading title={i18n.translate("fretPitchTitle")} help="fretPitch" />
      <p className="note"></p>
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
      </span>
      <button onClick={handle} className="button4-1">
        {i18n.translate("btnFretPitch")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExactFraction" />
      <Status error={tool.error} />
      {output?.Print1 ? (
        <div className="ans table2" style={{ whiteSpace: "nowrap" }}>
          <div className="rowline">
            <h3>{i18n.translate("stopped")}</h3>
            <ResultTable headers={stoppedHeaders} rows={output.Print1} html />
          </div>
          <div className="table-narrow">
            <ResultTable rows={output.Name1Print} html showTitle={false} />
          </div>
          <div className="rowline">
            <h3>{i18n.translate("harmonics")}</h3>
            <ResultTable headers={harmonicHeaders} rows={output.Print2} html />
          </div>
          <div className="table-narrow">
            <ResultTable rows={output.Name2Print} html showTitle={false} />
          </div>
          <div className="rowline">
            <h3>{i18n.translate("sevenLimit")}</h3>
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
