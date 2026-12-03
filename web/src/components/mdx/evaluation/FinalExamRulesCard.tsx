"use client";

import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { getQuizLocale } from '../quiz/quiz-strings';

interface FinalExamRulesCardProps {
  language?: string;
  calculatorAllowed: boolean;
  externalDocumentsAllowed: boolean;
  webBrowsingAllowed: boolean;
  aiTutorAssistanceAllowed: boolean;
}

export const FinalExamRulesCard: React.FC<FinalExamRulesCardProps> = ({
  language = 'EN',
  calculatorAllowed,
  externalDocumentsAllowed,
  webBrowsingAllowed,
  aiTutorAssistanceAllowed,
}) => {
  const ql = getQuizLocale(language);
  const rules = [
    { allowed: calculatorAllowed, label: ql.calculator(calculatorAllowed) },
    { allowed: externalDocumentsAllowed, label: ql.documents(externalDocumentsAllowed) },
    { allowed: webBrowsingAllowed, label: ql.webBrowsing(webBrowsingAllowed) },
    { allowed: aiTutorAssistanceAllowed, label: ql.aiTutor(aiTutorAssistanceAllowed) },
  ];

  return (
    <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5 text-left max-w-md mx-auto space-y-3.5">
      <p className="font-black text-rose-400 uppercase tracking-widest text-[10px] flex items-center gap-1.5">
        <ShieldAlert className="w-4 h-4" />
        <span>{ql.rulesTitle}</span>
      </p>
      <div className="grid grid-cols-2 gap-3 text-xs leading-relaxed text-slate-300 border-t border-slate-800/60 pt-3">
        {rules.map((r, i) => (
          <div key={i} className="flex items-center gap-2 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/50">
            <span className={r.allowed ? 'text-emerald-400' : 'text-rose-500'}>
              {r.allowed ? '✓' : '✖'}
            </span>
            <span>{r.label}</span>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-slate-500 italic text-center mt-1 select-none">
        {ql.honorNote}
      </p>
    </div>
  );
};
