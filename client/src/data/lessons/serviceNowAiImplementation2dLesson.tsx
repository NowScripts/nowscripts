import React from 'react';
import { 
  AlertTriangle, 
  ExternalLink,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  Cpu,
  Layers,
  BarChart3,
  TrendingUp,
  Settings,
  Users
} from 'lucide-react';
import type { LessonContent } from '../nowAssistTypes';

export const serviceNowAiImplementation2dLesson: LessonContent = {
  slug: 'servicenow-ai-implementation-2d',
  aliases: ['ai-implementation-2d', 'servicenow-ai-implementation'],
  title: 'ServiceNow AI Implementation (2D)',
  subtitle: 'A Comprehensive 2-Day Implementation Blueprint: Architecture, Security, Pilot Rollout, Performance Telemetry, and OCM.',
  moduleTitle: 'Enterprise Implementation & Delivery',
  moduleIndex: 9,
  lessonIndex: 1,
  duration: '75 min read & workshop lab',
  level: 'Advanced to Architect',
  category: 'Enterprise Architecture & Implementation Methodology',
  overview: 'Deliver enterprise-ready ServiceNow Generative AI deployments in a structured 2-day accelerated implementation framework based on Now Create. Master pre-flight instance readiness, plugin activation sequencing, zero-data-retention security protocols, Assist Pack token capacity planning, prompt benchmarking, and Organizational Change Management (OCM).',
  toc: [
    { id: 'introduction', title: 'Introduction' },
    { id: 'lesson-overview', title: 'Lesson overview' },
    { id: 'the-2d-methodology', title: 'The 2-Day Accelerated Implementation Framework' },
    { id: 'day-1-readiness-security', title: 'Day 1: Pre-Flight Readiness, Plugins & Security' },
    { id: 'token-capacity-planning', title: 'Token Budgeting & Assist Pack Capacity Modeling' },
    { id: 'day-2-pilot-deployment', title: 'Day 2: Pilot Activation, Tuning & Evaluation' },
    { id: 'ocm-and-user-adoption', title: 'Organizational Change Management (OCM)' },
    { id: 'production-cutover-telemetry', title: 'Production Cutover & Post-Go-Live Telemetry' },
    { id: 'assignment', title: 'Assignment' },
    { id: 'knowledge-check', title: 'Knowledge check' },
    { id: 'additional-resources', title: 'Additional resources' },
  ],
  assignment: {
    title: 'Assignment',
    description: 'Execute these hands-on steps in your Personal Developer Instance (PDI) to simulate an enterprise 2-Day AI Implementation workshop.',
    tasks: [
      'Conduct an Instance Pre-Flight Audit: Verify platform family release (Washington DC or Xanadu), node memory, and table indexing on task and interaction.',
      'Construct a 12-month Token Capacity Model for a 250-agent IT service desk estimating daily interaction volume and average tokens per summary.',
      'Configure enterprise security guardrails: Activate PII masking rules for credit cards, tax identifiers, and healthcare record numbers.',
      'Deploy Now Assist for ITSM in Service Operations Workspace for a pilot group of 5 test agents.',
      'Configure a Performance Analytics or Reporting dashboard monitoring sys_generative_ai_log metrics (daily executions, avg latency, failure rate).',
    ],
  },
  prevLesson: {
    slug: 'now-assist-for-creator',
    title: 'Now Assist for Creator Implementer',
  },
  nextLesson: undefined,
  renderContent: () => (
    <div className="space-y-6 text-[16px] text-gray-700 dark:text-gray-300 leading-7 font-normal">

      {/* Section 1: Introduction */}
      <section id="introduction">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Introduction
        </h3>
        <p className="my-5">
          Enterprise leaders across the globe recognize the transformative potential of Generative AI. Yet, according to industry benchmarks, over 70% of enterprise AI initiatives stall in "pilot purgatory"—bogged down by security ambiguity, unclear data governance, uncalibrated token costs, or employee resistance.
        </p>
        <p className="my-5">
          The <strong>ServiceNow AI Implementation (2D)</strong> course delivers an accelerated, proven 2-day implementation framework built directly upon ServiceNow's <strong>Now Create</strong> methodology. It provides architects, lead implementers, and delivery executives with an airtight, battle-tested playbook to take an enterprise from initial assessment to an active, governed production pilot in exactly 48 hours.
        </p>
        <p className="my-5">
          By aligning technical architecture, infosec guardrails, capacity economics, and organizational change management (OCM), you ensure that AI capabilities deliver measurable operational ROI from day one.
        </p>
      </section>

      {/* Section 2: Lesson overview */}
      <section id="lesson-overview">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Lesson overview
        </h3>
        <p className="my-5">
          In this master-level implementation guide, you will examine the complete 2-Day roadmap:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>The 2-Day Delivery Framework:</strong> Understand the phase gates, stakeholder alignments, and deliverables for Day 1 and Day 2.</li>
          <li><strong>Day 1 &mdash; Technical Foundation &amp; Security:</strong> Execute platform health audits, plugin activation sequencing, Zero Data Retention (ZDR) validation, and PII masking configurations.</li>
          <li><strong>Capacity Economics &amp; Token Budgeting:</strong> Model consumption economics, calculate Assist Pack requirements, and prevent budget overruns.</li>
          <li><strong>Day 2 &mdash; Pilot Activation &amp; Tuning:</strong> Configure Workspace side-panels, fine-tune prompts in Prompt Studio, and benchmark accuracy metrics.</li>
          <li><strong>Organizational Change Management:</strong> Train service desk champions, establish human-in-the-loop review habits, and drive user adoption.</li>
          <li><strong>Telemetry &amp; Upgrade Operations:</strong> Monitor latency, error budgets, and token consumption using <code className="font-mono text-xs">sys_generative_ai_log</code> across future platform family upgrades.</li>
        </ul>
      </section>

      {/* Section 3: The 2-Day Accelerated Implementation Framework */}
      <section id="the-2d-methodology">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          The 2-Day Accelerated Implementation Framework
        </h3>
        <p className="my-5">
          The 2-Day methodology divides the rollout into two intense, highly structured working sessions:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
          <div className="border border-purple-200 dark:border-purple-900/50 rounded-xl p-6 bg-purple-50/50 dark:bg-purple-950/20">
            <div className="flex items-center gap-2 font-semibold text-purple-700 dark:text-purple-300 text-lg mb-3">
              <Calendar className="w-5 h-5" />
              <span>Day 1: Architecture, Security &amp; Capacity</span>
            </div>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300 list-disc pl-5">
              <li>Instance Pre-Flight Assessment &amp; Version Verification.</li>
              <li>Store App &amp; Plugin Installation Sequencing.</li>
              <li>Data Privacy, Tenant Isolation &amp; Zero Data Retention (ZDR).</li>
              <li>PII Masking Rule Definition &amp; Regex Deployment.</li>
              <li>Token Consumption Modeling &amp; Assist Pack Sizing.</li>
            </ul>
          </div>

          <div className="border border-blue-200 dark:border-blue-900/50 rounded-xl p-6 bg-blue-50/50 dark:bg-blue-950/20">
            <div className="flex items-center gap-2 font-semibold text-blue-700 dark:text-blue-300 text-lg mb-3">
              <CheckCircle2 className="w-5 h-5" />
              <span>Day 2: Pilot Rollout, Tuning &amp; OCM</span>
            </div>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300 list-disc pl-5">
              <li>Workspace UI Integration &amp; Skill Trigger Activation.</li>
              <li>Prompt Studio Calibration &amp; Domain Grounding.</li>
              <li>Quality Evaluation, ROUGE/BLEU Benchmarking &amp; Human Evals.</li>
              <li>Agent Training, Prompting Guidelines &amp; Champion Enablement.</li>
              <li>Production Cutover Sign-Off &amp; Telemetry Dashboarding.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Section 4: Day 1: Pre-Flight Readiness, Plugins & Security */}
      <section id="day-1-readiness-security">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Day 1: Pre-Flight Readiness, Plugins &amp; Security
        </h3>
        <p className="my-5">
          Before enabling generative capabilities, architects must verify that the target ServiceNow instance satisfies technical prerequisites:
        </p>

        <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-5 bg-gray-50 dark:bg-[#111111] my-4">
          <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white mb-2">
            <Settings className="w-5 h-5 text-indigo-500" />
            <span>Pre-Flight Technical Checklist</span>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <li><strong>Release Family:</strong> Must be running Washington DC Patch 3+ or Xanadu. Earlier releases lack current Generative AI Controller features.</li>
            <li><strong>Workspace Compatibility:</strong> Target users must be operational on modern Next Experience Workspaces (Service Operations Workspace, CSM Configurable Workspace, HR Agent Workspace). Legacy UI16 does not support Now Assist side-panel interactions.</li>
            <li><strong>Plugin Sequencing:</strong> Install the core framework before workflow plugins:
              <ol className="list-decimal pl-5 mt-1 space-y-1 font-mono text-xs">
                <li>com.snc.generative_ai (Generative AI Controller)</li>
                <li>com.snc.nowassist.admin (Now Assist Admin Console)</li>
                <li>Domain Specific Suites (e.g., sn_nowassist_itsm, sn_nowassist_csm)</li>
              </ol>
            </li>
          </ul>
        </div>

        <p className="my-5">
          <strong>Information Security &amp; Tenant Boundary:</strong> The implementer must document the data flow for enterprise Infosec teams:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>Zero Data Retention (ZDR):</strong> ServiceNow hosted LLMs process inferences transiently in memory; customer enterprise data is never retained, logged by third parties, or used to train public foundation models.</li>
          <li><strong>Data Masking Rules:</strong> Regex filters intercept prompts on the platform prior to TLS transmission, replacing SSNs, credit cards, and passwords with synthetic masks.</li>
        </ul>
      </section>

      {/* Section 5: Token Budgeting & Assist Pack Capacity Modeling */}
      <section id="token-capacity-planning">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Token Budgeting &amp; Assist Pack Capacity Modeling
        </h3>
        <p className="my-5">
          ServiceNow licenses generative AI capacity through <strong>Now Assist Assist Packs</strong> (blocks of consumption tokens allocated across enterprise workflows). Accurate capacity modeling prevents unexpected throttling.
        </p>

        <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs my-4 overflow-x-auto">
          <div className="text-gray-400 mb-2">// Enterprise Sizing Equation: Monthly Token Consumption</div>
          <div>{`Monthly Tokens = (Daily Incidents * % Summarized * Avg Input Tokens)`}</div>
          <div>{`               + (Daily Resolved * Avg Resolution Tokens)`}</div>
          <div>{`               + (Daily Chats * Avg Chat Handoff Tokens)`}</div>
          <br/>
          <div className="text-blue-300">{`Example Scenario: 500 Service Desk Agents`}</div>
          <div>{`- Daily Active Incidents: 2,500`}</div>
          <div>{`- Average Prompt Context: 1,200 tokens (Short desc + 5 journal entries)`}</div>
          <div>{`- Average Completion: 250 tokens`}</div>
          <div>{`- Total Daily Volume: 2,500 * 1,450 tokens = 3,625,000 tokens/day`}</div>
          <div>{`- Working Days / Month: 22`}</div>
          <div className="text-emerald-400">{`- Estimated Monthly Consumption: 79,750,000 tokens (~80M tokens / month)`}</div>
        </div>
      </section>

      {/* Section 6: Day 2: Pilot Activation, Tuning & Evaluation */}
      <section id="day-2-pilot-deployment">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Day 2: Pilot Activation, Tuning &amp; Evaluation
        </h3>
        <p className="my-5">
          Day 2 focuses on deploying the pilot to a selected group of 15 to 30 service desk champions:
        </p>

        <div className="space-y-4 my-6">
          <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-[#111111]">
            <span className="font-semibold text-gray-900 dark:text-white block mb-1">1. Pilot User Group Entitlement</span>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Assign the <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">now_assist.user</code> role only to the pilot group. Restrict skill visibility in Workspace using role-based view conditions.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-[#111111]">
            <span className="font-semibold text-gray-900 dark:text-white block mb-1">2. Prompt Studio Domain Calibration</span>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Inject enterprise-specific guidelines into prompt system instructions: e.g., standard ticket naming conventions, required escalation contacts, and mandatory resolution formatting.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-[#111111]">
            <span className="font-semibold text-gray-900 dark:text-white block mb-1">3. Benchmarking &amp; Quality Scoring</span>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Benchmark 50 historical resolved incidents. Compare AI-generated summaries against human-written summaries using ROUGE-1/ROUGE-L overlap scores and qualitative agent ratings (targeting &gt;85% satisfaction).
            </p>
          </div>
        </div>
      </section>

      {/* Section 7: Organizational Change Management (OCM) */}
      <section id="ocm-and-user-adoption">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Organizational Change Management (OCM)
        </h3>
        <p className="my-5">
          Generative AI succeeds only when front-line workers trust it. Without proper OCM, agents view AI as either an adversary replacing their jobs or a gimmick producing irrelevant summaries.
        </p>

        <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-gray-50 dark:bg-[#111111] my-4">
          <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white mb-2">
            <Users className="w-5 h-5 text-indigo-500" />
            <span>The 3 Pillars of AI Change Management</span>
          </div>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <li><strong>"Co-Pilot, Not Autopilot":</strong> Reassure agents that Now Assist is designed to eliminate tedious note-taking, enabling them to focus on high-value technical problem-solving.</li>
            <li><strong>Mandatory Human-in-the-Loop:</strong> Institute a firm operational rule that agents must review and approve generated text before saving or sending.</li>
            <li><strong>Feedback Loop Gamification:</strong> Encourage agents to use the Thumbs Up / Thumbs Down feedback icons in Workspace. Weekly meetings review downvoted responses to continuously tune prompt templates.</li>
          </ol>
        </div>
      </section>

      {/* Section 8: Production Cutover & Post-Go-Live Telemetry */}
      <section id="production-cutover-telemetry">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Production Cutover &amp; Post-Go-Live Telemetry
        </h3>
        <p className="my-5">
          Following a successful 14-day pilot evaluation, production rollout executes across the broader organization:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>Telemetry Monitoring:</strong> Track <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sys_generative_ai_log</code> for API latency spikes (alert if &gt;3.5s) and error codes (HTTP 429 rate limit or 500 timeout).</li>
          <li><strong>Adoption Dashboards:</strong> Build Performance Analytics reports measuring Average Handle Time (AHT) reduction and First Contact Resolution (FCR) improvements.</li>
          <li><strong>Family Upgrade Protocol:</strong> When upgrading between releases (e.g., Washington DC to Xanadu), rerun automated regression suites across prompt skills to verify continuity.</li>
        </ul>
      </section>

      {/* Section 9: Assignment */}
      <section id="assignment">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Assignment
        </h3>
        <div className="border border-gray-200 dark:border-gray-800 bg-gray-50/80 dark:bg-gray-900/40 rounded-xl p-6 sm:p-8 space-y-4">
          <p className="font-semibold text-gray-900 dark:text-white text-[16px]">
            Hands-on Implementation Lab in your PDI:
          </p>
          <ol className="list-decimal pl-6 space-y-3 text-[15px]">
            <li className="leading-relaxed">
              Navigate to <strong>System Diagnostics &gt; Stats &gt; Stats</strong> and confirm your instance release family and memory availability.
            </li>
            <li className="leading-relaxed">
              Open <strong>Now Assist Admin</strong> and review the current token license entitlement and usage status.
            </li>
            <li className="leading-relaxed">
              Create a custom data masking rule under Generative AI Controller for employee tax identification numbers.
            </li>
            <li className="leading-relaxed">
              Enable Incident Summarization for Service Operations Workspace, create a test incident with 3 activity updates, and execute the skill.
            </li>
            <li className="leading-relaxed">
              Query <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sys_generative_ai_log.list</code> to measure the round-trip latency and token count for your test execution.
            </li>
          </ol>
        </div>
      </section>

      {/* Section 10: Knowledge check */}
      <section id="knowledge-check">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Knowledge check
        </h3>
        <p className="my-5">
          Assess your comprehension of enterprise ServiceNow AI implementation strategy:
        </p>
        <div className="space-y-4 my-6">
          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>What is Zero Data Retention (ZDR) and why is it crucial for enterprise infosec approval?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Zero Data Retention ensures that customer prompt payloads and enterprise data processed by ServiceNow LLMs are evaluated transiently in RAM and never stored, logged, or utilized to retrain public models, satisfying enterprise compliance and data sovereignty standards.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>Why must UI16 instances migrate to Next Experience Workspaces before deploying Now Assist?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Now Assist interactions (such as contextual side panels, chat highlights, and interactive generation widgets) are architected exclusively for Next Experience Workspaces (e.g., Service Operations Workspace). The legacy UI16 framework lacks the modern component model required to render these capabilities.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>What is the core metric to monitor in sys_generative_ai_log to detect platform degradation?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Execution duration (round-trip latency) in milliseconds, alongside HTTP error codes (e.g., 429 rate limit or 500 error status), which immediately highlight model bottlenecks or capacity exhaustion before impacting end agents.
            </div>
          </details>
        </div>
      </section>

      {/* Section 11: Additional resources */}
      <section id="additional-resources">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Additional resources
        </h3>
        <p className="my-5">
          Access these authoritative ServiceNow resources to guide your enterprise implementation:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li>
            <a href="https://nowcreate.service-now.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Now Create &mdash; Official Implementation Success Assets &amp; Work Breakdown Structures
            </a>
          </li>
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-intelligent-experiences/page/administer/generative-ai-controller/concept/generative-ai-controller.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Official Documentation &mdash; Generative AI Administration &amp; Sizing
            </a>
          </li>
          <li>
            <a href="https://nowlearning.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              Now Learning: ServiceNow AI Implementation (2D) Delivery Course
            </a>
          </li>
        </ul>
      </section>

    </div>
  ),
};
