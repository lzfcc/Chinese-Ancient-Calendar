import { useState } from "react";
import { Jd2DatePrint, eotPrint } from "engine/time.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function JD() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [jd, setJd] = useState("2421321.8");
  const [longitude, setLongitude] = useState("116.428");

  const handle = () =>
    run(() => {
      check.number(jd, t("jdUt"));
      check.number(longitude, t("longitude"));
      return {
        date: Jd2DatePrint(jd, longitude),
        ...eotPrint(jd, longitude)
      };
    });

  return (
    <div>
      <h3>{t("jdTitle")}</h3>
      <span className="year-select">
        <Field
          label={t("jdUt")}
          className="width4"
          value={jd}
          inputMode="decimal"
          onChange={(e) => setJd(e.target.value)}
        />
        <Field
          label={t("longitude")}
          className="width3"
          value={longitude}
          inputMode="decimal"
          onChange={(e) => setLongitude(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-8">
        {t("jdButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{t("dayScFormula")}</p>
          <p>{output.date}</p>
          <p>
            {t("meanSolarTime")} {output.LMSolarPrint} {t("apparentSolarTime")}{" "}
            {output.LASolarPrint} {t("equationOfTime")} {output.EOTPrint}
          </p>
          <p>
            ΔT = {output.DeltaT} ± {output.DeltaTErr}s, {t("ttJd")} {output.Jd}{" "}
            {output.TThms}
          </p>
          <p>
            {t("apparentSiderealTime")} {output.LASTPrint} = {output.LASTPrint1}
          </p>
        </div>
      ) : null}
    </div>
  );
}
