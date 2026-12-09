import { useState } from "react";
import { RoundC2LHPrint } from "engine/equation.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { RowTable, useCheck } from "./common";
import messages from "./messages";

export default function Round2() {
  const { t } = useTranslation(messages);
  const check = useCheck();
  const { output, error, run } = useTool();
  const [chord, setChord] = useState(66.858059);

  const compute = () =>
    run(() => {
      check.number(chord, t("round2Chord"));
      return RoundC2LHPrint(chord);
    });

  return (
    <div className="one-row">
      <span className="year-select">
        <p className="note"></p>
        <Field
          label={t("round2Chord")}
          className="width3"
          value={chord}
          onChange={(e) => setChord(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-8">
        {t("round2Button")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <RowTable
            headers={[t("arc"), t("delta"), t("sagitta"), t("delta")]}
            rows={output}
          />
        </div>
      ) : null}
    </div>
  );
}
