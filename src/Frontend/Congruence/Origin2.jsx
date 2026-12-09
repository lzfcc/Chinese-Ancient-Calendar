import { useState } from "react";
import { OriginModulo2 } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useCongruenceText } from "./shared";

export default function Origin2() {
  const { t, field, number, filled } = useCongruenceText();
  const tool = useTool();
  const [solarFrac, setSolarFrac] = useState("1");
  const [solarDenom, setSolarDenom] = useState("4");
  const [lunarFrac, setLunarFrac] = useState("499");
  const [denom, setDenom] = useState("940");
  const [originConst, setOriginConst] = useState("34+3/4");
  const [firstConst, setFirstConst] = useState("11+410/940");

  const handle = () =>
    tool.run(() => {
      number(solarFrac, "fieldSolarFrac");
      number(solarDenom, "fieldSolarDenom");
      number(lunarFrac, "fieldLunarFrac");
      number(denom, "fieldDenom");
      filled(originConst, "fieldSolstice");
      filled(firstConst, "fieldFirst");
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
      <h3>{t("origin2Title")}</h3>
      <span className="year-select width2">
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
        <span>{t("month29Short")}</span>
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
        <Field
          label={t("solsticeLabel")}
          className="width3"
          value={originConst}
          onChange={(e) => setOriginConst(e.target.value)}
        />
        <Field
          label={t("firstLabel")}
          className="width3"
          value={firstConst}
          onChange={(e) => setFirstConst(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-5">
        {t("origin2Button")}
      </button>
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans">
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
