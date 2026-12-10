export interface ProcessedAstronomyFrames {
  original: ImageData;
  ideal: ImageData;
  beforeAO: ImageData;
  afterAO: ImageData;
}
function normalizedKernel(psf: Float32Array, n: number, radius: number): { values: Float32Array; width: number } {
  const width = radius * 2 + 1;
  const values = new Float32Array(width * width);
  const cx = Math.floor(n / 2), cy = Math.floor(n / 2);
  let sum = 0;
  for (let y = -radius; y <= radius; y++) for (let x = -radius; x <= radius; x++) {
    const value = Math.max(0, psf[((cy + y + n) % n) * n + ((cx + x + n) % n)]);
    values[(y + radius) * width + x + radius] = value;
    sum += value;
  }
  if (sum <= 0) throw new Error("PSF 커널의 총 에너지가 0입니다.");
  for (let i = 0; i < values.length; i++) values[i] /= sum;
  return { values, width };
}
function convolve(source: ImageData, psf: Float32Array, n: number): ImageData {
  const { width, height, data } = source;
  const radius = 5;
  const kernel = normalizedKernel(psf, n, radius);
  const output = new ImageData(width, height);
  const k = kernel.values, kw = kernel.width;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const out = (y * width + x) * 4;
    let r = 0, g = 0, b = 0;
    for (let ky = -radius; ky <= radius; ky++) for (let kx = -radius; kx <= radius; kx++) {
      const sx = Math.max(0, Math.min(width - 1, x + kx));
      const sy = Math.max(0, Math.min(height - 1, y + ky));
      const si = (sy * width + sx) * 4;
      const weight = k[(ky + radius) * kw + kx + radius];
      r += data[si] * weight; g += data[si + 1] * weight; b += data[si + 2] * weight;
    }
    output.data[out] = r; output.data[out + 1] = g; output.data[out + 2] = b; output.data[out + 3] = 255;
  }
  return output;
}
export async function createAOImageFrames(url: string, uncorrectedPsf: Float32Array, correctedPsf: Float32Array, idealPsf: Float32Array, psfSize: number, size = 240): Promise<ProcessedAstronomyFrames> {
  const response = await fetch(url, { mode: "cors" });
  if (!response.ok) throw new Error("천체 이미지 파일을 내려받지 못했습니다.");
  const blob = await response.blob();
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("브라우저 Canvas를 사용할 수 없습니다.");
  const scale = Math.min(size / bitmap.width, size / bitmap.height);
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  context.fillStyle = "black"; context.fillRect(0, 0, size, size);
  context.drawImage(bitmap, (size - width) / 2, (size - height) / 2, width, height);
  bitmap.close();
  const original = context.getImageData(0, 0, size, size);
  return {
    original,
    ideal: convolve(original, idealPsf, psfSize),
    beforeAO: convolve(original, uncorrectedPsf, psfSize),
    afterAO: convolve(original, correctedPsf, psfSize),
  };
}
