"use client";

import React from 'react';
import { Check, RefreshCw, Sparkles, HelpCircle, AlertCircle, CheckCircle2 } from 'lucide-react';
import { InteractiveTutorFeedback } from './InteractiveTutorFeedback';

interface InteractiveExerciseFooterProps {
  isChecked: boolean;
  isCorrect: boolean;
  isAllComplete: boolean;
  canVerify: boolean;
  remainingCount: number;
  successTitle: string;
  errorTitle: string;
  allCompleteLabel: string;
  remainingLabel: string;
  checkLabel: string;
  retryLabel: string;
  tutorLabel: string;
  explanation?: string;
  successDesc: string;
  errorDesc: string;
  onVerify: () => void;
  onReset: () => void;
  buttonGradientClass?: string;
  readyAccentClass?: string;
}

export const InteractiveExerciseFooter: React.FC<InteractiveExerciseFooterProps> = ({
  isChecked,
  isCorrect,
  isAllComplete,
  canVerify,
  remainingCount,
  successTitle,
  errorTitle,
  allCompleteLabel,
  remainingLabel,
  checkLabel,
  retryLabel,
  tutorLabel,
  explanation,
  successDesc,
  errorDesc,
  onVerify,
  onReset,
  buttonGradientClass = 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:shadow-lg hover:shadow-indigo-500/20',
  readyAccentClass = 'text-indigo-600 dark:text-indigo-400',
}) => (
  <>
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative z-10 border-t border-slate-900/10 dark:border-slate-800/40 pt-4">
      <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
        {isChecked ? (
          isCorrect ? (
            <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {successTitle}
            </span>
          ) : (
            <span className="text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" /> {errorTitle}
            </span>
          )
        ) : isAllComplete ? (
          <span className={`${readyAccentClass} font-semibold flex items-center gap-1.5 animate-pulse`}>
            <Sparkles className="w-4 h-4" /> {allCompleteLabel}
          </span>
        ) : (
          <span className="flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-slate-400" />
            {remainingCount} {remainingLabel}
          </span>
        )}
      </div>

      {!isChecked ? (
        <button
          onClick={onVerify}
          disabled={!canVerify}
          className={`px-6 py-3 rounded-xl font-bold text-sm shadow-md transition-all duration-300 flex items-center justify-center gap-2 ${
            canVerify
              ? `${buttonGradientClass} active:scale-95 cursor-pointer`
              : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
          }`}
        >
          <Check className="w-4 h-4 stroke-[3]" />
          {checkLabel}
        </button>
      ) : (
        <button
          onClick={onReset}
          className="px-6 py-3 rounded-xl font-bold text-sm bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-900/5 dark:border-slate-700/50 shadow-sm hover:bg-slate-300 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          {retryLabel}
        </button>
      )}
    </div>

    <InteractiveTutorFeedback
      isChecked={isChecked}
      isCorrect={isCorrect}
      tutorLabel={tutorLabel}
      explanation={explanation}
      successDesc={successDesc}
      errorDesc={errorDesc}
    />
  </>
);
