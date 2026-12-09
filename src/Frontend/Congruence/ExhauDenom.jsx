import { useState } from "react";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { isInteger } from "../ui/validate";
import { useComputeTool } from "../ui/hooks";
import { useTranslation } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import messages from "./messages";

export default function ExhaustDenom() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useComputeTool();
  const [a, setA] = useState("0.5305949");
  const [b, setB] = useState("0.53059491");
  const [c, setC] = useState("10");

  const handle = () =>
    tool.run(async (call) => {
      check.number(a, t("fieldDenomLower"));
      check.number(b, t("fieldDenomUpper"));
      check.required(c, t("fieldEnd"));
      if (!isInteger(c) || ![1, 10, 100, 1000].includes(Number(c)))
        check.fail(t("endChoices"));
      if (Number(a) > Number(b))
        check.fail(
          capitalize(
            t("lowerGreater", {
              lower: t("fieldDenomLower"),
              upper: t("fieldDenomUpper")
            })
          )
        );
      // 无匹配时函数返回空字符串，原来结果区直接不显示，像是没点到
      return (await call("congruence.ExhauDenom", a, b, c)) || t("noDenom");
    });

  return (
    <div>
      <h3>{t("exhauDenomTitle")}</h3>
      <span className="year-select width3">
        <span>{t("exhauDenomRange")}</span>
        <Field
          aria-label={capitalize(t("fieldDenomLower"))}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
        <span>{t("comma")}</span>
        <Field
          aria-label={capitalize(t("fieldDenomUpper"))}
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
        <span>{t("exhauDenomEnd")}</span>
        <Field
          aria-label={capitalize(t("fieldEnd"))}
          value={c}
          onChange={(e) => setC(e.target.value)}
        />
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
