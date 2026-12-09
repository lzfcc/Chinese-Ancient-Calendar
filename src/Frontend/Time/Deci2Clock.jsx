import { useState } from "react";
import { BindClock1 } from "engine/time.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import messages from "./messages";

export default function Deci2Clock() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [deci, setDeci] = useState("");

  const handle = () =>
    run(() => {
      return BindClock1(check.digits(deci, t("dayFraction")));
    });

  return (
    <div>
      <h3>{t("deci2ClockTitle")}</h3>
      <span className="year-select width3">
        <Field
          label={t("dayFraction")}
          value={deci}
          inputMode="numeric"
          onChange={(e) => setDeci(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {t("deci2ClockButton")}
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
