import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { HighEqua1, MAX_COEFFICIENTS } from "calc/engine/equation.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";
import { PADDED_LIST_SEPARATOR } from "../ui/validate";
import { ToolHeading } from "../ui/Help";

const LIST_OPTIONS = {
  separator: PADDED_LIST_SEPARATOR,
  min: 2,
  max: MAX_COEFFICIENTS
};

export default function Equa1Tool() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [inputRaw, setInputRaw] = useState("-2,0,3,1");
  const [upperRaw, setUpperRaw] = useState(2);

  // 与其他工具一致，接受全角逗号与空格；系数之间的空项会报错，不再悄悄丢掉
  const handle = () =>
    run(() => {
      const arr = check
        .list(inputRaw, i18n.translate("coefficients"), LIST_OPTIONS)
        .map((x) => Number(x));
      return HighEqua1(
        check.number(upperRaw, i18n.translate("rootEstimate")),
        arr
      );
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("equa1Title")} help="equa1" />
      <p className="note">{i18n.translate("equa1Note")}</p>
      <span className="year-select">
        <Field
          label={i18n.translate("coefficients")}
          className="width4"
          value={inputRaw}
          onChange={(e) => setInputRaw(e.currentTarget.value)}
        />{" "}
        <Field
          label={i18n.translate("rootEstimate")}
          className="width2"
          value={upperRaw}
          onChange={(e) => setUpperRaw(e.currentTarget.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {i18n.translate("solve")}
      </button>
      <PrecisionBadge kind=".64" note="precisionEqua1" />
      <Status error={error} />
      {output ? (
        <div className="ans">
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
