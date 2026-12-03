"use client";

import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { PedagogicalCalloutCard } from './elements/PedagogicalCalloutCard';

const LABELS: Record<string, string> = {
  fr: 'Débat Scientifique',
  en: 'Scientific Debate',
  es: 'Debate Científico',
  de: 'Wissenschaftliche Debatte',
  zh: '科学辩论',
};

export const ScientificDebate = ({ title, children }: { title?: string; children: React.ReactNode }) => (
  <PedagogicalCalloutCard
    title={title}
    labels={LABELS}
    icon={<ArrowLeftRight className="w-4 h-4" />}
    containerClass="bg-rose-500/5 dark:bg-rose-500/[0.03] border-l-rose-500"
    iconWrapperClass="bg-rose-500/10 text-rose-500"
    labelClass="text-rose-600 dark:text-rose-400"
  >
    {children}
  </PedagogicalCalloutCard>
);
