import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import {
  FracLcm1,
  MAX_DIGITS,
  MAX_LIST_ITEMS
} from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { SPACE_LIST_SEPARATOR } from "../ui/validate";
import { useI18n } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

const LIST_OPTIONS = {
  separator: SPACE_LIST_SEPARATOR,
  skipEmpty: true,
  max: 2 * MAX_LIST_ITEMS,
  maxDigits: MAX_DIGITS,
  integer: true
};

export default function FracLcm() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [fracLcmIn, setFracLcmIn] = useState("13,145;114,7;14,57;9,13;8,10");

  const handle = () =>
    tool.run(() => {
      // 以字符串传入，由计算函数用高精度处理；先转 Number 会让大整数失去精度
      const arr = check.list(
        fracLcmIn,
        i18n.translate("fieldFracLcm"),
        LIST_OPTIONS
      );
      if (arr.length % 2 !== 0) check.fail(i18n.translate("fracPairsRequired"));
      if (arr.some((value, index) => index % 2 === 1 && Number(value) === 0))
        check.fail(i18n.translate("denominatorZero"));
      return FracLcm1(arr).lcmFracPrint;
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("fracLcmTitle")} help="fracLcm" />
      <span className="year-select width5">
        <Field
          aria-label={capitalize(i18n.translate("fieldFracLcm"))}
          value={fracLcmIn}
          onChange={(e) => setFracLcmIn(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {i18n.translate("fracLcmButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExact" />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans">
          <p>{i18n.translate("fracLcmNote")}</p>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
