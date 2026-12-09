import { outputEphModernWeb, outputNewmWeb_DE } from "../engine/modern.js";

export default addEventListener("message", (event) => {
  const { eventName, YearStart, YearEnd, Longitude, Latitude, h, MansSystem } = event.data;
  // 计算出错时回传 { error }，否则页面会一直停在"计算中"
  try {
    if (eventName === "Newm") {
      const data = outputNewmWeb_DE(YearStart, YearEnd, Longitude);
      postMessage(data);
    }
    if (eventName === "Eph") {
      const data = outputEphModernWeb(YearStart, Longitude, Latitude, h, MansSystem);
      postMessage(data);
    }
  } catch (error) {
    postMessage({ error: String(error?.message ?? error) });
  }
});
