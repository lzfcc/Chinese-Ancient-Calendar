import { useState } from "react";
import { bindEquaEclp } from "engine/astronomy.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import messages from "./messages";

export default function Equa2Eclp() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [deg, setDeg] = useState(50);

  const compute = () =>
    run(() => {
      check.number(deg, t("equaEclpDeg"));
      return bindEquaEclp(deg);
    });

  return (
    <div>
      <h3>{t("equaEclpTitle")}</h3>
      <span className="year-select">
        <Field
          label={t("equaEclpDeg")}
          className="width3"
          value={deg}
          onChange={(e) => setDeg(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-6">
        {t("equaEclpButton")}
      </button>
      <Status error={error} />
      {output?.Print ? (
        <div className="ans table2 right">
          <p>{output.Range}</p>
          <ResultTable
            headers={[
              "",
              <span key="a" className="bc">
                {t("equaToEclp")}
              </span>,
              t("eclpMinusEqua"),
              t("spherical"),
              t("deltaPerMyriad"),
              <span key="b" className="bc">
                {t("eclpToEqua")}
              </span>,
              t("equaMinusEclp"),
              t("spherical"),
              t("deltaPerMyriad"),
              <span key="c" className="bc">
                {t("eclpToDecl")}
              </span>,
              t("spherical"),
              t("delta")
            ]}
            rows={output.Print}
          />
        </div>
      ) : null}
    </div>
  );
}
