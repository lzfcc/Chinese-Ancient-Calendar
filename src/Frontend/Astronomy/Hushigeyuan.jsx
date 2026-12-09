import { useState } from "react";
import { Hushigeyuan_Ex_Print } from "engine/equation.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import messages from "./messages";

export default function Hushigeyuan() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [deg, setDeg] = useState("");
  const [obliq, setObliq] = useState(24);

  const compute = () =>
    run(() => {
      check.number(deg, t("hushiDeg"));
      check.number(obliq, t("obliquity"));
      return Hushigeyuan_Ex_Print(deg, obliq);
    });

  return (
    <div>
      <h3>{t("hushiTitle")}</h3>
      <span className="year-select">
        <Field
          label={t("hushiDeg")}
          className="width3"
          value={deg}
          onChange={(e) => setDeg(e.currentTarget.value)}
        />
        <Field
          label={t("obliquity")}
          className="width3"
          value={obliq}
          onChange={(e) => setObliq(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-8">
        {t("hushiButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <ResultTable
            headers={[
              "",
              <span key="a" className="bc">
                {t("equaToEclp")}
              </span>,
              t("eclpMinusEqua"),
              t("deltaPerMyriad"),
              <span key="b" className="bc">
                {t("eclpToEqua")}
              </span>,
              t("equaMinusEclp"),
              t("deltaPerMyriad"),
              <span key="c" className="bc">
                {t("declination")}
              </span>,
              t("deltaPerMyriad")
            ]}
            rows={output}
          />
        </div>
      ) : null}
    </div>
  );
}
