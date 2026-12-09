import { useState } from "react";
import { SqrtC } from "engine/equation.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import messages from "./messages";

// 未被任何頁面引用，見 docs/author-review.md R14
export default function Sqrt3Tool() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [input, setInput] = useState(2.357947691);
  const [mode, setMode] = useState(9);

  const handle = () =>
    run(() => SqrtC(check.number(input, t("radicand")), mode).Print);

  return (
    <div>
      <h3>{t("sqrt3Title")}</h3>
      <h4>{t("sqrt3Subtitle")}</h4>
      <span className="year-select">
        <p className="note">{t("sqrt3Note")}</p>
        <Field
          aria-label={t("radicand")}
          className="width4"
          value={input}
          onChange={(e) => setInput(e.currentTarget.value)}
        />{" "}
        <Field
          label={t("degree")}
          className="width1"
          value={mode}
          onChange={(e) => setMode(e.currentTarget.value)}
        />
      </span>
      <button onClick={handle} className="button4-2">
        {t("extractRoot")}
      </button>
      <Status error={error} />
      {output ? (
        <div className="ans">
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
