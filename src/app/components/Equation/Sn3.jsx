import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { isPositiveDecimalInteger, Sn3 } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";
import { PilePreview } from "./PilePreview";
import { isInteger } from "../ui/validate";

export default function Sn3Tool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [n, setN] = useState(4);
  const [p, setP] = useState(2);
  const wholePile =
    isPositiveDecimalInteger(n) &&
    isInteger(p) &&
    Number(p) >= 0 &&
    Number(p) <= 5 &&
    Number(n) <= 1000;

  // 上限由作者定（author-review R25），避免輸入過大時頁面卡死
  const handle = () =>
    run(
      () =>
        Sn3(
          check.atMost(n, "n", 1000),
          check.integer(p, "p", { min: 0, max: 5 })
        ).Print
    );

  return (
    <div>
      <ToolHeading title={i18n.translate("sn3Title")} help="sn3" />
      <div className="pile-series-layout">
        <div className="pile-series-controls">
          <span className="year-select">
            <Field
              label="n"
              className="width3"
              value={n}
              onChange={(e) => setN(e.currentTarget.value)}
            />{" "}
            <Field
              label="p"
              className="width3"
              value={p}
              onChange={(e) => setP(e.currentTarget.value)}
            />
          </span>
          <button onClick={handle} className="button4-3">
            {i18n.translate("solve")}
          </button>
          <PrecisionBadge
            kind={wholePile ? "integer" : "n/d"}
            note={wholePile ? "precisionSn4" : "precisionSn3"}
          />
          <Status error={error} />
          {output ? (
            <div className="ans">
              <p className="pile-calculation">{output}</p>
            </div>
          ) : null}
        </div>
        {wholePile && <PilePreview n={n} order={p} kind="triangular" />}
      </div>
    </div>
  );
}
