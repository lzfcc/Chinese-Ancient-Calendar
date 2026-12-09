import { useState } from "react";
import { Clock2Deci as clock2Deci } from "engine/time.js";
import { useTranslation } from "../ui/i18n";
import { InputError, useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import messages from "./messages";

export default function Clock2Deci() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [clock, setClock] = useState("子正四刻");

  const handle = () =>
    run(() => {
      check.required(clock, t("clockTime"));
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
          label={t("clockTime")}
          value={clock}
          onChange={(e) => setClock(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {t("clock2DeciButton")}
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
