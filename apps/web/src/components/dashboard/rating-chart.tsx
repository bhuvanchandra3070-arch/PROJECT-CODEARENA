'use client';

import { useState, type KeyboardEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/ui/glass-card';
import type { RatingPoint } from '@/types/dashboard';

interface RatingChartProps {
  points: RatingPoint[];
}

export function RatingChart({ points }: RatingChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number>(Math.max(points.length - 1, 0));

  if (points.length === 0) {
    return null;
  }

  const width = 640;
  const height = 220;
  const padX = 32;
  const padY = 24;

  const ratings = points.map((p) => p.rating);
  const minVal = Math.min(...ratings) - 40;
  const maxVal = Math.max(...ratings) + 40;
  const span = Math.max(maxVal - minVal, 1);

  const coords = points.map((point, index) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (index / (points.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (point.rating - minVal) / span) * (height - padY * 2);
    return { x, y, point };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const firstCoord = coords[0];
  const lastCoord = coords[coords.length - 1];
  const areaPath =
    firstCoord && lastCoord
      ? `${linePath} L ${lastCoord.x.toFixed(1)} ${(height - padY).toFixed(1)} L ${firstCoord.x.toFixed(1)} ${(height - padY).toFixed(1)} Z`
      : '';

  const active = coords[hoveredIndex] ?? lastCoord;
  const gridTicks = [0, 0.25, 0.5, 0.75, 1];

  const handleNodeKeyDown = (event: KeyboardEvent<SVGGElement>, idx: number) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setHoveredIndex(Math.min(idx + 1, coords.length - 1));
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setHoveredIndex(Math.max(idx - 1, 0));
    }
  };

  return (
    <GlassCard className="flex h-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">Contest Rating Progression</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Hover, click, or focus nodes (← / →) to inspect rating deltas
          </p>
        </div>

        {active && (
          <div
            aria-live="polite"
            className="flex items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.04] px-3 py-1.5"
          >
            <span className="text-xs text-slate-400">{active.point.contest}</span>
            <span className="font-mono text-sm font-bold text-white">{active.point.rating}</span>
            <Badge variant={active.point.delta >= 0 ? 'success' : 'danger'} className="font-mono">
              {active.point.delta >= 0 ? `+${active.point.delta}` : active.point.delta}
            </Badge>
          </div>
        )}
      </div>

      <div className="mt-5 flex-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="group"
          aria-label="Contest rating progression chart across 10 demo rounds"
          className="h-52 w-full overflow-visible sm:h-56"
        >
          <defs>
            <linearGradient id="caRatingLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="52%" stopColor="#f43f97" />
              <stop offset="100%" stopColor="#06f7ff" />
            </linearGradient>
            <linearGradient id="caRatingFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#a855f7" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#06f7ff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {gridTicks.map((ratio) => {
            const y = padY + ratio * (height - padY * 2);
            const labelValue = Math.round(maxVal - ratio * span);
            return (
              <g key={ratio}>
                <line
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="rgba(148,163,184,0.12)"
                  strokeDasharray="4 4"
                />
                <text
                  x={padX - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-500 font-mono text-[9px]"
                >
                  {labelValue}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} fill="url(#caRatingFill)" />}
          <path
            d={linePath}
            fill="none"
            stroke="url(#caRatingLine)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {coords.map((c, idx) => {
            const isSelected = idx === hoveredIndex;
            const deltaText =
              c.point.delta >= 0 ? `plus ${c.point.delta}` : `minus ${Math.abs(c.point.delta)}`;
            return (
              <g
                key={c.point.label}
                tabIndex={0}
                role="button"
                aria-label={`${c.point.contest}: rating ${c.point.rating}, change ${deltaText}`}
                className="cursor-pointer outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-cyan"
                onMouseEnter={() => setHoveredIndex(idx)}
                onClick={() => setHoveredIndex(idx)}
                onFocus={() => setHoveredIndex(idx)}
                onKeyDown={(event) => handleNodeKeyDown(event, idx)}
              >
                <circle cx={c.x} cy={c.y} r="15" fill="transparent" />
                {isSelected && (
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r="9"
                    fill="rgba(6,247,255,0.22)"
                    stroke="#06f7ff"
                    strokeWidth="1.2"
                  />
                )}
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isSelected ? 4.8 : 3.2}
                  fill={isSelected ? '#06f7ff' : '#080c1c'}
                  stroke={isSelected ? '#FFFFFF' : '#c084fc'}
                  strokeWidth="2"
                />
                <text
                  x={c.x}
                  y={height - 4}
                  textAnchor="middle"
                  className={`font-mono text-[10px] ${
                    isSelected ? 'fill-cyan-300 font-semibold' : 'fill-slate-500'
                  }`}
                >
                  {c.point.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </GlassCard>
  );
}
