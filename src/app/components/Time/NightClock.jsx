import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { BindNightClock } from "calc/engine/time.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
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
      // 不在夜中、日出與昏明不合時，計算函數拋出帶錯誤碼的錯誤，由 useTool 顯示翻譯好的提示
      return BindNightClock(time, sunrise, twilight);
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
      <PrecisionBadge kind="n/d" note="precisionExactTime" />
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <ResultTable rows={output} />
        </div>
      ) : null}
    </div>
  );
}
