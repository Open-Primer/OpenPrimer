"use client";

import React from 'react';
import { Lightbulb } from 'lucide-react';
import { PedagogicalCalloutCard } from './elements/PedagogicalCalloutCard';

const LABELS: Record<string, string> = {
  fr: 'Idée Brillante',
  en: 'Brilliant Idea',
  es: 'Idea Brillante',
  de: 'Brillante Idee',
  zh: '妙想',
};

export const BrilliantIdea = ({ title, children }: { title?: string; children: React.ReactNode }) => (
  <PedagogicalCalloutCard
    title={title}
    labels={LABELS}
    icon={<Lightbulb className="w-4 h-4" />}
    containerClass="bg-amber-500/5 dark:bg-amber-500/[0.03] border-l-amber-500"
    iconWrapperClass="bg-amber-500/10 text-amber-500"
    labelClass="text-amber-600 dark:text-amber-400"
  >
    {children}
  </PedagogicalCalloutCard>
);

export const IdeeBrillante = BrilliantIdea;
