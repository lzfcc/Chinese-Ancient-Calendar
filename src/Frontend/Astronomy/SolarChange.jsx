import { useState } from "react";
import { BindSolarChange } from "engine/astronomy.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import messages from "./messages";

export default function SolarChange() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [year, setYear] = useState("");

  const compute = () =>
    run(() => {
      check.number(year, t("solarChangeYear"));
      return BindSolarChange(year);
    });

  return (
    <div>
      <h3>{t("solarChangeTitle")}</h3>
      <span className="year-select">
        <Field
          label={t("solarChangeYear")}
          className="width2"
          value={year}
          onChange={(e) => setYear(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-6">
        {t("solarChangeButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <ResultTable
            headers={[
              "",
              t("solarChangeSolar"),
              t("solarChangeProcess"),
              t("solarChangeAccum"),
              t("solarChangeLunar"),
              t("solarChangeAccum")
            ]}
            rows={output}
          />
        </div>
      ) : null}
    </div>
  );
}
