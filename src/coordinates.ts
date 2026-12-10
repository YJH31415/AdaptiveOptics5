export type HorizontalCoordinates = { azimuth: number; altitude: number; localSiderealTimeHours: number; hourAngleHours: number };
const wrap360 = (value: number) => ((value % 360) + 360) % 360;
const wrap180 = (value: number) => ((value + 180) % 360 + 180) % 360 - 180;
export function equatorialToHorizontal(raHours: number, decDegrees: number, latitudeDegrees: number, longitudeDegrees: number, date: Date): HorizontalCoordinates {
  if (![raHours, decDegrees, latitudeDegrees, longitudeDegrees].every(Number.isFinite) || Number.isNaN(date.getTime())) throw new Error("좌표, 위치, 시간이 올바르지 않습니다.");
  if (raHours < 0 || raHours >= 24 || decDegrees < -90 || decDegrees > 90 || latitudeDegrees < -90 || latitudeDegrees > 90 || longitudeDegrees < -180 || longitudeDegrees > 180) throw new Error("적경은 0~24h, 적위·위도는 ±90°, 경도는 ±180° 범위여야 합니다.");
  const jd = date.getTime() / 86400000 + 2440587.5;
  const t = (jd - 2451545.0) / 36525;
  const gmst = wrap360(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * t * t - t * t * t / 38710000);
  const lst = wrap360(gmst + longitudeDegrees) / 15;
  const haDeg = wrap180((lst - raHours) * 15);
  const ha = haDeg * Math.PI / 180, dec = decDegrees * Math.PI / 180, lat = latitudeDegrees * Math.PI / 180;
  const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
  const altitude = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const azimuth = wrap360(Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) * 180 / Math.PI + 180);
  return { azimuth, altitude: altitude * 180 / Math.PI, localSiderealTimeHours: lst, hourAngleHours: haDeg / 15 };
}
