"use client";

import React from 'react';
import { Mic } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { EvaluationContainer } from './evaluation/EvaluationContainer';
import { useEvaluationRunner, useEvaluationRecorder } from './evaluation/useEvaluationSession';
import { OralWorkspace } from './oral/OralWorkspace';

export { formatGradingSystem } from './evaluation/grading';
export { getEvaluationStrings } from './evaluation/strings';
export { EvaluationCover } from './evaluation/EvaluationCover';
export { EvaluationResults } from './evaluation/EvaluationResults';
export { OralWorkspace } from './oral/OralWorkspace';

interface OralEvaluationProps {
  prompt: string;
  gradingSystem?: '0/10' | '0/20' | 'A-F' | 'pass-fail';
  subject?: string;
  durationLimit?: number;
  isFinal?: boolean;
  calculatorAllowed?: boolean;
  externalDocumentsAllowed?: boolean;
  webBrowsingAllowed?: boolean;
  aiTutorAssistanceAllowed?: boolean;
}

export const OralEvaluation: React.FC<OralEvaluationProps> = ({
  prompt,
  gradingSystem = '0/20',
  subject,
  durationLimit,
  isFinal = false,
  calculatorAllowed = false,
  externalDocumentsAllowed = false,
  webBrowsingAllowed = false,
  aiTutorAssistanceAllowed = false,
}) => {
  const { language } = useLanguage();
  const audioSetterRef = React.useRef<(url: string | null) => void>(() => {});

  const runner = useEvaluationRunner({
    storagePrefix: 'op_oral',
    prompt,
    gradingSystem,
    subject,
    language,
    durationLimit,
    mode: 'oral',
    onHydrateExtra: (parsed) => {
      if (parsed.fileAttachment?.base64) {
        audioSetterRef.current(parsed.fileAttachment.base64);
      }
    },
  });

  const recorder = useEvaluationRecorder({
    filePrefix: 'oral-exam',
    micAccessError: runner.es.micAccessError,
    speechLang: runner.es.speechLang,
    enableSpeechRecognition: true,
    onTranscript: runner.setAnswer,
    onAttachmentReady: runner.setFileAttachment,
    onError: runner.setError,
  });
  audioSetterRef.current = recorder.setAudioUrl;

  const handleSubmit = async () => {
    if (!recorder.audioUrl && runner.answer.trim().length < 5) {
      runner.setError(runner.es.recordOralRequired);
      return;
    }
    await runner.executeSubmit('audio', 'Oral Response Audio Track');
  };

  return (
    <EvaluationContainer
      runner={runner}
      isFinal={isFinal}
      isOral={true}
      icon={<Mic className="w-5 h-5 text-violet-400" />}
      submissionTypeLabel={runner.es.tabOral}
      calculatorAllowed={calculatorAllowed}
      externalDocumentsAllowed={externalDocumentsAllowed}
      webBrowsingAllowed={webBrowsingAllowed}
      aiTutorAssistanceAllowed={aiTutorAssistanceAllowed}
      prompt={prompt}
      subject={subject}
      gradingSystem={gradingSystem}
      language={language}
      onRetry={() =>
        runner.resetForRetry(() => {
          runner.setAnswer('');
          recorder.setAudioUrl(null);
          runner.setFileAttachment(null);
        })
      }
      onSubmit={handleSubmit}
    >
      <OralWorkspace
        isRecording={recorder.isRecording}
        recordingSeconds={recorder.recordingSeconds}
        audioUrl={recorder.audioUrl}
        startRecording={recorder.startRecording}
        stopRecording={recorder.stopRecording}
        answer={runner.answer}
        setAnswer={runner.setAnswer}
        isLoading={runner.isLoading}
        isReadOnly={runner.isReadOnly}
        isTimeUp={runner.isTimeUp}
        error={runner.error}
        onSubmit={handleSubmit}
        actualDurationLimit={runner.actualDurationLimit}
        t={runner.t}
        lang={language}
      />
    </EvaluationContainer>
  );
};

export default OralEvaluation;
