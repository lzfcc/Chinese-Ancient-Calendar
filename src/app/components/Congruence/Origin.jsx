import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { OriginModulo, MAX_DIGITS } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function Origin() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [denom, setDenom] = useState("16900");
  const [solarFrac, setSolarFrac] = useState("4108");
  const [originConst, setOriginConst] = useState("12+7540/16900");
  const [firstConst, setFirstConst] = useState("10+11671/16900");

  const handle = () =>
    tool.run(() => {
      check.number(solarFrac, i18n.translate("fieldSolarFrac"));
      check.withinDigits(
        solarFrac,
        i18n.translate("fieldSolarFrac"),
        MAX_DIGITS
      );
      check.number(denom, i18n.translate("fieldDenom"));
      check.withinDigits(denom, i18n.translate("fieldDenom"), MAX_DIGITS);
      check.required(originConst, i18n.translate("fieldSolsticeNumer"));
      check.required(firstConst, i18n.translate("fieldFirstNumer"));
      return OriginModulo(denom, solarFrac, originConst, firstConst)
        .OriginPrint;
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("originTitle")} help="origin" />
      <span className="year-select width2">
        <Field
          label={i18n.translate("solarFracLabel")}
          value={solarFrac}
          onChange={(e) => setSolarFrac(e.target.value)}
        />
        <Field
          label={i18n.translate("denomPlainLabel")}
          value={denom}
          onChange={(e) => setDenom(e.target.value)}
        />
        <Field
          label={i18n.translate("solsticeNumerLabel")}
          className="width3"
          value={originConst}
          onChange={(e) => setOriginConst(e.target.value)}
        />
        <Field
          label={i18n.translate("firstNumerLabel")}
          className="width3"
          value={firstConst}
          onChange={(e) => setFirstConst(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-5">
        {i18n.translate("originButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExact" />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
