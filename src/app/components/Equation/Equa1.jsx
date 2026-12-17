import { useId, useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import {
  checkRootInterval,
  EvaluatePolynomial,
  MAX_COEFFICIENTS
} from "calc/engine/equation.js";
import { exceedsDigits } from "calc/engine/limits.js";
import { useI18n } from "../ui/i18n";
import { useComputeTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { describeCalcError } from "../ui/calcErrors";
import { useChecks } from "../ui/checks";
import { isNumber, PADDED_LIST_SEPARATOR } from "../ui/validate";
import { ToolHeading } from "../ui/Help";
import { PolynomialGraph } from "./PolynomialGraph";

const LIST_OPTIONS = {
  separator: PADDED_LIST_SEPARATOR,
  min: 2,
  max: MAX_COEFFICIENTS
};
const DEFAULT_COEFFICIENTS = ["1", "3", "0", "-2"];
const DEGREES = Array.from(
  { length: MAX_COEFFICIENTS - 1 },
  (_, index) => index + 1
);
const variableLabel = (power) =>
  power === 1
    ? "x"
    : `x${String(power).replace(/[0-9]/g, (digit) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(digit)])}`;

const sampleCurve = (lowerRaw, upperRaw, coefficients) => {
  const inputs = [lowerRaw, upperRaw, ...coefficients];
  if (inputs.some((value) => !isNumber(value) || exceedsDigits(value)))
    return null;
  checkRootInterval(lowerRaw, upperRaw);

  const start = Number(lowerRaw);
  const end = Number(upperRaw);
  let plotStart = start;
  let plotEnd = end;
  if (start === end) {
    const radius = Math.max(1, Math.abs(start) * 0.1);
    plotStart = start - radius;
    plotEnd = start + radius;
    if (!Number.isFinite(plotStart)) plotStart = start;
    if (!Number.isFinite(plotEnd)) plotEnd = start;
  }
  if (plotStart === plotEnd) return null;

  const samples = Array.from({ length: 181 }, (_, index) => {
    const ratio = index / 180;
    const x = plotStart * (1 - ratio) + plotEnd * ratio;
    if (!Number.isFinite(x)) return null;
    const y = Number(EvaluatePolynomial(String(x), coefficients));
    return Number.isFinite(y) ? { x, y } : null;
  });
  const finiteSamples = samples.filter((point) => point !== null);
  if (finiteSamples.length < 2) return null;

  const minY = Math.min(0, ...finiteSamples.map(({ y }) => y));
  const maxY = Math.max(0, ...finiteSamples.map(({ y }) => y));
  if (!samples.some((point, i) => point && samples[i + 1])) return null;
  return {
    samples,
    minX: plotStart,
    maxX: plotEnd,
    minY: minY === maxY ? -1 : minY,
    maxY: minY === maxY ? 1 : maxY,
    endpoints: start === end ? [start] : [start, end]
  };
};

export default function Equa1Tool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output: root, error, run, loading, cancel } = useComputeTool();
  const [byPower, setByPower] = useState(DEFAULT_COEFFICIENTS);
  const [degree, setDegree] = useState(DEFAULT_COEFFICIENTS.length - 1);
  const [lowerRaw, setLowerRaw] = useState("0");
  const [upperRaw, setUpperRaw] = useState("2");
  const [batch, setBatch] = useState("");
  const clearRoot = () => {
    cancel();
    return run(() => null);
  };
  const batchId = useId();
  const lowerLabel = i18n.translate("lowerEndpoint");
  const upperLabel = i18n.translate("upperEndpoint");

  const terms = Array.from({ length: degree + 1 }, (_, index) => {
    const power = degree - index;
    return {
      power,
      value: byPower[power] ?? "0",
      label: power
        ? i18n.translate("coefficientOf", { term: variableLabel(power) })
        : i18n.translate("constantTerm")
    };
  });

  const changeCoefficient = (power, value) => {
    clearRoot();
    setByPower((previous) => {
      const next = [...previous];
      next[power] = value;
      return next;
    });
  };

  const applyBatch = () => {
    cancel();
    return run(() => {
      const list = check.list(
        batch,
        i18n.translate("coefficientList"),
        LIST_OPTIONS
      );
      setByPower(list.reverse());
      setDegree(list.length - 1);
      return null;
    });
  };

  const handle = () =>
    run((call) => {
      const coefficients = terms.map(({ value, label }) => {
        check.number(value, label);
        return value;
      });
      check.number(lowerRaw, lowerLabel);
      check.number(upperRaw, upperLabel);
      return call(
        "equation.HighEqua1InRange",
        lowerRaw,
        upperRaw,
        coefficients
      );
    });

  let curve = null;
  let curveError = "";
  try {
    curve = sampleCurve(
      lowerRaw,
      upperRaw,
      terms.map(({ value }) => value)
    );
  } catch (issue) {
    if (issue?.name !== "CalcInputError") throw issue;
    curveError = describeCalcError(issue, i18n);
  }

  return (
    <div>
      <ToolHeading title={i18n.translate("equa1Title")} help="equa1" />
      <fieldset className="year-select numeric-input-group">
        <legend>{i18n.translate("polynomialEquation")}</legend>
        <label>
          {i18n.translate("polynomialDegree")}{" "}
          <select
            value={degree}
            onChange={(event) => {
              clearRoot();
              setDegree(Number(event.currentTarget.value));
            }}
          >
            {DEGREES.map((power) => (
              <option key={power} value={power}>
                {power}
              </option>
            ))}
          </select>
        </label>
        <div className="equation-terms">
          {terms.map(({ power, value, label }) => (
            <span className="equation-term" key={power}>
              {power < degree ? "+ " : null}
              <Field
                aria-label={label}
                className="width3"
                value={value}
                onChange={(event) =>
                  changeCoefficient(power, event.currentTarget.value)
                }
              />
              {power > 0 ? <i>x</i> : null}
              {power > 1 ? <sup>{power}</sup> : null}
              {power === 0 ? " = 0" : null}
            </span>
          ))}
        </div>
        <details className="coefficient-import">
          <summary>{i18n.translate("pasteCoefficients")}</summary>
          <label htmlFor={batchId}>{i18n.translate("coefficientList")}</label>
          <p className="note">{i18n.translate("coefficientListHint")}</p>
          <textarea
            id={batchId}
            rows={2}
            value={batch}
            onChange={(event) => setBatch(event.currentTarget.value)}
          />
          <button type="button" className="button4-6" onClick={applyBatch}>
            {i18n.translate("applyCoefficients")}
          </button>
        </details>
      </fieldset>
      <span className="year-select equation-range">
        <span>{i18n.translate("searchInterval")}</span>
        <Field
          label={lowerLabel}
          className="width3"
          value={lowerRaw}
          onChange={(event) => {
            clearRoot();
            setLowerRaw(event.currentTarget.value);
          }}
        />
        <span aria-hidden="true">↔</span>
        <Field
          label={upperLabel}
          className="width3"
          value={upperRaw}
          onChange={(event) => {
            clearRoot();
            setUpperRaw(event.currentTarget.value);
          }}
        />
      </span>
      <button onClick={handle} className="button4-6" disabled={loading}>
        {i18n.translate("solve")}
      </button>
      <PrecisionBadge kind=".64" note="precisionEqua1" />
      <Status loading={loading} error={error || curveError} onCancel={cancel} />
      <PolynomialGraph curve={curve} root={root} />
    </div>
  );
}
