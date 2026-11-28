import React from 'react';
import { 
  Compass, 
  Layers, 
  Database, 
  Shield, 
  Search, 
  Users, 
  Terminal, 
  AlertTriangle,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import type { LessonContent } from '../nowAssistTypes';

export const welcomeToServiceNowLesson: LessonContent = {
  slug: 'welcome-to-servicenow',
  aliases: ['welcome', 'servicenow-welcome', 'intro-to-servicenow'],
  title: 'Welcome to ServiceNow',
  subtitle: 'The enterprise platform mental model: multi-instance cloud architecture, relational data foundations, Next Experience UI navigation, and user security roles.',
  moduleTitle: 'Platform Foundations',
  moduleIndex: 1,
  lessonIndex: 1,
  duration: '20 min read & lab',
  level: 'Foundational',
  category: 'Platform Architecture',
  overview: 'This lesson establishes the bedrock mental model of the ServiceNow platform. You will explore the multi-instance cloud architecture that sets ServiceNow apart from legacy SaaS vendors, master Next Experience UI navigation (All menu, Favorites, History, Workspaces), dissect list and form anatomy, understand the universal user persona hierarchy, and execute essential admin hygiene in your Personal Developer Instance (PDI).',
  toc: [
    { id: 'introduction', title: 'Introduction' },
    { id: 'lesson-overview', title: 'Lesson overview' },
    { id: 'multi-instance-architecture', title: 'The Multi-Instance Architecture' },
    { id: 'navigating-next-experience-ui', title: 'Navigating Next Experience UI' },
    { id: 'lists-filters-and-breadcrumbs', title: 'Lists, Filters & Breadcrumbs' },
    { id: 'form-anatomy-and-formatters', title: 'Form Anatomy & Activity Streams' },
    { id: 'personas-and-impersonation', title: 'Personas & Impersonation Governance' },
    { id: 'assignment', title: 'Assignment' },
    { id: 'knowledge-check', title: 'Knowledge check' },
    { id: 'additional-resources', title: 'Additional resources' },
  ],
  assignment: {
    title: 'Assignment',
    description: 'Execute these foundational platform exploration steps in your ServiceNow Personal Developer Instance (PDI).',
    tasks: [
      'Log into developer.servicenow.com and wake up or verify your Personal Developer Instance (PDI) running Washington DC or Xanadu.',
      'Explore the Next Experience Unified Navigation banner: pin the All menu, add three operational tables to Favorites, and review History.',
      'Navigate to incident.list and build a composite breadcrumb filter (Active = true AND Priority in 1, 2) using condition builders.',
      'Open any Incident form and inspect the Form Header, Field Annotations, Section Tabs, and Activity Formatter stream.',
      'Practice user impersonation by impersonating an ITIL technician (e.g., Beth Anglin) and verifying view changes, then return to System Administrator.',
    ],
  },
  prevLesson: undefined,
  nextLesson: {
    slug: 'servicenow-administration-fundamentals',
    title: 'ServiceNow Administration Fundamentals',
  },
  renderContent: () => (
    <div className="space-y-6 text-[16px] text-gray-700 dark:text-gray-300 leading-7 font-normal">

      {/* Section 1: Introduction */}
      <section id="introduction">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Introduction
        </h3>
        <p className="my-5">
          Imagine joining a global corporation with 20,000 employees. On your first morning, you need a laptop, badge access to the office, a company email address, and enrollment in medical benefits.
        </p>
        <p className="my-5">
          In a legacy enterprise, this simple onboarding process is a nightmare. HR manages employee profiles in Workday; the IT help desk logs hardware requests in an on-premises Jira instance; Facilities tracks physical badges on an Excel spreadsheet; and Corporate Security grants VPN tokens via manual email approvals. Each department operates as an isolated digital island. Tickets get lost, handoffs stall for weeks, and nobody has visibility into the overarching status.
        </p>
        <p className="my-5">
          <strong>ServiceNow exists to solve this exact problem.</strong>
        </p>
        <p className="my-5">
          ServiceNow is not merely a "ticketing tool" or a help-desk software package. It is an enterprise cloud platform—often described as the <em>"platform of platforms"</em>—designed to orchestrate digital workflows across people, legacy systems, and modern AI agents. Whether an employee is reporting a server crash, requesting parental leave, provisioning a Kubernetes cluster, or remediating a security vulnerability, the interaction flows through a single, unified system of action.
        </p>
        <p className="my-5">
          In this lesson, you will build the foundational mental model required for any ServiceNow administrator or developer. You will understand how ServiceNow's unique multi-instance architecture guarantees data isolation, learn to navigate the Next Experience UI with developer-grade efficiency, master list filters and form anatomy, and understand how the platform governs user identity and security.
        </p>

        <figure className="my-8 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] shadow-sm">
          <img 
            src="/images/servicenow-fundamentals-hero.png" 
            alt="ServiceNow Cloud Platform Overview & Interface" 
            className="w-full h-auto object-cover max-h-[420px]"
            loading="lazy"
          />
          <figcaption className="p-3 bg-gray-50 dark:bg-gray-900/60 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 text-center font-medium">
            Figure 1.1: The Now Platform &mdash; Connecting workflows across IT, HR, Customer Service, and Creator Studio on a single cloud data model.
          </figcaption>
        </figure>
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
          <li>Explain the difference between ServiceNow's <strong>Multi-Instance</strong> cloud architecture and traditional Multi-Tenant SaaS models.</li>
          <li>Navigate the Next Experience Unified Navigation interface (All Menu, Favorites, History, Workspaces, and Global Search).</li>
          <li>Deconstruct the anatomy of a ServiceNow List view, create complex multi-condition filters, and decode URL query breadcrumbs.</li>
          <li>Analyze form layouts, field types, reference lookups, section tabs, and the collaborative Activity Formatter.</li>
          <li>Distinguish between the four core user personas: System Administrator, Fulfiller (ITIL), Approver, and Requester.</li>
          <li>Execute user impersonation safely for testing and understand admin governance safeguards.</li>
        </ul>
      </section>

      {/* Section 3: Multi-Instance Architecture */}
      <section id="multi-instance-architecture">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          The Multi-Instance Architecture: Why ServiceNow is Different
        </h3>
        <p className="my-5">
          To truly understand ServiceNow, you must first understand how it is hosted. Most modern SaaS applications (such as Salesforce, Workday, or Jira Cloud) operate on a <strong>Multi-Tenant</strong> architecture.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold mb-3">
              1
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-2">Traditional Multi-Tenant Cloud</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Thousands of enterprise customers share the exact same underlying relational database and application server clusters. Customer data is partitioned purely by a tenant ID column (e.g., <code>org_id = 'company_abc'</code>). If another company runs an expensive query or crashes a database node, everyone on that cluster suffers from the "noisy neighbor" effect. Furthermore, software upgrades are mandatory and simultaneous for everyone.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold mb-3">
              2
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-2">ServiceNow Multi-Instance Cloud</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Each customer receives an entirely isolated, dedicated logical environment consisting of its own application web nodes and its own standalone MariaDB relational database. Your data is physically isolated from every other customer. You schedule maintenance and upgrades on your enterprise timeline, and custom scripts executed in your instance cannot impact anyone else.
            </p>
          </div>
        </div>

        <div className="rounded-xl overflow-hidden bg-slate-900 text-slate-200 p-6 my-6 font-mono text-sm shadow-md">
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-3 font-sans font-semibold">
            Enterprise Instance Landscape (Typical Customer)
          </div>
          <div className="space-y-2 text-xs leading-relaxed">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-blue-900/60 text-blue-300 font-bold">DEV</span>
              <span className="text-slate-300">companydev.service-now.com &mdash; Sandboxed developer playground for building apps &amp; scripts</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-900/60 text-amber-300 font-bold">TEST</span>
              <span className="text-slate-300">companytest.service-now.com &mdash; Quality assurance, user acceptance testing (UAT), regression tests</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-emerald-900/60 text-emerald-300 font-bold">PROD</span>
              <span className="text-slate-300">company.service-now.com &mdash; Mission-critical live production environment serving all end users</span>
            </div>
          </div>
        </div>

        <p className="my-5">
          Because each instance is self-contained, configurations and customizations are packaged into portable change files called <strong>Update Sets</strong> or pushed via <strong>Source Control (Git)</strong> to promote changes cleanly from DEV to TEST to PROD.
        </p>
      </section>

      {/* Section 4: Navigating Next Experience UI */}
      <section id="navigating-next-experience-ui">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Navigating Next Experience UI (Unified Navigation)
        </h3>
        <p className="my-5">
          Modern ServiceNow releases (Washington DC and Xanadu) feature the <strong>Next Experience UI</strong>. The core command center is the <strong>Unified Navigation Header</strong> pinned across the top of your screen:
        </p>

        <div className="space-y-4 my-6">
          <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111]">
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">1. The "All" Application Navigator Menu</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Clicking <strong>All</strong> opens the complete hierarchy of platform applications and modules. At the top of the pane is the <strong>Filter Navigator</strong> input. Pro tip: typing a table name followed by <code>.list</code> (e.g., <code>incident.list</code>) opens the table in the current window, while <code>.LIST</code> opens it in a new browser tab. Typing <code>.do</code> (e.g., <code>incident.do</code>) immediately opens a blank record form.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111]">
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">2. Favorites (The Star Icon)</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Allows administrators and fulfillers to bookmark frequently used lists, filtered dashboards, reports, and specific records. You can customize favorite colors, icons, and display names to streamline your daily workflow.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111]">
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">3. History (The Clock Icon)</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Maintains an audit trail of your recently visited records, lists, and catalog items. If you were working on an incident 10 minutes ago and accidentally closed your tab, History takes you back in one click.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111]">
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">4. Workspaces Menu</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Provides dedicated, tabbed single-page operational consoles optimized for high-volume work. Examples include the <strong>Service Operations Workspace (SOW)</strong> for IT service agents and the <strong>Hardware Asset Workspace</strong> for asset managers.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111]">
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">5. Global Search (Zing Engine &amp; AI Search)</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              The central search bar indexed across multiple tables. Search for a ticket number (<code>INC0010045</code>), a user's name, an error code, or a hardware asset serial number to locate matching records instantly across the entire enterprise database.
            </p>
          </div>
        </div>

        <figure className="my-8 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] shadow-sm">
          <img 
            src="/images/platform/next-experience-unified-navigation.svg" 
            alt="ServiceNow Next Experience Unified Navigation Banner & All Menu" 
            className="w-full h-auto object-cover"
            loading="lazy"
          />
          <figcaption className="p-3 bg-gray-50 dark:bg-gray-900/60 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 text-center font-medium">
            Figure 1.2: Next Experience Unified Navigation Header &mdash; All Menu, Filter Navigator shortcuts, Global AI Search, and User Impersonation.
          </figcaption>
        </figure>
      </section>

      {/* Section 5: Lists, Filters & Breadcrumbs */}
      <section id="lists-filters-and-breadcrumbs">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Lists, Filters &amp; Breadcrumb Mastery
        </h3>
        <p className="my-5">
          In ServiceNow, almost all structured enterprise data is presented in a <strong>List view</strong>. A list displays rows of records from a specific table, where columns represent fields:
        </p>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-5 bg-gray-50 dark:bg-gray-900/50 my-6">
          <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-3">The Anatomy of a ServiceNow List</h4>
          <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
            <li><strong>Title Bar:</strong> Displays the table title, total record count, and the <em>Condition Filter Icon (funnel)</em>.</li>
            <li><strong>Breadcrumbs:</strong> The visual navigation trail showing active filter criteria (e.g., <code>All &gt; Active = true &gt; Priority = 1 - Critical</code>).</li>
            <li><strong>Column Headers:</strong> Clicking any column header sorts records ascending or descending. Right-clicking a column header provides quick operations: <em>Group By</em>, <em>Sort</em>, <em>Configure Dictionary</em>, and <em>Export to Excel/PDF</em>.</li>
            <li><strong>Context Filters:</strong> Right-clicking any cell inside the list and selecting <strong>Show Matching</strong> immediately filters the entire list to only records with that value. Selecting <strong>Filter Out</strong> excludes records with that value.</li>
          </ul>
        </div>

        <div className="flex gap-4 p-5 my-6 rounded-r-lg bg-gray-50 dark:bg-gray-900/40 border-l-4 border-l-blue-500">
          <Terminal className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">
              Developer Tip: Encoded Query Strings
            </h4>
            <p className="text-[15px] text-gray-700 dark:text-gray-300 leading-relaxed m-0">
              When you build a filter using the funnel condition builder, ServiceNow translates your criteria into an <strong>encoded query string</strong>. Right-click the rightmost breadcrumb and select <strong>Copy query</strong>. You will copy a string like:
              <br />
              <code className="bg-gray-200 dark:bg-gray-800 px-2 py-0.5 rounded text-xs font-mono font-semibold my-1 inline-block">
                active=true^priorityIN1,2^assigned_toISEMPTY
              </code>
              <br />
              This encoded query string can be used directly in server-side JavaScript (<code>gr.addEncodedQuery(...)</code>) and REST API URL parameters (<code>sysparm_query=...</code>).
            </p>
          </div>
        </div>

        <figure className="my-8 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] shadow-sm">
          <img 
            src="/images/platform/servicenow-list-view-breadcrumbs.svg" 
            alt="ServiceNow List View with Condition Funnel, Breadcrumbs, and Context Menu" 
            className="w-full h-auto object-cover"
            loading="lazy"
          />
          <figcaption className="p-3 bg-gray-50 dark:bg-gray-900/60 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 text-center font-medium">
            Figure 1.3: ServiceNow List View Anatomy &mdash; Dynamic breadcrumb queries, column sorting, and right-click "Show Matching" cell filtering.
          </figcaption>
        </figure>
      </section>

      {/* Section 6: Form Anatomy & Activity Streams */}
      <section id="form-anatomy-and-formatters">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Form Anatomy &amp; The Activity Stream
        </h3>
        <p className="my-5">
          Clicking on any record from a list opens its <strong>Form view</strong>. Forms are the data-entry canvas where users and fulfillers view and modify individual records:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111]">
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-2">Form Structure &amp; Controls</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
              <li><strong>Form Header:</strong> Contains the Back button, record number, context menu (hamburger icon), attachments clip, and the <em>Save / Update</em> action buttons.</li>
              <li><strong>Field Types:</strong> String (text), Choice (dropdown), Boolean (checkbox), Date/Time, and <strong>Reference Fields</strong> (indicated by a magnifying glass icon that links to records on other tables).</li>
              <li><strong>Reference Previews:</strong> Hovering over the preview icon (<code>i</code> in a circle) beside a reference field reveals a read-only popup of the related record without leaving the current form.</li>
              <li><strong>Form Sections:</strong> Tabbed or stacked groupings organizing related fields (e.g., "Resolution Information", "Notes", "Related Records").</li>
            </ul>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111]">
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-2">Activity Formatter &amp; Journal Fields</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-3">
              The Activity Formatter provides an immutable, chronological stream of every modification made to the record. It contains two critical journal field types:
            </p>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
              <li><strong>Work Notes (Yellow Background):</strong> Internal technical notes visible only to fulfillers and system administrators. Used for troubleshooting logs and team handoffs. End users cannot see work notes.</li>
              <li><strong>Additional Comments (Customer Visible):</strong> Public communications sent directly to the requester via email or the Service Portal.</li>
            </ul>
          </div>
        </div>

        <figure className="my-8 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] shadow-sm">
          <img 
            src="/images/incident-form.png" 
            alt="ServiceNow Incident Form Layout & Activity Stream" 
            className="w-full h-auto object-cover max-h-[460px]"
            loading="lazy"
          />
          <figcaption className="p-3 bg-gray-50 dark:bg-gray-900/60 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 text-center font-medium">
            Figure 1.4: Production Incident Form View &mdash; Form header actions, reference lookups, tabbed sections, and the chronological Activity Formatter stream.
          </figcaption>
        </figure>
      </section>

      {/* Section 7: Personas & Impersonation */}
      <section id="personas-and-impersonation">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          User Personas &amp; Impersonation Governance
        </h3>
        <p className="my-5">
          ServiceNow categorizes users into four primary operational personas based on their assigned security roles:
        </p>

        <div className="overflow-x-auto my-6">
          <table className="w-full text-left border-collapse border border-gray-200 dark:border-gray-800 text-sm">
            <thead className="bg-gray-100 dark:bg-gray-800/60 font-semibold text-gray-800 dark:text-gray-200">
              <tr>
                <th className="p-3 border border-gray-200 dark:border-gray-800">Persona</th>
                <th className="p-3 border border-gray-200 dark:border-gray-800">Primary Role</th>
                <th className="p-3 border border-gray-200 dark:border-gray-800">Interface Used</th>
                <th className="p-3 border border-gray-200 dark:border-gray-800">Key Responsibilities</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              <tr>
                <td className="p-3 font-semibold text-blue-600 dark:text-blue-400">System Administrator</td>
                <td className="p-3 font-mono text-xs">admin</td>
                <td className="p-3">Next Experience UI / Studio</td>
                <td className="p-3">Instance configuration, data schema, security governance, automation development.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-indigo-600 dark:text-indigo-400">Fulfiller / Agent</td>
                <td className="p-3 font-mono text-xs">itil</td>
                <td className="p-3">Service Operations Workspace</td>
                <td className="p-3">Triage, investigation, fulfillment, and resolution of incidents, problems, and change requests.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-amber-600 dark:text-amber-400">Approver</td>
                <td className="p-3 font-mono text-xs">approver_user</td>
                <td className="p-3">Service Portal / Mobile App</td>
                <td className="p-3">Reviewing financial, risk, and architectural approvals for high-value requests and changes.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-emerald-600 dark:text-emerald-400">Requester / Employee</td>
                <td className="p-3 italic">None (Self-Service)</td>
                <td className="p-3">Employee Center / Portal</td>
                <td className="p-3">Browsing catalog items, searching knowledge base articles, and tracking personal tickets.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 className="text-[17px] font-semibold text-gray-900 dark:text-white mt-6 mb-2">
          The Superpower: User Impersonation
        </h4>
        <p className="my-5">
          As a System Administrator, you frequently need to verify whether a custom Business Rule, ACL, or UI Policy works as expected for a specific technician or department manager. Rather than asking that person for their password or logging into their physical laptop, ServiceNow provides <strong>User Impersonation</strong>:
        </p>
        <ol className="list-decimal pl-[26px] my-4 space-y-2 text-[15px]">
          <li>Click your User Profile avatar in the top-right corner of the Next Experience banner.</li>
          <li>Select <strong>Impersonate User</strong>.</li>
          <li>Search for the user (e.g., <em>Beth Anglin</em>, a tier-1 support analyst).</li>
          <li>Click <strong>Impersonate User</strong>. The instance reloads showing exactly what that user is authorized to see based on their roles and group memberships.</li>
          <li>When finished testing, click the user avatar again and select <strong>End Impersonation</strong> to return safely to your administrator session.</li>
        </ol>

        <div className="flex gap-4 p-5 my-6 rounded-r-lg bg-gray-50 dark:bg-gray-900/40 border-l-4 border-l-amber-500">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">
              Impersonation Governance &amp; Security Auditing
            </h4>
            <p className="text-[15px] text-gray-700 dark:text-gray-300 leading-relaxed m-0">
              Every impersonation event is audited in the <code>sys_user_token</code> and system transaction logs (<code>syslog_transaction</code>). Administrators can never impersonate users who hold the <code>security_admin</code> role without explicit dual authorization. Never execute destructive changes in production while impersonating a test user.
            </p>
          </div>
        </div>
      </section>

      {/* Section 8: Assignment */}
      <section id="assignment">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Assignment
        </h3>
        <p className="my-5">
          To permanently anchor your understanding of platform navigation and core anatomy, complete these hands-on tasks in your ServiceNow Personal Developer Instance (PDI):
        </p>

        <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-6 bg-white dark:bg-[#111111] my-6 space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white text-base">Task 1: Master the Navigation Shortcuts</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                In your PDI, click the <strong>All</strong> menu. In the Filter Navigator, test the shortcuts:
                type <code>incident.list</code> and press Enter. Then type <code>change_request.LIST</code> (capitalized) to observe it opening in a new tab. Finally, type <code>problem.do</code> to open a blank problem form immediately.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white text-base">Task 2: Build a Complex List Filter &amp; Copy Encoded Query</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Navigate to <code>incident.list</code>. Click the condition funnel icon. Construct a filter where:
                <code>Active is true</code> AND <code>Priority is one of 1 - Critical, 2 - High</code> AND <code>Assigned to is empty</code>. Click <strong>Run</strong>. Right-click the rightmost breadcrumb and select <strong>Copy query</strong>. Paste it into your notes.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white text-base">Task 3: Test Impersonation &amp; Activity Stream Visibility</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Open any active Incident. In the <strong>Work notes</strong> field, type: <em>"Internal technical diagnosis: CPU throttling observed."</em> Click <strong>Save</strong>. Notice the yellow background in the Activity Formatter. Now impersonate an end user (e.g., <em>David Loo</em>). Open that same incident through the portal or self-service view and confirm that the Work notes are completely hidden from their view. Return to System Administrator.
              </p>
            </div>
          </div>
        </div>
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
          <details className="group border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex items-center justify-between cursor-pointer font-semibold text-gray-900 dark:text-white">
              <span>1. How does ServiceNow's multi-instance architecture differ from standard multi-tenant cloud software?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              In a traditional multi-tenant model, thousands of companies share the same database and application servers, separated only by tenant IDs (risking the noisy neighbor problem). In ServiceNow's multi-instance architecture, each customer receives isolated, dedicated web nodes and a dedicated MariaDB database. Customer data is physically separated, allowing custom upgrade schedules and eliminating shared resource contention.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex items-center justify-between cursor-pointer font-semibold text-gray-900 dark:text-white">
              <span>2. What is the difference between typing table.list, table.LIST, and table.do in the Filter Navigator?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              - <code>table.list</code> (lowercase): Opens the list view of that table in the current browser window/frame.
              <br />
              - <code>table.LIST</code> (uppercase): Opens the list view of that table in a new browser tab.
              <br />
              - <code>table.do</code>: Immediately creates and opens a blank new record form for that table.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex items-center justify-between cursor-pointer font-semibold text-gray-900 dark:text-white">
              <span>3. What is an encoded query string and why is it valuable to administrators and developers?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              An encoded query string is a compact, serialized representation of filter conditions (e.g., <code>active=true^priority=1</code>). It allows developers to copy visually constructed filters directly from the list view breadcrumbs and paste them into GlideRecord scripts (<code>gr.addEncodedQuery(...)</code>), Table API REST queries, or module definition filters without manually coding each condition.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex items-center justify-between cursor-pointer font-semibold text-gray-900 dark:text-white">
              <span>4. What is the fundamental difference between Work notes and Additional comments?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              <strong>Work notes</strong> are private journal fields with a yellow highlight, visible strictly to internal fulfillers (holding the <code>itil</code> or <code>admin</code> roles). End users can never see them. 
              <br /><br />
              <strong>Additional comments</strong> are public journal fields visible to both internal agents and the customer/requester, frequently triggering outbound email notifications and appearing on the Service Portal ticket summary.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex items-center justify-between cursor-pointer font-semibold text-gray-900 dark:text-white">
              <span>5. What are the rules and restrictions surrounding User Impersonation?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Impersonation allows an administrator to view the platform exactly as another user would for testing permissions and workflows. However:
              <br />
              1. All impersonation actions are permanently logged in the system transaction audit log.
              <br />
              2. Administrators cannot impersonate other users who hold the elevated <code>security_admin</code> role without explicit security elevation.
              <br />
              3. Impersonation should never be used to bypass change control or execute unauthorized transactions on behalf of business users.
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
          This section contains helpful links to related content. It isn’t required, so consider it a bonus if you want to dive deeper into the platform architecture:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li>
            <a 
              href="https://docs.servicenow.com/bundle/xanadu-platform-user-interface/page/use/navigation/concept/unified-navigation.html" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium"
            >
              ServiceNow Official Docs: Next Experience Unified Navigation <ExternalLink className="w-3.5 h-3.5 inline" />
            </a>
            &mdash; Comprehensive breakdown of the unified header, landing pages, and themes.
          </li>
          <li>
            <a 
              href="https://developer.servicenow.com/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium"
            >
              ServiceNow Developer Portal (Personal Developer Instance) <ExternalLink className="w-3.5 h-3.5 inline" />
            </a>
            &mdash; Claim your free cloud instance, test APIs, and download developer learning plans.
          </li>
          <li>
            <a 
              href="https://nowlearning.servicenow.com/lxp/en/pages/learning-plan-detail?id=lp_overview&sys_id=e704b1971b3020509a2786a3b24bcbe6" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium"
            >
              Now Learning: Welcome to ServiceNow Foundation <ExternalLink className="w-3.5 h-3.5 inline" />
            </a>
            &mdash; The official introductory course on ServiceNow University.
          </li>
        </ul>
      </section>

    </div>
  )
};
