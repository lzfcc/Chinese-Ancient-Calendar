import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Interpolate2 } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { PADDED_LIST_SEPARATOR } from "../ui/validate";

const LIST_OPTIONS = { separator: PADDED_LIST_SEPARATOR };

export default function Interpolate2Tool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [n, setN] = useState(1.12345678);
  const [f0, setF0] = useState(289943);
  const [differences, setDifferences] = useState("18588,4458,2840,1160,180");

  const handle = () =>
    run(
      () =>
        Interpolate2(
          check.number(n, "n"),
          check.number(f0, "f0"),
          check
            .list(differences, i18n.translate("differences"), LIST_OPTIONS)
            .map((x) => Number(x)),
          true
        ).yPrint
    );

  return (
    <div>
      <span className="year-select">
        <Field
          label="n"
          className="width4"
          value={n}
          onChange={(e) => setN(e.currentTarget.value)}
        />{" "}
        <Field
          label={
            <>
              f<sub>0</sub>
            </>
          }
          className="width4"
          value={f0}
          onChange={(e) => setF0(e.currentTarget.value)}
        />
        <p></p>{" "}
        <Field
          label={i18n.translate("differences")}
          className="width5"
          value={differences}
          onChange={(e) => setDifferences(e.currentTarget.value)}
        />
      </span>
      <button onClick={handle} className="button4-5">
        {i18n.translate("zhuShijie")}
      </button>
      <PrecisionBadge kind=".64" note="precisionInterpolate2" />
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{i18n.translate("interpolate2Note")}</p>
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
