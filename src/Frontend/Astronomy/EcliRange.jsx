import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { Cycle2Node } from "engine/astronomy.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function EcliRange() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [cycle, setCycle] = useState("404/465");
  const [lunar, setLunar] = useState("659/1242");

  const compute = () =>
    run(() => {
      check.required(cycle, t("cycleCycle"));
      check.required(lunar, t("lunar"));
      return Cycle2Node(cycle, lunar);
    });

  return (
    <div>
      <h3>{t("cycleTitle")}</h3>
      <span className="year-select">
        <Field
          label={t("cycleCycle")}
          suffix={t("cycleMonthUnit")}
          className="width3"
          value={cycle}
          onChange={(e) => setCycle(e.currentTarget.value)}
        />
        <Field
          label={t("lunar")}
          suffix={t("dayUnit")}
          className="width3"
          value={lunar}
          onChange={(e) => setLunar(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-7">
        {t("cycleButton")}
      </button>
      <PrecisionBadge kind="n/d" />
      <PrecisionBadge kind=".64" />
      <Status error={error} />
      {output ? (
        <div className="ans">
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
