import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { MeasureSols } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";
import { formatPlotTick, plotTicks } from "./plotTicks";

const DEFAULT_VALUES = ["14.5", "7.94855", "21.5", "7.9541", "22.5", "7.9455"];
const CHART_WIDTH = 480;
const CHART_HEIGHT = 268;
const LEFT = 72;
const RIGHT = 454;
const TOP = 57;
const BOTTOM = 223;

const createChart = (plot) => {
  const observations = plot.observations.map(([day, shadow]) => ({
    day,
    shadow,
    x: Number(day),
    y: Number(shadow)
  }));
  const curve = plot.curve.map(([day, shadow]) => ({
    x: Number(day),
    y: Number(shadow)
  }));
  const [extremumDay, extremumShadow] = plot.extremum;
  const extremum = {
    day: extremumDay,
    shadow: extremumShadow,
    x: Number(extremumDay),
    y: Number(extremumShadow)
  };
  const points = [...observations, ...curve, extremum];
  if (
    points.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y)) ||
    curve.length < 2
  ) {
    return null;
  }

  const minX = Math.min(...points.map(({ x }) => x));
  const maxX = Math.max(...points.map(({ x }) => x));
  const minY = Math.min(...points.map(({ y }) => y));
  const maxY = Math.max(...points.map(({ y }) => y));
  const position = (value, min, max, start, end, reverse = false) => {
    const scale = Math.max(Math.abs(min), Math.abs(max), 1);
    const scaledMin = min / scale;
    const scaledRange = max / scale - scaledMin;
    const ratio =
      scaledRange === 0
        ? 0.5
        : Math.min(1, Math.max(0, (value / scale - scaledMin) / scaledRange));
    return reverse
      ? end - ratio * (end - start)
      : start + ratio * (end - start);
  };
  const xPosition = (value) => position(value, minX, maxX, LEFT + 6, RIGHT - 6);
  const yPosition = (value) =>
    position(value, minY, maxY, TOP + 6, BOTTOM - 6, true);
  const place = ({ x, y }) => ({
    cx: xPosition(x),
    cy: yPosition(y)
  });

  return {
    xTicks: plotTicks(minX, maxX, 5).map((value) => ({
      value,
      at: xPosition(value)
    })),
    yTicks: plotTicks(minY, maxY, 5).map((value) => ({
      value,
      at: yPosition(value)
    })),
    path: curve
      .map(
        ({ x, y }, index) =>
          `${index ? "L" : "M"} ${xPosition(x).toFixed(2)} ${yPosition(y).toFixed(2)}`
      )
      .join(" "),
    observations: observations.map((point) => ({
      ...point,
      ...place(point)
    })),
    extremum: {
      ...extremum,
      ...place(extremum)
    }
  };
};

export default function MeasureSolsTool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [values, setValues] = useState(DEFAULT_VALUES);
  const [plot, setPlot] = useState(null);
  const labels = [1, 2, 3].map((row) => [
    i18n.translate("observationDay", { row }),
    i18n.translate("observationShadow", { row })
  ]);

  const handle = () =>
    run(() => {
      const fieldLabels = labels.flat();
      const list = values.map((value, index) => {
        const text = value.trim();
        check.number(text, fieldLabels[index]);
        return text;
      });
      const result = MeasureSols(list);
      setPlot(result.plot);
      return result.Print;
    });

  const renderField = (index, label) => (
    <span className="measurement-field">
      <Field
        label={label}
        className="width3"
        value={values[index]}
        onChange={(event) => {
          const value = event.currentTarget.value;
          setPlot(null);
          setValues((previous) =>
            previous.map((entry, position) =>
              position === index ? value : entry
            )
          );
        }}
      />
    </span>
  );

  const chart = plot ? createChart(plot) : null;

  return (
    <div>
      <ToolHeading
        title={i18n.translate("measureSolsTitle")}
        help="measureSols"
      />
      <h4>{i18n.translate("measureSolsSubtitle")}</h4>
      <fieldset className="year-select numeric-input-group">
        <legend>{i18n.translate("shadowObservations")}</legend>
        {labels.map(([day, shadow], row) => (
          <div key={day}>
            {renderField(row * 2, day)} {renderField(row * 2 + 1, shadow)}
          </div>
        ))}
      </fieldset>
      <button onClick={handle} className="button4-6">
        {i18n.translate("measureSolsButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionMeasureSols" />
      <Status error={error} />
      {chart ? (
        <figure className="measurement-curve-figure">
          <svg
            className="measurement-curve"
            role="img"
            aria-label={i18n.translate("measureSolsGraph")}
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            focusable="false"
          >
            {chart.xTicks.map(({ value, at }) => (
              <g key={value}>
                <line
                  className="equation-grid"
                  x1={at}
                  x2={at}
                  y1={TOP}
                  y2={BOTTOM}
                />
                <path className="equation-axis" d={`M${at} ${BOTTOM}v4`} />
                <text className="equation-x-tick" x={at} y={BOTTOM + 18}>
                  {formatPlotTick(value)}
                </text>
              </g>
            ))}
            {chart.yTicks.map(({ value, at }) => (
              <g key={value}>
                <line
                  className="equation-grid"
                  x1={LEFT}
                  x2={RIGHT}
                  y1={at}
                  y2={at}
                />
                <path className="equation-axis" d={`M${LEFT - 4} ${at}h4`} />
                <text
                  className="equation-y-tick"
                  x={LEFT - 8}
                  y={at + 4}
                  textAnchor="end"
                >
                  {formatPlotTick(value)}
                </text>
              </g>
            ))}
            <path
              className="equation-axis"
              d={`M${LEFT} ${TOP}V${BOTTOM}H${RIGHT}`}
            />
            <text className="measurement-axis-label" x={LEFT} y={TOP - 9}>
              {i18n.translate("measureSolsShadowAxis")}
            </text>
            <text
              className="measurement-axis-label"
              x={RIGHT}
              y={CHART_HEIGHT - 5}
              textAnchor="end"
            >
              {i18n.translate("measureSolsDayAxis")}
            </text>
            <path className="measurement-curve-path" d={chart.path} />
            <path
              className="measurement-extremum-guide"
              d={`M${chart.extremum.cx} ${chart.extremum.cy}V${BOTTOM}`}
            />
            {chart.observations.map(({ day, shadow, cx, cy }, index) => (
              <circle
                className="measurement-observation"
                key={`${day}-${index}`}
                cx={cx}
                cy={cy}
                r="4"
              >
                <title>
                  {i18n.translate("plotObservation", {
                    row: index + 1,
                    day,
                    shadow
                  })}
                </title>
              </circle>
            ))}
            <circle
              className="measurement-extremum"
              cx={chart.extremum.cx}
              cy={chart.extremum.cy}
              r="5"
            >
              <title>
                {i18n.translate("plotExtremum", {
                  day: chart.extremum.day,
                  shadow: chart.extremum.shadow
                })}
              </title>
            </circle>
            <text
              className="measurement-extremum-label"
              x={(LEFT + RIGHT) / 2}
              y="24"
              textAnchor="middle"
            >
              {i18n.translate("plotExtremum", {
                day: Number(chart.extremum.x.toPrecision(6)),
                shadow: Number(chart.extremum.y.toPrecision(6))
              })}
            </text>
          </svg>
          <figcaption>{i18n.translate("measureSolsGraph")}</figcaption>
        </figure>
      ) : null}
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
