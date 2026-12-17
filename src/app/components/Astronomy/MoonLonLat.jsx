import { lazy, Suspense, useState } from "react";
import { bindMoonLonLat } from "calc/engine/astronomy.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";

const MoonCelestialGlobe = lazy(() => import("./MoonCelestialGlobe.jsx"));

export default function MoonLonLat() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [nodeAccum, setNodeAccum] = useState(4);
  const [anoAccum, setAnoAccum] = useState(4);
  const [sd, setSd] = useState(54);
  const [dif, setDif] = useState(2);

  const compute = () =>
    run(() => {
      check.number(nodeAccum, i18n.translate("moonNode"));
      check.number(anoAccum, i18n.translate("moonAno"));
      check.number(sd, i18n.translate("moonSd"));
      check.number(dif, i18n.translate("moonDif"));
      return bindMoonLonLat(nodeAccum, anoAccum, sd, dif);
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("moonTitle")} help="moonLonLat" />
      <span className="year-select">
        <div>
          <Field
            label={i18n.translate("moonNode")}
            className="width3"
            value={nodeAccum}
            onChange={(e) => setNodeAccum(e.currentTarget.value)}
          />
          <Field
            label={i18n.translate("moonAno")}
            className="width3"
            value={anoAccum}
            onChange={(e) => setAnoAccum(e.currentTarget.value)}
          />
          <Field
            label={i18n.translate("moonSd")}
            className="width3"
            value={sd}
            onChange={(e) => setSd(e.currentTarget.value)}
          />
        </div>
        <Field
          label={i18n.translate("moonDif")}
          className="width3"
          value={dif}
          onChange={(e) => setDif(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-2">
        {i18n.translate("moonButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2 right">
          <Suspense fallback={<p role="status">{i18n.translate("loading")}</p>}>
            <MoonCelestialGlobe rows={output} />
          </Suspense>
          <ResultTable
            headers={[
              "",
              i18n.translate("moonWhiteLon"),
              i18n.translate("moonCecLon"),
              i18n.translate("moonCecLat"),
              i18n.translate("rightAscension"),
              i18n.translate("declination"),
              i18n.translate("moonNodeLon"),
              i18n.translate("moonWhiteEquaNode")
            ]}
            rows={output}
            rowStyle={{ whiteSpace: "pre-wrap" }}
          />
        </div>
      ) : null}
    </div>
  );
}
