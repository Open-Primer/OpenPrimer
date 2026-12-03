import React from 'react';
import type { Achievement } from '@/lib/db';
import { AchievementFormModal } from './AchievementFormModal';

export interface EditAchievementModalProps {
  selectedAchievement: Achievement | null;
  setSelectedAchievement: (v: Achievement | null) => void;
  badgeError: string | null;
  setBadgeError: (v: string | null) => void;
  editName: string;
  setEditName: (v: string) => void;
  editDesc: string;
  setEditDesc: (v: string) => void;
  editThreshold: string;
  setEditThreshold: (v: string) => void;
  editIcon: string;
  setEditIcon: (v: string) => void;
  editStartDate: string;
  setEditStartDate: (v: string) => void;
  editEndDate: string;
  setEditEndDate: (v: string) => void;
  editCustomBadgeImage: string | null;
  setEditCustomBadgeImage: (v: string | null) => void;
  editionGalleryPage: number;
  setEditionGalleryPage: (v: any) => void;
  isEditionDragging: boolean;
  setIsEditionDragging: (v: boolean) => void;
  isEditGeneratingBadges: boolean;
  editGeneratedBadges: string[];
  handleGenerateBadges: (name: string, desc: string, isEdit?: boolean) => void;
  handleBadgeFileUpload: (file: File, isEdit?: boolean) => void;
  handleUpdateAchievement: () => void;
  setPurgeTarget: (v: Achievement | null) => void;
  getSuggestedBadges: (name: string, desc: string, achievements: any[], currentImg?: string) => any[];
  achievements: Achievement[];
  t: any;
  LUCIDE_ICONS: Record<string, any>;
}

export const EditAchievementModal: React.FC<EditAchievementModalProps> = ({
  selectedAchievement,
  setSelectedAchievement,
  badgeError,
  setBadgeError,
  editName,
  setEditName,
  editDesc,
  setEditDesc,
  editThreshold,
  setEditThreshold,
  editIcon,
  setEditIcon,
  editStartDate,
  setEditStartDate,
  editEndDate,
  setEditEndDate,
  setEditCustomBadgeImage,
  editionGalleryPage,
  setEditionGalleryPage,
  isEditionDragging,
  setIsEditionDragging,
  isEditGeneratingBadges,
  editGeneratedBadges,
  handleUpdateAchievement,
  achievements,
  t,
  LUCIDE_ICONS,
}) => (
  <AchievementFormModal
    isOpen={!!selectedAchievement}
    onClose={() => {
      setSelectedAchievement(null);
      setBadgeError(null);
    }}
    titleLabel="Edit Achievement Badge"
    submitLabel="Update Achievement Badge"
    onSubmit={handleUpdateAchievement}
    excludeAchievementId={selectedAchievement?.id}
    badgeError={badgeError}
    name={editName}
    onNameChange={setEditName}
    description={editDesc}
    onDescriptionChange={setEditDesc}
    threshold={editThreshold}
    onThresholdChange={setEditThreshold}
    startDate={editStartDate}
    onStartDateChange={setEditStartDate}
    endDate={editEndDate}
    onEndDateChange={setEditEndDate}
    icon={editIcon}
    onIconChange={setEditIcon}
    onCustomImageChange={setEditCustomBadgeImage}
    galleryPage={editionGalleryPage}
    setGalleryPage={setEditionGalleryPage}
    isDragging={isEditionDragging}
    setIsDragging={setIsEditionDragging}
    isGeneratingBadges={isEditGeneratingBadges}
    generatedBadges={editGeneratedBadges}
    achievements={achievements}
    t={t}
    LUCIDE_ICONS={LUCIDE_ICONS}
  />
);
