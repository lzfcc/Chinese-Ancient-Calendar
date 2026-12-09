import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { ContinuedFrac } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useTranslation } from "../ui/i18n";
import { useChecks } from "../ui/checks";
import messages from "./messages";
import Formula from "./Formula";

export default function ContinuedFraction() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [fracA, setFracA] = useState("399");
  const [fracB, setFracB] = useState("752");

  const handle = () =>
    tool.run(() => {
      check.number(fracA, t("fieldNumer"));
      check.number(fracB, t("fieldDenomOfFrac"));
      if (Number(fracB) === 0) check.fail(t("denominatorZero"));
      const { z, zPrint, Result } = ContinuedFrac(fracA, fracB);
      return { z, zPrint, Result };
    });

  const output = tool.output;
  return (
    <div>
      <h3>{t("contFracTitle")}</h3>
      <span className="year-select width4">
        <Field
          label={t("numerLabel")}
          value={fracA}
          onChange={(e) => setFracA(e.target.value)}
        />
        <Field
          label={t("denomOfFracLabel")}
          value={fracB}
          onChange={(e) => setFracB(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-3">
        {t("contFracButton")}
      </button>
      <PrecisionBadge kind=".64" />
      <Status error={tool.error} />
      {output?.zPrint ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <Formula terms={output.z} />
          <p>{output.zPrint}</p>
          <p>{output.Result}</p>
        </div>
      ) : null}
    </div>
  );
}
