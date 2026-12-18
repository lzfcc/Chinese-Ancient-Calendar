import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { EraConvert } from "calc/engine/time.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function Year() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [year, setYear] = useState("");

  const handle = () =>
    run(() => {
      check.integer(year, i18n.translate("ceYear"));
      return EraConvert(year);
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("yearTitle")} help="year" />
      <span className="year-select width2">
        <Field
          label={i18n.translate("ceYear")}
          value={year}
          inputMode="numeric"
          onChange={(e) => setYear(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {i18n.translate("year2ScButton")}
      </button>
      <PrecisionBadge kind="integer" />
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{i18n.translate("yearScFormula")}</p>
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
