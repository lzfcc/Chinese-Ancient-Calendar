import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { ZhangModulo, MAX_DIGITS } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function Zhang() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [solarFrac, setSolarFrac] = useState("9589");
  const [solarDenom, setSolarDenom] = useState("39491");
  const [lunarFrac, setLunarFrac] = useState("2090");
  const [denom, setDenom] = useState("3939");

  const handle = () =>
    tool.run(() => {
      check.number(solarFrac, i18n.translate("fieldSolarFrac"));
      check.withinDigits(
        solarFrac,
        i18n.translate("fieldSolarFrac"),
        MAX_DIGITS
      );
      check.number(solarDenom, i18n.translate("fieldSolarDenom"));
      check.withinDigits(
        solarDenom,
        i18n.translate("fieldSolarDenom"),
        MAX_DIGITS
      );
      check.number(lunarFrac, i18n.translate("fieldLunarFrac"));
      check.withinDigits(
        lunarFrac,
        i18n.translate("fieldLunarFrac"),
        MAX_DIGITS
      );
      check.number(denom, i18n.translate("fieldDenom"));
      check.withinDigits(denom, i18n.translate("fieldDenom"), MAX_DIGITS);
      return ZhangModulo(solarFrac, solarDenom, lunarFrac, denom).Print;
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("zhangTitle")} help="zhang" />
      <span className="year-select width3">
        <span>{i18n.translate("year365")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldSolarFrac"))}
          value={solarFrac}
          onChange={(e) => setSolarFrac(e.target.value)}
        />
        <span>{i18n.translate("slash")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldSolarDenom"))}
          value={solarDenom}
          onChange={(e) => setSolarDenom(e.target.value)}
        />
        <span>{i18n.translate("month29")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldLunarFrac"))}
          value={lunarFrac}
          onChange={(e) => setLunarFrac(e.target.value)}
        />
        <span>{i18n.translate("slash")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldDenom"))}
          value={denom}
          onChange={(e) => setDenom(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {i18n.translate("zhangButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExact" />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{i18n.translate("zhangNote")}</p>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
