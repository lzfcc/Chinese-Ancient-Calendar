import { useState } from "react";
import PrecisionBadge from "app/components/PrecisionBadge";
import { YearScConvert } from "calc/engine/time.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { useChecks } from "../ui/checks";

const Gan = "甲乙丙丁戊己庚辛壬癸";
const Zhi = "子丑寅卯辰巳午未申酉戌亥";

export default function SC() {
  const i18n = useI18n();
  const check = useChecks();
  const { output, error, run } = useTool();
  const [sc, setSc] = useState("辛丑");

  const handle = () =>
    run(() => {
      const Sc = sc.trim();
      check.required(Sc, i18n.translate("yearSc"));
      // 干支须天干、地支阴阳相配（如辛丑），否则计算函数会列出一串虚构的年份
      if (
        Sc.length !== 2 ||
        !Gan.includes(Sc[0]) ||
        !Zhi.includes(Sc[1]) ||
        Gan.indexOf(Sc[0]) % 2 !== Zhi.indexOf(Sc[1]) % 2
      )
        check.fail(i18n.translate("invalidSc"));
      return YearScConvert(Sc);
    });

  return (
    <div>
      <span className="year-select width2">
        <Field
          label={i18n.translate("yearSc")}
          value={sc}
          onChange={(e) => setSc(e.target.value)}
        />
      </span>
      <button onClick={handle} className="button4-6">
        {i18n.translate("sc2YearButton")}
      </button>
      <PrecisionBadge kind="integer" />
      <Status error={error} />
      {output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <p>{output}</p>
        </div>
      ) : null}
    </div>
  );
}
