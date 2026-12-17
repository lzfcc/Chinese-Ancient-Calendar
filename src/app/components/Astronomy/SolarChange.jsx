import { useState } from "react";
import { BindSolarChange } from "calc/engine/astronomy.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";

export default function SolarChange() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [year, setYear] = useState("");

  const compute = () =>
    run(() => {
      check.number(year, i18n.translate("solarChangeYear"));
      return BindSolarChange(year);
    });

  return (
    <div>
      <ToolHeading
        title={i18n.translate("solarChangeTitle")}
        help="solarChange"
      />
      <span className="year-select">
        <Field
          label={i18n.translate("solarChangeYear")}
          className="width2"
          value={year}
          onChange={(e) => setYear(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-6">
        {i18n.translate("solarChangeButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <ResultTable
            headers={[
              "",
              i18n.translate("solarChangeSolar"),
              i18n.translate("solarChangeProcess"),
              i18n.translate("solarChangeAccum"),
              i18n.translate("solarChangeLunar"),
              i18n.translate("solarChangeAccum")
            ]}
            rows={output}
          />
        </div>
      ) : null}
    </div>
  );
}
