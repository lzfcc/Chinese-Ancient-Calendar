import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useComputeTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function ExhaustOrigin() {
  const i18n = useI18n();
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
      check.required(solar, i18n.translate("fieldSolarDigits"));
      // 计算函数在前面补"."，只能填小数点后的数字（frontend-audit C7）
      if (!/^\s*\d+\s*$/.test(solar))
        check.fail(i18n.translate("solarDigitsOnly"));
      check.number(lunarNumer, i18n.translate("fieldLunarFrac"));
      check.number(denom, i18n.translate("fieldDenom"));
      check.number(originLower, i18n.translate("fieldSolsticeLower"));
      check.number(originUpper, i18n.translate("fieldSolsticeUpper"));
      check.number(firstLower, i18n.translate("fieldFirstLower"));
      check.number(firstUpper, i18n.translate("fieldFirstUpper"));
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
      <ToolHeading
        title={i18n.translate("exhauOriginTitle")}
        help="exhauOrigin"
      />
      <span className="year-select width3">
        <span>{i18n.translate("year365Dot")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldSolarDigits"))}
          value={solar}
          onChange={(e) => setSolar(e.target.value)}
        />
        <span>{i18n.translate("month29")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldLunarFrac"))}
          value={lunarNumer}
          onChange={(e) => setLunarNumer(e.target.value)}
        />
        <span>{i18n.translate("slash")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldDenom"))}
          value={denom}
          onChange={(e) => setDenom(e.target.value)}
        />
        <p></p>
        <span>{i18n.translate("solsticeRange")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldSolsticeLower"))}
          value={originLower}
          onChange={(e) => setOriginLower(e.target.value)}
        />
        <span>{i18n.translate("comma")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldSolsticeUpper"))}
          value={originUpper}
          onChange={(e) => setOriginUpper(e.target.value)}
        />
        <span>{i18n.translate("firstRange")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldFirstLower"))}
          value={firstLower}
          onChange={(e) => setFirstLower(e.target.value)}
        />
        <span>{i18n.translate("comma")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldFirstUpper"))}
          value={firstUpper}
          onChange={(e) => setFirstUpper(e.target.value)}
        />
        <span>{i18n.translate("closeParen")}</span>
      </span>
      <button onClick={handle} className="button4-7" disabled={tool.loading}>
        {i18n.translate("exhauButton")}
      </button>
      <PrecisionBadge kind="integer" note="precisionExhauOrigin" />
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
