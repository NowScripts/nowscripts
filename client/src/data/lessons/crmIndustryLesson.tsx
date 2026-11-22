import React from 'react';
import { 
  AlertTriangle, 
  ExternalLink,
  CheckCircle2,
  Users,
  Compass,
  FileCheck,
  Building2,
  PhoneCall,
  Briefcase
} from 'lucide-react';
import type { LessonContent } from '../nowAssistTypes';

export const crmIndustryLesson: LessonContent = {
  slug: 'crm-industry-csm-fsm-fso-psds',
  aliases: ['csm-fsm-fso-psds-implementer'],
  title: 'CRM & Industry: CSM, FSM, FSO & PSDS Implementer',
  subtitle: 'Empower customer and field service agents with AI case deflection, technician debrief generation, and industry-tailored banking and public sector workflows.',
  moduleTitle: 'Customer & Industry Workflows',
  moduleIndex: 4,
  lessonIndex: 1,
  duration: '50 min read & lab',
  level: 'Intermediate to Advanced',
  category: 'Customer & Field Operations',
  overview: 'This lesson covers the end-to-end implementation of Now Assist across customer-facing and specialized industry workflows: Customer Service Management (CSM), Field Service Management (FSM), Financial Services Operations (FSO), and Public Sector Digital Services (PSDS). Learn how to configure empathetic customer response drafting, mobile technician work order debriefing, banking dispute analysis, and citizen request routing.',
  toc: [
    { id: 'introduction', title: 'Introduction' },
    { id: 'lesson-overview', title: 'Lesson overview' },
    { id: 'csm-customer-experience', title: 'CSM: Case Summarization & Contextual Response Drafting' },
    { id: 'fsm-mobile-technician', title: 'FSM: Work Order Task Summaries & Technician Debriefs' },
    { id: 'fso-banking-disputes', title: 'FSO: Transaction Disputes & Compliance Acceleration' },
    { id: 'psds-constituent-services', title: 'PSDS: Citizen Request Triage & Plain-Language Communications' },
    { id: 'industry-prompt-engineering', title: 'Industry-Specific Prompt Engineering & Tone Governance' },
    { id: 'assignment', title: 'Assignment' },
    { id: 'knowledge-check', title: 'Knowledge check' },
    { id: 'additional-resources', title: 'Additional resources' },
  ],
  assignment: {
    title: 'Assignment',
    description: 'Configure and test customer response generation and work order debriefing in your PDI.',
    tasks: [
      'Navigate to Plugins and verify the Now Assist for CSM (sn_nowassist_csm) application is activated.',
      'Open CSM Configurable Workspace and navigate to an active Customer Service Case (sn_customerservice_case).',
      'Test Case Summarization on a case with multiple customer interactions and public comments.',
      'Trigger the Case Response Generation skill to draft an email reply incorporating approved Knowledge Base context.',
      'Navigate to Now Assist Admin and inspect how sentiment thresholds influence agent recommendation banners.',
    ],
  },
  prevLesson: {
    slug: 'technology-itsm-ham-sam-itom-cmdb',
    title: 'Technology: ITSM, HAM, SAM, ITOM & CMDB Implementer',
  },
  nextLesson: {
    slug: 'risk-security-grc-secops',
    title: 'Risk & Security: GRC/IRM & SecOps/SIR Implementer',
  },
  renderContent: () => (
    <div className="space-y-6 text-[16px] text-gray-700 dark:text-gray-300 leading-7 font-normal">

      {/* Section 1: Introduction */}
      <section id="introduction">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Introduction
        </h3>
        <p className="my-5">
          Customer expectations have fundamentally shifted. B2B and B2C clients no longer tolerate waiting 48 hours for an email response or repeating their account details across five different contact center departments. Similarly, field technicians fixing complex machinery in the field cannot afford to waste 30 minutes typing up text reports on tiny mobile keyboards.
        </p>
        <p className="my-5">
          ServiceNow's <strong>Now Assist for Customer &amp; Industry Workflows</strong> brings domain-tuned generative AI into external service delivery:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>CSM:</strong> Empowers agents to draft high-empathy, brand-aligned email responses in seconds grounded in contractual Service Level Agreements (SLAs).</li>
          <li><strong>FSM:</strong> Synthesizes voice memos and dispatch notes into structured work order debriefs directly inside the Now Mobile Agent app.</li>
          <li><strong>FSO:</strong> Helps financial investigators analyze complex transaction trails and payment dispute timelines.</li>
          <li><strong>PSDS:</strong> Translates bureaucratic government legalese into accessible plain-language communications for citizens.</li>
        </ul>
        <p className="my-5">
          This course prepares you for the official <strong>Now Assist for CSM &amp; FSM Implementer Micro-Certifications</strong> and gives you the exact architectural skills required to deliver enterprise customer service transformation.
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
          <li>Activating and licensing Now Assist for CSM (<code>sn_nowassist_csm</code>) and FSM (<code>sn_nowassist_fsm</code>).</li>
          <li>Configuring Case Summarization, Chat Summarization, and Case Reply Generation in CSM Configurable Workspace.</li>
          <li>Setting up Field Service Management technician debrief summarization and inventory parts recommendation.</li>
          <li>Deploying Financial Services Operations (FSO) dispute reasoning and AML audit explanation.</li>
          <li>Implementing Public Sector Digital Services (PSDS) constituent request triage and multilingual assistance.</li>
          <li>Governing tone, empathy guidelines, and compliance disclaimers across customer communications.</li>
        </ul>
      </section>

      {/* Section 3: CSM Customer Experience */}
      <section id="csm-customer-experience">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          CSM: Case Summarization &amp; Contextual Response Drafting
        </h3>
        <p className="my-5">
          Customer cases on table <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_customerservice_case</code> differ significantly from internal IT incidents. They involve external personas, brand voice considerations, customer sentiment, and contractual warranty entitlements.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-6 bg-white dark:bg-[#111111] shadow-xs">
            <div className="flex items-center gap-3 mb-3">
              <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h4 className="font-semibold text-gray-900 dark:text-white text-base">Case Summarization</h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
              Scans all customer emails, portal comments, and internal notes. It outputs three explicit sections: <strong>Customer Issue</strong>, <strong>Current Status</strong>, and <strong>Actions Taken</strong>, while detecting customer sentiment (e.g., Frustrated, Satisfied, At-Risk).
            </p>
            <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-lg text-xs font-mono text-gray-600 dark:text-gray-400">
              Trigger: On Case Load or Agent Demand in CSM Workspace
            </div>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-6 bg-white dark:bg-[#111111] shadow-xs">
            <div className="flex items-center gap-3 mb-3">
              <PhoneCall className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h4 className="font-semibold text-gray-900 dark:text-white text-base">Case Response Generation</h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
              Drafts an empathetic email reply to the customer. It automatically integrates approved knowledge base articles (<code className="font-mono text-xs">kb_knowledge</code>) and account warranty coverage without requiring the agent to search manually.
            </p>
            <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-lg text-xs font-mono text-gray-600 dark:text-gray-400">
              Output: Pre-filled Rich Text Draft with Agent Approval Gate
            </div>
          </div>
        </div>

        <div className="flex gap-4 p-5 my-8 rounded-r-lg bg-gray-50 dark:bg-gray-900/40 border-l-4 border-l-amber-500">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">
              Human-in-the-Loop Requirement for Customer Communications
            </h4>
            <p className="text-[15px] text-gray-700 dark:text-gray-300 leading-relaxed m-0">
              Never configure Now Assist to send generated email replies directly to external customers automatically. In enterprise implementations, always require the human agent to review, edit if necessary, and explicitly click <strong>Send</strong>. This safeguards against hallucinations and maintains customer trust.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: FSM Mobile Technician */}
      <section id="fsm-mobile-technician">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          FSM: Work Order Task Summaries &amp; Technician Debriefs
        </h3>
        <p className="my-5">
          In Field Service Management, technicians working on generators, medical equipment, or telecommunications towers operate via mobile devices.
        </p>
        <p className="my-5">
          Now Assist for FSM (plugin <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_nowassist_fsm</code>) streamlines field execution across table <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">wm_task</code>:
        </p>

        <div className="rounded-xl overflow-hidden bg-slate-800 dark:bg-slate-800/70 text-slate-200 shadow-lg font-mono text-sm leading-6 my-6">
          <div className="bg-slate-900/70 px-4 py-2 text-xs text-slate-400 border-b border-slate-700/50 flex justify-between items-center">
            <span>FSM Mobile Technician Debrief Flow</span>
            <span>wm_task &rarr; Now Mobile App</span>
          </div>
          <pre className="p-5 overflow-x-auto">
            <code>{`1. Pre-Visit Briefing:
   Technician opens Work Order Task.
   Now Assist displays: "Site: 104 Main St. Issue: High-pressure valve leak.
   Prior Visit (3 weeks ago): Replaced seal gasket B-12.
   Recommended Safety Check: Lockout/Tagout protocol #4."

2. Automated Debrief Generation:
   Technician speaks into phone: "Replaced faulty relay R-4, tested pressure at 120 PSI, 
   customer signed off on iPad."
   Now Assist formats into official engineering report:
   - Work Performed: Replacement of relay assembly R-4
   - Verification Metric: Pressure tested at 120 PSI (Nominal Range: 110-130 PSI)
   - Asset Status: Returned to full operational readiness
   - Billable Labor: 1.5 hours`}</code>
          </pre>
        </div>
      </section>

      {/* Section 5: FSO Banking Disputes */}
      <section id="fso-banking-disputes">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          FSO: Transaction Disputes &amp; Compliance Acceleration
        </h3>
        <p className="my-5">
          Financial Services Operations (FSO) requires strict adherence to regulatory deadlines (such as Regulation E in the United States and SEPA in the European Union).
        </p>
        <p className="my-5">
          When a credit card dispute or loan modification case arrives on table <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_fso_dispute</code>, Now Assist accelerates investigations:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>Dispute Timeline Reconstruction:</strong> Collates merchant charge records, fraud score triggers, cardholder notification history, and provisional credit ledger entries into a unified timeline.</li>
          <li><strong>Regulatory Disclosure Drafting:</strong> Generates compliant disclosure letters citing exact legal dispute turnaround timeframes.</li>
          <li><strong>AML &amp; KYC Verification Reasoning:</strong> Summarizes discrepancy notes between uploaded identity documents and core banking database records.</li>
        </ul>
      </section>

      {/* Section 6: PSDS Constituent Services */}
      <section id="psds-constituent-services">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          PSDS: Citizen Request Triage &amp; Plain-Language Communications
        </h3>
        <p className="my-5">
          Government agencies deploying Public Sector Digital Services (PSDS) handle diverse constituent inquiries ranging from pothole repairs and zoning permits to business licensing and social benefit claims.
        </p>
        <p className="my-5">
          Now Assist for PSDS provides two transformative capabilities:
        </p>
        <ol className="list-decimal pl-[26px] my-4 space-y-2 text-[15px]">
          <li>
            <strong>Plain-Language Simplification:</strong> Translates complex administrative legal codes into 6th-grade reading level summaries so all citizens can understand permit eligibility criteria.
          </li>
          <li>
            <strong>Multilingual Constituent Triage:</strong> Seamlessly detects incoming inquiries written in Spanish, French, Hindi, or Mandarin, generates an accurate internal English summary for municipal caseworkers, and drafts the reply in the citizen's native language.
          </li>
        </ol>
      </section>

      {/* Section 7: Industry Prompt Engineering */}
      <section id="industry-prompt-engineering">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Industry-Specific Prompt Engineering &amp; Tone Governance
        </h3>
        <p className="my-5">
          A banking dispute email must sound authoritative and legally precise, whereas a premier retail customer email should be conversational and warm. In Now Assist Admin, you govern tone through <strong>Prompt Style Profiles</strong>:
        </p>

        <div className="rounded-xl overflow-hidden bg-slate-800 dark:bg-slate-800/70 text-slate-200 shadow-lg font-mono text-sm leading-6 my-6">
          <div className="bg-slate-900/70 px-4 py-2 text-xs text-slate-400 border-b border-slate-700/50 flex justify-between items-center">
            <span>CSM Prompt Studio Tone Configuration</span>
            <span>sys_prompt_template</span>
          </div>
          <pre className="p-5 overflow-x-auto">
            <code>{`System Persona:
You are an empathetic, dedicated Senior Customer Advocate for Acme Global Cloud.
Tone Guidelines:
- Express genuine empathy for service disruptions without admitting legal liability.
- State clear, affirmative next steps and estimated resolution times.
- Never use technical internal jargon (e.g., replace 'DB connection pool timeout' 
  with 'temporary system connectivity issue').
- End with a warm, professional sign-off representing the Customer Success team.`}</code>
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
            In your PDI, navigate to <strong>Now Assist Admin &gt; Features &gt; Customer Service &gt; Case Summarization</strong>.
          </li>
          <li className="leading-relaxed">
            Verify that the trigger condition is enabled for <strong>CSM Configurable Workspace</strong>.
          </li>
          <li className="leading-relaxed">
            Open the <strong>Case (sn_customerservice_case)</strong> table and create a mock customer complaint containing three emails detailing delivery delays.
          </li>
          <li className="leading-relaxed">
            Click <strong>Summarize</strong> in the contextual sidebar. Verify that the output accurately identifies the customer frustration and core items requested.
          </li>
          <li className="leading-relaxed">
            Test <strong>Case Response Generation</strong>. Observe how Now Assist pre-fills the email composer with suggested text and verify that the draft requires manual agent sending.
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
              <span>Why must Case Response Generation include a human-in-the-loop approval step?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Because customer communications carry brand, legal, and contractual liability. A human agent must review the generated email to verify factual accuracy and ensure appropriate tone before sending.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>How does Now Assist for FSM benefit mobile field technicians?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              It converts quick voice dictation or bulleted notes into fully structured engineering work debriefs, calculates billable labor hours, and recommends parts replacement, saving 30+ minutes per service visit.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>What unique capability does PSDS AI provide for multilingual constituents?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              It detects constituent language (e.g., Spanish, Mandarin), generates an internal English brief for caseworkers, and formats outgoing responses in the citizen's native language in simple, non-bureaucratic terms.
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
          Explore these official ServiceNow guides and product documentation to deepen your CRM and Industry Workflow AI expertise:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-customer-service-management/page/product/customer-service-management/concept/now-assist-for-csm.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Official Documentation &mdash; Now Assist for CSM
            </a>
          </li>
          <li>
            <a href="https://nowlearning.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              Now Learning: Now Assist for CSM Implementation Micro-Certification
            </a>
          </li>
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-field-service-management/page/product/field-service-management/concept/now-assist-for-fsm.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              Field Service Management &mdash; AI Technician Debrief Configuration
            </a>
          </li>
        </ul>
      </section>

    </div>
  ),
};
