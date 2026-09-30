export function validSetup(duration: unknown, difficulty: unknown) {
  return duration === 10 ? difficulty === 'Beginner'
    : (duration === 15 || duration === 30) && (difficulty === 'Medium' || difficulty === 'Hard');
}

export function selectQuestions<T extends { questionId: string; topic: string; estimatedSeconds: number }>(
  bank: T[], minutes: number, recent = new Set<string>(), random = Math.random,
): T[] {
  const shuffled = [...bank];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  shuffled.sort((a, b) => Number(recent.has(a.questionId)) - Number(recent.has(b.questionId)));
  const topics = new Map<string, T[]>();
  for (const q of shuffled) topics.set(q.topic, [...(topics.get(q.topic) || []), q]);
  const selected: T[] = [], seen = new Set<string>();
  let remaining = minutes * 60;
  while ([...topics.values()].some(q => q.length) && selected.length < 30) {
    for (const queue of topics.values()) {
      const q = queue.shift();
      if (q && !seen.has(q.questionId) && q.estimatedSeconds <= remaining && selected.length < 30) {
        selected.push(q); seen.add(q.questionId); remaining -= q.estimatedSeconds;
      }
    }
  }
  return selected;
}

export function publicSession(s: any) {
  return { id: String(s._id), moduleId: s.moduleId, moduleTitle: s.moduleTitle,
    duration: s.duration, difficulty: s.difficulty, status: s.status, deadline: s.deadline,
    completion: s.completion, draft: s.draft, updatedAt: s.updatedAt, serverNow: new Date().toISOString(),
    questions: s.questions.map((q: any) => ({ questionId: q.questionId, question: q.question, version: q.version })),
    answers: s.answers.map((a: any) => ({ questionId: a.questionId, text: a.text, skipped: a.skipped })),
    feedback: ['finalizing', 'completed'].includes(s.status) ? s.feedback.map((f: any) => ({ questionId: f.questionId, text: f.text, status: f.status })) : [],
  };
}

export function parseFeedback(raw: string, question?: any) {
  const value = JSON.parse(raw);
  const integer = (candidate: unknown) => Number.isInteger(candidate) && (candidate as number) >= 0;
  if (!value || !['evaluated', 'unreliable'].includes(value.status) || typeof value.feedback !== 'string'
    || typeof value.effectiveAnswer !== 'string' || !integer(value.requiredPointsMet) || !integer(value.optionalPointsMet)
    || !integer(value.misconceptionsFound) || !integer(value.score) || value.score > 100
    || value.feedback.length > 2500 || Object.keys(value).some(k => !['status', 'feedback', 'effectiveAnswer', 'requiredPointsMet', 'optionalPointsMet', 'misconceptionsFound', 'score'].includes(k))) {
    throw new Error('Invalid evaluation response');
  }
  if (value.status === 'unreliable') return { status: 'unreliable', text: 'Unable to evaluate reliably.' };
  if (!value.effectiveAnswer.trim()) throw new Error('Invalid evaluation response');
  let score = value.score;
  if (question) {
    const requiredTotal = Array.isArray(question.requiredPoints) ? question.requiredPoints.length : 0;
    const optionalTotal = Array.isArray(question.optionalPoints) ? question.optionalPoints.length : 0;
    const required = Math.min(value.requiredPointsMet, requiredTotal);
    const optional = Math.min(value.optionalPointsMet, optionalTotal);
    const misconceptionTotal = Array.isArray(question.misconceptions) ? question.misconceptions.length : 0;
    const positiveWeight = optionalTotal ? 90 : 70;
    const expectedScore = Math.max(0, Math.min(100, Math.round(((required / requiredTotal) * 70 + (optionalTotal ? optional / optionalTotal * 20 : 0)) / positiveWeight * 100 - (misconceptionTotal ? value.misconceptionsFound / misconceptionTotal * 10 : 0))));
    if (value.requiredPointsMet > requiredTotal || value.optionalPointsMet > optionalTotal || value.misconceptionsFound > misconceptionTotal) throw new Error('Invalid evaluation response');
    score = expectedScore;
  }
  const feedback = value.feedback.trim()
    .replace(/\b(?:your\s+)?score\s+(?:is|was|of)\s+\d+\s*\/\s*100\b[.!]?/gi, '')
    .replace(/\bscore\s*[:=]\s*\d+\s*\/\s*100\b[.!]?/gi, '')
    .replace(/\b(?:you\s+)?scored\s+\d+\s*\/\s*100\b[.!]?/gi, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .trim();
  return {
    status: 'evaluated',
    text: `Score: ${score}/100 (Required: ${value.requiredPointsMet}; Optional: ${value.optionalPointsMet}; Misconceptions: ${value.misconceptionsFound})\n\nEffective answer: ${value.effectiveAnswer.trim()}\n\n${feedback}`,
  };
}
