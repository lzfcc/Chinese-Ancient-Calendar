import { useState } from "react";
import { bindPos_vsop_Print } from "calc/engine/modern.js";
import { useI18n } from "../ui/i18n";
import { InputError, useTool } from "../ui/hooks";
import { Field } from "../ui/Field";
import { Status } from "../ui/Status";
import { isNumber } from "../ui/validate";
import { ToolHeading } from "../ui/Help";

const COLUMNS = [
  "colEquaLon",
  "colEquaLat",
  "colCecLon",
  "colCecLat",
  "colEclpLon",
  "colEclpLat",
  "colHoriLon",
  "colHoriLat"
];

export default function Position() {
  const i18n = useI18n();
  const tool = useTool();
  const [jd, setJd] = useState("2421333");
  const [longitude, setLongitude] = useState("116.428");
  const [latitude, setLatitude] = useState("39.906");
  const [height, setHeight] = useState("0.06");

  const compute = () =>
    tool.run(() => {
      for (const [value, name] of [
        [jd, "jdName"],
        [longitude, "longitudeName"],
        [latitude, "latitudeName"],
        [height, "heightName"]
      ]) {
        if (!isNumber(value))
          throw new InputError(
            i18n.translate("mustBeNumber", { field: i18n.translate(name) })
          );
      }
      return bindPos_vsop_Print(jd, longitude, latitude, height);
    });

  return (
    <div>
      <ToolHeading title={i18n.translate("posTitle")} help="position" />
      <span className="year-select">
        <Field
          label={i18n.translate("jd")}
          className="width4"
          value={jd}
          inputMode="decimal"
          onChange={(e) => setJd(e.target.value)}
        />
        <Field
          label={i18n.translate("longitude")}
          className="width3"
          value={longitude}
          inputMode="decimal"
          onChange={(e) => setLongitude(e.target.value)}
        />
        <Field
          label={i18n.translate("latitude")}
          className="width3"
          value={latitude}
          inputMode="decimal"
          onChange={(e) => setLatitude(e.target.value)}
        />
        <Field
          label={i18n.translate("height")}
          className="width3"
          value={height}
          inputMode="decimal"
          onChange={(e) => setHeight(e.target.value)}
          suffix={i18n.translate("km")}
        />
      </span>
      <button onClick={compute} className="button1">
        {i18n.translate("posCompute")}
      </button>
      <Status error={tool.error} />
      {tool.output ? (
        <div className="ans table2 right">
          <table>
            <thead>
              <tr>
                <th></th>
                {COLUMNS.map((key) => (
                  <th key={key}>{i18n.translate(key)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tool.output.map((row) => (
                <tr key={row.title}>
                  <td className="RowTitle">{row.title}</td>
                  {row.data.map((cell, index) => (
                    <td key={index} style={{ whiteSpace: "pre-wrap" }}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
