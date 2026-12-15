import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Sn1 } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function Sn1Tool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [n, setN] = useState("");

  const handle = () =>
    run(() =>
      Sn1(
        check.number(a, i18n.translate("topWidth")),
        check.number(b, i18n.translate("topLength")),
        check.number(n, i18n.translate("layers"))
      )
    );

  return (
    <div>
      <ToolHeading title={i18n.translate("sn1Title")} help="sn1" />
      <span className="year-select">
        <Field
          label={i18n.translate("topWidth")}
          className="width3"
          value={a}
          onChange={(e) => setA(e.currentTarget.value)}
        />{" "}
        <Field
          label={i18n.translate("topLength")}
          className="width3"
          value={b}
          onChange={(e) => setB(e.currentTarget.value)}
        />{" "}
        <Field
          label={i18n.translate("layers")}
          className="width3"
          value={n}
          onChange={(e) => setN(e.currentTarget.value)}
        />
      </span>
      <button onClick={handle} className="button4-3">
        {i18n.translate("sn1Button")}
      </button>
      <PrecisionBadge kind=".64" note="precisionSn1" />
      <Status error={error} />
      {output ? (
        <div className="ans">
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
