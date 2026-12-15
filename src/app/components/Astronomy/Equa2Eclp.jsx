import { useState } from "react";
import { bindEquaEclp } from "calc/engine/astronomy.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";

export default function Equa2Eclp() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [deg, setDeg] = useState(50);

  const compute = () =>
    run(() => {
      check.number(deg, i18n.translate("equaEclpDeg"));
      return bindEquaEclp(deg);
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("equaEclpTitle")} help="equaEclp" />
      <span className="year-select">
        <Field
          label={i18n.translate("equaEclpDeg")}
          className="width3"
          value={deg}
          onChange={(e) => setDeg(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-6">
        {i18n.translate("equaEclpButton")}
      </button>
      <Status error={error} />
      {output?.Print ? (
        <div className="ans table2 right">
          <p>{output.Range}</p>
          <ResultTable
            headers={[
              "",
              <span key="a" className="bc">
                {i18n.translate("equaToEclp")}
              </span>,
              i18n.translate("eclpMinusEqua"),
              i18n.translate("spherical"),
              i18n.translate("deltaPerMyriad"),
              <span key="b" className="bc">
                {i18n.translate("eclpToEqua")}
              </span>,
              i18n.translate("equaMinusEclp"),
              i18n.translate("spherical"),
              i18n.translate("deltaPerMyriad"),
              <span key="c" className="bc">
                {i18n.translate("eclpToDecl")}
              </span>,
              i18n.translate("spherical"),
              i18n.translate("delta")
            ]}
            rows={output.Print}
          />
        </div>
      ) : null}
    </div>
  );
}
