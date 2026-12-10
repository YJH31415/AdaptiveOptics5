# Physics model specification
## State variables
Use SI units internally. wavelengthM and opdM are lengths; phaseRad is dimensionless radians. Never store OPD in a field named phase. For monochromatic light, U(x,y)=A(x,y) exp(i 2π OPD(x,y)/λ).
## Telescope and pupil
The pupil function is zero outside the aperture and one inside, with optional central obstruction and support vanes. Under Fraunhofer approximation, focal-plane complex amplitude is the Fourier transform of the pupil field. PSF is squared field magnitude and must be normalized to a documented energy convention.
## Atmosphere
Use Kolmogorov or von Karman spatial statistics. Frozen flow evolves a phase screen as φ(x,y,t)=φ0(x-vx t,y-vy t). Multiple layers contribute with layer-specific altitude, strength and wind. Document wavelength scaling for Fried parameter r0.
## Shack-Hartmann WFS
For each valid subaperture, estimate x/y spot centroids relative to reference centroids. In the paraxial approximation, centroid displacement is lenslet focal length × gradient of OPD. Stack x and y measurements into a slope vector.
## DM and control
Represent DM surface as a sum of actuator influence functions. For reflection, induced OPD is 2h cos(i), or 2h at normal incidence. Calibrate interaction matrix D by applying known actuator pokes and recording slope response: s = D a. Obtain a regularized control matrix from SVD, then verify sign convention with a known aberration. A basic integrator is a[k+1] = a[k] - g C s[k]. Include saturation, sensor noise and latency before claiming stability.
## Metrics and validation
Compute residual OPD RMS over illuminated pupil. Compute Strehl from a normalized physical PSF or label any approximation clearly. Test that flat wavefront gives diffraction-limited PSF; zero DM command gives no mirror-induced OPD; noiseless sensing improves reconstruction; higher actuator density reduces fitting error under suitable sampling; stable gain/delay converges and excessive gain or delay can oscillate.
