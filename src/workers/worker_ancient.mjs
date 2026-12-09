import { outputNewmWeb, outputFile, outputEphWeb } from "../engine/calendar.js";

export default addEventListener("message", (event) => {
  const { eventName, YearStart, YearEnd, isAuto, calendars } = event.data;
  // 计算出错时回传 { error }，否则页面会一直停在"计算中"
  try {
    let data = null;
    if (eventName === "Print") {
      data = outputFile(1, YearStart, YearEnd, isAuto, calendars);
      postMessage(new Blob([data]));
    }
    if (eventName === "Newm") {
      const data = outputNewmWeb(YearStart, YearEnd, isAuto, calendars);
      postMessage(data);
    }
    if (eventName === "Eph") {
      data = outputEphWeb(YearStart, calendars);
      postMessage(data);
    }
  } catch (error) {
    postMessage({ error: String(error?.message ?? error) });
  }
});
