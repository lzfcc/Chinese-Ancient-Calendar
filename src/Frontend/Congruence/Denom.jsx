import { useState } from "react";
import { DecomposePrimeFactor } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useTranslation } from "../ui/i18n";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function Denom() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [a, setA] = useState("399");
  const [b, setB] = useState("752");
  const [bigNumer, setBigNumer] = useState("26");
  const [bigDenom, setBigDenom] = useState("49");

  const handle = () =>
    tool.run(() => {
      check.integer(bigNumer, t("fieldBigNumer"));
      check.integer(bigDenom, t("fieldBigDenom"));
      check.number(b, t("fieldDenom"));
      check.number(a, t("fieldLunarFrac"));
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
      <h3>{t("denomTitle")}</h3>
      <h4>{t("denomSubtitle")}</h4>
      <span className="year-select width3">
        <p className="note">{t("denomNote")}</p>
        <Field
          label={t("bigNumerLabel")}
          value={bigNumer}
          onChange={(e) => setBigNumer(e.target.value)}
        />
        <Field
          label={t("bigDenomLabel")}
          value={bigDenom}
          onChange={(e) => setBigDenom(e.target.value)}
        />
        <Field
          label={t("denomLabel")}
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
        <Field
          label={t("lunarFracLabel")}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {t("denomButton")}
      </button>
      <Status error={tool.error} />
      {output?.Result ? (
        <div className="ans table2" style={{ whiteSpace: "pre-wrap" }}>
          <p>{output.SmallPrint}</p>
          <table>
            <thead>
              <tr>
                <th></th>
                <th>{t("headLunarFrac")}</th>
                <th>{t("headDenom")}</th>
                <th>{t("headReduced")}</th>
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
