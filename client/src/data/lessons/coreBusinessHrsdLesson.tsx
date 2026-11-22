import React from 'react';
import { 
  AlertTriangle, 
  ExternalLink,
  CheckCircle2,
  Users,
  ShieldAlert,
  HeartHandshake,
  BookOpen,
  Sliders,
  FileText
} from 'lucide-react';
import type { LessonContent } from '../nowAssistTypes';

export const coreBusinessHrsdLesson: LessonContent = {
  slug: 'core-business-hrsd',
  aliases: ['hrsd-implementer-micro'],
  title: 'Core Business: HRSD Implementer (O, Micro)',
  subtitle: 'Deploying Now Assist for HR Service Delivery, Employee Privacy Guardrails, PII Redaction, and Autonomous Lifecycle Case Management.',
  moduleTitle: 'Core Business Workflows (HRSD)',
  moduleIndex: 6,
  lessonIndex: 1,
  duration: '45 min read & lab',
  level: 'Intermediate to Advanced',
  category: 'HR Service Delivery & Employee Experience',
  overview: 'Learn how to implement Now Assist for HR Service Delivery (HRSD) with rigorous confidentiality guardrails. This lesson covers case and chat summarization, automated HR knowledge generation, employee relations (ER) isolation, and real-time Personally Identifiable Information (PII) masking across employee lifecycle journeys.',
  toc: [
    { id: 'introduction', title: 'Introduction' },
    { id: 'lesson-overview', title: 'Lesson overview' },
    { id: 'hrsd-genai-architecture', title: 'HRSD Generative AI Architecture' },
    { id: 'pii-masking-confidentiality', title: 'PII Redaction & Confidentiality Guardrails' },
    { id: 'employee-case-summarization', title: 'Employee Case & Chat Summarization' },
    { id: 'kb-article-generation', title: 'Automated HR Knowledge Generation' },
    { id: 'prompt-studio-hrsd', title: 'Prompt Studio & Tone Customization' },
    { id: 'assignment', title: 'Assignment' },
    { id: 'knowledge-check', title: 'Knowledge check' },
    { id: 'additional-resources', title: 'Additional resources' },
  ],
  assignment: {
    title: 'Assignment',
    description: 'Execute these hands-on steps in your Personal Developer Instance (PDI) to configure and test HRSD Generative AI capabilities.',
    tasks: [
      'Verify installation of Now Assist for HRSD (sn_nowassist_hrsd) and HR Service Delivery Core (sn_hr_core) in your PDI on Washington DC or Xanadu.',
      'Navigate to Now Assist Admin > Features > Core Business > HRSD Case Summarization and enable it for HR Agent Workspace.',
      'Configure a PII Masking Rule under Generative AI Controller to redact Social Security Numbers (SSN), bank routing numbers, and health data from prompt payloads.',
      'Create an HR Case with a sample 6-message dialogue regarding parental leave benefits, trigger Case Summarization, and verify that sensitive identifiers are redacted in the generated summary.',
      'Use the Generate Knowledge Article skill from the resolved HR Case and verify compliance with HR Knowledge Base permissions.',
    ],
  },
  prevLesson: {
    slug: 'risk-security-grc-secops',
    title: 'Risk and Security: GRC/IRM, SecOps/SIR Implementer',
  },
  nextLesson: {
    slug: 'finance-supply-chain-apo-spo-slo',
    title: 'Finance & Supply Chain: APO, SPO, SLO Implementer',
  },
  renderContent: () => (
    <div className="space-y-6 text-[16px] text-gray-700 dark:text-gray-300 leading-7 font-normal">

      {/* Section 1: Introduction */}
      <section id="introduction">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Introduction
        </h3>
        <p className="my-5">
          Human Resources is unique among enterprise departments. Unlike an IT ticket about a frozen laptop or a Facilities request for a replacement desk chair, HR tickets often involve deeply personal, legally sensitive, and emotionally charged situations: parental leave applications, salary discrepancy inquiries, medical accommodation requests, and delicate Employee Relations (ER) grievances.
        </p>
        <p className="my-5">
          When implementing Generative AI within ServiceNow HR Service Delivery (<strong>HRSD</strong>), technical success is judged not merely by model speed or fluency, but primarily by <strong>confidentiality, empathy, and data governance</strong>.
        </p>
        <p className="my-5">
          A successful Now Assist for HRSD implementation ensures that employee privacy is preserved at every layer: Personally Identifiable Information (PII) is masked before leaving the platform boundary, Employee Relations cases remain strictly sequestered, and communications maintain a respectful, supportive tone aligned with corporate HR policies.
        </p>
      </section>

      {/* Section 2: Lesson overview */}
      <section id="lesson-overview">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Lesson overview
        </h3>
        <p className="my-5">
          In this module, you will master the architecture, deployment protocols, and governance standards required to pass the ServiceNow HRSD Now Assist Micro-Certification and implement these capabilities in enterprise production:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>Architecture & Plugins:</strong> Understand <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_nowassist_hrsd</code>, Employee Center Pro integration, and HR Agent Workspace side panels.</li>
          <li><strong>PII Masking & Privacy:</strong> Configure regex patterns and platform masking rules to redact sensitive personal, financial, and health records from prompt payloads.</li>
          <li><strong>Case & Interaction Summarization:</strong> Streamline case handoffs, tier escalations, and live Virtual Agent transfers without exposing private case notes.</li>
          <li><strong>Autonomous HR Knowledge Generation:</strong> Transform resolved repetitive inquiries into standardized, policy-checked knowledge articles.</li>
          <li><strong>Prompt Studio Governance:</strong> Tune prompts to enforce regional compliance (GDPR, HIPAA, EEOC) and maintain empathetic brand voice.</li>
        </ul>
      </section>

      {/* Section 3: HRSD Generative AI Architecture */}
      <section id="hrsd-genai-architecture">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          HRSD Generative AI Architecture
        </h3>
        <p className="my-5">
          Now Assist for HRSD is delivered via the scoped store application <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_nowassist_hrsd</code>. It sits directly on top of the HR Service Delivery Core framework (<code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_hr_core</code>) and interacts with employee journeys managed through Employee Center Pro.
        </p>

        <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-gray-50 dark:bg-[#111111] my-6">
          <div className="flex items-center gap-2 mb-3 font-semibold text-gray-900 dark:text-white">
            <Users className="w-5 h-5 text-purple-600" />
            <span>Key Architectural Layers in Now Assist for HRSD</span>
          </div>
          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
            <div className="p-3 bg-white dark:bg-[#18181b] rounded border border-gray-100 dark:border-gray-800">
              <span className="font-semibold text-gray-900 dark:text-white">1. Employee Engagement Layer (Employee Center Pro & Virtual Agent):</span>
              <p className="mt-1">Employees ask questions in natural language (e.g., <em>"How many weeks of paternity leave do I get in Germany?"</em>). Now Assist uses semantic search across indexed HR knowledge bases and company policy PDFs to generate immediate, grounded answers with citations.</p>
            </div>
            <div className="p-3 bg-white dark:bg-[#18181b] rounded border border-gray-100 dark:border-gray-800">
              <span className="font-semibold text-gray-900 dark:text-white">2. HR Specialist Workspace Layer:</span>
              <p className="mt-1">HR Generalists working in HR Agent Workspace access the Now Assist side-panel to view real-time chat recaps, case history summaries, and suggested response drafts.</p>
            </div>
            <div className="p-3 bg-white dark:bg-[#18181b] rounded border border-gray-100 dark:border-gray-800">
              <span className="font-semibold text-gray-900 dark:text-white">3. Platform Privacy & Masking Gateway:</span>
              <p className="mt-1">Before prompts are transmitted to the LLM reasoning engine, the Generative AI Controller intercepts all case data and scrubs sensitive employee attributes according to configured data masking rules.</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto my-6">
          <table className="w-full text-left border-collapse border border-gray-200 dark:border-gray-800 text-sm">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white">
                <th className="p-3 border border-gray-200 dark:border-gray-700">Out-of-the-Box HR Skill</th>
                <th className="p-3 border border-gray-200 dark:border-gray-700">Source Table</th>
                <th className="p-3 border border-gray-200 dark:border-gray-700">Target Persona</th>
                <th className="p-3 border border-gray-200 dark:border-gray-700">Primary Business Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              <tr>
                <td className="p-3 font-mono text-xs">HR Case Summarization</td>
                <td className="p-3 font-mono text-xs">sn_hr_core_case</td>
                <td className="p-3">HR Tier 1/2 Specialists</td>
                <td className="p-3">Reduces case review time by 60% during tier escalations and shifts.</td>
              </tr>
              <tr>
                <td className="p-3 font-mono text-xs">HR Chat Summarization</td>
                <td className="p-3 font-mono text-xs">interaction</td>
                <td className="p-3">Live HR Agents</td>
                <td className="p-3">Condenses conversational history during bot-to-agent handover.</td>
              </tr>
              <tr>
                <td className="p-3 font-mono text-xs">HR Knowledge Generation</td>
                <td className="p-3 font-mono text-xs">sn_hr_core_case -&gt; kb_knowledge</td>
                <td className="p-3">HR Knowledge Authors</td>
                <td className="p-3">Converts recurring resolved case dialogues into reviewed policy FAQ articles.</td>
              </tr>
              <tr>
                <td className="p-3 font-mono text-xs">Employee Center Search Assist</td>
                <td className="p-3 font-mono text-xs">sys_search_context</td>
                <td className="p-3">All Employees</td>
                <td className="p-3">Deflects tier-1 inquiries through direct conversational answers with citations.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 4: PII Redaction & Confidentiality Guardrails */}
      <section id="pii-masking-confidentiality">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          PII Redaction & Confidentiality Guardrails
        </h3>
        <p className="my-5">
          In human resources, data confidentiality is enforced both by platform security (ACLs and COE security policies) and by <strong>Generative AI Data Masking</strong>.
        </p>

        <div className="bg-amber-50 dark:bg-amber-950/30 border-l-4 border-amber-500 p-4 rounded-r-lg my-6">
          <div className="flex items-center gap-2 font-semibold text-amber-800 dark:text-amber-300">
            <ShieldAlert className="w-5 h-5" />
            <span>Critical Architecture Rule: Employee Relations (ER) Isolation</span>
          </div>
          <p className="mt-2 text-sm text-amber-700 dark:text-amber-200 leading-relaxed">
            Employee Relations cases (<code className="bg-amber-100 dark:bg-amber-900/50 px-1 py-0.5 rounded font-mono text-xs">sn_hr_er_case</code>) contain confidential allegations, disciplinary actions, and legal investigations. By default, Now Assist skills must <strong>never</strong> be configured to run globally without strict COE filtering. Implementers must ensure ER cases are either excluded from automated summarization or restricted exclusively to users holding the <code className="bg-amber-100 dark:bg-amber-900/50 px-1 py-0.5 rounded font-mono text-xs">sn_hr_er.specialist</code> role.
          </p>
        </div>

        <p className="my-5">
          ServiceNow provides real-time outbound prompt masking. When an HR case contains sensitive identifiers, the masking pipeline swaps the raw token with a synthetic placeholder (e.g., <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">[REDACTED_SSN]</code>) before the prompt payload is sent to the LLM.
        </p>

        <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs my-4 overflow-x-auto">
          <div className="text-gray-400 mb-2">// Sample Data Masking Configuration for HR Prompts</div>
          <div>{`// Table: sys_generative_ai_masking_rule`}</div>
          <div>{`name: "HR PII Redaction - SSN & Tax Identifiers"`}</div>
          <div>{`source_table: "sn_hr_core_case"`}</div>
          <div>{`field_list: ["short_description", "description", "comments", "work_notes"]`}</div>
          <div>{`regex_pattern: "\\b\\d{3}-\\d{2}-\\d{4}\\b"`}</div>
          <div>{`replacement_mask: "[REDACTED_SSN]"`}</div>
          <div>{`active: true`}</div>
          <div className="mt-2 text-emerald-400">// Output sent to LLM: "Employee requested update for [REDACTED_SSN] tax filing status"</div>
        </div>
      </section>

      {/* Section 5: Employee Case & Chat Summarization */}
      <section id="employee-case-summarization">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Employee Case & Chat Summarization
        </h3>
        <p className="my-5">
          Complex lifecycle transitions—such as relocation, maternity/paternity leave, or offboarding—often accumulate dozens of journal entries, attachment notes, and system comments spanning several weeks.
        </p>
        <p className="my-5">
          Now Assist Case Summarization distills these sprawling threads into a clean, 3-part operational summary:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6">
          <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-[#111111]">
            <span className="font-semibold text-purple-600 dark:text-purple-400 text-sm uppercase tracking-wide">1. Core Request</span>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
              Identifies the employee's fundamental need, their location/region, and any stated deadline or critical life event milestone.
            </p>
          </div>
          <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-[#111111]">
            <span className="font-semibold text-purple-600 dark:text-purple-400 text-sm uppercase tracking-wide">2. Actions Taken</span>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
              Summarizes documents submitted, manager sign-offs obtained, payroll adjustments entered, and open questions pending.
            </p>
          </div>
          <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-[#111111]">
            <span className="font-semibold text-purple-600 dark:text-purple-400 text-sm uppercase tracking-wide">3. Pending Next Steps</span>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
              Highlights who currently owns the next action (e.g., benefits team approval, employee signing document) to avoid dropped cases.
            </p>
          </div>
        </div>

        <p className="my-5">
          When configured for live chat in Service Operations Workspace or HR Agent Workspace, Chat Summarization generates an automatic briefing the exact moment a conversation transfers from Virtual Agent to a live HR representative, completely removing the need for the employee to re-explain their situation.
        </p>
      </section>

      {/* Section 6: Automated HR Knowledge Generation */}
      <section id="kb-article-generation">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Automated HR Knowledge Generation
        </h3>
        <p className="my-5">
          One of the highest-ROI capabilities of Now Assist for HRSD is <strong>Knowledge Generation</strong>. When an HR specialist resolves a novel or frequently asked question, clicking <em>"Generate Knowledge Article"</em> triggers an automated draft generation flow.
        </p>
        <p className="my-5">
          The skill extracts the problem description and resolution steps, strips out employee-specific identifiers, formats the content according to company HR KB templates, and places the draft directly into the approval workflow of the appropriate Knowledge Base.
        </p>

        <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-5 bg-gray-50 dark:bg-[#111111] my-4">
          <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white mb-2">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            <span>Knowledge Generation Governance Workflow</span>
          </div>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <li><strong>Trigger:</strong> HR agent resolves case on <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_hr_core_case</code> and triggers <em>Generate KB</em>.</li>
            <li><strong>Anonymization:</strong> Employee name, employee ID, and location specific attributes are replaced with generic roles (e.g., <em>"Salaried US Employee"</em>).</li>
            <li><strong>Draft Creation:</strong> A record is created in <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">kb_knowledge</code> with Workflow State = <em>Draft</em>.</li>
            <li><strong>Governance Review:</strong> The article is routed to the HR Knowledge Author or HR Operations Manager for legal and policy verification before publication.</li>
          </ol>
        </div>
      </section>

      {/* Section 7: Prompt Studio & Tone Customization */}
      <section id="prompt-studio-hrsd">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Prompt Studio & Tone Customization
        </h3>
        <p className="my-5">
          HR communications require an empathetic, professional tone that complies with organizational culture. Prompt Studio allows administrators to tune system instructions, define persona variables, and test generation outputs.
        </p>

        <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs my-4 overflow-x-auto">
          <div className="text-gray-400 mb-2">// Sample Prompt Studio System Instruction for HR Agent Assist</div>
          <div>{`You are an enterprise HR Operations specialist at a global firm.`}</div>
          <div>{`Your objective is to summarize the employee case with absolute precision, confidentiality, and empathy.`}</div>
          <div>{`- Never disclose medical diagnoses, specific financial amounts, or domestic relationship details.`}</div>
          <div>{`- If an Employee Relations incident is referenced, state only: "Referred to ER team for specialized review."`}</div>
          <div>{`- Use neutral, supportive language avoiding bureaucratic jargon.`}</div>
          <div>{`- Format output into: Summary, Key Milestones, Action Required.`}</div>
        </div>
      </section>

      {/* Section 8: Assignment */}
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
              Open <strong>Now Assist Admin</strong> and navigate to <strong>Features &gt; Core Business &gt; HRSD Case Summarization</strong>.
            </li>
            <li className="leading-relaxed">
              Enable the skill for <strong>HR Agent Workspace</strong> and set the trigger condition to <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">active=true</code> on <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_hr_core_case</code>.
            </li>
            <li className="leading-relaxed">
              Navigate to <strong>Generative AI Controller &gt; Data Masking Rules</strong> and create a rule for SSN patterns (<code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">\d&#123;3&#125;-\d&#123;2&#125;-\d&#123;4&#125;</code>) targeting HR case description and comments.
            </li>
            <li className="leading-relaxed">
              Create a test HR Case with a mock inquiry containing an SSN and 4 journal entries. Generate the case summary in HR Agent Workspace and verify that the SSN appears as <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">[REDACTED_SSN]</code>.
            </li>
            <li className="leading-relaxed">
              Inspect <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sys_generative_ai_log.list</code> to confirm the outbound prompt was masked prior to execution.
            </li>
          </ol>
        </div>
      </section>

      {/* Section 9: Knowledge check */}
      <section id="knowledge-check">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Knowledge check
        </h3>
        <p className="my-5">
          Verify your mastery of Now Assist for HRSD concepts before proceeding:
        </p>
        <div className="space-y-4 my-6">
          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>Why must Employee Relations (ER) cases receive dedicated security rules for Now Assist?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Employee Relations cases (<code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_hr_er_case</code>) contain confidential allegations, grievances, and legal risks. Generative AI summaries must be restricted exclusively to credentialed ER specialists to prevent unauthorized disclosure of sensitive personnel matters.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>How does Generative AI data masking protect employee PII?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Data masking intercepts outbound prompts at the Generative AI Controller layer, replaces sensitive regex matches (such as SSNs, bank accounts, or health records) with synthetic tokens like <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">[REDACTED_SSN]</code>, ensuring sensitive data is never transmitted to or processed by the LLM.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>What lifecycle stage does an auto-generated HR Knowledge Article enter when created?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              It enters the <strong>Draft</strong> state within the <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">kb_knowledge</code> table, where it requires manual review and approval by an authorized HR Knowledge Manager before being published to employees.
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
          Explore these official ServiceNow documentation and training links to deepen your HRSD GenAI implementation expertise:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-intelligent-experiences/page/administer/now-assist-hrsd/concept/now-assist-hrsd.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Official Documentation &mdash; Now Assist for HR Service Delivery
            </a>
          </li>
          <li>
            <a href="https://nowlearning.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              Now Learning: Now Assist for HRSD Implementation Micro-Certification
            </a>
          </li>
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-intelligent-experiences/page/administer/generative-ai-controller/concept/generative-ai-masking.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Docs: Configuring Generative AI Data Masking &amp; Privacy Rules
            </a>
          </li>
        </ul>
      </section>

    </div>
  ),
};
