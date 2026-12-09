import { useState } from "react";
import { RoundH2LCPrint } from "engine/equation.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { RowTable, useCheck } from "./common";
import messages from "./messages";

export default function Round() {
  const { t } = useTranslation(messages);
  const check = useCheck();
  const { output, error, run } = useTool();
  const [h, setH] = useState(10);

  const compute = () =>
    run(() => {
      check.number(h, t("sagitta"));
      return RoundH2LCPrint(h);
    });

  return (
    <div>
      <h3>{t("roundTitle")}</h3>
      <span className="year-select">
        <Field
          label={t("sagitta")}
          className="width3"
          value={h}
          onChange={(e) => setH(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-8">
        {t("roundButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <RowTable
            headers={[t("arc"), t("delta"), t("chord"), t("delta")]}
            rows={output}
          />
        </div>
      ) : null}
    </div>
  );
}
