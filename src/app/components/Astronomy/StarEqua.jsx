import { useState } from "react";
import { bindStarEclp2Equa } from "calc/engine/astronomy.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";

export default function StarEqua() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [sobliq, setSobliq] = useState(23.5);
  const [lon, setLon] = useState(10);
  const [lat, setLat] = useState(9);

  const compute = () =>
    run(() => {
      check.number(sobliq, i18n.translate("obliquity"));
      check.number(lon, i18n.translate("starLon"));
      check.number(lat, i18n.translate("starLat"));
      return bindStarEclp2Equa(sobliq, lon, lat);
    });

  const headers = (lonKey, latKey) => [
    "",
    i18n.translate("longitudeDeg"),
    i18n.translate(lonKey),
    i18n.translate("latitudeDeg"),
    i18n.translate(latKey)
  ];

  return (
    <div>
      <ToolHeading title={i18n.translate("starTitle")} help="star" />
      <span className="year-select">
        <Field
          label={i18n.translate("obliquity")}
          className="width3"
          value={sobliq}
          onChange={(e) => setSobliq(e.currentTarget.value)}
        />
        <Field
          label={i18n.translate("starLon")}
          className="width2"
          value={lon}
          onChange={(e) => setLon(e.currentTarget.value)}
        />
        <Field
          label={i18n.translate("starLat")}
          className="width2"
          value={lat}
          onChange={(e) => setLat(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-6">
        {i18n.translate("starButton")}
      </button>
      <Status error={error} />
      {output?.Print ? (
        <div className="ans table2">
          <ResultTable
            headers={headers("starDEclpLon", "starDEclpLat")}
            rows={output.Print}
            titleAs="th"
          />
          <p>{output.DifMax}</p>
          <ResultTable
            headers={headers("starDEquaLon", "starDEquaLat")}
            rows={output.Print2}
            titleAs="th"
          />
          <ResultTable
            headers={headers("starDCecLon", "starDCecLat")}
            rows={output.Print3}
            titleAs="th"
          />
        </div>
      ) : null}
    </div>
  );
}
