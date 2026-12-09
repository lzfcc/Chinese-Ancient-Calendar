import { useState } from "react";
import { bindCorrEllipse } from "engine/astronomy.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import messages from "./messages";

export default function Ellipse() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [orb, setOrb] = useState(30);
  const [cRaw, setCRaw] = useState(0);

  const compute = () =>
    run(() => {
      check.number(orb, t("ellipseOrb"));
      check.number(cRaw, t("ellipseEcc"));
      return bindCorrEllipse(orb, cRaw);
    });

  return (
    <div>
      <h3>{t("ellipseTitle")}</h3>
      <p className="note">{t("ellipseNote")}</p>
      <span className="year-select">
        <Field
          label={t("ellipseOrb")}
          className="width3"
          value={orb}
          onChange={(e) => setOrb(e.currentTarget.value)}
        />
        <Field
          label={t("ellipseEcc")}
          className="width3"
          value={cRaw}
          onChange={(e) => setCRaw(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-3">
        {t("ellipseButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2 right" style={{ whiteSpace: "pre-wrap" }}>
          <ResultTable
            headers={[
              "",
              t("ellipseEquation"),
              t("ellipseNewton"),
              t("deltaPerMyriad")
            ]}
            rows={output}
          />
        </div>
      ) : null}
    </div>
  );
}
