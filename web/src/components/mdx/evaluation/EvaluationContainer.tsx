"use client";

import React from 'react';
import { Award, Timer } from 'lucide-react';
import { formatGradingSystem } from './grading';
import { EvaluationCover } from './EvaluationCover';
import { EvaluationResults } from './EvaluationResults';

interface EvaluationContainerProps {
  runner: {
    isStarted: boolean;
    actualDurationLimit?: number;
    timeLeft: number;
    isTimeUp: boolean;
    isReadOnly: boolean;
    isLoading: boolean;
    isLoggedIn: boolean;
    isOfflinePending: boolean;
    grade: string | null;
    feedback: string | null;
    t: any;
    es: any;
    handleStart: () => void;
    handleEdit: () => void;
  };
  isFinal: boolean;
  isOral: boolean;
  icon: React.ReactNode;
  submissionTypeLabel: string;
  calculatorAllowed: boolean;
  externalDocumentsAllowed: boolean;
  webBrowsingAllowed: boolean;
  aiTutorAssistanceAllowed: boolean;
  prompt: string;
  subject?: string;
  gradingSystem: string;
  language: string;
  onRetry: () => void;
  onSubmit: () => void;
  children: React.ReactNode;
}

export const EvaluationContainer: React.FC<EvaluationContainerProps> = ({
  runner,
  isFinal,
  isOral,
  icon,
  submissionTypeLabel,
  calculatorAllowed,
  externalDocumentsAllowed,
  webBrowsingAllowed,
  aiTutorAssistanceAllowed,
  prompt,
  subject,
  gradingSystem,
  language,
  onRetry,
  onSubmit,
  children,
}) => {
  const {
    isStarted,
    actualDurationLimit,
    timeLeft,
    isTimeUp,
    isReadOnly,
    isLoading,
    isLoggedIn,
    isOfflinePending,
    grade,
    feedback,
    t,
    es,
    handleStart: onStart,
    handleEdit: onEdit,
  } = runner;
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem.toString().padStart(2, '0')}`;
  };

  const isTwentyPercentLeft =
    actualDurationLimit && timeLeft > 0 && timeLeft <= Math.ceil(actualDurationLimit * 0.2);
  const isFifteenPercentLeft =
    actualDurationLimit && timeLeft > 0 && timeLeft <= Math.ceil(actualDurationLimit * 0.15);

  if (!isStarted && !isReadOnly) {
    return (
      <EvaluationCover
        isFinal={isFinal}
        calculatorAllowed={calculatorAllowed}
        externalDocumentsAllowed={externalDocumentsAllowed}
        webBrowsingAllowed={webBrowsingAllowed}
        aiTutorAssistanceAllowed={aiTutorAssistanceAllowed}
        title={t.title}
        desc={t.desc}
        startLabel={t.start}
        prepAdvice={t.prep_advice}
        gradingScaleLabel={t.grading_scale}
        formattedGradingSystem={formatGradingSystem(gradingSystem, language)}
        actualDurationLimit={actualDurationLimit}
        isOral={isOral}
        submissionTypeLabel={submissionTypeLabel}
        unlimitedAttemptsLabel={t.eval_attempts_unlimited}
        singleAttemptWarning={t.summative_single_attempt_warning}
        onStart={onStart}
        lang={language}
      />
    );
  }

  return (
    <div className="my-10 p-6 bg-slate-900/50 border border-slate-800 rounded-3xl backdrop-blur-xl shadow-2xl space-y-6 relative">
      {isStarted && actualDurationLimit && !isReadOnly && !grade && (
        <div
          className={`fixed top-6 right-6 z-50 px-4 py-2.5 rounded-2xl border shadow-2xl backdrop-blur-md flex items-center gap-2 transition-all duration-300 select-none scale-100 active:scale-95 ${
            isFifteenPercentLeft
              ? 'bg-red-950/90 border-red-500 text-red-400 animate-pulse'
              : isTwentyPercentLeft
              ? 'bg-amber-950/90 border-amber-500 text-amber-400 animate-pulse'
              : 'bg-slate-950/90 border-slate-700 text-slate-200'
          }`}
        >
          <Timer className="w-4 h-4" />
          <span className="font-mono text-sm font-black">{formatTime(timeLeft)}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="text-xl font-bold text-violet-400">{t.title}</h3>
        </div>

        {actualDurationLimit && !grade && !isReadOnly && (
          <div
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-colors border ${
              isFifteenPercentLeft
                ? 'bg-red-500/10 border-red-500/30 text-red-400 animate-pulse'
                : isTwentyPercentLeft
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 animate-pulse'
                : 'bg-slate-950 border-slate-800 text-slate-300'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span>
              {t.time_remaining} {formatTime(timeLeft)}
            </span>
          </div>
        )}
      </div>

      {actualDurationLimit && isTwentyPercentLeft && timeLeft > 0 && !isReadOnly && !grade && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 border transition-all duration-300 ${
            isFifteenPercentLeft
              ? 'bg-red-500/10 border-red-500/20 text-red-400 animate-pulse'
              : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
          }`}
        >
          <Timer className="w-4 h-4 text-current animate-pulse" />
          <span>{es.timerWarning(isFifteenPercentLeft ? '15%' : '20%', formatTime(timeLeft), isOral)}</span>
        </div>
      )}

      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 mb-6">
        {subject && (
          <div className="mb-3">
            <span className="text-[10px] font-black uppercase text-violet-500 tracking-widest block mb-1">
              Subject
            </span>
            <p className="text-slate-200 text-lg font-bold leading-relaxed">{subject}</p>
          </div>
        )}
        <span className="text-[10px] font-black uppercase text-violet-500 tracking-widest block mb-2">
          {subject ? 'Question / Instructions' : 'Subject / Question'}
        </span>
        <p className="text-slate-100 text-md font-medium leading-relaxed">{prompt}</p>
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-400 border-t border-slate-800/60 pt-3">
          <Award className="w-4 h-4 text-slate-500" />
          <span>
            {t.grading_scale}{' '}
            <strong className="text-violet-300">{formatGradingSystem(gradingSystem, language)}</strong>
          </span>
        </div>
      </div>

      {children}

      <EvaluationResults
        isReadOnly={isReadOnly}
        grade={grade}
        feedback={feedback || ''}
        isOfflinePending={isOfflinePending}
        isFinal={isFinal}
        isLoading={isLoading}
        isTimeUp={isTimeUp}
        onRetry={onRetry}
        onSubmit={onSubmit}
        onEdit={onEdit}
        t={t}
        lang={language}
      />

      {!isLoggedIn && !isReadOnly && (
        <div className="text-[10px] font-medium text-slate-400 block w-full mt-4 border-t border-slate-800/40 pt-3 select-none leading-relaxed">
          {t.guest_alert}
        </div>
      )}
    </div>
  );
};
