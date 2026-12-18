import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Sn4 } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";
import { PilePreview } from "./PilePreview";

export default function Sn4Tool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [n, setN] = useState(4);
  const [p, setP] = useState(2);

  // Sn4 內部用 parseInt 取整，原來輸入 4.5 會被悄悄當作 4，改爲提示。上限由作者定（author-review R25）
  const handle = () =>
    run(() =>
      Sn4(
        check.integer(n, "n", { min: 1, max: 1000 }),
        check.integer(p, "p", { min: 0, max: 5 })
      )
    );

  return (
    <div>
      <ToolHeading title={i18n.translate("sn4Title")} help="sn4" />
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
          <PrecisionBadge kind="integer" note="precisionSn4" />
          <Status error={error} />
          {output ? (
            <div className="ans">
              <p>{output}</p>
            </div>
          ) : null}
        </div>
        <PilePreview n={n} order={p} kind="square" />
      </div>
    </div>
  );
}
