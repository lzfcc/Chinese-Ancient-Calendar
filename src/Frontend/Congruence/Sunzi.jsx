import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import { Sunzi } from "engine/congruence.js";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useTool } from "../ui/hooks";
import { isNumber } from "../ui/validate";
import { useCongruenceText } from "./shared";

export default function SunziTool() {
  const { t, tc, field, filled, fail } = useCongruenceText();
  const tool = useTool();
  const [sunziIn, setSunziIn] = useState(
    "60,130;30,120;20,110;30,100;30,60;30,50;5,25;10,20"
  );

  const handle = () =>
    tool.run(() => {
      filled(sunziIn, "fieldSunzi");
      // 与计算函数相同的切分方式：数字、小数点、正负号以外的字符都是分隔符
      const items = sunziIn.split(/[^0-9.+-]/).filter(Boolean);
      if (!items.every(isNumber))
        fail(tc("mustBeNumber", { field: t("fieldSunzi") }));
      if (items.length % 2 !== 0) fail(t("pairsRequired"));
      const { Print, DingPrint } = Sunzi(sunziIn);
      return { Print, DingPrint };
    });

  return (
    <div>
      <h3>{t("sunziTitle")}</h3>
      <span className="year-select width5">
        <Field
          aria-label={field("fieldSunzi")}
          value={sunziIn}
          onChange={(e) => setSunziIn(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-7">
        {t("sunziButton")}
      </button>
      <PrecisionBadge kind=".64" />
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
