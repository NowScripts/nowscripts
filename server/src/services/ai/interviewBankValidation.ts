import { interviewCatalog } from './interviewCatalog';

export const bankFields = ['questionId', 'version', 'moduleId', 'topic', 'difficulty', 'question', 'referenceAnswer', 'sourceDocument', 'sourceVersion', 'page', 'estimatedSeconds', 'requiredPoints', 'optionalPoints', 'misconceptions'];
export function bankProblems(q: any): string[] {
  if (!q || typeof q !== 'object') return ['Question must be an object.'];
  const problems: string[] = [];
  for (const key of bankFields.slice(0, 10)) if (typeof q[key] !== 'string' || !q[key].trim() || q[key].length > 16000) problems.push(`${key} is required (maximum 16000 characters).`);
  if (!interviewCatalog.some(m => m.id === q.moduleId)) problems.push('Choose a module from the catalogue.');
  if (!['Beginner', 'Medium', 'Hard'].includes(q.difficulty)) problems.push('Choose a difficulty.');
  if (!Number.isInteger(q.estimatedSeconds) || q.estimatedSeconds < 30 || q.estimatedSeconds > 600) problems.push('Estimated time must be 30–600 seconds.');
  for (const key of ['requiredPoints', 'optionalPoints', 'misconceptions']) if (!Array.isArray(q[key]) || q[key].length > 30 || q[key].some((v: any) => typeof v !== 'string' || !v.trim() || v.length > 2000)) problems.push(`${key}: use at most 30 nonempty points, each at most 2000 characters.`);
  if (!q.requiredPoints?.length) problems.push('At least one required point is mandatory.');
  return problems;
}
