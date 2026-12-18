import CalNewm_DE from "../../Cal/newmoon/index_de.mjs";
import CalEph_Modern from "../../Cal/ephemeris/eph_modern.mjs";
import { formatEphemeris } from "./ephemeris.mjs";

export const outputNewmWeb_DE = (start, end, Longitude) => {
  const data = [];
  start = Math.trunc(start);
  end = Math.trunc(end);
  for (let Year = start; Year <= end; Year++) {
    const result = CalNewm_DE(Year, Year, Longitude)[0];
    result.id = Year;
    result.Count = 1;
    data.push([result]);
  }
  return data;
};

export const outputEphModernWeb = (
  year,
  Longitude,
  Latitude,
  h,
  MansSystem
) => {
  const [result] = CalEph_Modern(
    +year,
    undefined,
    +Longitude,
    +Latitude,
    +h,
    MansSystem
  );
  return formatEphemeris(result);
};
