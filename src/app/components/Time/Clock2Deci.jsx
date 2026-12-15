import { useState } from "react";
import { Clock2Deci as clock2Deci } from "calc/engine/time.js";
import { useI18n } from "../ui/i18n";
import { InputError, useTool } from "../ui/hooks";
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
      try {
        return clock2Deci(clock);
      } catch (e) {
        // 計算函數只因格式不對而拋錯，其消息即輸入說明
        throw new InputError(e.message);
      }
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
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <ResultTable rows={output} />
        </div>
      ) : null}
    </div>
  );
}
