import { useState } from "react";
import { Frequency as frequencyOf } from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { InputError, useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { isNumber } from "../ui/validate";
import commonMessages from "../ui/common-messages";
import messages from "./messages";

export default function Frequency() {
  const { t } = useTranslation(messages);
  const { t: tc } = useTranslation(commonMessages);
  const tool = useTool();
  const [a, setA] = useState("");

  const handle = () =>
    tool.run(() => {
      if (!isNumber(a))
        throw new InputError(tc("mustBeNumber", { field: t("cent") }));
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
