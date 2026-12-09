import { useState } from "react";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useComputeTool } from "../ui/hooks";
import { useCongruenceText } from "./shared";

export default function ExhaustOrigin() {
  const { t, field, number, filled, fail } = useCongruenceText();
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
      filled(solar, "fieldSolarDigits");
      // 计算函数在前面补"."，只能填小数点后的数字（frontend-audit C7）
      if (!/^\s*\d+\s*$/.test(solar)) fail(t("solarDigitsOnly"));
      number(lunarNumer, "fieldLunarFrac");
      number(denom, "fieldDenom");
      number(originLower, "fieldSolsticeLower");
      number(originUpper, "fieldSolsticeUpper");
      number(firstLower, "fieldFirstLower");
      number(firstUpper, "fieldFirstUpper");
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
          aria-label={field("fieldSolarDigits")}
          value={solar}
          onChange={(e) => setSolar(e.target.value)}
        />
        <span>{t("month29")}</span>
        <Field
          aria-label={field("fieldLunarFrac")}
          value={lunarNumer}
          onChange={(e) => setLunarNumer(e.target.value)}
        />
        <span>{t("slash")}</span>
        <Field
          aria-label={field("fieldDenom")}
          value={denom}
          onChange={(e) => setDenom(e.target.value)}
        />
        <p></p>
        <span>{t("solsticeRange")}</span>
        <Field
          aria-label={field("fieldSolsticeLower")}
          value={originLower}
          onChange={(e) => setOriginLower(e.target.value)}
        />
        <span>{t("comma")}</span>
        <Field
          aria-label={field("fieldSolsticeUpper")}
          value={originUpper}
          onChange={(e) => setOriginUpper(e.target.value)}
        />
        <span>{t("firstRange")}</span>
        <Field
          aria-label={field("fieldFirstLower")}
          value={firstLower}
          onChange={(e) => setFirstLower(e.target.value)}
        />
        <span>{t("comma")}</span>
        <Field
          aria-label={field("fieldFirstUpper")}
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
