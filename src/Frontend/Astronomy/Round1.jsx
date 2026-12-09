import { useState } from "react";
import { RoundL2HPrint } from "engine/equation.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import messages from "./messages";

export default function Round1() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [arc, setArc] = useState(68.500769);

  const compute = () =>
    run(() => {
      check.number(arc, t("round1Arc"));
      return RoundL2HPrint(arc);
    });

  return (
    <div className="one-row">
      <span className="year-select">
        <p className="note"></p>
        <Field
          label={t("round1Arc")}
          className="width3"
          value={arc}
          onChange={(e) => setArc(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-8">
        {t("round1Button")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <ResultTable
            headers={["", t("sagitta"), t("delta"), t("chord"), t("delta")]}
            rows={output}
          />
        </div>
      ) : null}
    </div>
  );
}
