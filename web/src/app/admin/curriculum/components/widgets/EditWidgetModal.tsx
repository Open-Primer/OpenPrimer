import { WidgetFormFields, WidgetModalShell } from './WidgetFormFields';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Edit, Info, ChevronDown, Check, ShieldAlert, Loader2 } from 'lucide-react';
import { ACADEMIC_LEVELS, getDisciplineLabel } from '../../strings';

interface EditWidgetModalProps {
  isEditModalOpen: boolean;
  setIsEditModalOpen: (v: boolean) => void;
  selectedWidget: any;
  editNameFR: string;
  setEditNameFR: (v: string) => void;
  editNameEN: string;
  setEditNameEN: (v: string) => void;
  editLevelFR: string;
  setEditLevelFR: (v: string) => void;
  editLevelEN: string;
  setEditLevelEN: (v: string) => void;
  editDescFR: string;
  setEditDescFR: (v: string) => void;
  editDescEN: string;
  setEditDescEN: (v: string) => void;
  editDisciplines: string[];
  setEditDisciplines: (v: string[]) => void;
  isEditLevelDropdownOpen: boolean;
  setIsEditLevelDropdownOpen: (v: boolean) => void;
  isEditSubjectDropdownOpen: boolean;
  setIsEditSubjectDropdownOpen: (v: boolean) => void;
  toggleAcademicLevel: (val: string, state: 'edit' | 'new') => void;
  toggleDiscipline: (disc: string, state: 'edit' | 'new') => void;
  getDisciplinesSummary: (selected: string[]) => string;
  handleSaveParameters: () => void;
  isSavingMetadata: boolean;
  isEditFormInvalid: boolean;
  isFrancophoneLocale: boolean;
  lang: string;
  tr: (key: string) => string;
  DISCIPLINES_LIST: string[];
}

export const EditWidgetModal: React.FC<EditWidgetModalProps> = ({
  isEditModalOpen,
  setIsEditModalOpen,
  selectedWidget,
  editNameFR,
  setEditNameFR,
  editNameEN,
  setEditNameEN,
  editLevelFR,
  setEditLevelFR,
  editLevelEN,
  setEditLevelEN,
  editDescFR,
  setEditDescFR,
  editDescEN,
  setEditDescEN,
  editDisciplines,
  setEditDisciplines,
  isEditLevelDropdownOpen,
  setIsEditLevelDropdownOpen,
  isEditSubjectDropdownOpen,
  setIsEditSubjectDropdownOpen,
  toggleAcademicLevel,
  toggleDiscipline,
  getDisciplinesSummary,
  handleSaveParameters,
  isSavingMetadata,
  isEditFormInvalid,
  isFrancophoneLocale,
  lang,
  tr,
  DISCIPLINES_LIST
}) => {
  return (
    <WidgetModalShell isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)}>

              <div className="space-y-1 shrink-0 border-b border-slate-800 pb-4 pr-12">
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Edit className="w-5 h-5 text-teal-400" />
                  {tr("Edit parameters: {id}").replace(/[:：]\s*\{id\}/, "").trim()}
                </h3>
                <p className="text-[10px] text-slate-450">
                  {tr("Modify pedagogical metrics displayed to content authors within curriculum schedules.")}
                </p>
              </div>

              <div className="flex-grow overflow-y-auto py-6 pr-2 pb-24 scrollbar-thin space-y-6">
                <WidgetFormFields
                  mode="edit"
                  isFrancophoneLocale={isFrancophoneLocale}
                  lang={lang}
                  tr={tr}
                  name={isFrancophoneLocale ? editNameFR : editNameEN}
                  onNameChange={isFrancophoneLocale ? setEditNameFR : setEditNameEN}
                  level={isFrancophoneLocale ? editLevelFR : editLevelEN}
                  desc={isFrancophoneLocale ? editDescFR : editDescEN}
                  onDescChange={isFrancophoneLocale ? setEditDescFR : setEditDescEN}
                  disciplines={editDisciplines}
                  isLevelDropdownOpen={isEditLevelDropdownOpen}
                  setIsLevelDropdownOpen={setIsEditLevelDropdownOpen}
                  isSubjectDropdownOpen={isEditSubjectDropdownOpen}
                  setIsSubjectDropdownOpen={setIsEditSubjectDropdownOpen}
                  toggleAcademicLevel={toggleAcademicLevel}
                  toggleDiscipline={toggleDiscipline}
                  getDisciplinesSummary={getDisciplinesSummary}
                  getDisciplineLabel={getDisciplineLabel}
                  ACADEMIC_LEVELS={ACADEMIC_LEVELS}
                  DISCIPLINES_LIST={DISCIPLINES_LIST}
                  showNamingInfo={true}
                  accentColor="teal"
                />
              </div> {/* Closes <div className="flex-grow overflow-y-auto..."> */}

              {/* Edit Modal Footer Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-950 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {tr("Cancel")}
                </button>
                <button
                  type="button"
                  onClick={handleSaveParameters}
                  disabled={isSavingMetadata || isEditFormInvalid}
                  className="px-5 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-600 text-slate-950 hover:scale-[1.01] rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-teal-500/10 disabled:opacity-40 disabled:scale-100"
                >
                  {isSavingMetadata ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-950" />
                  ) : (
                    <Check className="w-3.5 h-3.5 text-slate-950 stroke-[3]" />
                  )}
                  {tr("Save Changes")}
                </button>
              </div>

            </WidgetModalShell>
  );
};
