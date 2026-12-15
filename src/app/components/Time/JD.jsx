import { useState } from "react";
import { Jd2DatePrint, eotPrint } from "calc/engine/time.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function JD() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [jd, setJd] = useState("2421321.8");
  const [longitude, setLongitude] = useState("116.428");

  const handle = () =>
    run(() => {
      check.number(jd, i18n.translate("jdUt"));
      check.number(longitude, i18n.translate("longitude"));
      return {
        date: Jd2DatePrint(jd, longitude),
        ...eotPrint(jd, longitude)
      };
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("jdTitle")} help="jd" />
      <span className="year-select">
        <Field
          label={i18n.translate("jdUt")}
          className="width4"
          value={jd}
          inputMode="decimal"
          onChange={(e) => setJd(e.target.value)}
        />
        <Field
          label={i18n.translate("longitude")}
          className="width3"
          value={longitude}
          inputMode="decimal"
          onChange={(e) => setLongitude(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-8">
        {i18n.translate("jdButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{i18n.translate("dayScFormula")}</p>
          <p>{output.date}</p>
          <p>
            {i18n.translate("meanSolarTime")} {output.LMSolarPrint}{" "}
            {i18n.translate("apparentSolarTime")} {output.LASolarPrint}{" "}
            {i18n.translate("equationOfTime")} {output.EOTPrint}
          </p>
          <p>
            ΔT = {output.DeltaT} ± {output.DeltaTErr}s, {i18n.translate("ttJd")}{" "}
            {output.Jd} {output.TThms}
          </p>
          <p>
            {i18n.translate("apparentSiderealTime")} {output.LASTPrint} ={" "}
            {output.LASTPrint1}
          </p>
        </div>
      ) : null}
    </div>
  );
}
