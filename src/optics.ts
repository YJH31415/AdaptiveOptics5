import{computeOptics}from'./opticalEngine';
export type Sim={n:number;phase:Float32Array;corrected:Float32Array;psf:Float32Array;uncorrectedPsf:Float32Array;idealPsf:Float32Array;pupil:Float32Array;strehl:number;rms:number;residualRms:number;wfeNm:number;fwhmPixels:number};
export function simulate(n:number,r0:number,actuators:number,gain:number,enabled:boolean,altitudeDeg=60,seed=1,apertureMeters=8,wavelengthNm=550,obstructionPercent=14):Sim{const resolution=2**Math.round(Math.log2(Math.max(16,Math.min(256,n))));const v=computeOptics({resolution,apertureMeters,wavelengthMeters:wavelengthNm*1e-9,friedParameterMeters:r0,actuators,gain,aoEnabled:enabled,altitudeDegrees:altitudeDeg,seed,centralObstructionRatio:obstructionPercent/100,spiderVanes:4});return{n:v.n,phase:v.phase,corrected:v.residual,psf:v.psf,uncorrectedPsf:v.uncorrectedPsf,idealPsf:v.idealPsf,pupil:v.pupil,strehl:v.strehl,rms:v.inputRmsRad,residualRms:v.residualRmsRad,wfeNm:v.residualWfeNm,fwhmPixels:v.fwhmPixels};}

import type { ObservationSimulationRequest } from "./physics/types";
import type { ObservationContext } from "./physics/types";

/** New typed entry point. The legacy positional simulate() API remains unchanged. */
export function simulateObservation(request: ObservationSimulationRequest): Sim {
  const { observation, telescope, atmosphere } = request;
  if (!observation.isAboveHorizon) {
    throw new Error("선택한 천체가 지평선 아래에 있어 광학 시뮬레이션을 실행할 수 없습니다.");
  }
  if (telescope.apertureMeters <= 0 || telescope.wavelengthNm <= 0 || atmosphere.friedParameterAt500nmMeters <= 0) {
    throw new Error("망원경 구경, 관측 파장, Fried parameter는 양수여야 합니다.");
  }
  // r0(lambda) = r0(lambda0) * (lambda/lambda0)^(6/5).
  // opticalEngine applies the line-of-sight altitude correction exactly once.
  const wavelengthScaledR0 = atmosphere.friedParameterAt500nmMeters * Math.pow(telescope.wavelengthNm / 500, 6 / 5);
  return simulate(
    request.resolution,
    wavelengthScaledR0,
    atmosphere.actuatorCount,
    atmosphere.gain,
    atmosphere.enabled,
    observation.altitudeDegrees,
    atmosphere.seed,
    telescope.apertureMeters,
    telescope.wavelengthNm,
    telescope.centralObstructionPercent,
  );
}

/** Explicitly documents the geometry consumed by the optical adapter. */
export function observationAltitude(context: ObservationContext): number {
  return context.altitudeDegrees;
}
