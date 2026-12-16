import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { DecomposePrimeFactor, MAX_DIGITS } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function Denom() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [a, setA] = useState("399");
  const [b, setB] = useState("752");
  const [bigNumer, setBigNumer] = useState("26");
  const [bigDenom, setBigDenom] = useState("49");

  const handle = () =>
    tool.run(() => {
      check.integer(bigNumer, i18n.translate("fieldBigNumer"));
      check.withinDigits(bigNumer, i18n.translate("fieldBigNumer"), MAX_DIGITS);
      check.integer(bigDenom, i18n.translate("fieldBigDenom"));
      check.withinDigits(bigDenom, i18n.translate("fieldBigDenom"), MAX_DIGITS);
      check.number(b, i18n.translate("fieldDenom"));
      check.withinDigits(b, i18n.translate("fieldDenom"), MAX_DIGITS);
      check.number(a, i18n.translate("fieldLunarFrac"));
      check.withinDigits(a, i18n.translate("fieldLunarFrac"), MAX_DIGITS);
      const { SmallPrint, Result, Foot } = DecomposePrimeFactor(
        a,
        b,
        bigNumer,
        bigDenom
      );
      return { SmallPrint, Result, Foot };
    });

  const output = tool.output;
  return (
    <div>
      <ToolHeading title={i18n.translate("denomTitle")} help="denom" />
      <h4>{i18n.translate("denomSubtitle")}</h4>
      <span className="year-select width3">
        <p className="note">{i18n.translate("denomNote")}</p>
        <Field
          label={i18n.translate("bigNumerLabel")}
          value={bigNumer}
          onChange={(e) => setBigNumer(e.target.value)}
        />
        <Field
          label={i18n.translate("bigDenomLabel")}
          value={bigDenom}
          onChange={(e) => setBigDenom(e.target.value)}
        />
        <Field
          label={i18n.translate("denomLabel")}
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
        <Field
          label={i18n.translate("lunarFracLabel")}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {i18n.translate("denomButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExact" />
      <Status error={tool.error} />
      {output?.Result ? (
        <div className="ans table2" style={{ whiteSpace: "pre-wrap" }}>
          <p>{output.SmallPrint}</p>
          <table>
            <thead>
              <tr>
                <th></th>
                <th>{i18n.translate("headLunarFrac")}</th>
                <th>{i18n.translate("headDenom")}</th>
                <th>{i18n.translate("headReduced")}</th>
              </tr>
            </thead>
            <tbody>
              {output.Result.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  <td className="RowTitle">{row.title}</td>
                  {row.data.map((d, index) => (
                    <td key={index}>{d}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p>{output.Foot}</p>
        </div>
      ) : null}
    </div>
  );
}
