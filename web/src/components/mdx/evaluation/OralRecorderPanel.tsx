"use client";

import React from 'react';
import { Mic, Volume2, Square } from 'lucide-react';

interface OralRecorderPanelProps {
  isRecording: boolean;
  recordingSeconds: number;
  audioUrl: string | null;
  isLoading: boolean;
  isReadOnly: boolean;
  isTimeUp: boolean;
  startRecording: () => void;
  stopRecording: () => void;
  es: {
    recordingLive: string;
    oralReady: string;
    recordAgain: string;
    startOralRecording: string;
    oralRecordingHint: string;
  };
}

export const OralRecorderPanel: React.FC<OralRecorderPanelProps> = ({
  isRecording,
  recordingSeconds,
  audioUrl,
  isLoading,
  isReadOnly,
  isTimeUp,
  startRecording,
  stopRecording,
  es,
}) => {
  if (isRecording) {
    return (
      <div className="space-y-4">
        <div className="relative inline-flex items-center justify-center">
          <span className="animate-ping absolute inline-flex h-16 w-16 rounded-full bg-red-500 opacity-30" />
          <button
            onClick={stopRecording}
            type="button"
            className="relative z-10 w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg shadow-red-600/30 cursor-pointer transition-transform active:scale-95"
          >
            <Square className="w-6 h-6 fill-white" />
          </button>
        </div>
        <div className="space-y-1">
          <p className="text-red-400 text-xs font-black uppercase tracking-wider animate-pulse">
            {es.recordingLive}
          </p>
          <p className="text-white text-lg font-mono font-bold">
            {Math.floor(recordingSeconds / 60)}:
            {(recordingSeconds % 60).toString().padStart(2, '0')} / 2:00
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 w-full">
      {audioUrl ? (
        <div className="space-y-4 flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
            <Volume2 className="w-6 h-6" />
          </div>
          <p className="text-slate-300 text-xs font-bold">{es.oralReady}</p>
          <audio
            src={audioUrl}
            controls
            className="mx-auto max-w-xs w-full accent-violet-600 bg-slate-900 border border-slate-800 rounded-xl"
          />
          <button
            onClick={startRecording}
            disabled={isLoading || isReadOnly || isTimeUp}
            type="button"
            className="px-4 py-2 border border-slate-800 hover:border-red-500/40 text-slate-400 hover:text-red-400 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer bg-slate-900/60 disabled:opacity-50"
          >
            {es.recordAgain}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <button
            onClick={startRecording}
            disabled={isLoading || isReadOnly || isTimeUp}
            type="button"
            className="w-16 h-16 rounded-full bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center shadow-lg shadow-violet-600/20 cursor-pointer transition-all hover:scale-105 mx-auto disabled:opacity-50"
          >
            <Mic className="w-7 h-7" />
          </button>
          <div className="space-y-1">
            <p className="text-slate-300 text-xs font-bold">{es.startOralRecording}</p>
            <p className="text-slate-500 text-[10px] max-w-xs mx-auto leading-relaxed">
              {es.oralRecordingHint}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
