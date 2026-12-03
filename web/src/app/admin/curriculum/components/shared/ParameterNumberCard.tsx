"use client";

import React from 'react';

interface ParameterNumberCardProps {
  title: string;
  description: string;
  value: number;
  onChange: (nextVal: number) => void;
  unitLabel: string;
  valueColorClass?: string;
  min?: number;
}

export const ParameterNumberCard: React.FC<ParameterNumberCardProps> = ({
  title,
  description,
  value,
  onChange,
  unitLabel,
  valueColorClass = 'text-blue-400',
  min = 1,
}) => (
  <div className="flex flex-col gap-2 bg-slate-950 p-5 border border-slate-800 rounded-3xl justify-between hover:border-slate-800 transition-all">
    <div>
      <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider">{title}</span>
      <p className="text-[10px] text-slate-500 mt-1 leading-normal">{description}</p>
    </div>
    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-900/60 font-mono">
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Math.max(min, Number(e.target.value)))}
        className={`bg-transparent border-none text-sm font-black focus:outline-none w-20 text-right ${valueColorClass}`}
      />
      <span className="text-[10px] text-slate-400 font-semibold uppercase">{unitLabel}</span>
    </div>
  </div>
);
