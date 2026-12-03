import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Info, X } from 'lucide-react';

export interface WidgetModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export const WidgetModalShell: React.FC<WidgetModalShellProps> = ({ isOpen, onClose, children }) => (
  <AnimatePresence>
    {isOpen && (
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 cursor-pointer"
      >
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl rounded-[35px] max-w-2xl w-full p-8 shadow-2xl relative flex flex-col max-h-[90vh] overflow-hidden cursor-default"
        >
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-slate-950 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors cursor-pointer z-10"
          >
            <X className="w-4 h-4" />
          </button>
          {children}
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

export interface WidgetFormFieldsProps {
  mode: 'new' | 'edit';
  isFrancophoneLocale: boolean;
  lang: string;
  tr: (k: string) => string;
  name: string;
  onNameChange: (v: string) => void;
  level: string;
  desc: string;
  onDescChange: (v: string) => void;
  disciplines: string[];
  isLevelDropdownOpen: boolean;
  setIsLevelDropdownOpen: (v: boolean) => void;
  isSubjectDropdownOpen: boolean;
  setIsSubjectDropdownOpen: (v: boolean) => void;
  toggleAcademicLevel: (val: string, mode: 'new' | 'edit') => void;
  toggleDiscipline: (disc: string, mode: 'new' | 'edit') => void;
  getDisciplinesSummary: (discs: string[]) => string;
  getDisciplineLabel: (disc: string, lang: string) => string;
  ACADEMIC_LEVELS: readonly { readonly value: string; readonly FR: string; readonly EN: string }[];
  DISCIPLINES_LIST: readonly string[];
  namingCollisionError?: string | null;
  showNamingInfo?: boolean;
  accentColor?: 'teal' | 'violet';
}

export const WidgetFormFields: React.FC<WidgetFormFieldsProps> = ({
  mode,
  isFrancophoneLocale,
  lang,
  tr,
  name,
  onNameChange,
  level,
  desc,
  onDescChange,
  disciplines,
  isLevelDropdownOpen,
  setIsLevelDropdownOpen,
  isSubjectDropdownOpen,
  setIsSubjectDropdownOpen,
  toggleAcademicLevel,
  toggleDiscipline,
  getDisciplinesSummary,
  getDisciplineLabel,
  ACADEMIC_LEVELS,
  DISCIPLINES_LIST,
  namingCollisionError,
  showNamingInfo = false,
  accentColor = 'teal',
}) => {
  const isTeal = accentColor === 'teal';
  const activeLvlClass = isTeal
    ? 'bg-teal-500/10 text-teal-400 font-bold'
    : 'bg-violet-500/10 text-violet-400 font-bold';
  const activeIconClass = isTeal ? 'text-teal-400' : 'text-violet-400';
  const activeDiscClass = isTeal
    ? 'bg-teal-500 border-teal-400 text-slate-950'
    : 'bg-violet-500 border-violet-400 text-white';
  const activeDiscIconClass = isTeal ? 'text-slate-950' : 'text-white';
  const nameInvalid = showNamingInfo && (name.trim().length < 3 || name.trim().length > 50 || Boolean(namingCollisionError));

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="space-y-1.5">
        <label className="text-[10px] font-black uppercase text-slate-500">{tr('Name')}</label>
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder={isFrancophoneLocale ? 'Ex: Laboratoire Optique Lumineuse' : 'Ex: Light Optics Simulator'}
          className={`w-full bg-slate-950 border rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500 ${
            nameInvalid ? 'border-rose-500/50 focus:border-rose-500' : 'border-slate-800'
          }`}
        />
        {showNamingInfo && (
          <div className="mt-1.5 p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl flex items-start gap-2">
            <Info className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-[9px] text-slate-450 leading-relaxed font-medium">
              {tr('Display name must be between 3 and 50 characters. It will automatically compile the technical component PascalCase ID.')}
            </p>
          </div>
        )}
        {namingCollisionError && (
          <p className="text-[9px] font-semibold text-rose-400 mt-1 flex items-center gap-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500" />
            {namingCollisionError}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-black uppercase text-slate-500">{tr('Academic Level')}</label>
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsLevelDropdownOpen(!isLevelDropdownOpen);
              setIsSubjectDropdownOpen(false);
            }}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-teal-550 flex items-center justify-between cursor-pointer"
          >
            <span className={!level ? 'text-slate-600' : ''}>
              {level || tr('Select academic levels...')}
            </span>
            <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isLevelDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isLevelDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="absolute z-10 mt-1.5 w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 shadow-xl space-y-1.5 max-h-48 overflow-y-auto scrollbar-thin"
              >
                {ACADEMIC_LEVELS.map((lvl) => {
                  const lbl = isFrancophoneLocale ? lvl.FR : lvl.EN;
                  const isChecked = level
                    .toLowerCase()
                    .split(' / ')
                    .map((s) => s.trim())
                    .includes(lbl.toLowerCase());
                  return (
                    <button
                      key={lvl.value}
                      type="button"
                      onClick={() => toggleAcademicLevel(lvl.value, mode)}
                      className={`w-full px-3 py-2 rounded-lg text-left text-xs transition-colors flex items-center justify-between cursor-pointer ${
                        isChecked ? activeLvlClass : 'text-slate-400 hover:bg-slate-900/60 hover:text-white'
                      }`}
                    >
                      <span>{lbl}</span>
                      {isChecked && <Check className={`w-3.5 h-3.5 ${activeIconClass}`} />}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-black uppercase text-slate-500">{tr('Description')}</label>
        <textarea
          rows={2}
          value={desc}
          onChange={(e) => onDescChange(e.target.value)}
          placeholder={
            isFrancophoneLocale
              ? 'Ex: Simulation physique de la réfraction de la lumière à travers des prismes.'
              : 'Ex: Physics simulation of light refraction through interactive glass prisms.'
          }
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-teal-555 resize-none"
        />
      </div>

      <div className="space-y-2">
        <label className="text-[10px] font-black uppercase text-slate-500">{tr('Target Subject Fields')}</label>
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsSubjectDropdownOpen(!isSubjectDropdownOpen);
              setIsLevelDropdownOpen(false);
            }}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-teal-550 flex items-center justify-between cursor-pointer"
          >
            <span className={disciplines.length === 0 ? 'text-slate-600' : ''}>
              {getDisciplinesSummary(disciplines)}
            </span>
            <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isSubjectDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isSubjectDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="absolute z-10 mt-1.5 w-full bg-slate-950 border border-slate-800 rounded-xl p-3 shadow-xl space-y-2 max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800"
              >
                <div className="grid grid-cols-2 gap-1.5">
                  {DISCIPLINES_LIST.map((disc) => {
                    const isChecked = disciplines.includes(disc);
                    return (
                      <button
                        key={disc}
                        type="button"
                        onClick={() => toggleDiscipline(disc, mode)}
                        className={`px-2.5 py-2 border rounded-lg text-[9px] font-black uppercase tracking-wider transition-colors text-left flex items-center justify-between cursor-pointer ${
                          isChecked
                            ? activeDiscClass
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-750 hover:text-white'
                        }`}
                      >
                        <span className="truncate mr-1">{getDisciplineLabel(disc, lang)}</span>
                        {isChecked && <Check className={`w-3 h-3 shrink-0 ${activeDiscIconClass}`} />}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
