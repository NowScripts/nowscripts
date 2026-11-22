import React from 'react';
import { 
  AlertTriangle, 
  ExternalLink,
  CheckCircle2,
  Wand2,
  Code2,
  Cpu,
  Layers,
  Sparkles,
  GitBranch,
  FileCode,
  ShieldAlert
} from 'lucide-react';
import type { LessonContent } from '../nowAssistTypes';

export const nowAssistCreatorLesson: LessonContent = {
  slug: 'now-assist-for-creator',
  aliases: ['now-assist-creator-micro', 'creator-implementer'],
  title: 'Now Assist for Creator Implementer (O, Micro)',
  subtitle: 'Supercharging Pro-Dev and Citizen Developers with Text-to-App, Text-to-Code, Text-to-Flow, and Script Modernization.',
  moduleTitle: 'Creator & Custom AI Solutions',
  moduleIndex: 8,
  lessonIndex: 2,
  duration: '45 min read & lab',
  level: 'Intermediate to Advanced',
  category: 'App Engine & Creator Workflows',
  overview: 'Accelerate digital product development on ServiceNow. This lesson teaches you how to implement and administer Now Assist for Creator (sn_nowassist_creator), leveraging Text-to-App in App Engine Studio, Text-to-Code in script editors, Text-to-Flow in Flow Designer, and enterprise code governance guardrails.',
  toc: [
    { id: 'introduction', title: 'Introduction' },
    { id: 'lesson-overview', title: 'Lesson overview' },
    { id: 'creator-suite-architecture', title: 'Now Assist for Creator Architecture' },
    { id: 'text-to-app-aes', title: 'Text-to-App in App Engine Studio' },
    { id: 'text-to-code-glide-development', title: 'Text-to-Code & Script Modernization' },
    { id: 'text-to-flow-orchestration', title: 'Text-to-Flow in Flow Designer' },
    { id: 'governance-code-guardrails', title: 'Governance, Roles & Quality Guardrails' },
    { id: 'assignment', title: 'Assignment' },
    { id: 'knowledge-check', title: 'Knowledge check' },
    { id: 'additional-resources', title: 'Additional resources' },
  ],
  assignment: {
    title: 'Assignment',
    description: 'Execute these hands-on steps in your Personal Developer Instance (PDI) to evaluate and configure Now Assist for Creator skills.',
    tasks: [
      'Confirm installation and licensing of Now Assist for Creator (sn_nowassist_creator) in your PDI on Washington DC or Xanadu.',
      'Open App Engine Studio (AES) and use Text-to-App with a prompt describing a "Fleet Vehicle Maintenance & Fuel Mileage Tracker".',
      'Inspect the AI-generated tables, fields, and user roles to ensure correct data normalization and relational bindings.',
      'Open a Business Rule editor and use Text-to-Code to generate a server-side script validating odometer readings and calculating miles per gallon.',
      'Open Flow Designer and use Text-to-Flow with a natural language prompt to generate an automated inspection reminder flow.',
    ],
  },
  prevLesson: {
    slug: 'custom-app-dev-ai-solutions',
    title: 'Custom App Development: Build Custom AI Solutions',
  },
  nextLesson: {
    slug: 'servicenow-ai-implementation-2d',
    title: 'ServiceNow AI Implementation (2D)',
  },
  renderContent: () => (
    <div className="space-y-6 text-[16px] text-gray-700 dark:text-gray-300 leading-7 font-normal">

      {/* Section 1: Introduction */}
      <section id="introduction">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Introduction
        </h3>
        <p className="my-5">
          Every organization has an insatiable demand for custom digital workflows, but traditional software development cycles—spanning specification writing, database schema design, manual coding, and testing—create severe IT backlogs.
        </p>
        <p className="my-5">
          <strong>Now Assist for Creator</strong> completely redesigns the software development lifecycle on the Now Platform. It acts as an expert pair-programmer and application architect embedded directly inside developer tools: <strong>App Engine Studio (AES)</strong>, the <strong>Studio Script Editor</strong>, and <strong>Flow Designer</strong>.
        </p>
        <p className="my-5">
          Whether you are a citizen developer building your first department tool or a Principal ServiceNow Architect refactoring legacy GlideScript into modern scoped APIs, Now Assist for Creator compresses development timelines from weeks to hours while enforcing strict enterprise coding standards.
        </p>
      </section>

      {/* Section 2: Lesson overview */}
      <section id="lesson-overview">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Lesson overview
        </h3>
        <p className="my-5">
          In this module, you will master the setup, administration, and governance of Now Assist for Creator:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>Suite Architecture:</strong> Understand the specialized code-generation models, scoped store plugin (<code className="font-mono text-xs">sn_nowassist_creator</code>), and IDE integration hooks.</li>
          <li><strong>Text-to-App:</strong> Transform conversational business problem statements into fully functional scoped applications with relational tables, form layouts, and roles.</li>
          <li><strong>Text-to-Code:</strong> Generate performant, secure GlideScript for Business Rules, Script Includes, and Client Scripts from natural language comments.</li>
          <li><strong>Code Explanation &amp; Modernization:</strong> Translate archaic, uncommented legacy JavaScript into human-readable walkthroughs and refactor outdated syntax.</li>
          <li><strong>Text-to-Flow:</strong> Translate end-to-end process diagrams into executable multi-step flows and subflows in Flow Designer.</li>
          <li><strong>Governance &amp; Guardrails:</strong> Configure role-based access (<code className="font-mono text-xs">now_assist_creator.admin</code>) and establish review gates to prevent hallucinations.</li>
        </ul>
      </section>

      {/* Section 3: Now Assist for Creator Architecture */}
      <section id="creator-suite-architecture">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Now Assist for Creator Architecture
        </h3>
        <p className="my-5">
          Unlike general-purpose coding assistants (like GitHub Copilot) that are trained primarily on generic web development (Python, React, C#), Now Assist for Creator is powered by a foundation model fine-tuned extensively on <strong>ServiceNow platform APIs, GlideRecord conventions, CSDM schema patterns, and Flow Designer structures</strong>.
        </p>

        <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-gray-50 dark:bg-[#111111] my-6">
          <div className="flex items-center gap-2 mb-3 font-semibold text-gray-900 dark:text-white">
            <Wand2 className="w-5 h-5 text-purple-600" />
            <span>The Creator Generative AI Ecosystem</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-600 dark:text-gray-300">
            <div className="p-3 bg-white dark:bg-[#18181b] rounded border border-gray-100 dark:border-gray-800">
              <span className="font-semibold text-gray-900 dark:text-white block mb-1">Text-to-App (AES)</span>
              Generates end-to-end application scaffolds, data models, and workspace experiences from conversational prompts.
            </div>
            <div className="p-3 bg-white dark:bg-[#18181b] rounded border border-gray-100 dark:border-gray-800">
              <span className="font-semibold text-gray-900 dark:text-white block mb-1">Text-to-Code (Editor)</span>
              Generates, completes, and explains JavaScript GlideScript in real time directly within the Monaco-based code editor.
            </div>
            <div className="p-3 bg-white dark:bg-[#18181b] rounded border border-gray-100 dark:border-gray-800">
              <span className="font-semibold text-gray-900 dark:text-white block mb-1">Text-to-Flow (Flow Designer)</span>
              Translates process requirements into trigger conditions, actions, decision tables, and notification stages.
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Text-to-App in App Engine Studio */}
      <section id="text-to-app-aes">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Text-to-App in App Engine Studio
        </h3>
        <p className="my-5">
          With <strong>Text-to-App</strong>, building a new custom business tool starts with a conversation. In App Engine Studio, a developer or business analyst types a prompt:
        </p>

        <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm italic text-gray-800 dark:text-gray-200 border-l-4 border-purple-500 my-4">
          "Build an office workspace reservation app where employees can book desks and meeting rooms, view floor plans, report maintenance issues on broken equipment, and managers can approve reservation extensions."
        </div>

        <p className="my-5">
          In seconds, Now Assist analyzes the prompt and auto-scaffolds:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>Data Schema:</strong> Creates normalized tables (e.g., <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">x_app_space</code>, <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">x_app_booking</code>) with fields (Capacity, Location, Status, Start/End Time), choice lists, and reference relationships.</li>
          <li><strong>Role Synthesis:</strong> Scaffolds granular roles (e.g., <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">x_app.user</code> and <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">x_app.manager</code>) with default Access Control Lists (ACLs).</li>
          <li><strong>User Interface:</strong> Auto-generates standard Form views, List layouts, and a dedicated workspace experience.</li>
        </ul>
      </section>

      {/* Section 5: Text-to-Code & Script Modernization */}
      <section id="text-to-code-glide-development">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Text-to-Code &amp; Script Modernization
        </h3>
        <p className="my-5">
          Writing boilerplate GlideRecord queries, GlideAggregate calculations, and REST integrations is time-consuming and error-prone. In the script editor, developers invoke <strong>Text-to-Code</strong> simply by typing a comment and pressing the generation shortcut.
        </p>

        <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs my-4 overflow-x-auto">
          <div className="text-gray-400 mb-2">// Developer types natural language comment:</div>
          <div className="text-purple-300">// Query all active hardware CIs assigned to the user that have not been audited in 90 days and set audit_flag to true</div>
          <br/>
          <div className="text-emerald-400">// Now Assist generates secure, scoped GlideRecord code:</div>
          <div>{`var grAsset = new GlideRecordSecure('cmdb_ci_hardware');`}</div>
          <div>{`grAsset.addQuery('assigned_to', current.assigned_to);`}</div>
          <div>{`grAsset.addQuery('operational_status', 1); // Operational`}</div>
          <div>{`grAsset.addEncodedQuery('last_audited<javascript:gs.daysAgoStart(90)');`}</div>
          <div>{`grAsset.query();`}</div>
          <br/>
          <div>{`while (grAsset.next()) {`}</div>
          <div>{`    grAsset.setValue('needs_audit', true);`}</div>
          <div>{`    grAsset.update();`}</div>
          <div>{`}`}</div>
        </div>

        <p className="my-5">
          Notice that Now Assist defaults to <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">GlideRecordSecure</code> to enforce platform security constraints and uses optimized encoded queries rather than inefficient full-table scans.
        </p>

        <p className="my-5">
          <strong>Code Explanation &amp; Refactoring:</strong> When examining complex legacy code written a decade ago, developers can highlight any script block and click <em>"Explain This Code"</em> to receive an instant, step-by-step plain English breakdown of parameters, edge cases, and side effects.
        </p>
      </section>

      {/* Section 6: Text-to-Flow in Flow Designer */}
      <section id="text-to-flow-orchestration">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Text-to-Flow in Flow Designer
        </h3>
        <p className="my-5">
          Flow Designer is the central engine for process automation on ServiceNow. With <strong>Text-to-Flow</strong>, developers generate multi-stage automation flows from conversational prompts:
        </p>

        <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-5 bg-gray-50 dark:bg-[#111111] my-4">
          <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white mb-2">
            <GitBranch className="w-5 h-5 text-indigo-500" />
            <span>Automated Flow Synthesis</span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
            Prompt: <em>"When an asset's state changes to In Maintenance, send an approval request to the department manager. If approved within 48 hours, create a technician work order task. If rejected or timed out, revert the asset state to Available."</em>
          </p>
          <div className="space-y-2 text-xs font-mono text-gray-700 dark:text-gray-300 bg-white dark:bg-[#18181b] p-3 rounded border border-gray-100 dark:border-gray-800">
            <div>[Trigger] Record Updated: alm_asset (install_status CHANGES TO In Maintenance)</div>
            <div>├── [Action 1] Ask For Approval: Department Manager (Due: 48 Hours)</div>
            <div>├── [Decision Branch] If Approved:</div>
            <div>│   └── [Action 2] Create Record: wm_task (Work Order Task)</div>
            <div>└── [Decision Branch] If Rejected / Timed Out:</div>
            <div>    └── [Action 3] Update Record: alm_asset (install_status = Available)</div>
          </div>
        </div>
      </section>

      {/* Section 7: Governance, Roles & Quality Guardrails */}
      <section id="governance-code-guardrails">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Governance, Roles &amp; Quality Guardrails
        </h3>
        <p className="my-5">
          Automated code generation introduces critical governance questions: How do we prevent low-quality code or hallucinated APIs from reaching production?
        </p>

        <div className="bg-amber-50 dark:bg-amber-950/30 border-l-4 border-amber-500 p-4 rounded-r-lg my-6">
          <div className="flex items-center gap-2 font-semibold text-amber-800 dark:text-amber-300">
            <ShieldAlert className="w-5 h-5" />
            <span>Enterprise Guardrail: The Human-in-the-Loop Principle</span>
          </div>
          <p className="mt-2 text-sm text-amber-700 dark:text-amber-200 leading-relaxed">
            AI-generated code must <strong>never</strong> be deployed directly to production without human review. Implementers should enforce mandatory Peer Reviews via Git/Studio source control and run ServiceNow Instance Scan checks on all generated artifacts before promotion through deployment pipelines.
          </p>
        </div>

        <p className="my-5">
          Access control is governed by two dedicated roles:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">now_assist_creator.admin</code>: Authorizes administrators to configure model settings, enable/disable Text-to-App, and monitor code generation logs.</li>
          <li><code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">now_assist_creator.user</code>: Grants developers access to inline code completions and flow generation tools.</li>
        </ul>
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
              Open <strong>App Engine Studio (AES)</strong> and select <strong>Build with Generative AI</strong>.
            </li>
            <li className="leading-relaxed">
              Input a business scenario: <em>"A company equipment lending library where employees borrow cameras, monitors, and projectors."</em>
            </li>
            <li className="leading-relaxed">
              Review the scaffolded schema in Table Builder. Modify one field to add a custom choice list (e.g., Condition: Excellent, Good, Fair).
            </li>
            <li className="leading-relaxed">
              Open <strong>Studio</strong>, create a Business Rule on your new table, and use <strong>Text-to-Code</strong> to generate an email notification script when return date is past due.
            </li>
            <li className="leading-relaxed">
              Use <strong>Text-to-Flow</strong> in Flow Designer to generate a 3-step notification flow and publish it.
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
          Verify your understanding of Now Assist for Creator capabilities:
        </p>
        <div className="space-y-4 my-6">
          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>Why is Now Assist for Creator superior to generic web coding assistants for ServiceNow development?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Because it is fine-tuned specifically on ServiceNow platform APIs, GlideRecord semantics, CSDM standards, scoped application rules, and Flow Designer structures, preventing invalid syntax and hallucinated methods common in generic models.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>What artifacts does Text-to-App automatically create in App Engine Studio?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              It automatically creates normalized relational database tables with field definitions, choices, reference keys, user security roles with ACLs, and default Workspace and Form user experiences.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>What role is required to administer and configure Now Assist for Creator features?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              The <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">now_assist_creator.admin</code> role is required to configure model settings, enable features, and review developer telemetry.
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
          Explore these official ServiceNow guides and courses to master Creator Workflows AI:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-application-development/page/build/app-engine-studio/concept/now-assist-creator.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Official Documentation &mdash; Now Assist for Creator
            </a>
          </li>
          <li>
            <a href="https://nowlearning.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              Now Learning: Now Assist for Creator Implementation Micro-Certification
            </a>
          </li>
          <li>
            <a href="https://developer.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Developer Portal &mdash; Text-to-Code Best Practices Guide
            </a>
          </li>
        </ul>
      </section>

    </div>
  ),
};
