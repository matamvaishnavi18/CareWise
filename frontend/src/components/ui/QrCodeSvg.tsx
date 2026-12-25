import React, { useMemo } from 'react';

interface QrCodeSvgProps {
  value: string;
  size?: number;
}

/**
 * Deterministic crisp vector QR-like pass graphic for Digital Queue Passes.
 */
export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({ value, size = 128 }) => {
  const cells = useMemo(() => {
    const grid = 21;
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const isFinder = (r: number, c: number) =>
      (r < 7 && c < 7) || (r < 7 && c >= grid - 7) || (r >= grid - 7 && c < 7);

    const finderVal = (r: number, c: number) => {
      const lr = r >= grid - 7 ? r - (grid - 7) : r;
      const lc = c >= grid - 7 ? c - (grid - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    };

    const rects: { r: number; c: number }[] = [];
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        if (isFinder(r, c)) {
          if (finderVal(r, c)) rects.push({ r, c });
        } else if (
          (r === 7 && c < 8) ||
          (c === 7 && r < 8) ||
          (r === 7 && c >= grid - 8) ||
          (c === grid - 8 && r < 8) ||
          (r === grid - 8 && c < 8) ||
          (c === 7 && r >= grid - 8)
        ) {
          // Quiet separator ring
        } else {
          const seed = Math.imul(hash ^ (r * 31 + c * 17), 2654435761) >>> 0;
          if (seed % 11 < 5) {
            rects.push({ r, c });
          }
        }
      }
    }
    return { grid, rects };
  }, [value]);

  const cellSize = size / cells.grid;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="rounded-lg bg-white p-1.5"
      role="img"
      aria-label={`Queue check-in code for ${value}`}
    >
      {cells.rects.map(({ r, c }, idx) => (
        <rect
          key={idx}
          x={c * cellSize}
          y={r * cellSize}
          width={cellSize + 0.15}
          height={cellSize + 0.15}
          rx={cellSize * 0.18}
          fill="#0B3B3C"
        />
      ))}
    </svg>
  );
};
