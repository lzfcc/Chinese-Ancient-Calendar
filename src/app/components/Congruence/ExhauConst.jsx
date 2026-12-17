import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useComputeTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function ExhaustConst() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useComputeTool();
  const [solarNumer, setSolarNumer] = useState("1714");
  const [denom, setDenom] = useState("7060");
  const [year, setYear] = useState("73147137");
  const [xx, setXx] = useState("27.21222");
  const [range, setRange] = useState("0.01");
  const [lower, setLower] = useState("23.578");
  const [upper, setUpper] = useState("23.581");
  const [step, setStep] = useState("0.0001");

  const handle = () =>
    tool.run(async (call) => {
      check.number(solarNumer, i18n.translate("fieldSolarFrac"));
      check.integer(denom, i18n.translate("fieldDenom"));
      check.integer(year, i18n.translate("fieldAccumYears"));
      check.number(xx, i18n.translate("fieldReference"));
      // 计算函数按小数点拆分整数与小数部分，没有小数部分会得 NaN（frontend-audit C7）
      if (!/^\s*\d+\.\d+\s*$/.test(xx))
        check.fail(i18n.translate("referenceNeedsDecimal"));
      check.number(range, i18n.translate("fieldRange"));
      check.number(lower, i18n.translate("fieldAccumLower"));
      check.number(upper, i18n.translate("fieldAccumUpper"));
      check.number(step, i18n.translate("fieldStep"));
      return call(
        "congruence.ExhauConst",
        solarNumer,
        denom,
        year,
        xx,
        range,
        lower,
        upper,
        step
      );
    });

  return (
    <div>
      <ToolHeading
        title={i18n.translate("exhauConstTitle")}
        help="exhauConst"
      />
      <span className="year-select width3">
        <span>{i18n.translate("year365")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldSolarFrac"))}
          value={solarNumer}
          onChange={(e) => setSolarNumer(e.target.value)}
        />
        <span>{i18n.translate("slash")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldDenom"))}
          value={denom}
          onChange={(e) => setDenom(e.target.value)}
        />
        <Field
          label={i18n.translate("accumYearsLabel")}
          value={year}
          onChange={(e) => setYear(e.target.value)}
        />
        <p></p>
        <Field
          label={i18n.translate("referenceLabel")}
          value={xx}
          onChange={(e) => setXx(e.target.value)}
        />
        <span>{i18n.translate("plusMinus")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldRange"))}
          value={range}
          onChange={(e) => setRange(e.target.value)}
        />
        <span>{i18n.translate("accumRange")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldAccumLower"))}
          value={lower}
          onChange={(e) => setLower(e.target.value)}
        />
        <span>{i18n.translate("comma")}</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldAccumUpper"))}
          value={upper}
          onChange={(e) => setUpper(e.target.value)}
        />
        <span>{i18n.translate("closeParen")}</span>
        <Field
          label={i18n.translate("stepLabel")}
          value={step}
          onChange={(e) => setStep(e.target.value)}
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
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
