import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { MeasureSols } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { PADDED_LIST_SEPARATOR } from "../ui/validate";
import { ToolHeading } from "../ui/Help";

const LIST_OPTIONS = { separator: PADDED_LIST_SEPARATOR };

export default function MeasureSolsTool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [initial, setInitial] = useState(
    "14.5,7.94855,21.5,7.9541,22.5,7.9455"
  );

  const handle = () =>
    run(() => {
      // 原文字直接傳入，計算層按十進制精確解析
      const list = check.list(
        initial,
        i18n.translate("daysAndShadows"),
        LIST_OPTIONS
      );
      if (list.length !== 6) check.fail(i18n.translate("sixNumbers"));
      return MeasureSols(list).Print;
    });

  return (
    <div>
      <ToolHeading
        title={i18n.translate("measureSolsTitle")}
        help="measureSols"
      />
      <h4>{i18n.translate("measureSolsSubtitle")}</h4>
      <span className="year-select">
        {" "}
        <Field
          label={i18n.translate("daysAndShadows")}
          className="width5"
          value={initial}
          onChange={(e) => setInitial(e.currentTarget.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {i18n.translate("measureSolsButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionMeasureSols" />
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
