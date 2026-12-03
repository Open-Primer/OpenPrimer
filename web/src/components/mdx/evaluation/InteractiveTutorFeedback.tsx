"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface InteractiveTutorFeedbackProps {
  isChecked: boolean;
  isCorrect: boolean;
  tutorLabel: string;
  explanation?: string;
  successDesc: string;
  errorDesc: string;
}

export const InteractiveTutorFeedback: React.FC<InteractiveTutorFeedbackProps> = ({
  isChecked,
  isCorrect,
  tutorLabel,
  explanation,
  successDesc,
  errorDesc,
}) => (
  <AnimatePresence>
    {isChecked && (
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="overflow-hidden mt-4"
      >
        <div
          className={`p-4 rounded-2xl space-y-1 border ${
            isCorrect
              ? 'bg-emerald-500/10 border-emerald-500/20'
              : 'bg-violet-500/10 border-violet-500/20'
          }`}
        >
          <div
            className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest ${
              isCorrect
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-violet-600 dark:text-violet-400'
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${isCorrect ? '' : 'animate-pulse'}`} />
            <span>{tutorLabel}</span>
          </div>
          <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed italic font-medium">
            {explanation || (isCorrect ? successDesc : errorDesc)}
          </p>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);
