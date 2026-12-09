import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { Node2Cycle } from "engine/astronomy.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function NodeCycle() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [node, setNode] = useState(212222176);
  const [lunar, setLunar] = useState(5305958132);

  const compute = () =>
    run(() => {
      check.required(node, t("nodeNode"));
      check.required(lunar, t("lunar"));
      return Node2Cycle(node, lunar);
    });

  return (
    <div>
      <p className="note"></p>
      <span className="year-select">
        <Field
          label={t("nodeNode")}
          suffix={t("dayUnitGap")}
          className="width3"
          value={node}
          onChange={(e) => setNode(e.currentTarget.value)}
        />
        <Field
          label={t("lunar")}
          suffix={t("dayUnit")}
          className="width3"
          value={lunar}
          onChange={(e) => setLunar(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-7">
        {t("nodeButton")}
      </button>
      <PrecisionBadge kind="n/d" />
      <PrecisionBadge kind=".64" />
      <Status error={error} />
      {output ? (
        <div className="ans">
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
