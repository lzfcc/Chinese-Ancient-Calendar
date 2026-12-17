import { useState } from "react";
import { bindTcorr } from "calc/engine/astronomy.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import { ToolHeading } from "../ui/Help";

export default function AcrV() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);

  const compute = () =>
    run(() => {
      check.number(a, i18n.translate("acrvAno"));
      check.number(b, i18n.translate("acrvSd"));
      return bindTcorr(a, b);
    });

  const headersStart = [
    <>
      <span className="bc">{i18n.translate("sun")}</span>
      {i18n.translate("eccentricity")}
    </>,
    i18n.translate("acrvSunDif"),
    i18n.translate("deltaPerMyriad"),
    i18n.translate("acrvTimeCorr"),
    <>
      <span className="bc">{i18n.translate("moon")}</span>
      {i18n.translate("eccentricity")}
    </>,
    i18n.translate("acrvMoonDif"),
    i18n.translate("deltaPerMyriad"),
    i18n.translate("acrvTimeCorr"),
    i18n.translate("acrvTrueMotion")
  ];
  const headersEnd = [
    <>
      <span className="bc">{i18n.translate("sunMoon")}</span>
      {i18n.translate("acrvCorr")}
    </>,
    i18n.translate("acrvNodeCorr")
  ];

  return (
    <div>
      <ToolHeading title={i18n.translate("acrvTitle")} help="acrv" />
      <span className="year-select">
        <Field
          label={i18n.translate("acrvAno")}
          className="width3"
          value={a}
          onChange={(e) => setA(e.currentTarget.value)}
        />
        <Field
          label={i18n.translate("acrvSd")}
          className="width3"
          value={b}
          onChange={(e) => setB(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-3">
        {i18n.translate("acrvButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2 right">
          <h3>{i18n.translate("perigee")}</h3>
          <ResultTable
            headers={[
              "",
              ...headersStart,
              i18n.translate("acrvTrueSpeed"),
              ...headersEnd
            ]}
            rows={output.Print1}
          />
          <h3>{i18n.translate("apogee")}</h3>
          <ResultTable
            headers={["", ...headersStart, ...headersEnd]}
            rows={output.Print2}
          />
        </div>
      ) : null}
    </div>
  );
}
