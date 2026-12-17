import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { IndetermEqua1 } from "calc/engine/congruence.js";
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
      check.integer(b, i18n.translate("fieldB"));
      check.integer(z, i18n.translate("fieldC"));
      const { x, y, xPrint, yPrint } = IndetermEqua1(a, b, z);
      return { x, y, xPrint, yPrint, a: a.trim(), b: b.trim(), z: z.trim() };
    });

  const paren = (value) => (value.startsWith("-") ? `(${value})` : value);

  return (
    <div>
      <ToolHeading title={i18n.translate("indeterm1Title")} help="indeterm1" />
      <div
        className="year-select linear-equation"
        role="group"
        aria-label="a · x + b · y = c"
      >
        <span className="linear-equation-term">
          <Field
            aria-label={capitalize(i18n.translate("fieldA"))}
            className="width3"
            value={a}
            onChange={(e) => setA(e.target.value)}
          />
          <span>· x</span>
        </span>
        <span>+</span>
        <span className="linear-equation-term">
          <Field
            aria-label={capitalize(i18n.translate("fieldB"))}
            className="width3"
            value={b}
            onChange={(e) => setB(e.target.value)}
          />
          <span>· y</span>
        </span>
        <span>=</span>
        <Field
          aria-label={capitalize(i18n.translate("fieldC"))}
          className="width3"
          value={z}
          onChange={(e) => setZ(e.target.value)}
        />
      </div>
      <button onClick={handle} className="button4-8">
        {i18n.translate("indeterm1Button")}
      </button>
      <PrecisionBadge kind="integer" note="precisionExact" />
      <Status error={tool.error} />
      {tool.output?.xPrint ? (
        <div className="ans">
          <p>{i18n.translate("indeterm1Note")}</p>
          <div>{tool.output.xPrint}</div>
          <div>{tool.output.yPrint}</div>
          <p>
            {i18n.translate("indeterm1Check", {
              x: tool.output.x,
              y: tool.output.y,
              a: tool.output.a,
              b: tool.output.b,
              px: paren(tool.output.x),
              py: paren(tool.output.y),
              c: tool.output.z
            })}
          </p>
        </div>
      ) : null}
    </div>
  );
}
