import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Regression as regression } from "calc/engine/astronomy.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function Regression() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [sidereal, setSidereal] = useState("1875.2125/7290");
  const [node, setNode] = useState("1547.0880/7290");
  const [lunar, setLunar] = useState("3868/7290");

  const compute = () =>
    run(() => {
      check.required(sidereal, i18n.translate("regressionSidereal"));
      check.required(node, i18n.translate("regressionNode"));
      check.required(lunar, i18n.translate("regressionLunar"));
      return regression(sidereal, node, lunar);
    });

  return (
    <div>
      <ToolHeading
        title={i18n.translate("regressionTitle")}
        help="regression"
      />
      <span className="year-select">
        <Field
          label={i18n.translate("regressionSidereal")}
          className="width4"
          value={sidereal}
          onChange={(e) => setSidereal(e.currentTarget.value)}
        />
        <Field
          label={i18n.translate("regressionNode")}
          className="width4"
          value={node}
          onChange={(e) => setNode(e.currentTarget.value)}
        />
        <Field
          label={i18n.translate("regressionLunar")}
          className="width3"
          value={lunar}
          onChange={(e) => setLunar(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-7">
        {i18n.translate("regressionButton")}
      </button>
      {/* 三箇都是分數時按分數計算；小數路徑全用浮點數，不標精度印 */}
      {[sidereal, node, lunar].every((value) => String(value).includes("/")) ? (
        <PrecisionBadge kind="n/d" note="precisionRegression" />
      ) : null}
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
