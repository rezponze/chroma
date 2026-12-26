import { DeficiencyType } from '../types';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export const hexToRgb = (hex: string): RGB => {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  if (clean.length === 3) {
    const r = ((bigint >> 8) & 0xf) * 17;
    const g = ((bigint >> 4) & 0xf) * 17;
    const b = (bigint & 0xf) * 17;
    return { r, g, b };
  }
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
};

export const rgbToHex = (r: number, g: number, b: number): string => {
  const clamp = (v: number) => Math.min(255, Math.max(0, Math.round(v)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0');
  return '#' + toHex(r) + toHex(g) + toHex(b);
};

const srgbToLinear = (c: number): number => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};

const linearToSrgb = (v: number): number => {
  const c = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return Math.min(255, Math.max(0, Math.round(c * 255)));
};

const SIMULATION_MATRICES: Record<DeficiencyType, number[][]> = {
  [DeficiencyType.NORMAL]: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  [DeficiencyType.PROTAN]: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  [DeficiencyType.DEUTAN]: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  [DeficiencyType.TRITAN]: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
  [DeficiencyType.INCONCLUSIVE]: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
};

export const simulateCVD = (
  hex: string,
  type: DeficiencyType,
  severity = 1.0
): string => {
  if (type === DeficiencyType.NORMAL || type === DeficiencyType.INCONCLUSIVE || severity <= 0.01) {
    return hex;
  }

  const { r, g, b } = hexToRgb(hex);
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const mat = SIMULATION_MATRICES[type];
  const simLr = mat[0][0] * lr + mat[0][1] * lg + mat[0][2] * lb;
  const simLg = mat[1][0] * lr + mat[1][1] * lg + mat[1][2] * lb;
  const simLb = mat[2][0] * lr + mat[2][1] * lg + mat[2][2] * lb;

  const finalLr = lr * (1 - severity) + simLr * severity;
  const finalLg = lg * (1 - severity) + simLg * severity;
  const finalLb = lb * (1 - severity) + simLb * severity;

  return rgbToHex(
    linearToSrgb(finalLr),
    linearToSrgb(finalLg),
    linearToSrgb(finalLb)
  );
};

export const jitterLuminance = (hex: string, jitterFactor: number): string => {
  const { r, g, b } = hexToRgb(hex);
  const factor = 1 + jitterFactor;
  const jr = Math.min(255, Math.max(0, Math.round(r * factor)));
  const jg = Math.min(255, Math.max(0, Math.round(g * factor)));
  const jb = Math.min(255, Math.max(0, Math.round(b * factor)));
  return rgbToHex(jr, jg, jb);
};

export const applyCVDToImageData = (
  imageData: ImageData,
  type: DeficiencyType,
  severity: number
) => {
  if (type === DeficiencyType.NORMAL || severity <= 0.01) return;
  const data = imageData.data;
  const mat = SIMULATION_MATRICES[type];

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const lr = srgbToLinear(r);
    const lg = srgbToLinear(g);
    const lb = srgbToLinear(b);

    const simLr = mat[0][0] * lr + mat[0][1] * lg + mat[0][2] * lb;
    const simLg = mat[1][0] * lr + mat[1][1] * lg + mat[1][2] * lb;
    const simLb = mat[2][0] * lr + mat[2][1] * lg + mat[2][2] * lb;

    const finalLr = lr * (1 - severity) + simLr * severity;
    const finalLg = lg * (1 - severity) + simLg * severity;
    const finalLb = lb * (1 - severity) + simLb * severity;

    data[i] = linearToSrgb(finalLr);
    data[i + 1] = linearToSrgb(finalLg);
    data[i + 2] = linearToSrgb(finalLb);
  }
};

const hexToOklab = (hex: string): [number, number, number] => {
  const rgb = hexToRgb(hex);
  const r = srgbToLinear(rgb.r);
  const g = srgbToLinear(rgb.g);
  const b = srgbToLinear(rgb.b);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

/** Perceptual (OKLab) distance between two colors. 0 = identical. */
const colorDistance = (hexA: string, hexB: string): number => {
  const a = hexToOklab(hexA);
  const b = hexToOklab(hexB);
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
};

// Colors closer than this are easy to mix up with typical vision too, so swapping them says nothing.
const MIN_TYPICAL_DISTANCE = 0.09;
// Colors closer than this under simulation are hard to tell apart with that deficiency.
const MAX_SIMULATED_DISTANCE = 0.06;

/**
 * Deficiencies that explain mixing up two colors: clearly different with typical
 * vision, but nearly the same once the deficiency is simulated.
 */
export const getConfusingDeficiencies = (hexA: string, hexB: string): DeficiencyType[] => {
  if (colorDistance(hexA, hexB) < MIN_TYPICAL_DISTANCE) return [];
  return [DeficiencyType.PROTAN, DeficiencyType.DEUTAN, DeficiencyType.TRITAN].filter(
    (type) => colorDistance(simulateCVD(hexA, type), simulateCVD(hexB, type)) <= MAX_SIMULATED_DISTANCE
  );
};
