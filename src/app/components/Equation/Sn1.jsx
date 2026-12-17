import { useState } from "react";
import { InteractivePile } from "./PilePreview";
import PrecisionBadge from "app/components/PrecisionBadge";
import { isPositiveDecimalInteger, Sn1 } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

const MAX_DRAWN_EDGE = 16;
const MAX_DRAWN_LAYERS = 8;

function PilePreview({ values }) {
  const i18n = useI18n();
  if (!values.every(isPositiveDecimalInteger)) return null;
  const [width, length, layers] = values.map(Number);
  if (
    Math.min(width, length, layers) < 1 ||
    layers > MAX_DRAWN_LAYERS ||
    Math.max(width, length) + layers - 1 > MAX_DRAWN_EDGE
  ) {
    return null;
  }

  const dimensions = i18n.translate("pileDimensions", {
    width,
    length,
    layers
  });
  return (
    <InteractivePile
      n={layers}
      kind="rectangular"
      width={width}
      length={length}
      accessibleName={i18n.translate("pileDiagram")}
      caption={dimensions}
    />
  );
}

export default function Sn1Tool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [a, setA] = useState("2");
  const [b, setB] = useState("3");
  const [n, setN] = useState("3");
  const wholePile = [a, b, n].every(isPositiveDecimalInteger);

  const handle = () =>
    run(() => {
      const inputs = [
        check.number(a, i18n.translate("topWidth")),
        check.number(b, i18n.translate("topLength")),
        check.number(n, i18n.translate("layers"))
      ];
      return Sn1(...inputs).replace(/^sum /, `S(${inputs.join(", ")}) `);
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("sn1Title")} help="sn1" />
      <div className="pile-layout">
        <div className="pile-controls">
          <span className="year-select">
            <Field
              label={i18n.translate("topWidth")}
              className="width3"
              value={a}
              onChange={(e) => setA(e.currentTarget.value)}
            />{" "}
            <Field
              label={i18n.translate("topLength")}
              className="width3"
              value={b}
              onChange={(e) => setB(e.currentTarget.value)}
            />{" "}
            <Field
              label={i18n.translate("layers")}
              className="width3"
              value={n}
              onChange={(e) => setN(e.currentTarget.value)}
            />
          </span>
          <button onClick={handle} className="button4-3">
            {i18n.translate("sn1Button")}
          </button>
          <PrecisionBadge
            kind={wholePile ? "integer" : "n/d"}
            note={wholePile ? "precisionSn4" : "precisionSn1"}
          />
          <Status error={error} />
          {output ? (
            <div className="ans">
              <p className="pile-calculation">
                S(a, b, n) = nab + n(n − 1)(a + b)/2 + n(n − 1)(2n − 1)/6
              </p>
              <p>{output}</p>
            </div>
          ) : null}
        </div>
        <PilePreview values={[a, b, n]} />
      </div>
    </div>
  );
}
