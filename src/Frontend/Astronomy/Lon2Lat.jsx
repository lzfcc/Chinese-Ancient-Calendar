import { useState } from "react";
import { bindLon2Lat } from "engine/astronomy.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { RowTable, Tag, useCheck } from "./common";
import messages from "./messages";

export default function Lon2Lat() {
  const { t } = useTranslation(messages);
  const check = useCheck();
  const { output, error, run } = useTool();
  const [sd, setSd] = useState(10);
  const [solsDeci, setSolsDeci] = useState(5);

  const compute = () =>
    run(() => {
      check.number(sd, t("lon2latSd"));
      check.digits(solsDeci, t("lon2latSolsDeci"));
      return bindLon2Lat(sd, solsDeci);
    });

  return (
    <div>
      <h3>{t("lon2latTitle")}</h3>
      <span className="year-select">
        <Field
          label={t("lon2latSd")}
          className="width3"
          value={sd}
          onChange={(e) => setSd(e.currentTarget.value)}
        />
        <Field
          label={t("lon2latSolsDeci")}
          className="width2"
          inputMode="numeric"
          value={solsDeci}
          onChange={(e) => setSolsDeci(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-2">
        {t("lon2latButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2 right" style={{ whiteSpace: "pre-wrap" }}>
          <p>{t("lon2latNote")}</p>
          <RowTable
            headers={[
              <>
                <Tag>{t("declination")}</Tag>
                {t("unitDu")}
              </>,
              t("delta"),
              t("epsilonDu"),
              <>
                <Tag>{t("sunrise")}</Tag>
                {t("unitKe")}
              </>,
              t("deltaCorr"),
              t("deltaUncorr"),
              <>
                <Tag>{t("shadow")}</Tag>
                {t("unitChi")}
              </>,
              t("deltaCorrPerMyriad"),
              t("deltaUncorrPerMyriad"),
              t("latitudeDeg")
            ]}
            rows={output}
          />
        </div>
      ) : null}
    </div>
  );
}
