"use client";

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';

interface PedagogicalCalloutCardProps {
  title?: string;
  children: React.ReactNode;
  labels: Record<string, string>;
  icon: React.ReactNode;
  containerClass: string;
  iconWrapperClass: string;
  labelClass: string;
}

export const PedagogicalCalloutCard: React.FC<PedagogicalCalloutCardProps> = ({
  title,
  children,
  labels,
  icon,
  containerClass,
  iconWrapperClass,
  labelClass,
}) => {
  const { language } = useLanguage();
  const normalizedLang = (language || 'en').toLowerCase().split('-')[0];
  const displayHeaderLabel = labels[normalizedLang] || labels.en;

  return (
    <div className={`my-6 p-5 border-l-4 border border-slate-200 dark:border-slate-800 rounded-r-2xl shadow-sm hover:shadow-md transition-all duration-300 ${containerClass}`}>
      <div className="flex items-center gap-2 mb-2 select-none">
        <div className={`p-1 rounded-lg ${iconWrapperClass}`}>{icon}</div>
        <span className={`text-[11px] font-black uppercase tracking-widest ${labelClass}`}>
          {displayHeaderLabel}
        </span>
      </div>
      {title && (
        <h5 className="text-[13px] font-bold text-slate-900 dark:text-slate-100 mb-1 pl-1">
          {title}
        </h5>
      )}
      <div className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-350 pl-1">
        {children}
      </div>
    </div>
  );
};
