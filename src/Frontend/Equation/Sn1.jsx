import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { Sn1 } from "engine/equation.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import messages from "./messages";

export default function Sn1Tool() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [n, setN] = useState("");

  const handle = () =>
    run(() =>
      Sn1(
        check.number(a, t("topWidth")),
        check.number(b, t("topLength")),
        check.number(n, t("layers"))
      )
    );

  return (
    <div>
      <h3>{t("sn1Title")}</h3>
      <span className="year-select">
        <Field
          label={t("topWidth")}
          className="width3"
          value={a}
          onChange={(e) => setA(e.currentTarget.value)}
        />{" "}
        <Field
          label={t("topLength")}
          className="width3"
          value={b}
          onChange={(e) => setB(e.currentTarget.value)}
        />{" "}
        <Field
          label={t("layers")}
          className="width3"
          value={n}
          onChange={(e) => setN(e.currentTarget.value)}
        />
      </span>
      <button onClick={handle} className="button4-3">
        {t("sn1Button")}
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
