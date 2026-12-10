# Project roadmap
## Vision
A browser observatory combining real astronomical sky rendering, telescope pointing, physical wave optics, time-varying atmospheric turbulence and a closed-loop adaptive-optics demonstrator.
## Implemented in v0.1.0
- React, TypeScript and Vite application scaffold.
- Responsive observatory dashboard and interactive parameter controls.
- Educational atmospheric phase perturbation prototype and conceptual actuator-grid correction.
- GitHub Pages Actions workflow and repository base path.
## Planned
- Stellarium Web Engine integration after verifying its current public API and AGPL-3.0 obligations.
- Real location/time, star and planet catalogs, nebulae, Milky Way and atmospheric sky rendering.
- Telescope mount model: azimuth, altitude, tracking, aperture, focal length and field of view.
- Pupil model with central obstruction and support vanes.
- Zernike modes and unit-safe OPD/phase wavefront representation.
- 2-D FFT Fraunhofer propagation and normalized physical PSF.
- Kolmogorov/von Karman phase screens, frozen-flow evolution and multiple layers.
- Shack-Hartmann lenslet spots, centroiding and slope vector.
- Deformable-mirror influence functions and reflection OPD factor.
- Interaction matrix calibration and SVD-regularized pseudoinverse.
- Closed-loop controller with gain, latency, noise and stability tests.
- Strehl ratio, FWHM, RMS WFE, encircled energy, experiment sweeps and CSV export.
- Unit tests, performance profiling and accessibility review.
## Physics conventions
- Store OPD in metres and phase in radians separately; phase = 2π × OPD / wavelength.
- Shack-Hartmann spot displacement is approximately lenslet focal length × local OPD slope in the paraxial approximation.
- Interaction matrix dimensions are (2 × valid lenslets) × actuators when x/y slopes are stacked.
- Reflective DM surface displacement h changes OPD by approximately 2h cos(i), or 2h at normal incidence.
- Use a regularized SVD pseudoinverse, not a naive matrix inverse.
- Extended objects such as planets and nebulae must be convolved with the PSF; stars can often be approximated as point sources.
## Model boundaries
Weather APIs do not directly measure optical turbulence. Separate observed weather and sky transparency from simulated refractive-index turbulence. A rendered star field is not a validated ephemeris. Current sky and PSF panels are explicitly previews/proxies.
## Next milestone
Implement a unit-tested optical core: pupil mask → OPD/phase → 2-D FFT → normalized PSF. The first acceptance test is that a zero-turbulence circular pupil produces the expected diffraction-limited Airy pattern.
