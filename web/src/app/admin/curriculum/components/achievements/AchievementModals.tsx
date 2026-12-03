import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert } from 'lucide-react';
import type { Achievement } from '@/lib/db';
import { LOCALIZED_POPUPS } from '../../strings';
import { AchievementFormModal } from './AchievementFormModal';
import { EditAchievementModal, type EditAchievementModalProps } from './EditAchievementModal';

interface AchievementModalsProps extends EditAchievementModalProps {
  showAddAchievement: boolean;
  setShowAddAchievement: (v: boolean) => void;
  purgeTarget: Achievement | null;
  newAch: any;
  setNewAch: any;
  badgeIcon: string;
  setBadgeIcon: (v: string) => void;
  badgeStartDate: string;
  setBadgeStartDate: (v: string) => void;
  badgeEndDate: string;
  setBadgeEndDate: (v: string) => void;
  customBadgeImage: string | null;
  setCustomBadgeImage: (v: string | null) => void;
  creationGalleryPage: number;
  setCreationGalleryPage: (v: any) => void;
  isCreationDragging: boolean;
  setIsCreationDragging: (v: boolean) => void;
  isGeneratingBadges: boolean;
  generatedBadges: string[];
  handleAddAchievement: () => void;
  handlePurgeAchievement: (target: Achievement) => void;
}

export const AchievementModals: React.FC<AchievementModalsProps> = ({
  showAddAchievement,
  setShowAddAchievement,
  purgeTarget,
  newAch,
  setNewAch,
  badgeIcon,
  setBadgeIcon,
  badgeStartDate,
  setBadgeStartDate,
  badgeEndDate,
  setBadgeEndDate,
  setCustomBadgeImage,
  creationGalleryPage,
  setCreationGalleryPage,
  isCreationDragging,
  setIsCreationDragging,
  isGeneratingBadges,
  generatedBadges,
  handleAddAchievement,
  handlePurgeAchievement,
  ...editProps
}) => {
  const { setPurgeTarget, badgeError, setBadgeError, achievements, t, LUCIDE_ICONS } = editProps;
  const pStrings = (LOCALIZED_POPUPS as any)['EN'] || LOCALIZED_POPUPS.EN;

  return (
    <>
      <AchievementFormModal
        isOpen={showAddAchievement}
        onClose={() => {
          setShowAddAchievement(false);
          setBadgeError(null);
        }}
        titleLabel="Create Achievement Badge"
        submitLabel="Create Achievement Badge"
        onSubmit={handleAddAchievement}
        badgeError={badgeError}
        name={newAch.name}
        onNameChange={(v) => setNewAch({ ...newAch, name: v })}
        description={newAch.description}
        onDescriptionChange={(v) => setNewAch({ ...newAch, description: v })}
        threshold={newAch.threshold}
        onThresholdChange={(v) => setNewAch({ ...newAch, threshold: v })}
        startDate={badgeStartDate}
        onStartDateChange={setBadgeStartDate}
        endDate={badgeEndDate}
        onEndDateChange={setBadgeEndDate}
        icon={badgeIcon}
        onIconChange={setBadgeIcon}
        onCustomImageChange={setCustomBadgeImage}
        galleryPage={creationGalleryPage}
        setGalleryPage={setCreationGalleryPage}
        isDragging={isCreationDragging}
        setIsDragging={setIsCreationDragging}
        isGeneratingBadges={isGeneratingBadges}
        generatedBadges={generatedBadges}
        achievements={achievements}
        t={t}
        LUCIDE_ICONS={LUCIDE_ICONS}
      />

      <EditAchievementModal {...editProps} />

      <AnimatePresence>
        {purgeTarget && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPurgeTarget(null)}
              className="fixed inset-0 bg-slate-950/90 backdrop-blur-md cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-md bg-slate-900 border border-red-500/30 rounded-[40px] shadow-2xl overflow-hidden cursor-default"
            >
              <div className="p-8 border-b border-slate-800 bg-red-955/20 flex items-center gap-3">
                <ShieldAlert className="w-6 h-6 text-red-500 animate-pulse" />
                <h3 className="text-lg font-black text-red-400 uppercase tracking-widest">
                  {pStrings.purge_badge_title}
                </h3>
              </div>
              <div className="p-10 space-y-6">
                <p className="text-xs text-slate-400 leading-relaxed text-center">
                  {pStrings.purge_badge_desc.replace('{title}', purgeTarget.name)}
                </p>

                <div className="flex gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setPurgeTarget(null)}
                    className="flex-1 py-4 border border-slate-800 text-slate-500 font-black uppercase text-[10px] rounded-xl hover:bg-slate-900"
                  >
                    {pStrings.purge_badge_cancel_btn}
                  </button>
                  <button
                    type="button"
                    onClick={() => purgeTarget && handlePurgeAchievement(purgeTarget)}
                    className="flex-1 py-4 text-white font-black uppercase text-[10px] rounded-xl transition-all bg-red-600 hover:bg-red-500 shadow-lg shadow-red-600/10"
                  >
                    {pStrings.purge_badge_confirm_btn}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
