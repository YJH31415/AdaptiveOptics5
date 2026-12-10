export type ObservationSource = "stellarium" | "manual" | "default";

export interface ObservationContext {
  targetName: string | null;
  raHours: number | null;
  decDegrees: number | null;
  azimuthDegrees: number | null;
  altitudeDegrees: number;
  latitudeDegrees: number;
  longitudeDegrees: number;
  observationTime: string;
  source: ObservationSource;
  isAboveHorizon: boolean;
}

export interface TelescopeConfig {
  apertureMeters: number;
  wavelengthNm: number;
  centralObstructionPercent: number;
}

/** Fried parameter is specified at zenith and 500 nm. */
export interface AtmosphereConfig {
  friedParameterAt500nmMeters: number;
  actuatorCount: number;
  gain: number;
  enabled: boolean;
  seed: number;
}

export interface ObservationSimulationRequest {
  resolution: number;
  observation: ObservationContext;
  telescope: TelescopeConfig;
  atmosphere: AtmosphereConfig;
}
