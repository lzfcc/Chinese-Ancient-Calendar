import { useState } from "react";
import { Hushigeyuan_Ex_Print } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";

export default function Hushigeyuan() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [deg, setDeg] = useState("");
  const [obliq, setObliq] = useState(24);

  const compute = () =>
    run(() => {
      check.number(deg, i18n.translate("hushiDeg"));
      check.number(obliq, i18n.translate("obliquity"));
      return Hushigeyuan_Ex_Print(deg, obliq);
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("hushiTitle")} help="hushi" />
      <span className="year-select">
        <Field
          label={i18n.translate("hushiDeg")}
          className="width3"
          value={deg}
          onChange={(e) => setDeg(e.currentTarget.value)}
        />
        <Field
          label={i18n.translate("obliquity")}
          className="width3"
          value={obliq}
          onChange={(e) => setObliq(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-8">
        {i18n.translate("hushiButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2">
          <ResultTable
            headers={[
              "",
              <span key="a" className="bc">
                {i18n.translate("equaToEclp")}
              </span>,
              i18n.translate("eclpMinusEqua"),
              i18n.translate("deltaPerMyriad"),
              <span key="b" className="bc">
                {i18n.translate("eclpToEqua")}
              </span>,
              i18n.translate("equaMinusEclp"),
              i18n.translate("deltaPerMyriad"),
              <span key="c" className="bc">
                {i18n.translate("declination")}
              </span>,
              i18n.translate("deltaPerMyriad")
            ]}
            rows={output}
          />
        </div>
      ) : null}
    </div>
  );
}
