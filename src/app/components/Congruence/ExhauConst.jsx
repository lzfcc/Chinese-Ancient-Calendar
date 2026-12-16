import { useState } from "react";
import { MAX_DIGITS } from "calc/engine/congruence.js";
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
      check.withinDigits(
        solarNumer,
        i18n.translate("fieldSolarFrac"),
        MAX_DIGITS
      );
      check.integer(denom, i18n.translate("fieldDenom"));
      check.withinDigits(denom, i18n.translate("fieldDenom"), MAX_DIGITS);
      check.integer(year, i18n.translate("fieldAccumYears"));
      check.withinDigits(year, i18n.translate("fieldAccumYears"), MAX_DIGITS);
      check.number(xx, i18n.translate("fieldReference"));
      check.withinDigits(xx, i18n.translate("fieldReference"), MAX_DIGITS);
      // 计算函数按小数点拆分整数与小数部分，没有小数部分会得 NaN（frontend-audit C7）
      if (!/^\s*\d+\.\d+\s*$/.test(xx))
        check.fail(i18n.translate("referenceNeedsDecimal"));
      check.number(range, i18n.translate("fieldRange"));
      check.withinDigits(range, i18n.translate("fieldRange"), MAX_DIGITS);
      check.number(lower, i18n.translate("fieldAccumLower"));
      check.withinDigits(lower, i18n.translate("fieldAccumLower"), MAX_DIGITS);
      check.number(upper, i18n.translate("fieldAccumUpper"));
      check.withinDigits(upper, i18n.translate("fieldAccumUpper"), MAX_DIGITS);
      check.number(step, i18n.translate("fieldStep"));
      check.withinDigits(step, i18n.translate("fieldStep"), MAX_DIGITS);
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
