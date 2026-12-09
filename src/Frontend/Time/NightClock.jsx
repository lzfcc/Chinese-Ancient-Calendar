import { useState } from "react";
import { BindNightClock } from "engine/time.js";
import { useTranslation } from "../ui/i18n";
import { InputError, useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import messages from "./messages";

export default function NightClock() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [deci, setDeci] = useState("8");
  const [rise, setRise] = useState("25");
  const [twilight, setTwilight] = useState("2.5");

  const handle = () =>
    run(() => {
      const time = check.digits(deci, t("nightTime"));
      const sunrise = check.digits(rise, t("sunrise"));
      check.number(twilight, t("twilight"));
      try {
        return BindNightClock(time, sunrise, twilight);
      } catch (e) {
        // 計算函數只在所求時刻不在夜中時拋錯（「請輸入夜中時刻」）
        throw new InputError(e.message);
      }
    });

  return (
    <div>
      <h3>{t("nightClockTitle")}</h3>
      <span className="year-select width3">
        <Field
          label={t("nightTime")}
          value={deci}
          inputMode="numeric"
          onChange={(e) => setDeci(e.target.value)}
        />
        <Field
          label={t("sunrise")}
          value={rise}
          inputMode="numeric"
          onChange={(e) => setRise(e.target.value)}
        />
        <Field
          label={t("twilight")}
          value={twilight}
          inputMode="decimal"
          onChange={(e) => setTwilight(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {t("nightClockButton")}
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
