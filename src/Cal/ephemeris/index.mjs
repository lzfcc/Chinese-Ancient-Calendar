import { CalendarType } from "../../calc/core/calendar-type.js";
import { D1 } from "./eph.mjs";
import { D2 } from "./eph_shixian.mjs";
import Para from "../parameter/calendars.mjs";

export default (Name, YearStart, YearEnd) => {
  const Bind = (Name) => {
    const type = Para[Name].Type;
    if (type < CalendarType.Shixian) return D1;
    else if (type === CalendarType.Shixian) return D2;
  };
  const AutoDay = Bind(Name);
  return AutoDay(Name, YearStart, YearEnd);
};
