import { OralRecorderPanel } from '../evaluation/OralRecorderPanel';
"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Volume2, AlertCircle, RefreshCw } from 'lucide-react';
import { getEvaluationStrings } from '../evaluation/strings';

interface OralWorkspaceProps {
  isRecording: boolean;
  recordingSeconds: number;
  audioUrl: string | null;
  startRecording: () => void;
  stopRecording: () => void;
  answer: string;
  setAnswer: (val: string) => void;
  isLoading: boolean;
  isReadOnly: boolean;
  isTimeUp: boolean;
  error: string | null;
  onSubmit: () => void;
  actualDurationLimit?: number;
  t: {
    placeholder: string;
    evaluating: string;
    submit: string;
    eval_submit_early: string;
  };
  lang?: string;
}

export const OralWorkspace: React.FC<OralWorkspaceProps> = ({
  isRecording,
  recordingSeconds,
  audioUrl,
  startRecording,
  stopRecording,
  answer,
  setAnswer,
  isLoading,
  isReadOnly,
  isTimeUp,
  error,
  onSubmit,
  actualDurationLimit,
  t,
  lang,
}) => {
  const es = getEvaluationStrings(lang);

  return (
    <div className="space-y-4">
      {!isReadOnly && !isTimeUp && (
        <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center text-center gap-4 min-h-[220px]">
          <OralRecorderPanel
            isRecording={isRecording}
            recordingSeconds={recordingSeconds}
            audioUrl={audioUrl}
            isLoading={isLoading}
            isReadOnly={isReadOnly}
            isTimeUp={isTimeUp}
            startRecording={startRecording}
            stopRecording={stopRecording}
            es={es}
          />
        </div>
      )}

      {/* Real-time speech transcription display box */}
      <div className="space-y-2 text-left">
        <label className="text-[10px] font-black uppercase text-violet-500 tracking-widest block">
          {es.realtimeTranscription}
        </label>
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={isLoading || isReadOnly || isTimeUp}
          placeholder={es.oralPlaceholder}
          className="w-full h-28 bg-slate-950 border border-slate-800 focus:border-violet-500 outline-none rounded-2xl p-4 text-slate-100 text-xs resize-none transition-all placeholder:text-slate-600 disabled:opacity-75 disabled:text-slate-300 font-sans leading-relaxed"
        />
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!isReadOnly && !isTimeUp && (
        <div className="space-y-2">
          <button
            onClick={onSubmit}
            disabled={isLoading || (!audioUrl && answer.trim().length < 5)}
            className="w-full py-3.5 bg-violet-600 hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-black uppercase tracking-widest rounded-2xl transition-all cursor-pointer shadow-lg shadow-violet-600/10 flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                {t.evaluating}
              </>
            ) : (
              t.submit
            )}
          </button>
          {!!actualDurationLimit && !isTimeUp && !isReadOnly && !isLoading && (answer.trim().length >= 5 || audioUrl) && (
            <p className="text-center text-[10px] text-slate-400 italic">
              {t.eval_submit_early}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
