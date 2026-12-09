import { useState } from "react";
import { Deci2Stage as deci2Stage } from "engine/time.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import messages from "./messages";

export default function Deci2Stage() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [deci, setDeci] = useState("2.88");

  const handle = () =>
    run(() => {
      check.nonNegative(deci, t("decimal"));
      return deci2Stage(deci);
    });

  return (
    <div>
      <h3>{t("deci2StageTitle")}</h3>
      <span className="year-select width3">
        <Field
          aria-label={t("decimal")}
          value={deci}
          inputMode="decimal"
          onChange={(e) => setDeci(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {t("deci2StageButton")}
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
