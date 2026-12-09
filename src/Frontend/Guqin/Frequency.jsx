import { useState } from "react";
import { Frequency as frequencyOf } from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { useChecks } from "../ui/checks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import messages from "./messages";

export default function Frequency() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [a, setA] = useState("");

  const handle = () =>
    tool.run(() => {
      check.number(a, t("cent"));
      return frequencyOf(a);
    });

  return (
    <div>
      <span className="year-select width3">
        <Field
          label={t("cent")}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {t("btnFrequency")}
      </button>
      <Status error={tool.error} />
      {tool.output !== null ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>
            {t("frequencyRatio")} {tool.output}
          </p>
        </div>
      ) : null}
    </div>
  );
}
