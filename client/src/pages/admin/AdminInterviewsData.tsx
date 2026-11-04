import { useEffect, useState } from 'react';
import { httpRequest } from '../../interceptor/axiosInterceptor';
import { url } from '../../baseUrl';
import { button } from '../ai-interview/interviewApi';
import { Link, useParams } from 'react-router-dom';

type InterviewResult = {
  id: string;
  student: { id: string; name: string; username?: string; email?: string };
  moduleId?: string;
  moduleTitle?: string;
  difficulty?: string;
  duration?: number;
  completion?: string;
  score: number | null;
  questionCount: number;
  answeredCount: number;
  startedAt: string;
  completedAt: string;
  questions: { questionId: string; question: string; answer: string; feedback: string }[];
};

const base = `${url.replace(/\/$/, '').replace(/\/api$/, '')}`;
const message = (error: any) => error?.response?.data?.message || 'Unable to load interview data. Please retry.';

function InterviewDetails({ result }: { result: InterviewResult }) {
  return (
    <div className="min-w-0 space-y-3 rounded-lg bg-slate-50 p-3">
      <div className="grid gap-2 break-words text-xs text-slate-600 sm:grid-cols-3">
        <span>Student ID: {result.student.id}</span>
        <span>Started: {new Date(result.startedAt).toLocaleString()}</span>
        <span>Completion: {result.completion || 'Completed'}</span>
      </div>
      {result.questions.map((question, index) => (
        <article key={question.questionId} className="min-w-0 rounded-md border border-slate-200 bg-white p-3">
          <h3 className="break-words font-medium">{index + 1}. {question.question}</h3>
          <p className="mt-2 break-words whitespace-pre-wrap text-slate-700"><strong>Answer:</strong> {question.answer}</p>
          <p className="mt-2 break-words whitespace-pre-wrap text-slate-600"><strong>Feedback:</strong> {question.feedback}</p>
        </article>
      ))}
    </div>
  );
}

export default function AdminInterviewsData() {
  const { id } = useParams<{ id: string }>();
  const [results, setResults] = useState<InterviewResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadResults = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await httpRequest.get<{ results: InterviewResult[] }>(`${base}/admin/interviews?limit=100`, { timeout: 45000 });
      setResults(data.results);
    } catch (requestError) {
      setError(message(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadResults();
  }, []);

  if (id) {
    const result = results.find(item => item.id === id);
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6 p-3 sm:p-6">
        <Link to="/admin/interviews-data" className="inline-flex text-sm font-medium text-slate-700 underline">Back to interviews data</Link>
        {loading && <p className="text-sm text-slate-500" role="status">Loading interview details...</p>}
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        {!loading && !error && !result && <p className="text-sm text-slate-500">Interview not found.</p>}
        {result && (
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-6">
            <header>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Interview details</h1>
              <p className="mt-2 text-sm text-slate-600">{result.student.name} · {result.moduleTitle || result.moduleId || 'Interview'}</p>
            </header>
            <InterviewDetails result={result} />
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-4 overflow-hidden p-3 sm:space-y-6 sm:p-6">
      <header>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Interviews Data</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">View completed student interviews, scores, answers, and feedback.</p>
      </header>
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-slate-900">Completed interviews</h2>
          <button className={`${button} w-full sm:w-auto`} disabled={loading} onClick={() => void loadResults()}>{loading ? 'Refreshing...' : 'Refresh data'}</button>
        </div>
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        {loading && !results.length && <p className="text-sm text-slate-500" role="status">Loading interview data...</p>}
        {!loading && !error && !results.length && <p className="text-sm text-slate-500">No completed interviews yet.</p>}
        {!!results.length && (
          <>
            <div className="space-y-3 md:hidden">
              {results.map(result => (
                <article key={result.id} className="min-w-0 rounded-lg border border-slate-200 p-3">
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-medium text-slate-900">{result.student.name}</h3>
                      <p className="break-all text-xs text-slate-500">{result.student.email || result.student.username || result.student.id}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{result.score === null ? '—' : `${result.score}/100`}</span>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <div className="min-w-0"><dt className="text-xs text-slate-500">Interview</dt><dd className="break-words font-medium">{result.moduleTitle || result.moduleId || 'Interview'}</dd></div>
                    <div><dt className="text-xs text-slate-500">Answers</dt><dd className="font-medium">{result.answeredCount}/{result.questionCount}</dd></div>
                    <div><dt className="text-xs text-slate-500">Difficulty</dt><dd>{result.difficulty || '—'}</dd></div>
                    <div><dt className="text-xs text-slate-500">Completed</dt><dd className="break-words">{new Date(result.completedAt).toLocaleDateString()}</dd></div>
                  </dl>
                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <Link to={`/admin/interviews-data/${result.id}`} className={`${button} inline-block`}>View details</Link>
                  </div>
                </article>
              ))}
            </div>
            <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr><th className="px-2 py-2">Student</th><th className="px-2 py-2">Interview</th><th className="px-2 py-2">Score</th><th className="px-2 py-2">Answers</th><th className="px-2 py-2">Completed</th><th className="px-2 py-2">Details</th></tr>
              </thead>
              <tbody>
                {results.map(result => (
                  <tr key={result.id} className="border-b border-slate-100 align-top">
                    <td className="px-2 py-3"><div className="font-medium text-slate-900">{result.student.name}</div><div className="text-xs text-slate-500">{result.student.email || result.student.username || result.student.id}</div></td>
                    <td className="px-2 py-3"><div className="font-medium">{result.moduleTitle || result.moduleId || 'Interview'}</div><div className="text-xs text-slate-500">{result.difficulty || '—'} · {result.duration || '—'} min</div></td>
                    <td className="px-2 py-3 font-semibold">{result.score === null ? '—' : `${result.score}/100`}</td>
                    <td className="px-2 py-3">{result.answeredCount}/{result.questionCount}</td>
                    <td className="whitespace-nowrap px-2 py-3">{new Date(result.completedAt).toLocaleString()}</td>
                    <td className="px-2 py-3">
                      <Link to={`/admin/interviews-data/${result.id}`} className="font-medium text-slate-700 underline">View details</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
