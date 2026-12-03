"use client";

import React, { useState } from 'react';
import { PenTool } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { EvaluationContainer } from './evaluation/EvaluationContainer';
import { useEvaluationRunner, useEvaluationRecorder } from './evaluation/useEvaluationSession';
import { EssayWorkspace } from './essay/EssayWorkspace';

export { formatGradingSystem } from './evaluation/grading';
export { getEvaluationStrings } from './evaluation/strings';
export { EvaluationCover } from './evaluation/EvaluationCover';
export { EvaluationResults } from './evaluation/EvaluationResults';
export { EssayWorkspace } from './essay/EssayWorkspace';

interface EssayEvaluationProps {
  prompt: string;
  gradingSystem?: '0/10' | '0/20' | 'A-F' | 'pass-fail';
  subject?: string;
  durationLimit?: number;
  isFinal?: boolean;
  calculatorAllowed?: boolean;
  externalDocumentsAllowed?: boolean;
  webBrowsingAllowed?: boolean;
  aiTutorAssistanceAllowed?: boolean;
  defaultTab?: 'text' | 'file' | 'audio';
}

export const EssayEvaluation: React.FC<EssayEvaluationProps> = ({
  prompt,
  gradingSystem = '0/20',
  subject,
  durationLimit,
  isFinal = false,
  calculatorAllowed = false,
  externalDocumentsAllowed = false,
  webBrowsingAllowed = false,
  aiTutorAssistanceAllowed = false,
  defaultTab,
}) => {
  const { language } = useLanguage();
  const [submissionType, setSubmissionType] = useState<'text' | 'file' | 'audio'>(defaultTab || 'text');
  const [filePreview, setFilePreview] = useState<string | null>(null);

  const runner = useEvaluationRunner({
    storagePrefix: 'op_essay',
    prompt,
    gradingSystem,
    subject,
    language,
    durationLimit,
    mode: 'essay',
    onHydrateExtra: (parsed) => {
      if (parsed.submissionType) setSubmissionType(parsed.submissionType);
      if (parsed.fileAttachment?.type?.startsWith('image/')) {
        setFilePreview(parsed.fileAttachment.base64);
      }
    },
  });

  const recorder = useEvaluationRecorder({
    filePrefix: 'oral-response',
    micAccessError: runner.es.micAccessError,
    onAttachmentReady: runner.setFileAttachment,
    onError: runner.setError,
  });

  const handleSubmit = async () => {
    if (submissionType === 'text' && runner.answer.trim().length < 10) {
      runner.setError(runner.es.minCharsRequired);
      return;
    }
    if (submissionType === 'file' && !runner.fileAttachment) {
      runner.setError(runner.es.fileRequired);
      return;
    }
    if (submissionType === 'audio' && !runner.fileAttachment && !recorder.audioUrl) {
      runner.setError(runner.es.recordOralRequired);
      return;
    }
    await runner.executeSubmit(submissionType);
  };

  return (
    <EvaluationContainer
      runner={runner}
      isFinal={isFinal}
      isOral={false}
      icon={<PenTool className="w-5 h-5 text-violet-400" />}
      submissionTypeLabel={
        submissionType === 'text'
          ? runner.es.tabWrite
          : submissionType === 'file'
          ? runner.es.tabUpload
          : runner.es.tabOral
      }
      calculatorAllowed={calculatorAllowed}
      externalDocumentsAllowed={externalDocumentsAllowed}
      webBrowsingAllowed={webBrowsingAllowed}
      aiTutorAssistanceAllowed={aiTutorAssistanceAllowed}
      prompt={prompt}
      subject={subject}
      gradingSystem={gradingSystem}
      language={language}
      onRetry={() => runner.resetForRetry()}
      onSubmit={handleSubmit}
    >
      <EssayWorkspace
        submissionType={submissionType}
        setSubmissionType={setSubmissionType}
        answer={runner.answer}
        setAnswer={runner.setAnswer}
        fileAttachment={runner.fileAttachment}
        setFileAttachment={runner.setFileAttachment}
        filePreview={filePreview}
        setFilePreview={setFilePreview}
        isRecording={recorder.isRecording}
        recordingSeconds={recorder.recordingSeconds}
        audioUrl={recorder.audioUrl}
        startRecording={recorder.startRecording}
        stopRecording={recorder.stopRecording}
        isLoading={runner.isLoading}
        isReadOnly={runner.isReadOnly}
        isTimeUp={runner.isTimeUp}
        error={runner.error}
        setError={runner.setError}
        onSubmit={handleSubmit}
        durationLimit={durationLimit}
        t={runner.t}
        lang={language}
      />
    </EvaluationContainer>
  );
};

export default EssayEvaluation;
