import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { BindClock1 } from "calc/engine/time.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";

export default function Deci2Clock() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [deci, setDeci] = useState("");

  const handle = () =>
    run(() => {
      return BindClock1(check.digits(deci, i18n.translate("dayFraction")));
    });

  return (
    <div>
      <ToolHeading
        title={i18n.translate("deci2ClockTitle")}
        help="deci2Clock"
      />
      <span className="year-select width3">
        <Field
          label={i18n.translate("dayFraction")}
          value={deci}
          inputMode="numeric"
          onChange={(e) => setDeci(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {i18n.translate("deci2ClockButton")}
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
