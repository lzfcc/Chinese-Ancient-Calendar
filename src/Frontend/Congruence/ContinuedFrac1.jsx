import { useState } from "react";
import { ContinuedFrac1 } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useTranslation } from "../ui/i18n";
import { useChecks } from "../ui/checks";
import messages from "./messages";
import Formula from "./Formula";

export default function ContinuedFraction1() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [deci, setDeci] = useState("");

  const handle = () =>
    tool.run(() => {
      check.number(deci, t("fieldDeci"));
      const { ans, step, ansPrint } = ContinuedFrac1(deci);
      return { ans, step, ansPrint };
    });

  const output = tool.output;
  return (
    <div className="one-row">
      <span className="year-select width4">
        <Field
          label={t("deciLabel")}
          value={deci}
          onChange={(e) => setDeci(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-3">
        {t("contFrac1Button")}
      </button>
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
