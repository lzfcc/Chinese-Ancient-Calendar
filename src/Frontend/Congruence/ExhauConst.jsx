import { useState } from "react";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useComputeTool } from "../ui/hooks";
import { useCongruenceText } from "./shared";

export default function ExhaustConst() {
  const { t, field, number, integer, fail } = useCongruenceText();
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
      number(solarNumer, "fieldSolarFrac");
      integer(denom, "fieldDenom");
      integer(year, "fieldAccumYears");
      number(xx, "fieldReference");
      // 计算函数按小数点拆分整数与小数部分，没有小数部分会得 NaN（frontend-audit C7）
      if (!/^\s*\d+\.\d+\s*$/.test(xx)) fail(t("referenceNeedsDecimal"));
      number(range, "fieldRange");
      number(lower, "fieldAccumLower");
      number(upper, "fieldAccumUpper");
      number(step, "fieldStep");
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
      <h3>{t("exhauConstTitle")}</h3>
      <span className="year-select width3">
        <span>{t("year365")}</span>
        <Field
          aria-label={field("fieldSolarFrac")}
          value={solarNumer}
          onChange={(e) => setSolarNumer(e.target.value)}
        />
        <span>{t("slash")}</span>
        <Field
          aria-label={field("fieldDenom")}
          value={denom}
          onChange={(e) => setDenom(e.target.value)}
        />
        <Field
          label={t("accumYearsLabel")}
          value={year}
          onChange={(e) => setYear(e.target.value)}
        />
        <p></p>
        <Field
          label={t("referenceLabel")}
          value={xx}
          onChange={(e) => setXx(e.target.value)}
        />
        <span>{t("plusMinus")}</span>
        <Field
          aria-label={field("fieldRange")}
          value={range}
          onChange={(e) => setRange(e.target.value)}
        />
        <span>{t("accumRange")}</span>
        <Field
          aria-label={field("fieldAccumLower")}
          value={lower}
          onChange={(e) => setLower(e.target.value)}
        />
        <span>{t("comma")}</span>
        <Field
          aria-label={field("fieldAccumUpper")}
          value={upper}
          onChange={(e) => setUpper(e.target.value)}
        />
        <span>{t("closeParen")}</span>
        <Field
          label={t("stepLabel")}
          value={step}
          onChange={(e) => setStep(e.target.value)}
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
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
