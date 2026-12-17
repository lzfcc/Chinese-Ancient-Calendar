import { useState } from "react";
import { RoundH2LCPrint } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";

export default function Round() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [h, setH] = useState(10);

  const compute = () =>
    run(() => {
      check.number(h, i18n.translate("sagitta"));
      return RoundH2LCPrint(h);
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("roundTitle")} help="round" />
      <span className="year-select">
        <Field
          label={i18n.translate("sagitta")}
          className="width3"
          value={h}
          onChange={(e) => setH(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-8">
        {i18n.translate("roundButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <ResultTable
            headers={[
              "",
              i18n.translate("arc"),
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
