import { useState } from "react";
import { OctaveCent } from "engine/guqin.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { parseRatio } from "./common";
import messages from "./messages";

export default function Cent() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [a, setA] = useState("");
  const [b, setB] = useState("");

  const handle = () =>
    tool.run(() => {
      check.positive(a, t("frequency"), {
        parse: parseRatio,
        allowFraction: true
      });
      check.positive(b, t("denominator"), {
        parse: parseRatio,
        allowFraction: true
      });
      return OctaveCent(a, b).Print;
    });

  return (
    <div>
      <h3>{t("centTitle")}</h3>
      <p className="note">{t("centNote")}</p>
      <span className="year-select width3">
        <Field
          label={t("frequency")}
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
        <span>/</span>
        <Field
          aria-label={t("denominator")}
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-1">
        {t("btnCent")}
      </button>
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
