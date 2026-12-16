import { useState } from "react";
import { MAX_DIGITS } from "calc/engine/congruence.js";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { isInteger } from "../ui/validate";
import { useComputeTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function ExhaustDenom() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useComputeTool();
  const [a, setA] = useState("0.5305949");
  const [b, setB] = useState("0.53059491");
  const [c, setC] = useState("10");

  const handle = () =>
    tool.run(async (call) => {
      check.number(a, i18n.translate("fieldDenomLower"));
      check.withinDigits(a, i18n.translate("fieldDenomLower"), MAX_DIGITS);
      check.number(b, i18n.translate("fieldDenomUpper"));
      check.withinDigits(b, i18n.translate("fieldDenomUpper"), MAX_DIGITS);
      check.required(c, i18n.translate("fieldEnd"));
      if (!isInteger(c) || ![1, 10, 100, 1000].includes(Number(c)))
        check.fail(i18n.translate("endChoices"));
      if (Number(a) > Number(b))
        check.fail(
          capitalize(
            i18n.translate("lowerGreater", {
              lower: i18n.translate("fieldDenomLower"),
              upper: i18n.translate("fieldDenomUpper")
            })
          )
        );
      // 无匹配时函数返回空字符串，原来结果区直接不显示，像是没点到
      return (
        (await call("congruence.ExhauDenom", a, b, c)) ||
        i18n.translate("noDenom")
      );
    });

  return (
    <div>
      <ToolHeading
        title={i18n.translate("exhauDenomTitle")}
        help="exhauDenom"
      />
      <span className="year-select width3">
        <span>{i18n.translate("exhauDenomRange")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldDenomLower"))}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
        <span>{i18n.translate("comma")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldDenomUpper"))}
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
        <span>{i18n.translate("exhauDenomEnd")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldEnd"))}
          value={c}
          onChange={(e) => setC(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-7" disabled={tool.loading}>
        {i18n.translate("exhauButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExact" />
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
