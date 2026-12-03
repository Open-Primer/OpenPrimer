"use client";

import React from 'react';
import { PRESET_GRADIENTS } from './typesAndConstants';

interface ChartSvgDefsAndGridProps {
  clipId: string;
  width: number;
  height: number;
  paddingLeft: number;
  paddingRight: number;
  paddingTop: number;
  paddingBottom: number;
  chartWidth: number;
  chartHeight: number;
  maxValue: number;
  unit?: string;
}

export const ChartSvgDefsAndGrid: React.FC<ChartSvgDefsAndGridProps> = ({
  clipId,
  width,
  height,
  paddingLeft,
  paddingRight,
  paddingTop,
  paddingBottom,
  chartWidth,
  chartHeight,
  maxValue,
  unit = '',
}) => (
  <>
    <defs>
      <clipPath id={clipId}>
        <rect x={paddingLeft - 2} y={paddingTop} width={chartWidth + 4} height={chartHeight} />
      </clipPath>
      {PRESET_GRADIENTS.map((g: any) => (
        <linearGradient key={g.id} id={g.id} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={g.start} stopOpacity={0.2} />
          <stop offset="100%" stopColor={g.end} stopOpacity={0.9} />
        </linearGradient>
      ))}
      {PRESET_GRADIENTS.map((g: any) => (
        <linearGradient key={`glow-${g.id}`} id={`glow-${g.id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={g.start} stopOpacity={0.4} />
          <stop offset="100%" stopColor={g.end} stopOpacity={1} />
        </linearGradient>
      ))}
      <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#000000" floodOpacity="0.3" />
      </filter>
    </defs>

    {[0, 0.25, 0.5, 0.75, 1].map((ratio: number, i: number) => {
      const y = paddingTop + chartHeight * (1 - ratio);
      const val = (maxValue * ratio).toFixed(0);
      return (
        <g key={i} className="opacity-40">
          <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="#334155" strokeWidth="0.5" strokeDasharray="4,4" />
          <text x={paddingLeft - 10} y={y + 4} fill="#94a3b8" fontSize="10" fontWeight="bold" textAnchor="end">
            {val}{unit}
          </text>
        </g>
      );
    })}

    <line x1={paddingLeft} y1={paddingTop} x2={paddingLeft} y2={height - paddingBottom} stroke="#475569" strokeWidth="1" />
    <line x1={paddingLeft} y1={height - paddingBottom} x2={width - paddingRight} y2={height - paddingBottom} stroke="#475569" strokeWidth="1" />
  </>
);
