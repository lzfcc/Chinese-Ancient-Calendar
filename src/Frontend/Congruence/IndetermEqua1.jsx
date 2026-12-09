import { useState } from "react";
import { IndetermEqua1 } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useCongruenceText } from "./shared";

export default function IndetermEquation1() {
  const { t, field, integer } = useCongruenceText();
  const tool = useTool();
  const [a, setA] = useState("3");
  const [b, setB] = useState("4");
  const [z, setZ] = useState("5");

  const handle = () =>
    tool.run(() => {
      integer(a, "fieldA");
      integer(b, "fieldB");
      integer(z, "fieldC");
      const { xPrint, yPrint } = IndetermEqua1(a, b, z);
      return { xPrint, yPrint };
    });

  return (
    <div>
      <h3>{t("indeterm1Title")}</h3>
      <span className="year-select width3">
        <p className="note"></p>
        <Field
          aria-label={field("fieldA")}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
        <span>x + </span>
        <Field
          aria-label={field("fieldB")}
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
        <span>y = </span>
        <Field
          aria-label={field("fieldC")}
          value={z}
          onChange={(e) => setZ(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-8">
        {t("indeterm1Button")}
      </button>
      <Status error={tool.error} />
      {tool.output?.xPrint ? (
        <div className="ans">
          <p>{t("indeterm1Note")}</p>
          <div>{tool.output.xPrint}</div>
          <div>{tool.output.yPrint}</div>
        </div>
      ) : null}
    </div>
  );
}
