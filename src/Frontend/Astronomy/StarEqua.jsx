import { useState } from "react";
import { bindStarEclp2Equa } from "engine/astronomy.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import messages from "./messages";

export default function StarEqua() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [sobliq, setSobliq] = useState(23.5);
  const [lon, setLon] = useState(10);
  const [lat, setLat] = useState(9);

  const compute = () =>
    run(() => {
      check.number(sobliq, t("obliquity"));
      check.number(lon, t("starLon"));
      check.number(lat, t("starLat"));
      return bindStarEclp2Equa(sobliq, lon, lat);
    });

  const headers = (lonKey, latKey) => [
    "",
    t("longitudeDeg"),
    t(lonKey),
    t("latitudeDeg"),
    t(latKey)
  ];

  return (
    <div>
      <h3>{t("starTitle")}</h3>
      <span className="year-select">
        <Field
          label={t("obliquity")}
          className="width3"
          value={sobliq}
          onChange={(e) => setSobliq(e.currentTarget.value)}
        />
        <Field
          label={t("starLon")}
          className="width2"
          value={lon}
          onChange={(e) => setLon(e.currentTarget.value)}
        />
        <Field
          label={t("starLat")}
          className="width2"
          value={lat}
          onChange={(e) => setLat(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-6">
        {t("starButton")}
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
