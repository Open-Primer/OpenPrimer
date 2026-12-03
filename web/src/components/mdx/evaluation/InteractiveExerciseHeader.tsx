"use client";

import React from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';

interface InteractiveExerciseHeaderProps {
  title: string;
  subtitle: string;
  scoreLabel: string;
  scoreValue: string;
  retryTitle: string;
  instructions: string;
  onReset: () => void;
  accentClass?: string;
}

export const InteractiveExerciseHeader: React.FC<InteractiveExerciseHeaderProps> = ({
  title,
  subtitle,
  scoreLabel,
  scoreValue,
  retryTitle,
  instructions,
  onReset,
  accentClass = 'text-indigo-600 dark:text-indigo-400',
}) => (
  <>
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10 border-b border-slate-900/10 dark:border-slate-800/40 pb-4">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className={`p-1.5 rounded-lg bg-indigo-500/10 ${accentClass}`}>
            <Sparkles className="w-4 h-4 animate-pulse" />
          </span>
          <h3 className="text-lg md:text-xl font-bold text-slate-800 dark:text-slate-100 font-sans tracking-tight">
            {title}
          </h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium tracking-wide uppercase">
          {subtitle}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="px-3.5 py-1.5 rounded-full bg-slate-200/50 dark:bg-slate-800/50 border border-slate-900/5 dark:border-slate-700/50 flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>{scoreLabel}:</span>
          <span className={`${accentClass} font-extrabold text-sm`}>{scoreValue}</span>
        </div>

        <button
          onClick={onReset}
          className="p-1.5 rounded-xl border border-slate-950/10 dark:border-slate-700/60 bg-white/40 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all duration-200 hover:rotate-180"
          title={retryTitle}
        >
          <RefreshCw className="w-4.5 h-4.5" />
        </button>
      </div>
    </div>

    <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed relative z-10 font-medium">
      {instructions}
    </p>
  </>
);
