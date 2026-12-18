import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Node2Cycle } from "calc/engine/astronomy.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";

export default function NodeCycle() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [node, setNode] = useState(212222176);
  const [lunar, setLunar] = useState(5305958132);

  const compute = () =>
    run(() => {
      check.required(node, i18n.translate("nodeNode"));
      check.required(lunar, i18n.translate("lunar"));
      return Node2Cycle(node, lunar);
    });

  return (
    <div>
      <p className="note"></p>
      <span className="year-select">
        <Field
          label={i18n.translate("nodeNode")}
          suffix={i18n.translate("dayUnitGap")}
          className="width3"
          value={node}
          onChange={(e) => setNode(e.currentTarget.value)}
        />
        <Field
          label={i18n.translate("lunar")}
          suffix={i18n.translate("dayUnit")}
          className="width3"
          value={lunar}
          onChange={(e) => setLunar(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-7">
        {i18n.translate("nodeButton")}
      </button>
      {/* 有「/」按分數精確計算，否則按 64 位小數計算（Node2Cycle 只看第一箇輸入） */}
      <PrecisionBadge
        kind={String(node).includes("/") ? "n/d" : ".64"}
        note="precisionCycle"
      />
      <Status error={error} />
      {output ? (
        <div className="ans">
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
