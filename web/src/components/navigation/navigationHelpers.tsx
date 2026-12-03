"use client";

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Book, CheckCircle, GraduationCap } from 'lucide-react';

/**
 * Tracks the global reading mode (`dark`, `paper`, `focus`) synchronized
 * with `localStorage` and the `op_reading_mode_changed` window event.
 */
export function useReadingMode(defaultMode: string = 'dark'): [string, React.Dispatch<React.SetStateAction<string>>] {
  const [readingMode, setReadingMode] = useState<string>(defaultMode);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('op_reading_mode') || defaultMode;
      setReadingMode(savedMode);
    }

    const handleGlobalModeChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      setReadingMode(customEvent.detail);
    };
    window.addEventListener('op_reading_mode_changed', handleGlobalModeChange);
    return () => {
      window.removeEventListener('op_reading_mode_changed', handleGlobalModeChange);
    };
  }, [defaultMode]);

  return [readingMode, setReadingMode];
}

/**
 * Sorts language items alphabetically by label while pinning the active language first.
 */
export function sortLanguagesWithActiveFirst<T extends { code: string; label: string }>(
  languages: readonly T[],
  activeLang: string
): T[] {
  const activeUpper = activeLang.toUpperCase();
  const locale = activeLang.toLowerCase();
  return [...languages].sort((a, b) => {
    const aSelected = a.code.toUpperCase() === activeUpper;
    const bSelected = b.code.toUpperCase() === activeUpper;
    if (aSelected) return -1;
    if (bSelected) return 1;
    return a.label.localeCompare(b.label, locale);
  });
}

interface ThemeModeButtonGroupProps {
  readingMode: string;
  onSelect: (modeKey: string) => void;
  labels: { default: string; paper: string; focus: string };
  className?: string;
}

export const ThemeModeButtonGroup: React.FC<ThemeModeButtonGroupProps> = ({
  readingMode,
  onSelect,
  labels,
  className = '',
}) => (
  <div className={`flex items-center gap-2 p-1 bg-slate-900 border border-slate-800 rounded-2xl ${className}`.trim()}>
    {(['Default', 'Paper', 'Focus'] as const).map((mode) => {
      const modeKey = mode === 'Default' ? 'dark' : mode.toLowerCase();
      const active = readingMode === modeKey || (modeKey === 'dark' && readingMode === 'default');
      const modeLabel = mode === 'Default' ? labels.default : mode === 'Paper' ? labels.paper : labels.focus;
      return (
        <button
          key={mode}
          onClick={() => onSelect(modeKey)}
          className={`px-3 py-1.5 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${
            active ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-white hover:bg-slate-800'
          }`}
        >
          {modeLabel}
        </button>
      );
    })}
  </div>
);

interface CourseTypeIconProps {
  isCurriculum?: boolean;
  curriculumTitle?: string;
}

export const CourseTypeIcon: React.FC<CourseTypeIconProps> = ({
  isCurriculum,
  curriculumTitle = 'Complete Curriculum',
}) =>
  isCurriculum ? (
    <div
      className="w-12 h-12 bg-violet-600/10 rounded-2xl flex items-center justify-center text-violet-400 group-hover:scale-110 transition-transform flex-shrink-0"
      title={curriculumTitle}
    >
      <GraduationCap className="w-6 h-6" />
    </div>
  ) : (
    <div className="w-12 h-12 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform flex-shrink-0">
      <Book className="w-6 h-6" />
    </div>
  );

interface EnrollmentSuccessToastProps {
  visible: boolean;
  message: string;
}

export const EnrollmentSuccessToast: React.FC<EnrollmentSuccessToastProps> = ({ visible, message }) => (
  <AnimatePresence>
    {visible && (
      <motion.div
        initial={{ opacity: 0, y: -20, x: '-50%' }}
        animate={{ opacity: 1, y: 0, x: '-50%' }}
        exit={{ opacity: 0, y: -20, x: '-50%' }}
        className="fixed top-24 left-1/2 px-6 py-3.5 rounded-full bg-slate-900/90 border border-emerald-500/30 shadow-2xl flex items-center gap-3 z-[12000] backdrop-blur-xl"
      >
        <CheckCircle className="w-4 h-4 text-emerald-400 animate-pulse" />
        <span className="text-xs font-bold text-slate-100 tracking-wide">{message}</span>
      </motion.div>
    )}
  </AnimatePresence>
);

/**
 * Shared post-enrollment side effects: closes modal, dispatches progress update,
 * aligns active language if needed, and navigates after the confirmation toast.
 */
export function finalizeEnrollmentNavigation(params: {
  courseToOpen: any;
  lang: string;
  setActiveLang: (l: string) => void;
  setSelectedEnrollCourse: (c: any) => void;
  setEnrollmentSuccess: (v: boolean) => void;
  navigateToCourse: (course: any) => void;
}): void {
  const {
    courseToOpen,
    lang,
    setActiveLang,
    setSelectedEnrollCourse,
    setEnrollmentSuccess,
    navigateToCourse,
  } = params;
  setSelectedEnrollCourse(null);
  window.dispatchEvent(new Event('op_progress_updated'));

  if (courseToOpen.languages && courseToOpen.languages.length > 0) {
    const currentLangLower = lang.toLowerCase();
    const supportsCurrentLang = courseToOpen.languages.some(
      (l: string) => l.toLowerCase() === currentLangLower
    );
    if (!supportsCurrentLang) {
      setActiveLang(courseToOpen.languages[0].toUpperCase());
    }
  }

  setTimeout(() => {
    setEnrollmentSuccess(false);
    navigateToCourse(courseToOpen);
  }, 2000);
}
