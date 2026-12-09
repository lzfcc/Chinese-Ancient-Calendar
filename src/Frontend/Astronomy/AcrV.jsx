import { useState } from "react";
import { bindTcorr } from "engine/astronomy.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { ResultTable } from "../ui/tables";
import messages from "./messages";

export default function AcrV() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);

  const compute = () =>
    run(() => {
      check.number(a, t("acrvAno"));
      check.number(b, t("acrvSd"));
      return bindTcorr(a, b);
    });

  const headersStart = [
    <>
      <span className="bc">{t("sun")}</span>
      {t("eccentricity")}
    </>,
    t("acrvSunDif"),
    t("deltaPerMyriad"),
    t("acrvTimeCorr"),
    <>
      <span className="bc">{t("moon")}</span>
      {t("eccentricity")}
    </>,
    t("acrvMoonDif"),
    t("deltaPerMyriad"),
    t("acrvTimeCorr"),
    t("acrvTrueMotion")
  ];
  const headersEnd = [
    <>
      <span className="bc">{t("sunMoon")}</span>
      {t("acrvCorr")}
    </>,
    t("acrvNodeCorr")
  ];

  return (
    <div>
      <h3>{t("acrvTitle")}</h3>
      <span className="year-select">
        <Field
          label={t("acrvAno")}
          className="width3"
          value={a}
          onChange={(e) => setA(e.currentTarget.value)}
        />
        <Field
          label={t("acrvSd")}
          className="width3"
          value={b}
          onChange={(e) => setB(e.currentTarget.value)}
        />
      </span>
      <button onClick={compute} className="button4-3">
        {t("acrvButton")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans table2 right">
          <h3>{t("perigee")}</h3>
          <ResultTable
            headers={["", ...headersStart, t("acrvTrueSpeed"), ...headersEnd]}
            rows={output.Print1}
          />
          <h3>{t("apogee")}</h3>
          <ResultTable
            headers={["", ...headersStart, ...headersEnd]}
            rows={output.Print2}
          />
        </div>
      ) : null}
    </div>
  );
}
