import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { Sn3 } from "engine/equation.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function Sn3Tool() {
  const { t } = useTranslation(messages);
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
      <h3>{t("sn3Title")}</h3>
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
        {t("solve")}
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
