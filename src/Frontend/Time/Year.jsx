import { useState } from "react";
import { EraConvert } from "engine/time.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function Year() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [year, setYear] = useState("");

  const handle = () =>
    run(() => {
      check.integer(year, t("ceYear"));
      return EraConvert(year);
    });

  return (
    <div>
      <h3>{t("yearTitle")}</h3>
      <span className="year-select width2">
        <Field
          label={t("ceYear")}
          value={year}
          inputMode="numeric"
          onChange={(e) => setYear(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {t("year2ScButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{t("yearScFormula")}</p>
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
