// @ts-check
/** J2000.0 的儒略日 */
export const J2000 = 2451545;
export const DAYS_PER_CENTURY = 36525;
export const SECONDS_PER_DAY = 86400;

/** @param {number} jd */
export const julianCenturies = (jd) => (jd - J2000) / DAYS_PER_CENTURY;
