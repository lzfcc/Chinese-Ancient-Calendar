import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { Sn3 } from "engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

export default function Sn3Tool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [n, setN] = useState(4);
  const [p, setP] = useState(2);

  const handle = () =>
    run(
      () => Sn3(check.number(n, "n"), check.nonNegativeInteger(p, "p")).Print
    );

  return (
    <div>
      <ToolHeading title={i18n.translate("sn3Title")} help="sn3" />
      <span className="year-select">
        <Field
          label="n"
          className="width3"
          value={n}
          onChange={(e) => setN(e.currentTarget.value)}
        />{" "}
        <Field
          label="p"
          className="width3"
          value={p}
          onChange={(e) => setP(e.currentTarget.value)}
        />
      </span>
      <button onClick={handle} className="button4-3">
        {i18n.translate("solve")}
      </button>
      <PrecisionBadge kind=".64" />
      <Status error={error} />
      {output ? (
        <div className="ans">
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
