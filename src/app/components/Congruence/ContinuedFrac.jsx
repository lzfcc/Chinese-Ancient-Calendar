import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { ContinuedFrac, MAX_DIGITS } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";
import Formula from "./Formula";

export default function ContinuedFraction() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [fracA, setFracA] = useState("399");
  const [fracB, setFracB] = useState("752");

  const handle = () =>
    tool.run(() => {
      check.number(fracA, i18n.translate("fieldNumer"));
      check.withinDigits(fracA, i18n.translate("fieldNumer"), MAX_DIGITS);
      check.number(fracB, i18n.translate("fieldDenomOfFrac"));
      check.withinDigits(fracB, i18n.translate("fieldDenomOfFrac"), MAX_DIGITS);
      if (Number(fracB) === 0) check.fail(i18n.translate("denominatorZero"));
      const { z, zPrint, Result } = ContinuedFrac(fracA, fracB);
      return { z, zPrint, Result };
    });

  const output = tool.output;
  return (
    <div>
      <ToolHeading title={i18n.translate("contFracTitle")} help="contFrac" />
      <span className="year-select width4">
        <Field
          label={i18n.translate("numerLabel")}
          value={fracA}
          onChange={(e) => setFracA(e.target.value)}
        />
        <Field
          label={i18n.translate("denomOfFracLabel")}
          value={fracB}
          onChange={(e) => setFracB(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-3">
        {i18n.translate("contFracButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExact" />
      <Status error={tool.error} />
      {output?.zPrint ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <Formula terms={output.z} />
          <p>{output.zPrint}</p>
          <p>{output.Result}</p>
        </div>
      ) : null}
    </div>
  );
}
