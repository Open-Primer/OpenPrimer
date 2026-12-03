"use client";

import React from 'react';
import * as Icons from 'lucide-react';
import { Bookmark } from 'lucide-react';

interface ModuleCardQuickActionsProps {
  course: any;
  courseDetails: any;
  courseSheetLabel: string;
  isBookmarked: boolean;
  bookmarkTitle: string;
  onOpenCourseSheet: (target: any) => void;
  onToggleBookmark: (courseId: any, e: React.MouseEvent) => void;
}

export const ModuleCardQuickActions: React.FC<ModuleCardQuickActionsProps> = ({
  course,
  courseDetails,
  courseSheetLabel,
  isBookmarked,
  bookmarkTitle,
  onOpenCourseSheet,
  onToggleBookmark,
}) => (
  <>
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onOpenCourseSheet(courseDetails || course);
      }}
      title={courseSheetLabel}
      className="px-3 py-1.5 bg-slate-950/40 border border-slate-800 hover:border-slate-700 text-blue-400 hover:text-blue-300 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider"
    >
      <Icons.BookOpen className="w-3.5 h-3.5" />
      {courseSheetLabel}
    </button>

    <button
      type="button"
      onClick={(e) => onToggleBookmark(course.id, e)}
      aria-pressed={isBookmarked}
      title={bookmarkTitle}
      className={`p-2 border rounded-xl transition-all cursor-pointer flex items-center justify-center ${
        isBookmarked
          ? 'text-blue-400 bg-blue-400/10 border-blue-500/20'
          : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
      }`}
    >
      <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
    </button>
  </>
);

interface ModuleCardWrapperProps {
  isCurriculum: boolean;
  targetCourse: any;
  onSelectCurriculum: (target: any) => void;
  onOpenCourse: (target: any) => void;
  children: React.ReactNode;
}

export const ModuleCardWrapper: React.FC<ModuleCardWrapperProps> = ({
  isCurriculum,
  targetCourse,
  onSelectCurriculum,
  onOpenCourse,
  children,
}) => {
  if (isCurriculum) {
    return (
      <div onClick={() => onSelectCurriculum(targetCourse)} className="group cursor-pointer">
        {children}
      </div>
    );
  }
  return (
    <div onClick={() => onOpenCourse(targetCourse)} className="group cursor-pointer">
      {children}
    </div>
  );
};
