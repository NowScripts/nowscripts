import React from 'react';
import { 
  AlertTriangle, 
  ExternalLink,
  CheckCircle2,
  Server,
  Terminal,
  ShieldCheck,
  Cpu,
  Layers,
  ArrowRight
} from 'lucide-react';
import type { LessonContent } from '../nowAssistTypes';

export const technologyWorkflowsLesson: LessonContent = {
  slug: 'technology-itsm-ham-sam-itom-cmdb',
  aliases: ['itsm-ham-sam-itom-cmdb-implementer'],
  title: 'Technology: ITSM, HAM, SAM, ITOM & CMDB Implementer',
  subtitle: 'Master generative AI across enterprise IT: configure incident summarization, alert RCA, license reclamation reasoning, and CSDM 4.0 health remediation.',
  moduleTitle: 'Technology Workflows (ITSM, ITOM & CMDB)',
  moduleIndex: 3,
  lessonIndex: 1,
  duration: '50 min read & lab',
  level: 'Intermediate to Advanced',
  category: 'IT Service Management & Operations',
  overview: 'This comprehensive guide details the technical implementation of Now Assist across core Technology Workflows: ITSM, HAM, SAM, ITOM, and the CMDB. You will learn how to activate and tune out-of-the-box skills, configure trigger conditions, customize prompt inputs with GlideRecord data, optimize token consumption, and align CMDB remediation with CSDM 4.0 standards.',
  toc: [
    { id: 'introduction', title: 'Introduction' },
    { id: 'lesson-overview', title: 'Lesson overview' },
    { id: 'itsm-skills-activation', title: 'ITSM: Incident, Chat & Resolution Summarization' },
    { id: 'itom-alert-analysis', title: 'ITOM: Root Cause Analysis & Alert Group Summarization' },
    { id: 'itam-asset-intelligence', title: 'HAM & SAM: License Reclamation & Lifecycle Insights' },
    { id: 'cmdb-csdm-remediation', title: 'CMDB & CSDM 4.0: AI-Assisted Health Remediation' },
    { id: 'tuning-prompts-and-triggers', title: 'Tuning Prompts, Triggers & Skill Ingestion' },
    { id: 'assignment', title: 'Assignment' },
    { id: 'knowledge-check', title: 'Knowledge check' },
    { id: 'additional-resources', title: 'Additional resources' },
  ],
  assignment: {
    title: 'Assignment',
    description: 'Execute these hands-on steps in your Personal Developer Instance (PDI) to configure and test Technology Workflow AI skills.',
    tasks: [
      'Activate or verify the Now Assist for ITSM application (sn_nowassist_itsm) in your PDI on Washington DC or Xanadu.',
      'Navigate to Now Assist Admin > Features > Technology > Incident Summarization and enable the skill for Workspace and Form views.',
      'Configure the skill trigger condition to run on Incident State Change to In Progress or Resolved.',
      'Test the Chat Summarization skill by staging a 5-turn interaction between a requester and an agent in Service Operations Workspace.',
      'Verify execution metrics in sys_generative_ai_log.list to inspect prompt token size and latency.',
    ],
  },
  prevLesson: {
    slug: 'ai-agent-delivery-accreditation',
    title: 'AI Agent Delivery Accreditation & Exam Prep',
  },
  nextLesson: {
    slug: 'crm-industry-csm-fsm-fso-psds',
    title: 'CRM & Industry: CSM, FSM, FSO & PSDS Implementer',
  },
  renderContent: () => (
    <div className="space-y-6 text-[16px] text-gray-700 dark:text-gray-300 leading-7 font-normal">

      {/* Section 1: Introduction */}
      <section id="introduction">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Introduction
        </h3>
        <p className="my-5">
          In any enterprise IT organization, technical engineers spend hundreds of hours every week reading sprawling incident chat transcripts, deciphering cryptic server alerts, manually typing resolution notes, and reconciling messy asset registries.
        </p>
        <p className="my-5">
          ServiceNow's <strong>Now Assist for Technology Workflows</strong> transforms this reality by embedding purpose-built generative AI models directly into the operational consoles engineers use every day: <em>Service Operations Workspace</em>, <em>Incident Management</em>, <em>Event Management</em>, and <em>Hardware/Software Asset Management</em>.
        </p>
        <p className="my-5">
          Rather than forcing agents to copy and paste sensitive company logs into external consumer chatbots, Now Assist works entirely inside the instance security boundary. It understands your table schemas, reads Configuration Item (CI) relationships from your Common Service Data Model (CSDM 4.0), and enforces existing Access Control Lists (ACLs) dynamically.
        </p>
        <p className="my-5">
          As a ServiceNow Implementer or Technical Architect, mastering this course equips you to earn the official <strong>Now Assist for ITSM / ITOM Micro-Certifications</strong> and successfully deploy enterprise-grade automation that saves thousands of Tier-1 and Tier-2 engineering hours.
        </p>
      </section>

      {/* Section 2: Lesson overview */}
      <section id="lesson-overview">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Lesson overview
        </h3>
        <p className="my-5">
          This section contains a general overview of topics that you will learn in this lesson.
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li>How to activate and license Now Assist for ITSM (<code>sn_nowassist_itsm</code>), ITOM, and ITAM plugins.</li>
          <li>Configuring the three core ITSM skills: Incident Summarization, Chat Summarization, and Resolution Notes Generation.</li>
          <li>How ITOM Event Management correlates alerts into unified root-cause incident summaries using Generative AI.</li>
          <li>Enabling Software Asset Management (SAM) reclamation reasoning and Hardware Asset Management (HAM) lifecycle guidance.</li>
          <li>Remediating CMDB health exceptions (orphan CIs, duplicate identification conflicts) aligned with CSDM 4.0.</li>
          <li>Customizing prompt templates, adjusting system parameters, and auditing execution in <code>sys_generative_ai_log</code>.</li>
        </ul>
      </section>

      {/* Section 3: ITSM Skills Activation */}
      <section id="itsm-skills-activation">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          ITSM: Incident, Chat &amp; Resolution Summarization
        </h3>
        <p className="my-5">
          The ITSM domain features the highest transaction volume on the Now Platform. Deploying Now Assist here yields immediate productivity returns through three primary capabilities:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6">
          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold mb-3">
              1
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-2">Chat Summarization</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              When an end-user transfers from Virtual Agent to a human service desk analyst, Now Assist generates a concise 3-bullet summary of the issue, preventing the customer from repeating themselves.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold mb-3">
              2
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-2">Incident Summarization</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Distills dozens of internal work notes, customer emails, and linked change requests into an instant operational brief visible directly on the Incident header in Service Operations Workspace.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold mb-3">
              3
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-2">Resolution Note Generation</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              When an engineer resolves a ticket, Now Assist reviews the activity stream and drafts structured resolution notes (Root Cause, Fix Implemented, Preventive Actions) formatted for audit compliance.
            </p>
          </div>
        </div>

        <h4 className="text-[17px] font-semibold text-gray-900 dark:text-white mt-6 mb-2">
          Technical Configuration Steps:
        </h4>
        <ol className="list-decimal pl-[26px] my-4 space-y-2 text-[15px]">
          <li>Ensure the user holds the <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">now_assist_admin</code> or <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_nowassist_itsm.admin</code> role.</li>
          <li>Navigate to <strong>Now Assist Admin &gt; Features &gt; Technology &gt; ITSM</strong>.</li>
          <li>Select <strong>Incident Summarization</strong>. Under <em>Display Settings</em>, toggle ON for both <strong>Service Operations Workspace</strong> and <strong>Classic UI Form</strong>.</li>
          <li>Define the Trigger Condition. Best practice is to trigger on modal click or on state transition to <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">state = 2 (In Progress)</code> so tokens are not wasted on auto-generated triage notifications.</li>
        </ol>

        <div className="flex gap-4 p-5 my-8 rounded-r-lg bg-gray-50 dark:bg-gray-900/40 border-l-4 border-l-blue-500">
          <Terminal className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">
              Production Architecture Tip: Resolution Notes to Known Error DB
            </h4>
            <p className="text-[15px] text-gray-700 dark:text-gray-300 leading-relaxed m-0">
              In high-maturity ITIL organizations, configure a Business Rule that triggers when an incident is resolved with Now Assist. Have the AI generate a draft <strong>Known Error Article (KEDA)</strong> in <code className="bg-gray-200 dark:bg-gray-800 px-1 py-0.5 rounded text-xs font-mono">kb_knowledge</code> if the incident is tied to a Major Incident (MIM) trigger.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: ITOM Alert Analysis */}
      <section id="itom-alert-analysis">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          ITOM: Root Cause Analysis &amp; Alert Group Summarization
        </h3>
        <p className="my-5">
          Modern cloud infrastructure produces thousands of raw alerts every minute. While traditional ITOM Event Management groups secondary alerts under a primary alert using rule-based heuristics, engineers still struggle to read through dozens of metric anomalies.
        </p>
        <p className="my-5">
          <strong>Now Assist for ITOM</strong> (plugin <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_nowassist_itom</code>) introduces automated alert contextualization:
        </p>

        <div className="rounded-xl overflow-hidden bg-slate-800 dark:bg-slate-800/70 text-slate-200 shadow-lg font-mono text-sm leading-6 my-6">
          <div className="bg-slate-900/70 px-4 py-2 text-xs text-slate-400 border-b border-slate-700/50 flex justify-between items-center">
            <span>ITOM Alert Group AI Reasoning Output</span>
            <span>em_alert &rarr; Now Assist</span>
          </div>
          <pre className="p-5 overflow-x-auto">
            <code>{`[ALERT SUMMARY GENERATED BY NOW ASSIST]
Root Cause Probability: 92% - Database Connection Pool Exhaustion on 'db-prod-east-04'
Impacted Business Service: Enterprise Billing (Tier 1 Mission Critical)
Timeline of Events:
- 14:02:11 UTC: Memory threshold exceeded (94%) on container pod 'billing-service-7f'
- 14:03:45 UTC: Cascading connection timeout alerts across 6 Kubernetes nodes
- 14:04:10 UTC: Latency increased from 42ms to 4,820ms on VIP endpoint
Recommended Remediation:
1. Execute Flow 'Restart DB Connection Pool' via Cloud Action
2. Scale Kubernetes ReplicaSet from 4 to 8 instances`}</code>
          </pre>
        </div>

        <p className="my-5">
          By synthesizing raw metric thresholds, syslog outputs, and historical change requests on the affected CI, Now Assist provides Site Reliability Engineers (SREs) with actionable diagnostic hypotheses in seconds rather than 45 minutes of manual triage.
        </p>
      </section>

      {/* Section 5: HAM & SAM Asset Intelligence */}
      <section id="itam-asset-intelligence">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          HAM &amp; SAM: License Reclamation &amp; Lifecycle Insights
        </h3>
        <p className="my-5">
          Enterprise IT Asset Management (ITAM) involves complex licensing agreements, contract true-up deadlines, and hardware refresh cycles. Now Assist brings conversational intelligence to both Software and Hardware Asset Management:
        </p>

        <div className="overflow-x-auto my-6">
          <table className="w-full text-left text-sm border-collapse border border-gray-200 dark:border-gray-800">
            <thead className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white font-semibold">
              <tr>
                <th className="p-3 border border-gray-200 dark:border-gray-800">ITAM Capability</th>
                <th className="p-3 border border-gray-200 dark:border-gray-800">Target Table</th>
                <th className="p-3 border border-gray-200 dark:border-gray-800">AI Implementation Behavior</th>
                <th className="p-3 border border-gray-200 dark:border-gray-800">Business Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              <tr>
                <td className="p-3 font-semibold text-gray-900 dark:text-white">Software Reclamation</td>
                <td className="p-3 font-mono text-xs">samp_sw_usage</td>
                <td className="p-3">Analyzes 90-day desktop &amp; SaaS login telemetry. Explains why a user qualifies for reclamation and drafts a friendly confirmation email.</td>
                <td className="p-3 text-emerald-600 dark:text-emerald-400 font-medium">Recovers $50k–$500k in unused licenses annually.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-gray-900 dark:text-white">Hardware Refresh Predictor</td>
                <td className="p-3 font-mono text-xs">alm_hardware</td>
                <td className="p-3">Correlates warranty end-dates, battery degradation tickets, and user department refresh budgets to prioritize device replacement schedules.</td>
                <td className="p-3 text-sky-600 dark:text-sky-400 font-medium">Eliminates out-of-warranty hardware failure downtime.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-gray-900 dark:text-white">Audit Defense Reasoning</td>
                <td className="p-3 font-mono text-xs">ast_contract</td>
                <td className="p-3">Extracts complex non-standard licensing terms (virtual core licensing vs. physical processor limits) from uploaded PDF contracts.</td>
                <td className="p-3 text-amber-600 dark:text-amber-400 font-medium">Prevents multimillion-dollar vendor non-compliance penalties.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 6: CMDB & CSDM 4.0 Remediation */}
      <section id="cmdb-csdm-remediation">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          CMDB &amp; CSDM 4.0: AI-Assisted Health Remediation
        </h3>
        <p className="my-5">
          The Configuration Management Database (CMDB) is the single source of truth for the entire platform. However, duplicate CIs, orphaned records without owners, and missing service relationships frequently degrade data health.
        </p>
        <p className="my-5">
          In the <strong>Washington DC</strong> and <strong>Xanadu</strong> releases, Now Assist integrates with the <em>CMDB Data Manager</em> and <em>Health Dashboard</em> to provide automated contextual explanations:
        </p>

        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li>
            <strong>Duplicate CI Analysis:</strong> When Identification and Reconciliation Engine (IRE) flags two records (e.g., two servers with matching MAC addresses but divergent serial numbers), Now Assist analyzes the discovery payload history and explains which record has newer authoritative data.
          </li>
          <li>
            <strong>CSDM 4.0 Relationship Suggestion:</strong> When a developer creates a new Technical Service Offering or Application Service, Now Assist inspects running processes and network dependencies to recommend upstream and downstream relationship links.
          </li>
          <li>
            <strong>Orphan CI Remediation:</strong> Rather than leaving an unmapped server dormant, Now Assist drafts an inquiry to the last active assigned engineer asking if the asset can be retired.
          </li>
        </ul>
      </section>

      {/* Section 7: Tuning Prompts and Triggers */}
      <section id="tuning-prompts-and-triggers">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Tuning Prompts, Triggers &amp; Skill Ingestion
        </h3>
        <p className="my-5">
          While out-of-the-box skills work immediately, enterprise implementations require customized prompts to match corporate tone and specific compliance terminology.
        </p>
        <p className="my-5">
          Using <strong>Now Assist Skill Kit (NASK)</strong>, you can duplicate baseline skills into custom scope and adjust prompt instructions:
        </p>

        <div className="rounded-xl overflow-hidden bg-slate-800 dark:bg-slate-800/70 text-slate-200 shadow-lg font-mono text-sm leading-6 my-6">
          <div className="bg-slate-900/70 px-4 py-2 text-xs text-slate-400 border-b border-slate-700/50 flex justify-between items-center">
            <span>Prompt Studio &mdash; Custom Incident Summary Template</span>
            <span>sys_prompt_template</span>
          </div>
          <pre className="p-5 overflow-x-auto">
            <code>{`System Instructions:
You are an executive IT incident communications specialist for an enterprise bank.
Summarize the incident provided below strictly adhering to these rules:
1. Use exactly three bullet points: [Impact], [Technical Cause], and [Current Status].
2. Never expose raw IP addresses or credentials (replace with [REDACTED]).
3. Highlight whether the incident breached the Gold SLA threshold.

Grounding Context:
- Incident Number: {{record.number}}
- Priority: {{record.priority}}
- Configuration Item: {{record.cmdb_ci.name}}
- Business Service: {{record.business_service.name}}
- Work Notes Stream:
{{record.work_notes.getJournalEntry(5)}}`}</code>
          </pre>
        </div>
      </section>

      {/* Section 8: Assignment */}
      <section id="assignment">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Assignment
        </h3>
        <ol className="border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40 rounded-xl p-6 sm:p-8 space-y-4 list-decimal pl-10 text-[15px]">
          <li className="leading-relaxed">
            Log in to your Personal Developer Instance (PDI) with admin credentials.
          </li>
          <li className="leading-relaxed">
            Navigate to <strong>System Definition &gt; Plugins</strong>. Confirm that <strong>Now Assist for ITSM</strong> (<code className="bg-gray-200 dark:bg-gray-700/60 px-1 py-0.5 rounded text-xs font-mono">sn_nowassist_itsm</code>) is installed or request activation through the developer portal.
          </li>
          <li className="leading-relaxed">
            Open an active Incident record in <strong>Service Operations Workspace</strong>. Add three realistic work notes simulating an outage troubleshooting sequence.
          </li>
          <li className="leading-relaxed">
            Click the <strong>Now Assist Summarize</strong> button on the top panel. Compare the output summary against your manual notes.
          </li>
          <li className="leading-relaxed">
            Navigate to <code className="bg-gray-200 dark:bg-gray-700/60 px-1 py-0.5 rounded text-xs font-mono">sys_generative_ai_log.list</code> to verify the recorded prompt tokens and execution latency.
          </li>
        </ol>
      </section>

      {/* Section 9: Knowledge check */}
      <section id="knowledge-check">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Knowledge check
        </h3>
        <p className="my-5">
          This section contains questions for you to check your understanding of this lesson on your own. If you’re having trouble answering a question, click it and review the material above.
        </p>

        <div className="space-y-4 my-6">
          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>Which administrative role is required to configure Now Assist for ITSM skills?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Administrators need the <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">now_assist_admin</code> or the domain-specific <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_nowassist_itsm.admin</code> role to enable, modify trigger rules, and tune prompt templates.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>How does Now Assist for ITOM correlate alert anomalies to find root causes?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Now Assist analyzes alert group hierarchies from <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">em_alert</code>, correlates metrics with CI relationship maps in the CMDB, and inspects recent change requests to formulate high-probability root-cause hypotheses.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>What is the primary benefit of Chat Summarization during live agent transfer?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              It condenses long conversation histories between the user and Virtual Agent into a 3-bullet briefing for the incoming live agent, reducing handle times and eliminating customer frustration from having to repeat themselves.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>Why should prompt templates sanitize IP addresses and credentials?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Sanitizing sensitive identifiers protects enterprise infrastructure data, complies with cybersecurity policies, and ensures that generated summaries remain shareable across stakeholder tiers without security leakage.
            </div>
          </details>
        </div>
      </section>

      {/* Section 10: Additional resources */}
      <section id="additional-resources">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Additional resources
        </h3>
        <p className="my-5">
          Explore these official ServiceNow guides and product documentation to deepen your Technology Workflow AI expertise:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-intelligent-experiences/page/administer/now-assist-itsm/concept/now-assist-itsm.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Official Documentation &mdash; Now Assist for ITSM
            </a>
          </li>
          <li>
            <a href="https://nowlearning.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              Now Learning: Now Assist for ITSM Implementation Micro-Certification
            </a>
          </li>
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-it-operations-management/page/product/event-management/concept/alert-intelligence-now-assist.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ITOM Event Management &amp; Alert Intelligence with Now Assist
            </a>
          </li>
        </ul>
      </section>

    </div>
  ),
};
