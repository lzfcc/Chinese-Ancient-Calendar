import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { FracLcm1 } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { SPACE_LIST_SEPARATOR } from "../ui/validate";
import { useTranslation } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import messages from "./messages";

const LIST_OPTIONS = { separator: SPACE_LIST_SEPARATOR, skipEmpty: true };

export default function FracLcm() {
  const { t } = useTranslation(messages);
  const check = useChecks();
  const tool = useTool();
  const [fracLcmIn, setFracLcmIn] = useState("13,145;114,7;14,57;9,13;8,10");

  const handle = () =>
    tool.run(() => {
      // 以字符串传入，由计算函数用高精度处理；先转 Number 会让大整数失去精度
      const arr = check.list(fracLcmIn, t("fieldFracLcm"), LIST_OPTIONS);
      if (arr.length % 2 !== 0) check.fail(t("fracPairsRequired"));
      if (arr.some((value, index) => index % 2 === 1 && Number(value) === 0))
        check.fail(t("denominatorZero"));
      return FracLcm1(arr).lcmFracPrint;
    });

  return (
    <div>
      <h3>{t("fracLcmTitle")}</h3>
      <span className="year-select width5">
        <Field
          aria-label={capitalize(t("fieldFracLcm"))}
          value={fracLcmIn}
          onChange={(e) => setFracLcmIn(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {t("fracLcmButton")}
      </button>
      <PrecisionBadge kind=".64" />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans">
          <p>{t("fracLcmNote")}</p>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
