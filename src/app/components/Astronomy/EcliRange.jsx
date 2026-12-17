import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Cycle2Node } from "calc/engine/astronomy.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function EcliRange() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [cycle, setCycle] = useState("404/465");
  const [lunar, setLunar] = useState("659/1242");

  const compute = () =>
    run(() => {
      check.required(cycle, i18n.translate("cycleCycle"));
      check.required(lunar, i18n.translate("lunar"));
      return Cycle2Node(cycle, lunar);
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("cycleTitle")} help="cycle" />
      <span className="year-select">
        <Field
          label={i18n.translate("cycleCycle")}
          suffix={i18n.translate("cycleMonthUnit")}
          className="width3"
          value={cycle}
          onChange={(e) => setCycle(e.currentTarget.value)}
        />
        <Field
          label={i18n.translate("lunar")}
          suffix={i18n.translate("dayUnit")}
          className="width3"
          value={lunar}
          onChange={(e) => setLunar(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-7">
        {i18n.translate("cycleButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionCycle" />
      <PrecisionBadge kind=".64" note="precisionCycle" />
      <Status error={error} />
      {output ? (
        <div className="ans">
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
