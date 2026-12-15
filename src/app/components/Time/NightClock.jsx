import { useState } from "react";
import { BindNightClock } from "calc/engine/time.js";
import { useI18n } from "../ui/i18n";
import { InputError, useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";

export default function NightClock() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [deci, setDeci] = useState("8");
  const [rise, setRise] = useState("25");
  const [twilight, setTwilight] = useState("2.5");

  const handle = () =>
    run(() => {
      const time = check.digits(deci, i18n.translate("nightTime"));
      const sunrise = check.digits(rise, i18n.translate("sunrise"));
      check.number(twilight, i18n.translate("twilight"));
      try {
        return BindNightClock(time, sunrise, twilight);
      } catch (e) {
        // 計算函數只在所求時刻不在夜中時拋錯（「請輸入夜中時刻」）
        throw new InputError(e.message);
      }
    });

  return (
    <div>
      <ToolHeading
        title={i18n.translate("nightClockTitle")}
        help="nightClock"
      />
      <span className="year-select width3">
        <Field
          label={i18n.translate("nightTime")}
          value={deci}
          inputMode="numeric"
          onChange={(e) => setDeci(e.target.value)}
        />
        <Field
          label={i18n.translate("sunrise")}
          value={rise}
          inputMode="numeric"
          onChange={(e) => setRise(e.target.value)}
        />
        <Field
          label={i18n.translate("twilight")}
          value={twilight}
          inputMode="decimal"
          onChange={(e) => setTwilight(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {i18n.translate("nightClockButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <ResultTable rows={output} />
        </div>
      ) : null}
    </div>
  );
}
