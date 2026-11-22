import React from 'react';
import { 
  AlertTriangle, 
  ExternalLink,
  CheckCircle2,
  Code2,
  Terminal,
  Cpu,
  Layers,
  Sparkles,
  GitBranch,
  ShieldCheck
} from 'lucide-react';
import type { LessonContent } from '../nowAssistTypes';

export const customAppDevAiLesson: LessonContent = {
  slug: 'custom-app-dev-ai-solutions',
  aliases: ['custom-app-dev-build-custom-ai-solutions'],
  title: 'Custom App Development: Build Custom AI Solutions (O)',
  subtitle: 'Architecting Custom Generative AI Capabilities, Scripting with Generative AI Controller, and Crafting Custom Flow Designer GenAI Skills.',
  moduleTitle: 'Creator & Custom AI Solutions',
  moduleIndex: 8,
  lessonIndex: 1,
  duration: '60 min read & lab',
  level: 'Advanced',
  category: 'Custom Application Development & GenAI Architecture',
  overview: 'Move beyond standard out-of-the-box skills by building bespoke Generative AI capabilities for your custom scoped applications. Master the Generative AI Controller (sn_genc) scriptable APIs, configure custom Prompt Studio skills with input bindings, connect external LLMs (Azure OpenAI, Claude, Vertex AI), and orchestrate AI actions inside Flow Designer.',
  toc: [
    { id: 'introduction', title: 'Introduction' },
    { id: 'lesson-overview', title: 'Lesson overview' },
    { id: 'genai-controller-architecture', title: 'Generative AI Controller Architecture' },
    { id: 'scripting-sn-genc', title: 'Server-Side Scripting with sn_genc.GenAI' },
    { id: 'prompt-studio-custom-skills', title: 'Building Custom Skills in Prompt Studio' },
    { id: 'flow-designer-genai-actions', title: 'Flow Designer & Integration Hub AI Actions' },
    { id: 'external-llm-connectors', title: 'Connecting External LLMs vs Now LLM' },
    { id: 'token-governance-monitoring', title: 'Token Governance & Performance Monitoring' },
    { id: 'assignment', title: 'Assignment' },
    { id: 'knowledge-check', title: 'Knowledge check' },
    { id: 'additional-resources', title: 'Additional resources' },
  ],
  assignment: {
    title: 'Assignment',
    description: 'Execute these hands-on steps in your Personal Developer Instance (PDI) to build and deploy a custom Generative AI skill in a scoped application.',
    tasks: [
      'In App Engine Studio or Studio, create a new Scoped Application named "DevOps Bug Triage" with a custom table u_bug_report.',
      'Navigate to Prompt Studio and author a new Custom Skill named "Parse Error Stacktrace to Markdown Bug Report".',
      'Define input variables: {{error_log}} (string) and {{environment}} (string) with structured system instructions requiring JSON output.',
      'Write a server-side Script Include or Business Rule invoking sn_genc.GenAI to execute your custom prompt skill dynamically.',
      'Test execution with a sample Java/JavaScript stack trace and verify the parsed JSON response in sys_generative_ai_log.list.',
    ],
  },
  prevLesson: {
    slug: 'finance-supply-chain-apo-spo-slo',
    title: 'Finance & Supply Chain: APO, SPO, SLO Implementer',
  },
  nextLesson: {
    slug: 'now-assist-for-creator',
    title: 'Now Assist for Creator Implementer',
  },
  renderContent: () => (
    <div className="space-y-6 text-[16px] text-gray-700 dark:text-gray-300 leading-7 font-normal">

      {/* Section 1: Introduction */}
      <section id="introduction">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Introduction
        </h3>
        <p className="my-5">
          Out-of-the-box Now Assist skills—like incident summarization, chat wrap-ups, and resolution note generation—solve the most common enterprise collaboration challenges. But real-world enterprise applications rarely look like standard textbook ITSM tickets.
        </p>
        <p className="my-5">
          Organizations run custom scoped applications for clinical trial tracking, aviation maintenance logs, trade compliance auditing, bespoke ERP integrations, and internal fraud investigations. In these scenarios, you need <strong>custom generative AI capabilities</strong>: domain-specific prompt engineering, proprietary input variable bindings, structured JSON schema enforcement, and seamless orchestration within Flow Designer and GlideScript.
        </p>
        <p className="my-5">
          ServiceNow provides a robust developer SDK through the <strong>Generative AI Controller</strong> (<code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_genc</code>) and <strong>Prompt Studio</strong>, enabling developers to build, test, version, and govern custom AI workflows without compromising enterprise security.
        </p>
      </section>

      {/* Section 2: Lesson overview */}
      <section id="lesson-overview">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Lesson overview
        </h3>
        <p className="my-5">
          In this advanced developer module, you will learn how to build custom Generative AI solutions from scratch:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>Generative AI Controller (<code className="font-mono text-xs">sn_genc</code>):</strong> Understand the abstraction layer connecting ServiceNow scripts to underlying foundational models.</li>
          <li><strong>Scriptable GenAI APIs:</strong> Write server-side JavaScript to invoke prompt templates, pass dynamic record contexts, and parse structured model responses.</li>
          <li><strong>Custom Skills in Prompt Studio:</strong> Design system instructions, configure input parameters, tune temperature settings, and leverage few-shot prompt techniques.</li>
          <li><strong>Flow Designer Integration:</strong> Build no-code/low-code automated workflows that trigger AI generation, evaluate results, and branch based on model confidence.</li>
          <li><strong>Model Selection &amp; External Endpoints:</strong> Evaluate when to leverage the on-platform Now LLM versus external enterprise endpoints (Azure OpenAI, Claude, Google Cloud Vertex AI).</li>
          <li><strong>Telemetry &amp; Governance:</strong> Monitor token budgets, response latency, and exception handling using <code className="font-mono text-xs">sys_generative_ai_log</code>.</li>
        </ul>
      </section>

      {/* Section 3: Generative AI Controller Architecture */}
      <section id="genai-controller-architecture">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Generative AI Controller Architecture
        </h3>
        <p className="my-5">
          The <strong>Generative AI Controller</strong> acts as an intelligent proxy between ServiceNow application logic and Large Language Models. Rather than hard-coding raw REST calls to individual model providers, developers call unified platform APIs.
        </p>

        <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-gray-50 dark:bg-[#111111] my-6">
          <div className="flex items-center gap-2 mb-3 font-semibold text-gray-900 dark:text-white">
            <Cpu className="w-5 h-5 text-purple-600" />
            <span>The Generative AI Controller Abstraction Stack</span>
          </div>
          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
            <div className="p-3 bg-white dark:bg-[#18181b] rounded border border-gray-100 dark:border-gray-800">
              <span className="font-semibold text-gray-900 dark:text-white">Application Tier:</span>
              <p className="mt-1">Scoped Apps, Business Rules, Script Includes, Flow Designer Flows, and UI Actions calling standard APIs.</p>
            </div>
            <div className="p-3 bg-white dark:bg-[#18181b] rounded border border-gray-100 dark:border-gray-800">
              <span className="font-semibold text-gray-900 dark:text-white">Controller Tier (<code className="font-mono text-xs">sn_genc</code>):</span>
              <p className="mt-1">Handles credential alias resolution, prompt template variable interpolation, outbound data masking, and rate-limiting throttling.</p>
            </div>
            <div className="p-3 bg-white dark:bg-[#18181b] rounded border border-gray-100 dark:border-gray-800">
              <span className="font-semibold text-gray-900 dark:text-white">Provider Tier:</span>
              <p className="mt-1">Routes requests to the target model: ServiceNow Hosted Now LLM, Azure OpenAI (GPT-4o), Google Cloud Vertex AI (Gemini), or Anthropic Claude.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Server-Side Scripting with sn_genc.GenAI */}
      <section id="scripting-sn-genc">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Server-Side Scripting with sn_genc.GenAI
        </h3>
        <p className="my-5">
          Developers can invoke custom generative AI skills directly from server-side scripts (Script Includes, Business Rules, Scheduled Jobs, or Background Scripts) using the <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_genc.GenAI</code> namespace.
        </p>

        <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs my-4 overflow-x-auto">
          <div className="text-gray-400 mb-2">// Server-Side Script Include invoking a custom GenAI Skill</div>
          <div>{`var CustomAiTriage = Class.create();`}</div>
          <div>{`CustomAiTriage.prototype = {`}</div>
          <div>{`    initialize: function() {},`}</div>
          <br/>
          <div>{`    analyzeStackTrace: function(logText, environmentName) {`}</div>
          <div>{`        try {`}</div>
          <div>{`            // 1. Prepare dynamic input payload`}</div>
          <div>{`            var inputPayload = {`}</div>
          <div>{`                "error_log": logText,`}</div>
          <div>{`                "environment": environmentName`}</div>
          <div>{`            };`}</div>
          <br/>
          <div>{`            // 2. Invoke custom skill configured in Prompt Studio`}</div>
          <div>{`            var skillExecution = new sn_genc.GenAI();`}</div>
          <div>{`            var response = skillExecution.executeSkill({`}</div>
          <div>{`                skill_name: "devops_stacktrace_parser",`}</div>
          <div>{`                inputs: inputPayload,`}</div>
          <div>{`                options: {`}</div>
          <div>{`                    temperature: 0.1,`}</div>
          <div>{`                    max_tokens: 1024`}</div>
          <div>{`                }`}</div>
          <div>{`            });`}</div>
          <br/>
          <div>{`            // 3. Handle model output`}</div>
          <div>{`            if (response && response.status === "SUCCESS") {`}</div>
          <div>{`                var parsedOutput = JSON.parse(response.output_text);`}</div>
          <div>{`                return {`}</div>
          <div>{`                    success: true,`}</div>
          <div>{`                    rootCause: parsedOutput.root_cause,`}</div>
          <div>{`                    suggestedFix: parsedOutput.suggested_fix,`}</div>
          <div>{`                    severity: parsedOutput.severity`}</div>
          <div>{`                };`}</div>
          <div>{`            } else {`}</div>
          <div>{`                gs.error("GenAI execution failed: " + response.error_message);`}</div>
          <div>{`                return { success: false, error: response.error_message };`}</div>
          <div>{`            }`}</div>
          <div>{`        } catch (ex) {`}</div>
          <div>{`            gs.error("Exception in CustomAiTriage: " + ex.getMessage());`}</div>
          <div>{`            return { success: false, error: ex.getMessage() };`}</div>
          <div>{`        }`}</div>
          <div>{`    },`}</div>
          <br/>
          <div>{`    type: 'CustomAiTriage'`}</div>
          <div>{`};`}</div>
        </div>
      </section>

      {/* Section 5: Building Custom Skills in Prompt Studio */}
      <section id="prompt-studio-custom-skills">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Building Custom Skills in Prompt Studio
        </h3>
        <p className="my-5">
          <strong>Prompt Studio</strong> is the dedicated engineering environment within Now Assist Admin for authoring, versioning, and testing custom prompt definitions.
        </p>

        <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-5 bg-gray-50 dark:bg-[#111111] my-4">
          <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white mb-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>Key Components of an Enterprise Prompt Definition</span>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <li><strong>System Instructions:</strong> Sets the persistent role, behavioral guardrails, and output format constraints (e.g., <em>"You are a DevOps code reviewer. Output only RFC 8259 compliant JSON."</em>).</li>
            <li><strong>Input Bindings:</strong> Template placeholders (<code className="font-mono text-xs">&#123;&#123;input_var&#125;&#125;</code>) mapped to table fields, GlideRecord queries, or runtime script parameters.</li>
            <li><strong>Few-Shot Demonstrations:</strong> Providing 2-3 sample pairs of inputs and expected outputs inside the prompt, drastically reducing hallucination and guaranteeing uniform formatting.</li>
            <li><strong>Hyperparameters:</strong> Temperature (0.0 to 1.0), Top-P nucleus sampling, and max completion tokens.</li>
          </ul>
        </div>
      </section>

      {/* Section 6: Flow Designer & Integration Hub AI Actions */}
      <section id="flow-designer-genai-actions">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Flow Designer &amp; Integration Hub AI Actions
        </h3>
        <p className="my-5">
          For low-code development, ServiceNow provides drag-and-drop Generative AI actions within <strong>Flow Designer</strong>.
        </p>
        <p className="my-5">
          Common architectural patterns include:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
          <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-[#111111]">
            <div className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400 mb-2">
              <GitBranch className="w-5 h-5" />
              <span>Conditional AI Branching</span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-300">
              A flow triggers an AI action to classify an inbound customer email into one of five intent categories. The flow inspects the returned category string and dynamically branches to specialized fulfillment subflows.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4 bg-white dark:bg-[#111111]">
            <div className="flex items-center gap-2 font-semibold text-blue-600 dark:text-blue-400 mb-2">
              <ShieldCheck className="w-5 h-5" />
              <span>Human-in-the-Loop Approvals</span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-300">
              The AI action generates a draft response or database update, but rather than applying changes directly, the flow pauses and creates an approval or review task in the workspace for human sign-off.
            </p>
          </div>
        </div>
      </section>

      {/* Section 7: Connecting External LLMs vs Now LLM */}
      <section id="external-llm-connectors">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Connecting External LLMs vs Now LLM
        </h3>
        <p className="my-5">
          When building custom AI solutions, architects choose between the <strong>ServiceNow Hosted Now LLM</strong> and <strong>External Third-Party LLM Endpoints</strong>:
        </p>

        <div className="overflow-x-auto my-6">
          <table className="w-full text-left border-collapse border border-gray-200 dark:border-gray-800 text-sm">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white">
                <th className="p-3 border border-gray-200 dark:border-gray-700">Criteria</th>
                <th className="p-3 border border-gray-200 dark:border-gray-700">ServiceNow Hosted Now LLM</th>
                <th className="p-3 border border-gray-200 dark:border-gray-700">External LLM (Azure OpenAI / Vertex)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              <tr>
                <td className="p-3 font-semibold">Hosting &amp; Residency</td>
                <td className="p-3">Within ServiceNow data centers; zero data egress.</td>
                <td className="p-3">Customer-managed cloud subscription (Azure / GCP / AWS).</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Specialized Pre-training</td>
                <td className="p-3">Tuned natively for IT, workflow automation, and ServiceNow schemas.</td>
                <td className="p-3">General foundational intelligence; requires prompt grounding.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Licensing Model</td>
                <td className="p-3">Included in Now Assist Assist Pack capacity tokens.</td>
                <td className="p-3">Direct cloud billing with Microsoft/Google/OpenAI.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Setup Complexity</td>
                <td className="p-3">Zero-config out of the box.</td>
                <td className="p-3">Requires Connection &amp; Credential Aliases (<code className="font-mono text-xs">sys_alias</code>) and API keys.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 8: Token Governance & Performance Monitoring */}
      <section id="token-governance-monitoring">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Token Governance &amp; Performance Monitoring
        </h3>
        <p className="my-5">
          Every custom GenAI execution must be audited to monitor platform health, token burn rates, and latency:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>Audit Log Table (<code className="font-mono text-xs">sys_generative_ai_log</code>):</strong> Records execution timestamps, duration in milliseconds, input prompt tokens, output completion tokens, caller user ID, and full request/response payloads.</li>
          <li><strong>Circuit Breaking:</strong> Implement guardrails in your Script Includes to catch rate limits (HTTP 429) or timeouts, falling back to heuristic or human workflows.</li>
          <li><strong>Token Budgeting:</strong> Truncate long journal entries and server logs before injecting them into prompt variables to avoid exceeding model context windows.</li>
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
              Open <strong>Now Assist Admin &gt; Prompt Studio</strong> and click <strong>Create Custom Skill</strong>.
            </li>
            <li className="leading-relaxed">
              Name your skill <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">devops_bug_parser</code>, set input variables <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">stack_trace</code> and <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">env</code>, and instruct the model to return valid JSON containing <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">root_cause</code> and <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">recommended_fix</code>.
            </li>
            <li className="leading-relaxed">
              Navigate to <strong>System Definition &gt; Scripts - Background</strong> and run a script calling <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">new sn_genc.GenAI().executeSkill(...)</code> with a sample error trace.
            </li>
            <li className="leading-relaxed">
              Verify that the response returns valid JSON, and check <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sys_generative_ai_log.list</code> to measure execution duration and total token consumption.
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
          Verify your mastery of Custom Generative AI solution development:
        </p>
        <div className="space-y-4 my-6">
          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>What is the primary architectural purpose of the Generative AI Controller (sn_genc)?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              It serves as an enterprise abstraction and gateway layer that decouples application logic from specific LLM providers, while enforcing platform credential management, data masking rules, rate limiting, and centralized telemetry auditing.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>How can you guarantee that a custom skill outputs strictly structured JSON?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              By combining explicit system instructions defining the JSON schema, setting a low temperature (0.0 to 0.2), and including few-shot demonstrations showing exact input-to-JSON pairings in the prompt definition.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>Where can an administrator view token consumption and execution latency for custom AI calls?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              In the <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sys_generative_ai_log</code> table, which logs prompt tokens, completion tokens, response latency in milliseconds, user context, and status codes for every execution.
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
          Explore these developer guides and API references to master custom ServiceNow AI development:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-intelligent-experiences/page/administer/generative-ai-controller/concept/generative-ai-controller.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Official Documentation &mdash; Generative AI Controller
            </a>
          </li>
          <li>
            <a href="https://developer.servicenow.com/dev.do#!/reference/api/xanadu/server/sn_genc-namespace/GenAIScopedAPI" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Developer Portal &mdash; sn_genc.GenAI Scoped API Reference
            </a>
          </li>
          <li>
            <a href="https://nowlearning.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              Now Learning: Build Custom Generative AI Solutions on the Now Platform
            </a>
          </li>
        </ul>
      </section>

    </div>
  ),
};
