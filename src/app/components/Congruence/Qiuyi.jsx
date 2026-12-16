import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { CongruenceModulo, MAX_DIGITS } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function Qiuyi() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [aRaw, setARaw] = useState("49");
  const [bRaw, setBRaw] = useState("26");

  const handle = () =>
    tool.run(() => {
      check.integer(aRaw, i18n.translate("fieldYanshu"));
      check.withinDigits(aRaw, i18n.translate("fieldYanshu"), MAX_DIGITS);
      check.integer(bRaw, i18n.translate("fieldDingmu"));
      check.withinDigits(bRaw, i18n.translate("fieldDingmu"), MAX_DIGITS);
      return CongruenceModulo(aRaw, bRaw).Print;
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("qiuyiTitle")} help="qiuyi" />
      <span className="year-select width4">
        <Field
          label={
            <>
              {i18n.translate("qiuyiLabelPre")}
              <span className="n">{i18n.translate("qiuyiLabelSmall")}</span>
              {i18n.translate("qiuyiLabelPost")}
            </>
          }
          value={aRaw}
          onChange={(e) => setARaw(e.target.value)}
        />
        <span>{i18n.translate("qiuyiMiddle")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldDingmu"))}
          value={bRaw}
          onChange={(e) => setBRaw(e.target.value)}
        />
        <span>)</span>
      </span>
      <button onClick={handle} className="button4-2">
        {i18n.translate("qiuyiButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExact" />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans">
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
