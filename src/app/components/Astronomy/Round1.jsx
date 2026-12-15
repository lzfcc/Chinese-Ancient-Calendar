import { useState } from "react";
import { RoundL2HPrint } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";

export default function Round1() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [arc, setArc] = useState(68.500769);

  const compute = () =>
    run(() => {
      check.number(arc, i18n.translate("round1Arc"));
      return RoundL2HPrint(arc);
    });

  return (
    <div className="one-row">
      <span className="year-select">
        <p className="note"></p>
        <Field
          label={i18n.translate("round1Arc")}
          className="width3"
          value={arc}
          onChange={(e) => setArc(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-8">
        {i18n.translate("round1Button")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <ResultTable
            headers={[
              "",
              i18n.translate("sagitta"),
              i18n.translate("delta"),
              i18n.translate("chord"),
              i18n.translate("delta")
            ]}
            rows={output}
          />
        </div>
      ) : null}
    </div>
  );
}
