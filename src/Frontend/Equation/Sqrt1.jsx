import { useState } from "react";
import { SqrtA } from "engine/equation.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import messages from "./messages";

// 未被任何頁面引用，見 docs/author-review.md R14
export default function Sqrt1Tool() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [input, setInput] = useState(27);
  const [mode, setMode] = useState(3);

  const handle = () =>
    run(() => SqrtA(check.number(input, t("radicand")), mode).Print);

  return (
    <div>
      <h3>{t("sqrt1Title")}</h3>
      <h4>{t("sqrt1Subtitle")}</h4>
      <span className="year-select">
        <p className="note">
          <span className="v">{t("sqrt1NoteBook")}</span>
          {t("sqrt1Note")}
        </p>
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
