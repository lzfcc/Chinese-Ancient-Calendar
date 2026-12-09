import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { ZhangModulo } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useCongruenceText } from "./shared";

export default function Zhang() {
  const { t, field, number } = useCongruenceText();
  const tool = useTool();
  const [solarFrac, setSolarFrac] = useState("9589");
  const [solarDenom, setSolarDenom] = useState("39491");
  const [lunarFrac, setLunarFrac] = useState("2090");
  const [denom, setDenom] = useState("3939");

  const handle = () =>
    tool.run(() => {
      number(solarFrac, "fieldSolarFrac");
      number(solarDenom, "fieldSolarDenom");
      number(lunarFrac, "fieldLunarFrac");
      number(denom, "fieldDenom");
      return ZhangModulo(solarFrac, solarDenom, lunarFrac, denom).Print;
    });

  return (
    <div>
      <h3>{t("zhangTitle")}</h3>
      <span className="year-select width3">
        <span>{t("year365")}</span>
        <Field
          aria-label={field("fieldSolarFrac")}
          value={solarFrac}
          onChange={(e) => setSolarFrac(e.target.value)}
        />
        <span>{t("slash")}</span>
        <Field
          aria-label={field("fieldSolarDenom")}
          value={solarDenom}
          onChange={(e) => setSolarDenom(e.target.value)}
        />
        <span>{t("month29")}</span>
        <Field
          aria-label={field("fieldLunarFrac")}
          value={lunarFrac}
          onChange={(e) => setLunarFrac(e.target.value)}
        />
        <span>{t("slash")}</span>
        <Field
          aria-label={field("fieldDenom")}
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
