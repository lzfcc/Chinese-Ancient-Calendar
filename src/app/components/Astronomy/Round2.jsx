import { useState } from "react";
import { RoundC2LHPrint } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";

export default function Round2() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [chord, setChord] = useState(66.858059);

  const compute = () =>
    run(() => {
      check.number(chord, i18n.translate("round2Chord"));
      return RoundC2LHPrint(chord);
    });

  return (
    <div className="one-row">
      <span className="year-select">
        <p className="note"></p>
        <Field
          label={i18n.translate("round2Chord")}
          className="width3"
          value={chord}
          onChange={(e) => setChord(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-8">
        {i18n.translate("round2Button")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <ResultTable
            headers={[
              "",
              i18n.translate("arc"),
              i18n.translate("delta"),
              i18n.translate("sagitta"),
              i18n.translate("delta")
            ]}
            rows={output}
          />
        </div>
      ) : null}
    </div>
  );
}
