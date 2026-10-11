import { useState } from 'react';
import { Config, Difficulty, Module } from './interviewApi';
import { HardwareCheck } from './HardwareCheck';
import { InterviewMedia } from './useInterviewMedia';
import { setupControl, selectedControl, setupPrimary } from './setupStyles';

export function InterviewSetup({ modules, media, onNext, busy, evaluatorReady }: {
  modules: Module[]; media: InterviewMedia; onNext: (config: Config) => void; busy: boolean; evaluatorReady: boolean;
}) {
  const [moduleId, setModuleId] = useState('');
  const [duration, setDuration] = useState(10);
  const [difficulty, setDifficulty] = useState<Difficulty | ''>('Beginner');
  const selected = modules.find(m => m.id === moduleId);
  const available = difficulty && selected?.difficulties.includes(difficulty);
  const disabledReason = busy ? 'Preparing your questions.'
    : !selected ? 'Choose an available module to continue.'
    : !difficulty ? 'Select Medium or Hard to continue.'
    : !available ? `No published ${difficulty.toLowerCase()} questions for this module. Choose another difficulty or module.`
    : !media.camera ? 'Enable your camera to start the interview.'
    : '';

  const changeDuration = (value: number) => {
    setDuration(value);
    setDifficulty(current => value === 10 ? 'Beginner' : current === 'Beginner' ? '' : current);
  };

  return <div>
    <div className="grid items-stretch gap-5 md:grid-cols-2 md:gap-8">
      <section aria-label="Interview settings" className="min-w-0 space-y-5 md:pr-1">
        <div>
          <label htmlFor="interview-module" className="mb-2 block text-sm font-semibold">ServiceNow module</label>
          <select id="interview-module" value={moduleId} disabled={busy}
            onChange={event => setModuleId(event.target.value)} aria-describedby="module-availability"
            className={setupControl + ' h-11 w-full min-w-0 !font-normal !pr-8'}>
            <option value="" disabled>Choose a ServiceNow module</option>
            {modules.map(module => <option key={module.id} value={module.id} disabled={!module.difficulties.length}>
              {module.title}{!module.difficulties.length ? ' — Unavailable' : ''}
            </option>)}
          </select>
          <p id="module-availability" className="mt-2 text-xs leading-relaxed text-gray-600">
            {modules.some(module => module.difficulties.length)
              ? 'Modules without published questions are unavailable.'
              : 'No published question banks are available yet.'}
          </p>
        </div>
        <fieldset disabled={busy}>
          <legend className="mb-2 text-sm font-semibold">Duration</legend>
            <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-3">
            {[10, 15, 30].map(value => <button key={value} type="button"
                className={(duration === value ? selectedControl : setupControl) + ' w-full !px-2'}
              aria-pressed={duration === value} onClick={() => changeDuration(value)}>{value} minutes</button>)}
          </div>
        </fieldset>
        {duration === 10 ? <p className="text-sm font-medium text-gray-700">Quick practice · Beginner</p>
          : <fieldset disabled={busy}>
            <legend className="mb-2 text-sm font-semibold">Difficulty</legend>
            <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
              {(['Medium', 'Hard'] as const).map(value => <button key={value} type="button"
                className={(difficulty === value ? selectedControl : setupControl) + ' w-full'}
                aria-pressed={difficulty === value} onClick={() => setDifficulty(value)}>{value}</button>)}
            </div>
          </fieldset>}
      </section>
      <HardwareCheck media={media} />
    </div>
    <div className="sticky bottom-3 z-10 -mx-1 mt-6 border-t border-gray-200 bg-white/95 px-1 pt-4 backdrop-blur sm:static sm:mx-0 sm:mt-5 sm:bg-transparent sm:px-0 sm:backdrop-blur-0">
      {!evaluatorReady && <p className="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
        AI feedback is not configured. Answers can be saved; feedback will need a retry after configuration.
      </p>}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        <div className="min-w-0 text-sm leading-relaxed">
          <p id="interview-start-reason" role="status" className={disabledReason ? 'text-gray-700' : 'text-gray-600'}>
            {disabledReason || 'Your timer starts after the questions are ready.'}
          </p>
          <p className="mt-1 text-xs text-gray-500">Independent practice, not an official ServiceNow assessment.</p>
        </div>
        <button type="button" disabled={Boolean(disabledReason)} aria-describedby="interview-start-reason"
          className={setupPrimary + ' w-full shrink-0 sm:w-auto sm:min-w-[160px]'}
          onClick={() => { if (!disabledReason && difficulty && media.isCameraUsable()) onNext({ moduleId, duration, difficulty }); }}>
          {busy ? 'Preparing…' : 'Start interview'}
        </button>
      </div>
    </div>
  </div>;
}
