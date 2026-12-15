import { useState } from "react";
import { bindLon2Lat } from "calc/engine/astronomy.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";

export default function Lon2Lat() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [sd, setSd] = useState(10);
  const [solsDeci, setSolsDeci] = useState(5);

  const compute = () =>
    run(() => {
      check.number(sd, i18n.translate("lon2latSd"));
      return bindLon2Lat(
        sd,
        check.digits(solsDeci, i18n.translate("lon2latSolsDeci"))
      );
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("lon2latTitle")} help="lon2lat" />
      <span className="year-select">
        <Field
          label={i18n.translate("lon2latSd")}
          className="width3"
          value={sd}
          onChange={(e) => setSd(e.currentTarget.value)}
        />
        <Field
          label={i18n.translate("lon2latSolsDeci")}
          className="width2"
          inputMode="numeric"
          value={solsDeci}
          onChange={(e) => setSolsDeci(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-2">
        {i18n.translate("lon2latButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2 right" style={{ whiteSpace: "pre-wrap" }}>
          <p>{i18n.translate("lon2latNote")}</p>
          <ResultTable
            headers={[
              "",
              <>
                <span className="bc">{i18n.translate("declination")}</span>
                {i18n.translate("unitDu")}
              </>,
              i18n.translate("delta"),
              i18n.translate("epsilonDu"),
              <>
                <span className="bc">{i18n.translate("sunrise")}</span>
                {i18n.translate("unitKe")}
              </>,
              i18n.translate("deltaCorr"),
              i18n.translate("deltaUncorr"),
              <>
                <span className="bc">{i18n.translate("shadow")}</span>
                {i18n.translate("unitChi")}
              </>,
              i18n.translate("deltaCorrPerMyriad"),
              i18n.translate("deltaUncorrPerMyriad"),
              i18n.translate("latitudeDeg")
            ]}
            rows={output}
          />
        </div>
      ) : null}
    </div>
  );
}
