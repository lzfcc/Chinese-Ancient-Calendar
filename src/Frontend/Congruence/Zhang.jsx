import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { ZhangModulo } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useTranslation } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import messages from "./messages";

export default function Zhang() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [solarFrac, setSolarFrac] = useState("9589");
  const [solarDenom, setSolarDenom] = useState("39491");
  const [lunarFrac, setLunarFrac] = useState("2090");
  const [denom, setDenom] = useState("3939");

  const handle = () =>
    tool.run(() => {
      check.number(solarFrac, t("fieldSolarFrac"));
      check.number(solarDenom, t("fieldSolarDenom"));
      check.number(lunarFrac, t("fieldLunarFrac"));
      check.number(denom, t("fieldDenom"));
      return ZhangModulo(solarFrac, solarDenom, lunarFrac, denom).Print;
    });

  return (
    <div>
      <h3>{t("zhangTitle")}</h3>
      <span className="year-select width3">
        <span>{t("year365")}</span>
        <Field
          aria-label={capitalize(t("fieldSolarFrac"))}
          value={solarFrac}
          onChange={(e) => setSolarFrac(e.target.value)}
        />
        <span>{t("slash")}</span>
        <Field
          aria-label={capitalize(t("fieldSolarDenom"))}
          value={solarDenom}
          onChange={(e) => setSolarDenom(e.target.value)}
        />
        <span>{t("month29")}</span>
        <Field
          aria-label={capitalize(t("fieldLunarFrac"))}
          value={lunarFrac}
          onChange={(e) => setLunarFrac(e.target.value)}
        />
        <span>{t("slash")}</span>
        <Field
          aria-label={capitalize(t("fieldDenom"))}
          value={denom}
          onChange={(e) => setDenom(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {t("zhangButton")}
      </button>
      <PrecisionBadge kind=".64" />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{t("zhangNote")}</p>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
