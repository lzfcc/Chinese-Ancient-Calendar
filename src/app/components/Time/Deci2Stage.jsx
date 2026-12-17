import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Deci2Stage as deci2Stage } from "calc/engine/time.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";

export default function Deci2Stage() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [deci, setDeci] = useState("2.88");

  const handle = () =>
    run(() => {
      check.nonNegative(deci, i18n.translate("decimal"));
      return deci2Stage(deci);
    });

  return (
    <div>
      <ToolHeading
        title={i18n.translate("deci2StageTitle")}
        help="deci2Stage"
      />
      <span className="year-select width3">
        <Field
          aria-label={i18n.translate("decimal")}
          value={deci}
          inputMode="decimal"
          onChange={(e) => setDeci(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {i18n.translate("deci2StageButton")}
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
