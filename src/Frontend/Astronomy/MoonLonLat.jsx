import { useState } from "react";
import { bindMoonLonLat } from "engine/astronomy.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import messages from "./messages";

export default function MoonLonLat() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [nodeAccum, setNodeAccum] = useState(4);
  const [anoAccum, setAnoAccum] = useState(4);
  const [sd, setSd] = useState(54);
  const [dif, setDif] = useState(2);

  const compute = () =>
    run(() => {
      check.number(nodeAccum, t("moonNode"));
      check.number(anoAccum, t("moonAno"));
      check.number(sd, t("moonSd"));
      check.number(dif, t("moonDif"));
      return bindMoonLonLat(nodeAccum, anoAccum, sd, dif);
    });

  return (
    <div>
      <h3>{t("moonTitle")}</h3>
      <span className="year-select">
        <div>
          <Field
            label={t("moonNode")}
            className="width3"
            value={nodeAccum}
            onChange={(e) => setNodeAccum(e.currentTarget.value)}
          />
          <Field
            label={t("moonAno")}
            className="width3"
            value={anoAccum}
            onChange={(e) => setAnoAccum(e.currentTarget.value)}
          />
          <Field
            label={t("moonSd")}
            className="width3"
            value={sd}
            onChange={(e) => setSd(e.currentTarget.value)}
          />
        </div>
        <Field
          label={t("moonDif")}
          className="width3"
          value={dif}
          onChange={(e) => setDif(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-2">
        {t("moonButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2 right">
          <ResultTable
            headers={[
              "",
              t("moonWhiteLon"),
              t("moonCecLon"),
              t("moonCecLat"),
              t("rightAscension"),
              t("declination"),
              t("moonNodeLon"),
              t("moonWhiteEquaNode")
            ]}
            rows={output}
            rowStyle={{ whiteSpace: "pre-wrap" }}
          />
        </div>
      ) : null}
    </div>
  );
}
