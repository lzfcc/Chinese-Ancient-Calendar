import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { HighEqua1 } from "engine/equation.js";
import { useTranslation } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { PADDED_LIST_SEPARATOR } from "../ui/validate";
import messages from "./messages";

const LIST_OPTIONS = { separator: PADDED_LIST_SEPARATOR, min: 2 };

export default function Equa1Tool() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const { output, error, run } = useTool();
  const [inputRaw, setInputRaw] = useState("-2,0,3,1");
  const [upperRaw, setUpperRaw] = useState(2);

  // 与其他工具一致，接受全角逗号与空格；系数之间的空项会报错，不再悄悄丢掉
  const handle = () =>
    run(() => {
      const arr = check
        .list(inputRaw, t("coefficients"), LIST_OPTIONS)
        .map((x) => Number(x));
      return HighEqua1(check.number(upperRaw, t("rootEstimate")), arr);
    });

  return (
    <div>
      <h3>{t("equa1Title")}</h3>
      <p className="note">{t("equa1Note")}</p>
      <span className="year-select">
        <Field
          label={t("coefficients")}
          className="width4"
          value={inputRaw}
          onChange={(e) => setInputRaw(e.currentTarget.value)}
        />{" "}
        <Field
          label={t("rootEstimate")}
          className="width2"
          value={upperRaw}
          onChange={(e) => setUpperRaw(e.currentTarget.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {t("solve")}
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
