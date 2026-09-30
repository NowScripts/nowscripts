// Use the existing admin login token via the environment; never print it or answer text.
const fs = require('node:fs');
async function main() {
  const [file, action] = process.argv.slice(2);
  if (!file || !['draft', 'publish-reviewed'].includes(action)) throw new Error('Usage: node scripts/import-interview-bank.cjs review.json draft|publish-reviewed');
  const token = process.env.INTERVIEW_ADMIN_TOKEN;
  const base = process.env.INTERVIEW_API_URL;
  if (!token || !base) throw new Error('Set INTERVIEW_ADMIN_TOKEN and INTERVIEW_API_URL (backend origin).');
  const document = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!document.questions?.length) throw new Error('No reviewed candidate questions in this file.');
  if (action === 'publish-reviewed' && document.reviewRequired !== false) throw new Error('Review every pair and explicitly set reviewRequired to false before publication.');
  for (const question of document.questions) {
    const response = await fetch(`${base.replace(/\/$/, '')}/api/ai/interview/bank`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(question), signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) throw new Error(`Draft import failed (${response.status}). Previously imported drafts are retained.`);
    const draft = await response.json();
    if (action === 'publish-reviewed') {
      const result = await fetch(`${base.replace(/\/$/, '')}/api/ai/interview/bank/${draft._id}/publish`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ reviewed: true }), signal: AbortSignal.timeout(25000),
      });
      if (!result.ok) throw new Error(`Publication failed (${result.status}). Review bank status before retrying.`);
    }
  }
  console.log(action === 'draft' ? 'Drafts imported for review.' : 'Reviewed questions published.');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
