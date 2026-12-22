import React from 'react';
import type { JpPitchAccent } from '../../types/japanese';

interface PitchAccentChartProps {
  pitch: JpPitchAccent;
  compact?: boolean;
}

export const PitchAccentChart: React.FC<PitchAccentChartProps> = ({ pitch, compact = false }) => {
  if (!pitch || !pitch.morae || pitch.morae.length === 0) return null;

  const stepX = compact ? 28 : 36;
  const padX = compact ? 18 : 22;
  const highY = compact ? 14 : 16;
  const lowY = compact ? 38 : 44;
  const height = compact ? 64 : 74;
  const width = padX * 2 + Math.max(0, pitch.morae.length - 1) * stepX + (compact ? 22 : 26);

  // Include particle continuation marker (が/は) to distinguish Heiban vs Odaka
  const nextParticlePitch: 'H' | 'L' =
    pitch.type === 'heiban' ? 'H' : 'L';

  const points = pitch.morae.map((m, idx) => ({
    x: padX + idx * stepX,
    y: m.pitch === 'H' ? highY : lowY,
    mora: m.mora,
    pitch: m.pitch,
    isDownstep:
      pitch.pattern > 0 && idx + 1 === pitch.pattern,
  }));

  const particlePoint = {
    x: padX + pitch.morae.length * stepX,
    y: nextParticlePitch === 'H' ? highY : lowY,
  };

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const last = points[points.length - 1];

  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-500">
          Trọng âm Tokyo · <span className="tabular-nums font-semibold text-slate-700">[{pitch.pattern}]</span> {pitch.labelVi}
        </span>
      </div>
      <div className="overflow-x-auto">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="block"
          role="img"
          aria-label={`Biểu đồ trọng âm ${pitch.labelVi}`}
        >
          {/* Baseline reference lines */}
          <line x1={padX - 6} y1={highY} x2={particlePoint.x + 6} y2={highY} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
          <line x1={padX - 6} y1={lowY} x2={particlePoint.x + 6} y2={lowY} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />

          {/* Dashed drop/continue to following particle */}
          <line
            x1={last.x}
            y1={last.y}
            x2={particlePoint.x}
            y2={particlePoint.y}
            stroke="#94A3B8"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          {/* Main contour line */}
          <polyline
            fill="none"
            stroke="#3730A3"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />

          {/* Mora nodes */}
          {points.map((p, idx) => (
            <g key={`${p.mora}-${idx}`}>
              <circle
                cx={p.x}
                cy={p.y}
                r={compact ? 4 : 4.5}
                fill={p.isDownstep ? '#C2410C' : p.pitch === 'H' ? '#3730A3' : '#FFFFFF'}
                stroke={p.isDownstep ? '#C2410C' : '#3730A3'}
                strokeWidth="2"
              />
              <text
                x={p.x}
                y={height - 6}
                textAnchor="middle"
                fontSize={compact ? 11 : 12}
                fontWeight="600"
                fill="#0F172A"
              >
                {p.mora}
              </text>
            </g>
          ))}

          {/* Following particle indicator */}
          <circle
            cx={particlePoint.x}
            cy={particlePoint.y}
            r={3.2}
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.5"
          />
          <text
            x={particlePoint.x}
            y={height - 6}
            textAnchor="middle"
            fontSize={compact ? 9 : 10}
            fill="#94A3B8"
          >
            が
          </text>
        </svg>
      </div>
    </div>
  );
};
