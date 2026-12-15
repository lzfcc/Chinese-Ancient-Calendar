import { useState } from "react";
import { OctaveCent } from "calc/engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { parseRatioOrExponent } from "./common";
import { ToolHeading } from "../ui/Help";

export default function Cent() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [a, setA] = useState("");
  const [b, setB] = useState("");

  const handle = () =>
    tool.run(() => {
      check.positive(a, i18n.translate("frequency"), {
        parse: parseRatioOrExponent,
        allowFraction: true
      });
      check.positive(b, i18n.translate("denominator"), {
        parse: parseRatioOrExponent,
        allowFraction: true
      });
      return OctaveCent(a, b).Print;
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("centTitle")} help="cent" />
      <p className="note">{i18n.translate("centNote")}</p>
      <span className="year-select width3">
        <Field
          label={i18n.translate("frequency")}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
        <span>/</span>
        <Field
          aria-label={i18n.translate("denominator")}
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {i18n.translate("btnCent")}
      </button>
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
