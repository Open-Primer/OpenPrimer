import { withProtectedMarkdownCode } from '../engines/coreUtils';

const BLOCK_TAGS = [
  'Image', 'CustomFigure', 'Video', 'Audio', 'ClimateImpactMap', 'DataChart',
  'StructureViewer3D', 'FunctionPlotter', 'FunctionManipulator', 'DynamicSimulation',
  'FillInBlanks', 'Summary', 'WhatsNext', 'EssayEvaluation', 'GoingFurther',
  'Quiz', 'SolvedExercise', 'UnsolvedExercise', 'Mermaid',
  'CriticalThinking', 'ScientificMethod', 'HistoricalAnecdote', 'HistoricalEvent',
  'HistoricalFact', 'PointOfView', 'AnecdoteHistorique', 'FaitHistorique',
  'MethodeScientifique', 'PointDeVue', 'AcademicSkeptic', 'SceptiqueAcademique'
];

export function ensureBlockWidgetsOnOwnLines(text: string): string {
  if (!text) return text;
  return withProtectedMarkdownCode(text, (processed) => {
    let out = processed;
    for (const tag of BLOCK_TAGS) {
      const pattern = new RegExp(`[ \\t]*(<${tag}\\b[^>]*?\\/>|<${tag}\\b[^>]*?>[\\s\\S]*?<\\/${tag}>)[ \\t]*`, 'gi');
      out = out.replace(pattern, (match) => `\n\n${match.trim()}\n\n`);
    }
    return out.replace(/\n{3,}/g, '\n\n');
  }).trim();
}
