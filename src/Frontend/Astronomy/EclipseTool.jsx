import { useState } from "react";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { RowTable, useCheck } from "./common";
import messages from "./messages";

/** 日食、月食两个工具共用的表单与结果表 */
export default function EclipseTool({
  bind,
  defaultNode,
  titleKey,
  nodeKey,
  buttonKey,
  syzygyKey
}) {
  const { t } = useTranslation(messages);
  const check = useCheck();
  const { output, error, run } = useTool();
  const [nodeAccum, setNodeAccum] = useState(defaultNode);
  const [anoAccum, setAnoAccum] = useState("");
  const [deci, setDeci] = useState("");
  const [sd, setSd] = useState("");
  const [solsDeci, setSolsDeci] = useState(5);

  const compute = () =>
    run(() => {
      check.number(nodeAccum, t(nodeKey));
      check.number(anoAccum, t("eclipseAno"));
      check.digits(deci, t("eclipseDeci"));
      check.number(sd, t("eclipseSd"));
      check.digits(solsDeci, t("eclipseSolsDeci"));
      return bind(nodeAccum, anoAccum, deci, sd, solsDeci);
    });

  const fields = [
    [nodeKey, nodeAccum, setNodeAccum],
    ["eclipseAno", anoAccum, setAnoAccum],
    ["eclipseDeci", deci, setDeci, "numeric"],
    ["eclipseSd", sd, setSd],
    ["eclipseSolsDeci", solsDeci, setSolsDeci, "numeric"]
  ];
  const headers = [
    t("eclipseType"),
    t("eclipseMagnitude"),
    t("eclipseFirstKe"),
    t(syzygyKey),
    t("eclipseMax"),
    t("eclipseLast")
  ];

  return (
    <div>
      <h3>{t(titleKey)}</h3>
      <span className="year-select width3">
        {fields.map(([key, value, setValue, inputMode]) => (
          <Field
            key={key}
            label={t(key)}
            inputMode={inputMode}
            value={value}
            onChange={(e) => setValue(e.currentTarget.value)}
          />
        ))}
      </span>
      <button onClick={compute} className="button4-7">
        {t(buttonKey)}
      </button>
      <Status error={error} />
      {output?.Print1 ? (
        <div className="ans table2 right">
          {/* 两张表的标题是否恰当待作者确认，见 docs/frontend-audit.md S5 */}
          <h3>{t("perigee")}</h3>
          <RowTable headers={headers} rows={output.Print1} />
          <h3>{t("apogee")}</h3>
          <RowTable headers={headers} rows={output.Print2} />
        </div>
      ) : null}
    </div>
  );
}
