import { useState } from "react";
import { OriginModulo } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useTranslation } from "../ui/i18n";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function Origin() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [denom, setDenom] = useState("16900");
  const [solarFrac, setSolarFrac] = useState("4108");
  const [originConst, setOriginConst] = useState("12+7540/16900");
  const [firstConst, setFirstConst] = useState("10+11671/16900");

  const handle = () =>
    tool.run(() => {
      check.number(solarFrac, t("fieldSolarFrac"));
      check.number(denom, t("fieldDenom"));
      check.required(originConst, t("fieldSolsticeNumer"));
      check.required(firstConst, t("fieldFirstNumer"));
      return OriginModulo(denom, solarFrac, originConst, firstConst)
        .OriginPrint;
    });

  return (
    <div>
      <h3>{t("originTitle")}</h3>
      <span className="year-select width2">
        <Field
          label={t("solarFracLabel")}
          value={solarFrac}
          onChange={(e) => setSolarFrac(e.target.value)}
        />
        <Field
          label={t("denomPlainLabel")}
          value={denom}
          onChange={(e) => setDenom(e.target.value)}
        />
        <Field
          label={t("solsticeNumerLabel")}
          className="width3"
          value={originConst}
          onChange={(e) => setOriginConst(e.target.value)}
        />
        <Field
          label={t("firstNumerLabel")}
          className="width3"
          value={firstConst}
          onChange={(e) => setFirstConst(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-5">
        {t("originButton")}
      </button>
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
