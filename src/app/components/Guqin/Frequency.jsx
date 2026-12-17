import { useState } from "react";
import { Frequency as frequencyOf } from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { useChecks } from "../ui/checks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";

export default function Frequency() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [a, setA] = useState("");

  const handle = () =>
    tool.run(() => {
      check.number(a, i18n.translate("cent"));
      return frequencyOf(a);
    });

  return (
    <div>
      <span className="year-select width3">
        <Field
          label={i18n.translate("cent")}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {i18n.translate("btnFrequency")}
      </button>
      <Status error={tool.error} />
      {tool.output !== null ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>
            {i18n.translate("frequencyRatio")} {tool.output}
          </p>
        </div>
      ) : null}
    </div>
  );
}
