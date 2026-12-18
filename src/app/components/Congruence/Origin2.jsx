import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { OriginModulo2 } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function Origin2() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [solarFrac, setSolarFrac] = useState("1");
  const [solarDenom, setSolarDenom] = useState("4");
  const [lunarFrac, setLunarFrac] = useState("499");
  const [denom, setDenom] = useState("940");
  const [originConst, setOriginConst] = useState("34+3/4");
  const [firstConst, setFirstConst] = useState("11+410/940");

  const handle = () =>
    tool.run(() => {
      check.number(solarFrac, i18n.translate("fieldSolarFrac"));
      check.number(solarDenom, i18n.translate("fieldSolarDenom"));
      check.number(lunarFrac, i18n.translate("fieldLunarFrac"));
      check.number(denom, i18n.translate("fieldDenom"));
      check.required(originConst, i18n.translate("fieldSolstice"));
      check.required(firstConst, i18n.translate("fieldFirst"));
      return OriginModulo2(
        solarFrac,
        solarDenom,
        lunarFrac,
        denom,
        originConst,
        firstConst
      );
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("origin2Title")} help="origin2" />
      <span className="year-select width2">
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
        <span>{i18n.translate("month29Short")}</span>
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
        <Field
          label={i18n.translate("solsticeLabel")}
          className="width3"
          value={originConst}
          onChange={(e) => setOriginConst(e.target.value)}
        />
        <Field
          label={i18n.translate("firstLabel")}
          className="width3"
          value={firstConst}
          onChange={(e) => setFirstConst(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-5">
        {i18n.translate("origin2Button")}
      </button>
      <PrecisionBadge kind="integer" note="precisionExact" />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans">
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
