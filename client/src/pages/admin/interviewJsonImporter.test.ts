import { expect, test } from 'vitest';
import { importInterviewJson } from './interviewJsonImporter';

test('imports the reviewed nested questions shape without changing question fields', () => {
  const question = {
    questionId: 'incident-basics-01', version: 'v2', moduleId: 'csa-certification', topic: 'Incident Management', difficulty: 'Beginner',
    question: 'What is an incident?', referenceAnswer: 'An unplanned interruption to an IT service.', requiredPoints: ['unplanned interruption', 'IT service'],
    optionalPoints: ['restore service quickly'], misconceptions: ['An incident is always a change'], estimatedSeconds: 90,
    sourceDocument: 'reviewed-snow-questions.pdf', sourceVersion: 'sha256-v2', page: '12',
  };
  const result = importInterviewJson({ reviewRequired: true, questions: [question] });
  expect(result.invalid).toBe(0);
  expect(result.questions).toHaveLength(1);
  expect(result.questions[0].question).toEqual(question);
  expect(result.questions[0].problems).toEqual([]);
});

test('normalizes numeric version and page values before validation', () => {
  const result = importInterviewJson({ reviewRequired: true, questions: [{
    questionId: 'numeric-fields', version: 1, moduleId: 'csa-certification', topic: 'Incident Management', difficulty: 'Beginner',
    question: 'What is an incident?', referenceAnswer: 'An unplanned interruption to an IT service.', requiredPoints: ['unplanned interruption'],
    optionalPoints: [], misconceptions: [], estimatedSeconds: 90, sourceDocument: 'questions.json', sourceVersion: 'v1', page: 1,
  }] });
  expect(result.invalid).toBe(0);
  expect(result.questions[0].question.version).toBe('1');
  expect(result.questions[0].question.page).toBe('1');
  expect(result.questions[0].problems).toEqual([]);
});