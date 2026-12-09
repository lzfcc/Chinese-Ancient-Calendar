import { useState } from "react";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useComputeTool } from "../ui/hooks";
import { useTranslation } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import messages from "./messages";

export default function ExhaustOrigin() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useComputeTool();
  const [solar, setSolar] = useState("2427762");
  const [lunarNumer, setLunarNumer] = useState("3746");
  const [denom, setDenom] = useState("7060");
  const [originLower, setOriginLower] = useState("49.248");
  const [originUpper, setOriginUpper] = useState("49.252");
  const [firstLower, setFirstLower] = useState("24.291");
  const [firstUpper, setFirstUpper] = useState("24.299");

  const handle = () =>
    tool.run(async (call) => {
      check.required(solar, t("fieldSolarDigits"));
      // 计算函数在前面补"."，只能填小数点后的数字（frontend-audit C7）
      if (!/^\s*\d+\s*$/.test(solar)) check.fail(t("solarDigitsOnly"));
      check.number(lunarNumer, t("fieldLunarFrac"));
      check.number(denom, t("fieldDenom"));
      check.number(originLower, t("fieldSolsticeLower"));
      check.number(originUpper, t("fieldSolsticeUpper"));
      check.number(firstLower, t("fieldFirstLower"));
      check.number(firstUpper, t("fieldFirstUpper"));
      return call(
        "congruence.ExhauOrigin",
        solar,
        lunarNumer,
        denom,
        originLower,
        originUpper,
        firstLower,
        firstUpper
      );
    });

  return (
    <div>
      <h3>{t("exhauOriginTitle")}</h3>
      <span className="year-select width3">
        <span>{t("year365Dot")}</span>
        <Field
          aria-label={capitalize(t("fieldSolarDigits"))}
          value={solar}
          onChange={(e) => setSolar(e.target.value)}
        />
        <span>{t("month29")}</span>
        <Field
          aria-label={capitalize(t("fieldLunarFrac"))}
          value={lunarNumer}
          onChange={(e) => setLunarNumer(e.target.value)}
        />
        <span>{t("slash")}</span>
        <Field
          aria-label={capitalize(t("fieldDenom"))}
          value={denom}
          onChange={(e) => setDenom(e.target.value)}
        />
        <p></p>
        <span>{t("solsticeRange")}</span>
        <Field
          aria-label={capitalize(t("fieldSolsticeLower"))}
          value={originLower}
          onChange={(e) => setOriginLower(e.target.value)}
        />
        <span>{t("comma")}</span>
        <Field
          aria-label={capitalize(t("fieldSolsticeUpper"))}
          value={originUpper}
          onChange={(e) => setOriginUpper(e.target.value)}
        />
        <span>{t("firstRange")}</span>
        <Field
          aria-label={capitalize(t("fieldFirstLower"))}
          value={firstLower}
          onChange={(e) => setFirstLower(e.target.value)}
        />
        <span>{t("comma")}</span>
        <Field
          aria-label={capitalize(t("fieldFirstUpper"))}
          value={firstUpper}
          onChange={(e) => setFirstUpper(e.target.value)}
        />
        <span>{t("closeParen")}</span>
      </span>
      <button onClick={handle} className="button4-7" disabled={tool.loading}>
        {t("exhauButton")}
      </button>
      <Status
        loading={tool.loading}
        error={tool.error}
        onCancel={tool.cancel}
      />
      {tool.output ? (
        <div className="ans">
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
