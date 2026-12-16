import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { ContinuedFrac1, MAX_DIGITS } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { useChecks } from "../ui/checks";
import Formula from "./Formula";

export default function ContinuedFraction1() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [deci, setDeci] = useState("");

  const handle = () =>
    tool.run(() => {
      check.number(deci, i18n.translate("fieldDeci"));
      check.withinDigits(deci, i18n.translate("fieldDeci"), MAX_DIGITS);
      const { ans, step, ansPrint } = ContinuedFrac1(deci);
      return { ans, step, ansPrint };
    });

  const output = tool.output;
  return (
    <div className="one-row">
      <span className="year-select width4">
        <Field
          label={i18n.translate("deciLabel")}
          value={deci}
          onChange={(e) => setDeci(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-3">
        {i18n.translate("contFrac1Button")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExact" />
      <Status error={tool.error} />
      {output?.ans ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <Formula terms={output.ans} />
          <p>{output.ansPrint}</p>
          <p>{output.step}</p>
        </div>
      ) : null}
    </div>
  );
}
