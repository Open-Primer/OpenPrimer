"use client";

import React from 'react';
import { HelpCircle } from 'lucide-react';
import { PedagogicalCalloutCard } from './elements/PedagogicalCalloutCard';

const LABELS: Record<string, string> = {
  fr: 'Question Ouverte',
  en: 'Open Question',
  es: 'Pregunta Abierta',
  de: 'Offene Frage',
  zh: '开放式问题',
};

export const OpenQuestion = ({ title, children }: { title?: string; children: React.ReactNode }) => (
  <PedagogicalCalloutCard
    title={title}
    labels={LABELS}
    icon={<HelpCircle className="w-4 h-4" />}
    containerClass="bg-indigo-500/5 dark:bg-indigo-500/[0.03] border-l-indigo-500"
    iconWrapperClass="bg-indigo-500/10 text-indigo-500"
    labelClass="text-indigo-600 dark:text-indigo-400"
  >
    {children}
  </PedagogicalCalloutCard>
);
