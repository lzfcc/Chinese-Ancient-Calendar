import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Clock2Deci as clock2Deci } from "calc/engine/time.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";

export default function Clock2Deci() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [clock, setClock] = useState("子正四刻");

  const handle = () =>
    run(() => {
      check.required(clock, i18n.translate("clockTime"));
      // 格式不對時計算函數拋出帶錯誤碼的錯誤，由 useTool 顯示翻譯好的說明
      return clock2Deci(clock.trim());
    });

  return (
    <div>
      <span className="year-select width3">
        <Field
          label={i18n.translate("clockTime")}
          value={clock}
          onChange={(e) => setClock(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {i18n.translate("clock2DeciButton")}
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
