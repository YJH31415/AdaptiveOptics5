import type { ObservationContext, ObservationSource } from "./types";

export interface ObservationContextInput {
  targetName?: string | null;
  raHours?: number | null;
  decDegrees?: number | null;
  azimuthDegrees?: number | null;
  altitudeDegrees: number;
  latitudeDegrees: number;
  longitudeDegrees: number;
  observationTime: string;
  source?: ObservationSource;
}

/** Build one validated, immutable snapshot of the observing geometry. */
export function createObservationContext(input: ObservationContextInput): ObservationContext {
  const values = [input.altitudeDegrees, input.latitudeDegrees, input.longitudeDegrees];
  if (!values.every(Number.isFinite) || !Number.isFinite(Date.parse(input.observationTime))) {
    throw new Error("관측 고도각, 관측자 위치 또는 관측 시각이 유효하지 않습니다.");
  }
  if (input.altitudeDegrees < -90 || input.altitudeDegrees > 90 || input.latitudeDegrees < -90 || input.latitudeDegrees > 90 || input.longitudeDegrees < -180 || input.longitudeDegrees > 180) {
    throw new Error("고도각·위도는 ±90°, 경도는 ±180° 범위여야 합니다.");
  }
  const ra = input.raHours ?? null;
  const dec = input.decDegrees ?? null;
  if (ra !== null && (!Number.isFinite(ra) || ra < 0 || ra >= 24)) throw new Error("적경은 0 이상 24 미만 시간이어야 합니다.");
  if (dec !== null && (!Number.isFinite(dec) || dec < -90 || dec > 90)) throw new Error("적위는 -90°에서 +90° 사이여야 합니다.");
  const az = input.azimuthDegrees ?? null;
  if (az !== null && !Number.isFinite(az)) throw new Error("방위각이 유효하지 않습니다.");
  return Object.freeze({
    targetName: input.targetName?.trim() || null,
    raHours: ra,
    decDegrees: dec,
    azimuthDegrees: az === null ? null : ((az % 360) + 360) % 360,
    altitudeDegrees: input.altitudeDegrees,
    latitudeDegrees: input.latitudeDegrees,
    longitudeDegrees: input.longitudeDegrees,
    observationTime: new Date(input.observationTime).toISOString(),
    source: input.source ?? "default",
    isAboveHorizon: input.altitudeDegrees > 0,
  });
}
