import { useState } from "react";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";
import EclipseTimeline from "./EclipseTimeline";

/** 日食、月食两个工具共用的表单与结果表 */
export default function EclipseTool({
  bind,
  defaultNode,
  titleKey,
  nodeKey,
  buttonKey,
  syzygyKey,
  help
}) {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [nodeAccum, setNodeAccum] = useState(defaultNode);
  const [anoAccum, setAnoAccum] = useState("10");
  const [deci, setDeci] = useState("5");
  const [sd, setSd] = useState("100");
  const [solsDeci, setSolsDeci] = useState("5");

  const compute = () =>
    run(() => {
      check.number(nodeAccum, i18n.translate(nodeKey));
      check.number(anoAccum, i18n.translate("eclipseAno"));
      const fraction = check.digits(deci, i18n.translate("eclipseDeci"));
      check.number(sd, i18n.translate("eclipseSd"));
      const solsFraction = check.digits(
        solsDeci,
        i18n.translate("eclipseSolsDeci")
      );
      return bind(nodeAccum, anoAccum, fraction, sd, solsFraction);
    });

  const fields = [
    [nodeKey, nodeAccum, setNodeAccum],
    ["eclipseAno", anoAccum, setAnoAccum],
    ["eclipseDeci", deci, setDeci, "numeric"],
    ["eclipseSd", sd, setSd],
    ["eclipseSolsDeci", solsDeci, setSolsDeci, "numeric"]
  ];
  const headers = [
    i18n.translate("eclipseType"),
    i18n.translate("eclipseMagnitude"),
    i18n.translate("eclipseFirstKe"),
    i18n.translate(syzygyKey),
    i18n.translate("eclipseMax"),
    i18n.translate("eclipseLast")
  ];

  return (
    <div>
      <ToolHeading title={i18n.translate(titleKey)} help={help} />
      <span className="year-select width3">
        {fields.map(([key, value, setValue, inputMode]) => (
          <Field
            key={key}
            label={i18n.translate(key)}
            inputMode={inputMode}
            value={value}
            onChange={(e) => setValue(e.currentTarget.value)}
          />
        ))}
      </span>
      <button onClick={compute} className="button4-7">
        {i18n.translate(buttonKey)}
      </button>
      <Status error={error} />
      {output?.Print1 ? (
        <div className="ans table2 right">
          <EclipseTimeline output={output} />
          {/* 两张表的标题是否恰当待作者确认，见 docs/frontend-audit.md S5 */}
          <h3>{i18n.translate("perigee")}</h3>
          <ResultTable headers={["", ...headers]} rows={output.Print1} />
          <h3>{i18n.translate("apogee")}</h3>
          <ResultTable headers={["", ...headers]} rows={output.Print2} />
        </div>
      ) : null}
    </div>
  );
}
