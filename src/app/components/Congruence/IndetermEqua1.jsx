import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { IndetermEqua1, MAX_DIGITS } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function IndetermEquation1() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [a, setA] = useState("3");
  const [b, setB] = useState("4");
  const [z, setZ] = useState("5");

  const handle = () =>
    tool.run(() => {
      check.integer(a, i18n.translate("fieldA"));
      check.withinDigits(a, i18n.translate("fieldA"), MAX_DIGITS);
      check.integer(b, i18n.translate("fieldB"));
      check.withinDigits(b, i18n.translate("fieldB"), MAX_DIGITS);
      check.integer(z, i18n.translate("fieldC"));
      check.withinDigits(z, i18n.translate("fieldC"), MAX_DIGITS);
      const { xPrint, yPrint } = IndetermEqua1(a, b, z);
      return { xPrint, yPrint };
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("indeterm1Title")} help="indeterm1" />
      <span className="year-select width3">
        <p className="note"></p>
        <Field
          aria-label={capitalize(i18n.translate("fieldA"))}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
        <span>x + </span>
        <Field
          aria-label={capitalize(i18n.translate("fieldB"))}
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
        <span>y = </span>
        <Field
          aria-label={capitalize(i18n.translate("fieldC"))}
          value={z}
          onChange={(e) => setZ(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-8">
        {i18n.translate("indeterm1Button")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExact" />
      <Status error={tool.error} />
      {tool.output?.xPrint ? (
        <div className="ans">
          <p>{i18n.translate("indeterm1Note")}</p>
          <div>{tool.output.xPrint}</div>
          <div>{tool.output.yPrint}</div>
        </div>
      ) : null}
    </div>
  );
}
