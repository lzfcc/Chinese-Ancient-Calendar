import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { GcdLcmGroup, MAX_LIST_ITEMS } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { isInteger, SPACE_LIST_SEPARATOR } from "../ui/validate";
import { useI18n } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

const LIST_OPTIONS = {
  separator: SPACE_LIST_SEPARATOR,
  skipEmpty: true,
  max: MAX_LIST_ITEMS
};

export default function GcdLcm() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [gcdLcmIn, setGcdLcmIn] = useState("4,6,8,18");
  // 全爲整數時結果是整數；含小數時按分數求最大公因數、最小公倍數
  const allIntegers = gcdLcmIn
    .split(SPACE_LIST_SEPARATOR)
    .filter((item) => item.trim())
    .every(isInteger);

  const handle = () =>
    tool.run(() => {
      // 以字符串传入：先转 Number 会让超过 2^53 的整数失去精度，结果出错
      const arr = check.list(
        gcdLcmIn,
        i18n.translate("fieldGcd"),
        LIST_OPTIONS
      );
      if (arr.every((item) => +item === 0))
        check.fail(i18n.translate("allZero"));
      return GcdLcmGroup(arr).Print;
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("gcdTitle")} help="gcd" />
      <span className="year-select width5">
        <Field
          aria-label={capitalize(i18n.translate("fieldGcd"))}
          value={gcdLcmIn}
          onChange={(e) => setGcdLcmIn(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {i18n.translate("gcdButton")}
      </button>
      <PrecisionBadge
        kind={allIntegers ? "integer" : "n/d"}
        note="precisionExact"
      />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{i18n.translate("gcdNote")}</p>
          <p>{tool.output}</p>
        </div>
      ) : null}
    </div>
  );
}
