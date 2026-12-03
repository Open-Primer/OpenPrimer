"use client";

import { useState, useEffect, useRef } from 'react';
import { progressService } from '@/lib/db';
import { STATIC_UI_STRINGS } from '@/lib/translations';
import { getEvaluationStrings } from './strings';

export function useEvaluationContext(
  language: string,
  durationLimit: number | undefined,
  mode: 'essay' | 'oral'
) {
  const dict =
    STATIC_UI_STRINGS[language.toUpperCase() as keyof typeof STATIC_UI_STRINGS] ||
    STATIC_UI_STRINGS.EN;
  const es = getEvaluationStrings(language);

  const t = {
    title: mode === 'oral' ? es.oralModalities : dict.essay_title,
    desc: mode === 'oral' ? es.oralModalitiesDesc : dict.essay_desc,
    start: mode === 'oral' ? dict.essay_start || 'Start Oral Examination' : dict.essay_start,
    grading_scale: dict.essay_grading_scale,
    placeholder: mode === 'oral' ? es.oralPlaceholder : dict.essay_placeholder,
    submit: mode === 'oral' ? dict.essay_submit || 'Submit for AI Evaluation' : dict.essay_submit,
    evaluating: dict.essay_evaluating,
    feedback_title: dict.essay_feedback_title,
    grade_label: dict.essay_grade_label,
    retry: dict.essay_retry,
    saved_local: dict.essay_saved_local,
    guest_alert: dict.essay_guest_alert,
    time_limit: dict.essay_time_limit,
    time_remaining: dict.essay_time_remaining,
    time_expired: dict.essay_time_expired,
    minutes: dict.essay_minutes,
    seconds: dict.essay_seconds,
    prep_advice: dict.essay_prep_advice,
    time_focus: dict.essay_time_focus,
    time_focus_default: dict.essay_time_focus_default,
    offline_evaluation: dict.essay_offline_evaluation || 'Evaluation Unavailable',
    offline_feedback:
      dict.essay_offline_feedback || 'The AI evaluation service is currently unavailable.',
    eval_pending_title: (dict as any).eval_pending_title || 'Evaluation Pending',
    eval_pending_desc:
      (dict as any).eval_pending_desc ||
      (mode === 'oral'
        ? "The AI Tutor service is temporarily offline. Your oral response has been saved locally. You can click 'Retry' to resubmit your evaluation."
        : "The AI Tutor service is temporarily offline. Your responses have been saved locally. You can click 'Retry' to resubmit your evaluation."),
    eval_pending_retry: (dict as any).eval_unavailable_retry || 'Retry Submission',
    eval_mode_label: (dict as any).eval_mode_label || 'Evaluation Format',
    eval_submit_early: (dict as any).eval_submit_early || 'Submit Now (before time expires)',
    eval_attempts_unlimited:
      (dict as any).eval_attempts_unlimited || 'Unlimited retries (unless final exam)',
    eval_attempts_single:
      (dict as any).eval_attempts_single || 'Single attempt only — final evaluation',
    summative_single_attempt_warning: dict.summative_single_attempt_warning,
  };

  const [extendTime, setExtendTime] = useState(false);
  const [courseHours, setCourseHours] = useState(150);
  const [level, setLevel] = useState('L1');

  useEffect(() => {
    const handlePrefsChange = () => {
      const savedProfile = localStorage.getItem('op_user_profile');
      if (savedProfile) {
        try {
          const p = JSON.parse(savedProfile);
          setExtendTime(!!p.extendAssessmentTime);
        } catch (_err) {
          console.debug('[components/mdx/evaluation/useEvaluationSession.ts] Non-fatal error:', _err);
        }
      }
    };
    handlePrefsChange();
    window.addEventListener('storage', handlePrefsChange);
    return () => window.removeEventListener('storage', handlePrefsChange);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const parts = window.location.pathname.split('/').filter(Boolean);
      const lvl = parts[0]?.toUpperCase() || 'L1';
      setLevel(lvl);
      const hoursMap: Record<string, number> = { L1: 150, L2: 180, L3: 220, M1: 250, M2: 300 };
      setCourseHours(hoursMap[lvl] ?? 150);
    }
  }, []);

  const actualDurationLimit = durationLimit
    ? extendTime
      ? Math.round(durationLimit * 1.5)
      : durationLimit
    : undefined;

  return { dict, es, t, extendTime, courseHours, level, actualDurationLimit };
}

export interface EvaluationFileAttachment {
  name: string;
  type: string;
  size: number;
  base64: string;
}

export function useEvaluationRecorder(options: {
  filePrefix: string;
  micAccessError: string;
  speechLang?: string;
  enableSpeechRecognition?: boolean;
  onTranscript?: (transcript: string) => void;
  onAttachmentReady: (att: EvaluationFileAttachment) => void;
  onError: (msg: string | null) => void;
}) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const recognitionRef = useRef<any>(null);

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (_err) {
        console.debug('[useEvaluationRecorder] Non-fatal stop error:', _err);
      }
    }
  };

  const startRecording = async () => {
    options.onError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          options.onAttachmentReady({
            name: `${options.filePrefix}-${Date.now()}.webm`,
            type: 'audio/webm',
            size: audioBlob.size,
            base64: reader.result as string,
          });
        };
        reader.readAsDataURL(audioBlob);
        setAudioUrl(URL.createObjectURL(audioBlob));
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      if (options.enableSpeechRecognition && options.onTranscript) {
        const SpeechRecognition =
          (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
          try {
            const rec = new SpeechRecognition();
            rec.continuous = true;
            rec.interimResults = true;
            rec.lang = options.speechLang || 'en-US';
            rec.onresult = (evt: any) => {
              let fullTranscript = '';
              for (let i = 0; i < evt.results.length; i++) {
                fullTranscript += evt.results[i][0].transcript + ' ';
              }
              options.onTranscript?.(fullTranscript.trim());
            };
            rec.onerror = () => {};
            rec.start();
            recognitionRef.current = rec;
          } catch (_err) {
            console.debug('[useEvaluationRecorder] SpeechRecognition error:', _err);
          }
        }
      }

      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev >= 120) {
            stopRecording();
            return 120;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      options.onError(options.micAccessError);
    }
  };

  return {
    isRecording,
    recordingSeconds,
    audioUrl,
    setAudioUrl,
    startRecording,
    stopRecording,
  };
}

export async function submitEvaluationToApi(params: {
  prompt: string;
  answer: string;
  fallbackAnswer?: string;
  gradingSystem: string;
  subject?: string;
  language: string;
  level: string;
  courseHours: number;
  submissionType: string;
  fileAttachment: EvaluationFileAttachment | null;
  storageKey: string;
  aiEvalError: string;
}) {
  const res = await fetch('/api/evaluate-essay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: params.prompt,
      answer: params.answer.trim() || params.fallbackAnswer || '',
      gradingSystem: params.gradingSystem,
      subject: params.subject,
      language: params.language,
      level: params.level,
      courseHours: params.courseHours,
      submissionType: params.submissionType,
      fileAttachment: params.fileAttachment
        ? {
            name: params.fileAttachment.name,
            type: params.fileAttachment.type,
            size: params.fileAttachment.size,
            base64: params.fileAttachment.base64,
          }
        : undefined,
    }),
  });
  if (!res.ok) throw new Error(params.aiEvalError);
  const data = await res.json();
  localStorage.setItem(
    params.storageKey,
    JSON.stringify({
      grade: data.grade,
      feedback: data.feedback,
      answer: params.answer.trim(),
      submissionType: params.submissionType,
      fileAttachment: params.fileAttachment,
    })
  );
  const slug =
    typeof window !== 'undefined'
      ? window.location.pathname.split('/').pop() || 'general'
      : 'general';
  await progressService.recordEssaySubmission(
    slug,
    params.prompt,
    params.answer.trim(),
    data.grade,
    data.feedback
  );
  return data;
}

export function useEvaluationTimer(
  isStarted: boolean,
  actualDurationLimit: number | undefined,
  isReadOnly: boolean,
  grade: string | null,
  setTimeLeft: React.Dispatch<React.SetStateAction<number>>,
  setIsTimeUp: React.Dispatch<React.SetStateAction<boolean>>
) {
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isStarted && actualDurationLimit && !isReadOnly && !grade) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setIsTimeUp(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isStarted, actualDurationLimit, isReadOnly, grade, setTimeLeft, setIsTimeUp]);
}

export function useEvaluationRunner(options: {
  storagePrefix: 'op_essay' | 'op_oral';
  prompt: string;
  gradingSystem: string;
  subject?: string;
  language: string;
  durationLimit?: number;
  mode: 'essay' | 'oral';
  onHydrateExtra?: (parsed: any) => void;
}) {
  const ctx = useEvaluationContext(options.language, options.durationLimit, options.mode);
  const [isStarted, setIsStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(ctx.actualDurationLimit || 0);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [grade, setGrade] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isOfflinePending, setIsOfflinePending] = useState(false);
  const [fileAttachment, setFileAttachment] = useState<EvaluationFileAttachment | null>(null);

  const getStorageKey = () => {
    const slug = typeof window !== 'undefined' ? window.location.pathname.replace(/\//g, '_') : 'global';
    return `${options.storagePrefix}_${slug}_${encodeURIComponent(options.prompt.slice(0, 30))}`;
  };

  useEffect(() => {
    const saved = localStorage.getItem(getStorageKey());
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.grade) {
          setGrade(parsed.grade);
          setFeedback(parsed.feedback);
          setAnswer(parsed.answer || '');
          setIsReadOnly(true);
          setIsStarted(true);
          if (parsed.fileAttachment) setFileAttachment(parsed.fileAttachment);
          options.onHydrateExtra?.(parsed);
        }
      } catch (_err) {
        console.debug(`[useEvaluationRunner:${options.mode}] Non-fatal error:`, _err);
      }
    }
    if (localStorage.getItem('op_user_profile')) setIsLoggedIn(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.prompt]);

  useEvaluationTimer(isStarted, ctx.actualDurationLimit, isReadOnly, grade, setTimeLeft, setIsTimeUp);

  const handleStart = () => {
    setIsStarted(true);
    if (ctx.actualDurationLimit) setTimeLeft(ctx.actualDurationLimit);
  };

  const resetForRetry = (onExtraReset?: () => void) => {
    setGrade(null);
    setFeedback(null);
    setIsReadOnly(false);
    setIsOfflinePending(false);
    setIsStarted(true);
    if (ctx.actualDurationLimit) setTimeLeft(ctx.actualDurationLimit);
    setIsTimeUp(false);
    onExtraReset?.();
  };

  const executeSubmit = async (submissionType: string, fallbackAnswer?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await submitEvaluationToApi({
        prompt: options.prompt,
        answer,
        fallbackAnswer,
        gradingSystem: options.gradingSystem,
        subject: options.subject,
        language: options.language,
        level: ctx.level,
        courseHours: ctx.courseHours,
        submissionType,
        fileAttachment,
        storageKey: getStorageKey(),
        aiEvalError: ctx.es.aiEvalError,
      });
      setGrade(data.grade);
      setFeedback(data.feedback);
      setIsReadOnly(true);
      setIsOfflinePending(false);
    } catch (err: any) {
      setIsReadOnly(true);
      setIsOfflinePending(true);
      setError(err.message || ctx.es.aiEvalError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = () => {
    setIsReadOnly(false);
    setIsOfflinePending(false);
    setError(null);
  };

  return {
    ...ctx,
    isStarted,
    timeLeft,
    isTimeUp,
    answer,
    setAnswer,
    isLoading,
    grade,
    feedback,
    error,
    setError,
    isReadOnly,
    isLoggedIn,
    isOfflinePending,
    fileAttachment,
    setFileAttachment,
    handleStart,
    resetForRetry,
    executeSubmit,
    handleEdit,
  };
}
