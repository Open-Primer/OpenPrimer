import { WidgetFormFields, WidgetModalShell } from './WidgetFormFields';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Info, ChevronDown, Check, Sparkles, Loader2 } from 'lucide-react';
import { ACADEMIC_LEVELS, getDisciplineLabel } from '../../strings';

interface CreateWidgetModalProps {
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (v: boolean) => void;
  newWidgetNameFR: string;
  setNewWidgetNameFR: (v: string) => void;
  newWidgetNameEN: string;
  setNewWidgetNameEN: (v: string) => void;
  newWidgetLevelFR: string;
  setNewWidgetLevelFR: (v: string) => void;
  newWidgetLevelEN: string;
  setNewWidgetLevelEN: (v: string) => void;
  newWidgetDescFR: string;
  setNewWidgetDescFR: (v: string) => void;
  newWidgetDescEN: string;
  setNewWidgetDescEN: (v: string) => void;
  newWidgetDisciplines: string[];
  setNewWidgetDisciplines: (v: string[]) => void;
  newWidgetPrompt: string;
  setNewWidgetPrompt: (v: string) => void;
  isCreateLevelDropdownOpen: boolean;
  setIsCreateLevelDropdownOpen: (v: boolean) => void;
  isCreateSubjectDropdownOpen: boolean;
  setIsCreateSubjectDropdownOpen: (v: boolean) => void;
  toggleAcademicLevel: (val: string, state: 'edit' | 'new') => void;
  toggleDiscipline: (disc: string, state: 'edit' | 'new') => void;
  getDisciplinesSummary: (selected: string[]) => string;
  handleCreateWidget: () => void;
  isExecuting: boolean;
  isCreateFormInvalid: boolean;
  namingCollisionError: string | null;
  isFrancophoneLocale: boolean;
  lang: string;
  tr: (key: string) => string;
  DISCIPLINES_LIST: string[];
}

export const CreateWidgetModal: React.FC<CreateWidgetModalProps> = ({
  isCreateModalOpen,
  setIsCreateModalOpen,
  newWidgetNameFR,
  setNewWidgetNameFR,
  newWidgetNameEN,
  setNewWidgetNameEN,
  newWidgetLevelFR,
  setNewWidgetLevelFR,
  newWidgetLevelEN,
  setNewWidgetLevelEN,
  newWidgetDescFR,
  setNewWidgetDescFR,
  newWidgetDescEN,
  setNewWidgetDescEN,
  newWidgetDisciplines,
  setNewWidgetDisciplines,
  newWidgetPrompt,
  setNewWidgetPrompt,
  isCreateLevelDropdownOpen,
  setIsCreateLevelDropdownOpen,
  isCreateSubjectDropdownOpen,
  setIsCreateSubjectDropdownOpen,
  toggleAcademicLevel,
  toggleDiscipline,
  getDisciplinesSummary,
  handleCreateWidget,
  isExecuting,
  isCreateFormInvalid,
  namingCollisionError,
  isFrancophoneLocale,
  lang,
  tr,
  DISCIPLINES_LIST
}) => {
  return (
    <WidgetModalShell isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)}>

              <div className="space-y-1 shrink-0 border-b border-slate-800 pb-4 pr-12">
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Plus className="w-5 h-5 text-teal-400" />
                  {tr("Create Brand New Interactive Widget")}
                </h3>
                <p className="text-[10px] text-slate-400">
                  {tr("The AI agent will generate, run a static check verify, and deploy a self-contained simulator block.")}
                </p>
              </div>

              <div className="flex-grow overflow-y-auto py-6 pr-2 pb-24 scrollbar-thin space-y-4">
                
                <WidgetFormFields
                  mode="new"
                  isFrancophoneLocale={isFrancophoneLocale}
                  lang={lang}
                  tr={tr}
                  name={isFrancophoneLocale ? newWidgetNameFR : newWidgetNameEN}
                  onNameChange={isFrancophoneLocale ? setNewWidgetNameFR : setNewWidgetNameEN}
                  level={isFrancophoneLocale ? newWidgetLevelFR : newWidgetLevelEN}
                  desc={isFrancophoneLocale ? newWidgetDescFR : newWidgetDescEN}
                  onDescChange={isFrancophoneLocale ? setNewWidgetDescFR : setNewWidgetDescEN}
                  disciplines={newWidgetDisciplines}
                  isLevelDropdownOpen={isCreateLevelDropdownOpen}
                  setIsLevelDropdownOpen={setIsCreateLevelDropdownOpen}
                  isSubjectDropdownOpen={isCreateSubjectDropdownOpen}
                  setIsSubjectDropdownOpen={setIsCreateSubjectDropdownOpen}
                  toggleAcademicLevel={toggleAcademicLevel}
                  toggleDiscipline={toggleDiscipline}
                  getDisciplinesSummary={getDisciplinesSummary}
                  getDisciplineLabel={getDisciplineLabel}
                  ACADEMIC_LEVELS={ACADEMIC_LEVELS}
                  DISCIPLINES_LIST={DISCIPLINES_LIST}
                  namingCollisionError={namingCollisionError}
                  showNamingInfo={true}
                  accentColor="teal"
                />

                {/* AI Prompt */}
                <div className="space-y-1.5 pt-2">
                  <label className="text-[10px] font-black uppercase text-slate-500">{tr("Instructions for AI Generation (Prompt)")}</label>
                  <textarea
                    rows={4}
                    value={newWidgetPrompt}
                    onChange={(e) => setNewWidgetPrompt(e.target.value)}
                    placeholder="Ex: Crée un simulateur physique interactif de réfraction de la lumière. L'utilisateur peut déplacer un rayon lumineux sur un canevas 2D, ajouter des prismes de verre de différentes formes (triangle, rectangle) et ajuster l'indice de réfraction du verre avec un slider. Calcule les angles réels de réfraction."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs focus:outline-none focus:border-teal-555 text-white placeholder-slate-650 resize-none scrollbar-thin font-medium leading-relaxed"
                  />
                </div>

              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-950 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {tr("Cancel")}
                </button>
                <button
                  type="button"
                  onClick={handleCreateWidget}
                  disabled={isCreateFormInvalid}
                  className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-600 text-slate-950 hover:scale-[1.01] rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-teal-500/10 disabled:opacity-40 disabled:scale-100"
                >
                  <Sparkles className="w-3.5 h-3.5 text-slate-950 fill-slate-950" />
                  {tr("Generate & Deploy")}
                </button>
              </div>

            </WidgetModalShell>
  );
};
