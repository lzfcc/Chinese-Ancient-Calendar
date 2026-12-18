import { useState } from "react";
import { bindCorrEllipse } from "calc/engine/astronomy.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";
import EllipseComparison from "./EllipseComparison";

export default function Ellipse() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [orb, setOrb] = useState(30);
  const [cRaw, setCRaw] = useState(0);

  const compute = () =>
    run(() => {
      check.number(orb, i18n.translate("ellipseOrb"));
      check.number(cRaw, i18n.translate("ellipseEcc"));
      return {
        rows: bindCorrEllipse(orb, cRaw),
        angle: Number(orb),
        eccentricity: Number(cRaw)
      };
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("ellipseTitle")} help="ellipse" />
      <p className="note">{i18n.translate("ellipseNote")}</p>
      <span className="year-select">
        <Field
          label={i18n.translate("ellipseOrb")}
          className="width3"
          value={orb}
          onChange={(e) => setOrb(e.currentTarget.value)}
        />
        <Field
          label={i18n.translate("ellipseEcc")}
          className="width3"
          value={cRaw}
          onChange={(e) => setCRaw(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-3">
        {i18n.translate("ellipseButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2 right" style={{ whiteSpace: "pre-wrap" }}>
          <ResultTable
            headers={[
              "",
              i18n.translate("ellipseEquation"),
              i18n.translate("ellipseNewton"),
              i18n.translate("deltaPerMyriad")
            ]}
            rows={output.rows}
          />
        </div>
      ) : null}
      {output && (
        <EllipseComparison
          key={`${output.angle}:${output.eccentricity}`}
          initialAngle={output.angle}
          eccentricity={output.eccentricity}
        />
      )}
    </div>
  );
}
