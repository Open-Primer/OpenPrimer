import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Award, Sparkles, Upload } from 'lucide-react';
import { BADGE_LIBRARY, type Achievement, type StyledBadgeImage } from '@/lib/db';
import { resolveBadgeIconToBase64Sync, resizeAndStandardizeImage } from './badgeImageHelpers';

export interface AchievementFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  titleLabel: string;
  submitLabel: string;
  onSubmit: () => void;
  excludeAchievementId?: string | number;
  badgeError: string | null;
  name: string;
  onNameChange: (v: string) => void;
  description: string;
  onDescriptionChange: (v: string) => void;
  threshold: string;
  onThresholdChange: (v: string) => void;
  startDate: string;
  onStartDateChange: (v: string) => void;
  endDate: string;
  onEndDateChange: (v: string) => void;
  icon: string;
  onIconChange: (v: string) => void;
  onCustomImageChange: (v: string | null) => void;
  galleryPage: number;
  setGalleryPage: (v: any) => void;
  isDragging: boolean;
  setIsDragging: (v: boolean) => void;
  isGeneratingBadges: boolean;
  generatedBadges: string[];
  achievements: Achievement[];
  t: (k: string) => string;
  LUCIDE_ICONS: Record<string, any>;
}

export const AchievementFormModal: React.FC<AchievementFormModalProps> = ({
  isOpen,
  onClose,
  titleLabel,
  submitLabel,
  onSubmit,
  excludeAchievementId,
  badgeError,
  name,
  onNameChange,
  description,
  onDescriptionChange,
  threshold,
  onThresholdChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  icon,
  onIconChange,
  onCustomImageChange,
  galleryPage,
  setGalleryPage,
  isDragging,
  setIsDragging,
  isGeneratingBadges,
  generatedBadges,
  achievements,
  t,
  LUCIDE_ICONS,
}) => {
  const handleImageFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = async () => {
      const resized = await resizeAndStandardizeImage(reader.result as string);
      onCustomImageChange(resized);
      onIconChange(resized);
    };
    reader.readAsDataURL(file);
  };

  const usedActiveIcons = achievements
    .filter((a) => a.status === 'active' && (!excludeAchievementId || a.id !== excludeAchievementId))
    .map((a) => a.icon);
  const availableLibraryBadges = BADGE_LIBRARY.filter((img) => !usedActiveIcons.includes(img.id));
  const totalPages = Math.ceil((availableLibraryBadges.length + 1) / 9) || 1;
  const curPage = Math.min(galleryPage, totalPages) || 1;
  const showUpload = curPage === 1;
  const currentPageBadges: StyledBadgeImage[] = showUpload
    ? availableLibraryBadges.slice(0, 8)
    : availableLibraryBadges.slice((curPage - 1) * 9 - 1, (curPage - 1) * 9 + 8);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-8 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md cursor-pointer"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative z-10 w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-[40px] shadow-2xl overflow-hidden my-8 cursor-default max-h-[90vh] flex flex-col"
          >
            <div className="p-8 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
                <Award className="w-6 h-6 text-violet-500" /> {t(titleLabel)}
              </h3>
              <button type="button" onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-10 space-y-6 overflow-y-auto custom-scrollbar flex-1 pr-4">
              {badgeError && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold rounded-2xl">
                  {badgeError}
                </div>
              )}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">
                      {t('Achievement Name')} <span className="text-red-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => onNameChange(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-white focus:outline-none focus:border-violet-500/50"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">
                      {t('Description')} <span className="text-red-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      value={description}
                      onChange={(e) => onDescriptionChange(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm focus:outline-none focus:border-violet-500/50 text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">
                      {t('Trigger Parameter')} <span className="text-red-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      value={threshold}
                      onChange={(e) => onThresholdChange(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm focus:outline-none focus:border-violet-500/50 text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">
                        {t('Start Date (Optional)')}
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => onStartDateChange(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs focus:outline-none focus:border-violet-500/50 text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">
                        {t('End Date (Optional)')}
                      </label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => onEndDateChange(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs focus:outline-none focus:border-violet-500/50 text-white"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onSubmit}
                    className="w-full bg-violet-600 hover:bg-violet-500 text-white font-black uppercase tracking-widest text-[10px] py-5 rounded-2xl transition-all shadow-xl shadow-violet-600/10"
                  >
                    {t(submitLabel)}
                  </button>
                </div>

                <div className="space-y-4">
                  {((name && description) || isGeneratingBadges) && (
                    <div className="p-6 bg-violet-955/20 border border-violet-500/20 rounded-3xl space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-violet-400 flex items-center gap-1.5 font-mono">
                          <Sparkles className="w-3.5 h-3.5 text-violet-400 animate-pulse" />
                          {t('AI Generated Badge Designs')}
                        </span>
                        {isGeneratingBadges && (
                          <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest animate-pulse font-mono">
                            {t('Generating...')}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        {generatedBadges.map((url, idx) => {
                          const isSelected = icon === url;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => onIconChange(url)}
                              className={`p-3 bg-slate-950/60 border rounded-2xl flex flex-col items-center justify-center gap-2.5 transition-all hover:scale-105 ${isSelected ? 'border-violet-500 shadow-lg shadow-violet-500/10 bg-slate-900' : 'border-slate-800 hover:border-slate-800'}`}
                            >
                              <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center relative">
                                <img src={url} alt={`AI Option ${idx + 1}`} className="w-full h-full object-contain p-1" />
                              </div>
                              <span className="text-[8px] font-black text-slate-400 uppercase tracking-wider font-mono">
                                {t('Badge Option')} {idx + 1}
                              </span>
                            </button>
                          );
                        })}
                        {!isGeneratingBadges && generatedBadges.length === 0 && (
                          <div className="col-span-3 text-center py-4 text-[9px] font-black uppercase tracking-widest text-slate-600 font-mono">
                            {t('Type a Name & Description to trigger generator')}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between ml-4">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                      {t('Badge Library Catalog')}
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={galleryPage === 1}
                        onClick={() => setGalleryPage((p: number) => Math.max(1, p - 1))}
                        className="px-2.5 py-1 bg-slate-950 border border-slate-800 hover:border-slate-800 text-[10px] font-mono text-slate-400 rounded-lg hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        {t('◀ Prev (gallery)')}
                      </button>
                      <span className="text-[10px] font-mono text-slate-400 font-bold">
                        {galleryPage} / {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={galleryPage === totalPages}
                        onClick={() => setGalleryPage((p: number) => Math.min(totalPages, p + 1))}
                        className="px-2.5 py-1 bg-slate-950 border border-slate-800 hover:border-slate-800 text-[10px] font-mono text-slate-400 rounded-lg hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        {t('Next (gallery) →')}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    {showUpload && (
                      <div
                        className={`p-4 border border-dashed rounded-3xl flex flex-col items-center justify-center gap-2.5 transition-all hover:scale-105 group relative overflow-hidden cursor-pointer ${isDragging ? 'border-violet-500 shadow-lg shadow-violet-500/20 bg-slate-900 scale-105' : 'bg-slate-950/60 border-violet-500/40 hover:border-violet-500'}`}
                      >
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) handleImageFile(e.target.files[0]);
                          }}
                          onDragEnter={() => setIsDragging(true)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                          }}
                          onDragLeave={() => setIsDragging(false)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div className="w-10 h-10 rounded-full bg-violet-650/10 text-violet-400 flex items-center justify-center shadow-md group-hover:bg-violet-600 group-hover:text-white transition-all">
                          <Upload className="w-5 h-5" />
                        </div>
                        <span className="text-[9px] font-black text-violet-400 tracking-wider uppercase group-hover:text-white transition-colors">
                          {isDragging ? t('Drop here!') : t('Upload / Drag & Drop')}
                        </span>
                      </div>
                    )}

                    {currentPageBadges.map((img) => {
                      const IconComp = LUCIDE_ICONS[img.iconName] || Award;
                      const isSelected = icon === img.id || icon === resolveBadgeIconToBase64Sync(img.id);
                      return (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => onIconChange(img.id)}
                          className={`p-4 bg-slate-950/60 border rounded-3xl flex flex-col items-center gap-3 transition-all hover:scale-105 library-badge-btn ${isSelected ? 'border-violet-500 shadow-lg shadow-violet-500/10 bg-slate-900' : 'border-slate-800 hover:border-slate-800'}`}
                        >
                          <div
                            className={`w-12 h-12 rounded-full bg-gradient-to-br ${img.gradient} text-white flex items-center justify-center shadow-md`}
                          >
                            <IconComp className="w-6 h-6" />
                          </div>
                          <span className="text-[10px] font-black text-slate-300 tracking-wider uppercase truncate max-w-[80px] text-center">
                            {t(img.iconName.toUpperCase())}
                          </span>
                          <span className="text-[8px] font-semibold text-slate-500 truncate max-w-[80px] text-center">
                            {t(img.colorName)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
