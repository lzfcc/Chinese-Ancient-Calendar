import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { Regression as regression } from "engine/astronomy.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function Regression() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [sidereal, setSidereal] = useState("1875.2125/7290");
  const [node, setNode] = useState("1547.0880/7290");
  const [lunar, setLunar] = useState("3868/7290");

  const compute = () =>
    run(() => {
      check.required(sidereal, t("regressionSidereal"));
      check.required(node, t("regressionNode"));
      check.required(lunar, t("regressionLunar"));
      return regression(sidereal, node, lunar);
    });

  return (
    <div>
      <h3>{t("regressionTitle")}</h3>
      <span className="year-select">
        <Field
          label={t("regressionSidereal")}
          className="width4"
          value={sidereal}
          onChange={(e) => setSidereal(e.currentTarget.value)}
        />
        <Field
          label={t("regressionNode")}
          className="width4"
          value={node}
          onChange={(e) => setNode(e.currentTarget.value)}
        />
        <Field
          label={t("regressionLunar")}
          className="width3"
          value={lunar}
          onChange={(e) => setLunar(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-7">
        {t("regressionButton")}
      </button>
      <PrecisionBadge kind="n/d" />
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
