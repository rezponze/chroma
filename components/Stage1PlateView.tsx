import React, { useMemo } from 'react';
import { PlateSpec, ShapeType } from '../types';
import { jitterLuminance } from '../services/colorScience';

interface Dot {
  x: number;
  y: number;
  r: number;
  isShape: boolean;
  color: string;
}

interface Stage1PlateViewProps {
  plate: PlateSpec;
  size?: number;
}

const isPointInShape = (x: number, y: number, shape: ShapeType): boolean => {
  const cx = 150;
  const cy = 150;
  const dx = x - cx;
  const dy = y - cy;

  switch (shape) {
    case ShapeType.CIRCLE: {
      const dist = Math.sqrt(dx * dx + dy * dy);
      return dist <= 60;
    }
    case ShapeType.STAR: {
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r > 88) return false;
      const angle = Math.atan2(dy, dx) + Math.PI / 2;
      const n = 5;
      const step = Math.PI / n;
      const normalizedAngle = ((angle % (2 * step)) + 2 * step) % (2 * step);
      const t = Math.abs(normalizedAngle - step) / step; // 0 at inner valley, 1 at outer tip
      const maxR = 30 + 56 * Math.pow(t, 1.4);
      return r <= maxR;
    }
    case ShapeType.HEART: {
      // Two wide upper lobes separated by a deep 46px top canyon + sharp point at bottom (150, 222)
      if (y < 70 || y > 222) return false;
      const leftLobe = (x - 106) * (x - 106) + (y - 112) * (y - 112) <= 42 * 42;
      const rightLobe = (x - 194) * (x - 194) + (y - 112) * (y - 112) <= 42 * 42;

      if (y <= 118) {
        return leftLobe || rightLobe;
      }
      if (y <= 132) {
        const innerBridge = Math.abs(dx) <= 78 && y >= 118;
        const topCleftCarve = (x - 150) * (x - 150) + (y - 96) * (y - 96) <= 26 * 26;
        return (leftLobe || rightLobe || innerBridge) && !topCleftCarve;
      }
      // Below y=132, taper cleanly to a single bottom point at (150, 222)
      const maxHalfWidth = ((222 - y) / (222 - 132)) * 78;
      return Math.abs(dx) <= maxHalfWidth;
    }
    case ShapeType.SQUARE: {
      return Math.abs(dx) <= 56 && Math.abs(dy) <= 56;
    }
    case ShapeType.TRIANGLE: {
      // Single sharp peak at top (150, 62), wide flat horizontal base at bottom (y = 208)
      if (y < 62 || y > 208) return false;
      const progress = (y - 62) / (208 - 62);
      const halfWidth = progress * 88;
      return Math.abs(dx) <= halfWidth;
    }
    case ShapeType.CLOUD: {
      // Extra-wide flat-bottomed cloud (width ~196px, height ~90px) with 3 distinct separated domes
      if (y > 182 || y < 88) return false;
      const leftPuff = (x - 84) * (x - 84) + (y - 154) * (y - 154) <= 28 * 28;
      const centerDome = (x - 150) * (x - 150) + (y - 126) * (y - 126) <= 37 * 37;
      const rightPuff = (x - 216) * (x - 216) + (y - 154) * (y - 154) <= 28 * 28;
      const flatBase = x >= 78 && x <= 222 && y >= 152 && y <= 182;
      return leftPuff || centerDome || rightPuff || flatBase;
    }
    case ShapeType.NOTHING:
    default:
      return false;
  }
};

export const Stage1PlateView: React.FC<Stage1PlateViewProps> = ({ plate, size = 380 }) => {
  const dots: Dot[] = useMemo(() => {
    const list: Dot[] = [];
    const plateRadius = 140;
    const centerX = 150;
    const centerY = 150;
    const targetCount = 950;

    let seed = 0;
    for (let i = 0; i < plate.id.length; i++) {
      seed = (seed * 31 + plate.id.charCodeAt(i)) & 0xffffff;
    }
    const pseudoRandom = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    let attempts = 0;
    while (list.length < targetCount && attempts < 11000) {
      attempts++;
      const angle = pseudoRandom() * Math.PI * 2;
      const dist = Math.sqrt(pseudoRandom()) * plateRadius;
      const x = centerX + Math.cos(angle) * dist;
      const y = centerY + Math.sin(angle) * dist;

      // Uniform multi-scale dot radii placed purely by geometry (independent of shape)
      const progress = attempts / 11000;
      const r = progress < 0.25
        ? 3.8 + pseudoRandom() * 1.3
        : progress < 0.65
        ? 2.9 + pseudoRandom() * 1.0
        : 2.2 + pseudoRandom() * 0.8;

      let overlaps = false;
      for (const d of list) {
        const dx = d.x - x;
        const dy = d.y - y;
        const minDist = d.r + r + 0.85;
        if (dx * dx + dy * dy < minDist * minDist) {
          overlaps = true;
          break;
        }
      }

      if (!overlaps) {
        const inShape = isPointInShape(x, y, plate.shape);
        const jitter = (pseudoRandom() - 0.5) * 0.22;

        const baseColor = inShape
          ? plate.primaryColor
          : plate.bgColors[Math.floor(pseudoRandom() * plate.bgColors.length)];

        const jitteredHex = jitterLuminance(baseColor, jitter);

        list.push({
          x,
          y,
          r,
          isShape: inShape,
          color: jitteredHex,
        });
      }
    }

    return list;
  }, [plate]);

  return (
    <div
      className="relative rounded-full shadow-2xl p-2 bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-slate-700/60 flex items-center justify-center transition-all duration-300"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 300 300"
        className="w-full h-full rounded-full"
        style={{ background: '#1e293b' }}
      >
        <circle cx="150" cy="150" r="148" fill="#0f172a" />
        {dots.map((dot, idx) => (
          <circle
            key={idx}
            cx={dot.x}
            cy={dot.y}
            r={dot.r}
            fill={dot.color}
            className="transition-colors duration-200"
          />
        ))}
      </svg>
    </div>
  );
};
