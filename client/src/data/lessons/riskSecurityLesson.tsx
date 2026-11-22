import React from 'react';
import { 
  AlertTriangle, 
  ExternalLink,
  CheckCircle2,
  ShieldAlert,
  Lock,
  FileCheck2,
  Bug,
  Eye,
  Activity
} from 'lucide-react';
import type { LessonContent } from '../nowAssistTypes';

export const riskSecurityLesson: LessonContent = {
  slug: 'risk-security-grc-secops',
  aliases: ['grc-irm-secops-sir-implementer'],
  title: 'Risk & Security: GRC/IRM & SecOps/SIR Implementer',
  subtitle: 'Harness AI to automate regulatory policy gap analysis, control test reasoning, and rapid security incident blast-radius timeline reconstruction.',
  moduleTitle: 'Risk, Security & Governance',
  moduleIndex: 5,
  lessonIndex: 1,
  duration: '45 min read & lab',
  level: 'Advanced',
  category: 'Security Operations & Risk Management',
  overview: 'This advanced implementer guide explores the deployment of Now Assist across enterprise cyber defense and regulatory compliance. Master the configuration of automated Security Incident Response (SIR) timeline generation, MITRE ATT&CK technique mapping, phishing header analysis, and Integrated Risk Management (IRM) policy gap assessments against frameworks like NIST CSF 2.0 and DORA.',
  toc: [
    { id: 'introduction', title: 'Introduction' },
    { id: 'lesson-overview', title: 'Lesson overview' },
    { id: 'secops-sir-ai-triage', title: 'SecOps / SIR: Rapid Triage & Blast-Radius Timeline Analysis' },
    { id: 'mitre-attack-mapping', title: 'Automated MITRE ATT&CK Mapping & Threat Intelligence' },
    { id: 'post-incident-reporting', title: 'Post-Incident Review (PIR) Automated Documentation' },
    { id: 'grc-irm-policy-gap', title: 'GRC / IRM: Regulatory Framework Gap Analysis' },
    { id: 'control-testing-reasoning', title: 'AI-Assisted Control Testing & Evidence Verification' },
    { id: 'assignment', title: 'Assignment' },
    { id: 'knowledge-check', title: 'Knowledge check' },
    { id: 'additional-resources', title: 'Additional resources' },
  ],
  assignment: {
    title: 'Assignment',
    description: 'Investigate and summarize a staged cyber incident in Security Incident Response using Now Assist.',
    tasks: [
      'Navigate to Plugins and verify the Now Assist for Security Operations (sn_nowassist_secops) plugin.',
      'Open Security Incident Response Workspace and inspect an active Security Incident (sn_si_incident).',
      'Trigger Security Incident Summarization to review chronological artifact extraction (IPs, hashes, compromised accounts).',
      'Review the generated MITRE ATT&CK tactics (e.g., Initial Access, Lateral Movement) identified by the AI model.',
      'Inspect the Post-Incident Review draft generator and verify executive breach notification alignment.',
    ],
  },
  prevLesson: {
    slug: 'crm-industry-csm-fsm-fso-psds',
    title: 'CRM & Industry: CSM, FSM, FSO & PSDS Implementer',
  },
  nextLesson: {
    slug: 'core-business-hrsd',
    title: 'Core Business: HRSD Implementer',
  },
  renderContent: () => (
    <div className="space-y-6 text-[16px] text-gray-700 dark:text-gray-300 leading-7 font-normal">

      {/* Section 1: Introduction */}
      <section id="introduction">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Introduction
        </h3>
        <p className="my-5">
          In cybersecurity, every second counts. When an advanced persistent threat (APT) infiltrates an enterprise network, Security Operations Center (SOC) analysts must parse tens of thousands of firewall logs, endpoint telemetry records, and suspicious email headers to determine the blast radius before exfiltration occurs.
        </p>
        <p className="my-5">
          Simultaneously, Chief Information Security Officers (CISOs) and compliance officers are besieged by shifting global regulations: the European Union's <em>DORA (Digital Operational Resilience Act)</em>, <em>NIS2</em>, and the <em>SEC Cybersecurity Disclosure Rules</em>.
        </p>
        <p className="my-5">
          <strong>Now Assist for Risk &amp; Security</strong> combines the raw speed of generative AI with the structural discipline of the Now Platform:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>SecOps / SIR:</strong> Reconstructs complex breach timelines in seconds, extracting Indicators of Compromise (IoCs) and mapping observed behaviors directly to the <strong>MITRE ATT&amp;CK</strong> framework.</li>
          <li><strong>GRC / IRM:</strong> Analyzes dense regulatory mandates, identifies gaps in internal policy statements (<code className="font-mono text-xs">sn_grc_policy</code>), and evaluates audit control evidence automatically.</li>
        </ul>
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
          <li>How to activate and configure Now Assist for SecOps (<code>sn_nowassist_secops</code>) and IRM (<code>sn_nowassist_irm</code>).</li>
          <li>Generating incident summaries and threat artifact extractions on table <code>sn_si_incident</code>.</li>
          <li>Mapping suspicious command-line executions to MITRE ATT&amp;CK Tactics and Techniques.</li>
          <li>Automating Post-Incident Review (PIR) reports for executive and regulatory reporting.</li>
          <li>Conducting automated policy gap assessments against NIST CSF 2.0, ISO 27001, and DORA.</li>
          <li>Evaluating control test evidence and generating audit trail justifications.</li>
        </ul>
      </section>

      {/* Section 3: SecOps / SIR AI Triage */}
      <section id="secops-sir-ai-triage">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          SecOps / SIR: Rapid Triage &amp; Blast-Radius Timeline Analysis
        </h3>
        <p className="my-5">
          Security incidents on table <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_si_incident</code> contain high-velocity technical artifacts: SIEM alerts from Splunk or Microsoft Sentinel, EDR hits from CrowdStrike, and user reports.
        </p>
        <p className="my-5">
          Now Assist scans all linked Observable items, configuration items, and threat intelligence feeds to generate an operational briefing:
        </p>

        <div className="rounded-xl overflow-hidden bg-slate-800 dark:bg-slate-800/70 text-slate-200 shadow-lg font-mono text-sm leading-6 my-6">
          <div className="bg-slate-900/70 px-4 py-2 text-xs text-slate-400 border-b border-slate-700/50 flex justify-between items-center">
            <span>Security Incident Chronological Briefing</span>
            <span>sn_si_incident &rarr; Now Assist</span>
          </div>
          <pre className="p-5 overflow-x-auto">
            <code>{`[SECURITY INCIDENT BRIEFING: SEC0010482]
Threat Classification: Phishing Credential Harvest & Lateral Movement
Severity: High (CVSS Score 8.4)
Compromised Account: sarah.jenkins@company.com (Finance Analyst)

Chronological Timeline:
- 08:14 UTC: Malicious email received with subject 'Q3 Payroll Audit'. 
  Sender IP: 198.51.100.44 (Associated with Threat Actor UNC2452).
- 08:22 UTC: User clicked link to fake SSO landing page 'https://login-auth-verify.net'.
- 08:31 UTC: Suspicious PowerShell execution on workstation 'WS-FIN-084':
  'powershell.exe -enc JABzAD0ATgBlAHcALQBPAGIAagBlAGMAdA...'
- 08:45 UTC: Outbound C2 beaconing detected to IP 203.0.113.19.

Containment Actions Recommended:
1. Isolate workstation 'WS-FIN-084' via EDR Integration Flow
2. Revoke active Azure AD / Okta session tokens for sarah.jenkins
3. Block external IPs on Palo Alto perimeter firewalls`}</code>
          </pre>
        </div>
      </section>

      {/* Section 4: MITRE ATT&CK Mapping */}
      <section id="mitre-attack-mapping">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Automated MITRE ATT&amp;CK Mapping &amp; Threat Intelligence
        </h3>
        <p className="my-5">
          Junior analysts often struggle to correlate raw command lines with formal threat frameworks. Now Assist ingests process execution logs and maps them directly to the <strong>MITRE ATT&amp;CK matrix</strong>:
        </p>

        <div className="overflow-x-auto my-6">
          <table className="w-full text-left text-sm border-collapse border border-gray-200 dark:border-gray-800">
            <thead className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white font-semibold">
              <tr>
                <th className="p-3 border border-gray-200 dark:border-gray-800">Observed Telemetry</th>
                <th className="p-3 border border-gray-200 dark:border-gray-800">MITRE Tactic</th>
                <th className="p-3 border border-gray-200 dark:border-gray-800">Technique ID</th>
                <th className="p-3 border border-gray-200 dark:border-gray-800">Now Assist Contextual Insight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              <tr>
                <td className="p-3 font-mono text-xs">Phishing link with credential spoof</td>
                <td className="p-3 font-medium text-red-600 dark:text-red-400">Initial Access</td>
                <td className="p-3 font-mono text-xs">T1566.002</td>
                <td className="p-3">Detected brand impersonation targeting Microsoft 365 credentials.</td>
              </tr>
              <tr>
                <td className="p-3 font-mono text-xs">Base64 obfuscated PowerShell</td>
                <td className="p-3 font-medium text-amber-600 dark:text-amber-400">Defense Evasion</td>
                <td className="p-3 font-mono text-xs">T1027</td>
                <td className="p-3">Automated deobfuscation extracted in-memory payload download URL.</td>
              </tr>
              <tr>
                <td className="p-3 font-mono text-xs">Net user /domain query</td>
                <td className="p-3 font-medium text-blue-600 dark:text-blue-400">Discovery</td>
                <td className="p-3 font-mono text-xs">T1087.002</td>
                <td className="p-3">Adversary enumerating Domain Admins group members.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 5: Post-Incident Reporting */}
      <section id="post-incident-reporting">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Post-Incident Review (PIR) Automated Documentation
        </h3>
        <p className="my-5">
          After a high-priority incident is contained, regulatory bodies (e.g., GDPR 72-hour notification requirements, HIPAA, and SEC regulations) require comprehensive post-incident documentation.
        </p>
        <p className="my-5">
          Now Assist synthesizes all closed work notes, affected CIs, data exfiltration assessments, and timeline milestones into an executive-ready <strong>Post-Incident Review (PIR)</strong> report, reducing document drafting time from two days to twenty minutes.
        </p>
      </section>

      {/* Section 6: GRC / IRM Policy Gap */}
      <section id="grc-irm-policy-gap">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          GRC / IRM: Regulatory Framework Gap Analysis
        </h3>
        <p className="my-5">
          In Integrated Risk Management (IRM), compliance teams must maintain harmony between external authoritative documents (e.g., <em>NIST SP 800-53 Rev 5</em>) and internal enterprise policies (<code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_grc_policy</code>).
        </p>
        <p className="my-5">
          <strong>Now Assist for IRM</strong> (plugin <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_nowassist_irm</code>) compares regulatory clauses against internal control objectives:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li><strong>Gap Identification:</strong> Highlights requirements in newly imported regulations that lack corresponding Control Objectives in the instance.</li>
          <li><strong>Policy Revision Drafting:</strong> Proposes updated policy wording to satisfy newly introduced controls (e.g., adding multi-factor authentication requirements for third-party vendors).</li>
          <li><strong>Risk Statement Generation:</strong> Recommends quantified risk descriptions based on past audit findings.</li>
        </ul>
      </section>

      {/* Section 7: Control Testing Reasoning */}
      <section id="control-testing-reasoning">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          AI-Assisted Control Testing &amp; Evidence Verification
        </h3>
        <p className="my-5">
          During internal or external audits, compliance officers collect hundreds of evidence attachments (PDF configurations, screenshots, access logs) across table <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-xs">sn_grc_control_test</code>.
        </p>
        <p className="my-5">
          Now Assist inspects uploaded evidence attachments, verifies whether the evidence meets the control testing criteria, and writes a preliminary assessment for the human auditor:
        </p>
        <div className="flex gap-4 p-5 my-8 rounded-r-lg bg-gray-50 dark:bg-gray-900/40 border-l-4 border-l-emerald-500">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">
              Audit Readiness Best Practice
            </h4>
            <p className="text-[15px] text-gray-700 dark:text-gray-300 leading-relaxed m-0">
              Now Assist flags evidence that is dated outside the audit testing window (e.g., a password policy screenshot taken 8 months before the evaluation period), ensuring that compliance gaps are identified internally before external auditors discover them.
            </p>
          </div>
        </div>
      </section>

      {/* Section 8: Assignment */}
      <section id="assignment">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Assignment
        </h3>
        <ol className="border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40 rounded-xl p-6 sm:p-8 space-y-4 list-decimal pl-10 text-[15px]">
          <li className="leading-relaxed">
            In your Personal Developer Instance, verify that the <strong>Security Incident Response (sn_si)</strong> application is active.
          </li>
          <li className="leading-relaxed">
            Create a mock Security Incident with category <strong>Phishing</strong>. Add observables including a suspicious URL and an external source IP.
          </li>
          <li className="leading-relaxed">
            Trigger <strong>Security Incident Summarization</strong> in the SIR Workspace. Examine how the AI identifies the threat vector and extracts timeline milestones.
          </li>
          <li className="leading-relaxed">
            Review the <strong>MITRE ATT&amp;CK</strong> section of the summary to verify the identified tactics.
          </li>
          <li className="leading-relaxed">
            Navigate to <strong>sys_generative_ai_log.list</strong> to inspect prompt parameters, ensuring no unmasked passwords or sensitive credentials were transmitted.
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
              <span>How does Now Assist accelerate Security Incident Response (SIR) containment?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              It ingests thousands of raw SIEM logs, correlates disparate alerts into a clean chronological timeline, maps attacks to MITRE ATT&amp;CK tactics, and recommends specific containment actions (such as host isolation and session revocation).
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>What role does Now Assist play in GRC / IRM policy management?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              It compares external regulatory standards (like NIST CSF 2.0 or DORA) against internal company policies, highlights uncovered compliance gaps, and drafts updated policy clauses for governance committees.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#111111] p-4 cursor-pointer">
            <summary className="font-medium text-gray-900 dark:text-white select-none flex items-center justify-between">
              <span>Why is Post-Incident Review (PIR) automation critical for regulatory compliance?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">⌵</span>
            </summary>
            <div className="pt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 mt-3">
              Regulations such as GDPR and SEC disclosure mandates impose strict deadlines (e.g. 72 hours) for reporting breaches. Automated PIR drafting compiles verified timelines and data exposure assessments instantly for legal counsel.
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
          Explore these official ServiceNow guides and product documentation to deepen your Risk and Security AI expertise:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-security-management/page/product/security-incident-response/concept/now-assist-secops.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              ServiceNow Official Documentation &mdash; Now Assist for Security Operations
            </a>
          </li>
          <li>
            <a href="https://nowlearning.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              Now Learning: Security Incident Response (SIR) Implementation Specialist
            </a>
          </li>
          <li>
            <a href="https://docs.servicenow.com/bundle/xanadu-governance-risk-compliance/page/product/grc-risk/concept/now-assist-irm.html" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline font-medium">
              Integrated Risk Management &mdash; AI Policy Gap Assessment Guide
            </a>
          </li>
        </ul>
      </section>

    </div>
  ),
};
