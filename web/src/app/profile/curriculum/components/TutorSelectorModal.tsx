import React from 'react';
import { TutorSelectorModal as SharedTutorSelectorModal } from '@/components/tutor/overlay/TutorPanelsAndModals';

interface TutorSelectorModalProps {
  showTutorModal: boolean;
  setShowTutorModal: (show: boolean) => void;
  tutors: any[];
  activeTutorId: string;
  handleSelectTutor: (id: string) => Promise<void>;
  t: any;
  lang?: string;
}

export const TutorSelectorModal: React.FC<TutorSelectorModalProps> = ({
  showTutorModal,
  setShowTutorModal,
  tutors,
  activeTutorId,
  handleSelectTutor,
  t,
  lang = 'EN',
}) => (
  <SharedTutorSelectorModal
    showTutorModal={showTutorModal}
    setShowTutorModal={setShowTutorModal}
    personalities={tutors}
    persona={activeTutorId}
    handleSelectTutor={handleSelectTutor}
    lang={lang}
    t={t}
  />
);
