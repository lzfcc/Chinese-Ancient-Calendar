import { useState } from "react";
import { SqrtA } from "engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";

// 未被任何頁面引用，見 docs/author-review.md R14
export default function Sqrt1Tool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [input, setInput] = useState(27);
  const [mode, setMode] = useState(3);

  const handle = () =>
    run(
      () => SqrtA(check.number(input, i18n.translate("radicand")), mode).Print
    );

  return (
    <div>
      <h3>{i18n.translate("sqrt1Title")}</h3>
      <h4>{i18n.translate("sqrt1Subtitle")}</h4>
      <span className="year-select">
        <p className="note">
          <span className="v">{i18n.translate("sqrt1NoteBook")}</span>
          {i18n.translate("sqrt1Note")}
        </p>
        <Field
          aria-label={i18n.translate("radicand")}
          className="width4"
          value={input}
          onChange={(e) => setInput(e.currentTarget.value)}
        />{" "}
        <Field
          label={i18n.translate("degree")}
          className="width1"
          value={mode}
          onChange={(e) => setMode(e.currentTarget.value)}
        />
      </span>
      <button onClick={handle} className="button4-2">
        {i18n.translate("extractRoot")}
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
