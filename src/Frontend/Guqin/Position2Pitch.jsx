import { useState } from "react";
import PrecisionBadge from "Frontend/PrecisionBadge";
import SingleSelectMenu from "../SingleSelectMenu";
import {
  TuningOptions,
  GenList,
  OutList,
  Position2Pitch as position2Pitch
} from "engine/guqin.js";
import { useI18n } from "../ui/i18n";
import { useTool } from "../ui/hooks";
import { useChecks } from "../ui/checks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { checkString, parseRatio, ToggleBox } from "./common";
import { ToolHeading } from "../ui/Help";

const EXAMPLE = `9.46,3;9,4;s,2;9.46,3;l,10.8;zh;s,4;14,1;s,2;10.8,3;l,9;l,10.8;l,9;l,7.9;s,7;10,2;l,14;s,4;10.8,3;9,4;5;6;6;10,5;l,9;l,10;l,9;l,7.6;7.9,7;l,9;s,4;9,6;9,5;l,7.6;l,9;4;10,2;10.8,3;9,4;l,7.9;l,7;9,4;l,10.8;14,4;3;4;3;10.8,3;l,9;4;3;l,7.9;l,9;2;s,4;2;14,1;10.8,1;l,9;2;l,7.9;l,9;10,2;s,7;10,2;l,14;s,4;9.46,3;10,4;s,7;9,4;s,7;9,4;10,4;10,3;4;3;3;l,9;l,10;l,9;s,7;2;9,4;s,7;8.6,5;9,6;6;8.6,7;7;2;7;l,7.6;l,7;7;7;2;7;l,6.2;l,5.6;7;7;l,4.8;l,5.6;l,6.2;6.4,6;7,6;l,7.4;l,7;7;s,6;9,4;l,7.6;9,7;7.9,6;l,7;7.6,5;l,8.6;9,4;l,7.6;7;l,9;s,7;4;9,6;10,3;l,9;l,7.9;l,9;9,3;l,7.9;s,3;4;2;12.1,2;l,10;l,9;s,5;7.6,2;l,7;s,7;2;4;9,6`;

export default function Position2Pitch() {
  const i18n = useI18n();
  const check = useChecks();
  const tool = useTool();
  const [input, setInput] = useState(EXAMPLE);
  const [mode, setMode] = useState("1");
  const [temp, setTemp] = useState("5");
  // 宮弦、徵弦初始为 undefined，与原代码一致（计算函数中 +undefined 与 +"" 效果相同）
  const [gongString, setGongString] = useState();
  const [zhiString, setZhiString] = useState();
  const [freq, setFreq] = useState("432");
  const [outMode, setOutMode] = useState("2");
  const [isStrict, setIsStrict] = useState("0");

  const handle = () =>
    tool.run(() => {
      check.required(input, i18n.translate("tablatureInput"));
      checkString(check, gongString, i18n.translate("gongString"));
      checkString(check, zhiString, i18n.translate("zhiString"));
      check.positive(freq, i18n.translate("baseFrequency"), {
        parse: parseRatio,
        allowFraction: true
      });
      return position2Pitch(
        input,
        mode,
        temp,
        gongString,
        zhiString,
        freq,
        outMode,
        isStrict
      );
    });

  return (
    <div>
      <ToolHeading
        title={i18n.translate("position2PitchTitle")}
        help="position2Pitch"
      />
      <span className="year-select">
        <textarea
          className="width6"
          aria-label={i18n.translate("tablatureInput")}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <br />
        <span>
          {i18n.translate("tuningMode")}
          <SingleSelectMenu
            Calendars={TuningOptions}
            onSelect={setMode}
            selected={mode}
          />
        </span>
        <span>
          {i18n.translate("temperament")}
          <SingleSelectMenu
            Calendars={GenList}
            onSelect={setTemp}
            selected={temp}
          />
        </span>
        <Field
          label={` ${i18n.translate("gongString")}`}
          className="width1"
          value={gongString ?? ""}
          onChange={(e) => setGongString(e.target.value)}
        />
        <Field
          label={` ${i18n.translate("zhiString")}`}
          className="width1"
          value={zhiString ?? ""}
          onChange={(e) => setZhiString(e.target.value)}
        />
        <Field
          label={` ${i18n.translate("baseFrequency")}`}
          className="width2"
          value={freq}
          onChange={(e) => setFreq(e.target.value)}
        />
        <span>
          {" "}
          {i18n.translate("outputMode")}
          <SingleSelectMenu
            Calendars={OutList}
            onSelect={setOutMode}
            selected={outMode}
          />
        </span>
        <ToggleBox
          label={i18n.translate("strict")}
          value={isStrict}
          onChange={setIsStrict}
        />
      </span>
      <button onClick={handle} className="button4-5">
        {i18n.translate("btnPosition2Pitch")}
      </button>
      <PrecisionBadge kind="n/d" />
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans" style={{ whiteSpace: "pre-wrap" }}>
          <ul className="tl">
            <li>{i18n.translate("helpFormat")}</li>
            <li>{i18n.translate("helpGong")}</li>
            <li>{i18n.translate("helpBaseFrequency")}</li>
            <li>{i18n.translate("helpStrict")}</li>
            <li>
              {i18n.translate("helpResultBefore")}
              <span className="upline1">{i18n.translate("helpOverline")}</span>
              {i18n.translate("listSep")}
              <span className="upline2">{i18n.translate("helpOverline")}</span>
              {i18n.translate("helpOverlineMeaning")}
              <span className="dnline1">{i18n.translate("helpUnderline")}</span>
              {i18n.translate("listSep")}
              <span className="dnline2">{i18n.translate("helpUnderline")}</span>
              {i18n.translate("helpUnderlineMeaning")}
            </li>
          </ul>
          <p dangerouslySetInnerHTML={{ __html: tool.output }}></p>
        </div>
      ) : null}
    </div>
  );
}
