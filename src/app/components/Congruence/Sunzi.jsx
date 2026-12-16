import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { Sunzi, MAX_DIGITS, MAX_LIST_ITEMS } from "calc/engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { useI18n } from "../ui/i18n";
import { capitalize, useChecks } from "../ui/checks";
import { ToolHeading } from "../ui/Help";

// 与计算函数相同的切分方式：数字、小数点、正负号以外的字符都是分隔符。只接受整数（作者决定不支持小数，author-review R04）
const LIST_OPTIONS = {
  separator: /[^0-9.+-]/,
  skipEmpty: true,
  integer: true,
  max: 2 * MAX_LIST_ITEMS,
  maxDigits: MAX_DIGITS
};

export default function SunziTool() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [sunziIn, setSunziIn] = useState(
    "60,130;30,120;20,110;30,100;30,60;30,50;5,25;10,20"
  );

  const handle = () =>
    tool.run(() => {
      const items = check.list(
        sunziIn,
        i18n.translate("fieldSunzi"),
        LIST_OPTIONS
      );
      if (items.length % 2 !== 0) check.fail(i18n.translate("pairsRequired"));
      const { Print, DingPrint } = Sunzi(sunziIn);
      return { Print, DingPrint };
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("sunziTitle")} help="sunzi" />
      <span className="year-select width5">
        <Field
          aria-label={capitalize(i18n.translate("fieldSunzi"))}
          value={sunziIn}
          onChange={(e) => setSunziIn(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-7">
        {i18n.translate("sunziButton")}
      </button>
      <PrecisionBadge kind="n/d" note="precisionExact" />
      <Status error={tool.error} />
      {tool.output?.Print ? (
        <div className="ans">
          <p>{tool.output.Print}</p>
          <p>{tool.output.DingPrint}</p>
        </div>
      ) : null}
    </div>
  );
}
