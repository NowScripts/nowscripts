import { bankFields, bankProblems } from '../../../../server/src/services/ai/interviewBankValidation';

export type ImportedInterviewQuestion = Record<string, any>;

const emptyQuestion = (): ImportedInterviewQuestion => ({
  ...Object.fromEntries(bankFields.map(field => [field, ''])),
  requiredPoints: [], optionalPoints: [], misconceptions: [], estimatedSeconds: 120,
});

export function importInterviewJson(document: any) {
  if (document?.reviewRequired !== true) throw new Error('JSON must include reviewRequired: true. You must still review each revision before publication.');
  if (!Array.isArray(document.questions) || document.questions.length > 200) throw new Error('Import must contain a questions array with at most 200 entries.');
  let invalid = 0;
  const questions = document.questions.map((raw: any, index: number) => {
    const question = emptyQuestion();
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) for (const field of bankFields) {
      if (['requiredPoints', 'optionalPoints', 'misconceptions'].includes(field)) question[field] = Array.isArray(raw[field]) ? raw[field].map((value: any) => typeof value === 'string' ? value : '') : [''];
      else if (field === 'estimatedSeconds') question[field] = typeof raw[field] === 'number' ? raw[field] : 0;
      else if (field === 'version' || field === 'page') question[field] = typeof raw[field] === 'string' ? raw[field] : typeof raw[field] === 'number' && Number.isFinite(raw[field]) ? String(raw[field]) : '';
      else question[field] = typeof raw[field] === 'string' ? raw[field] : '';
    }
    const problems = bankProblems(question);
    if (problems.length) invalid++;
    return { question, problems, index };
  });
  return { questions, invalid };
}