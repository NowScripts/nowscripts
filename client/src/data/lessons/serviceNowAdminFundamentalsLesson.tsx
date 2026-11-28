import React from 'react';
import { 
  Shield, 
  Database, 
  Lock, 
  Terminal, 
  FileCode, 
  GitBranch, 
  AlertTriangle, 
  ExternalLink,
  CheckCircle2,
  Layers,
  Users
} from 'lucide-react';
import type { LessonContent } from '../nowAssistTypes';

export const serviceNowAdminFundamentalsLesson: LessonContent = {
  slug: 'servicenow-administration-fundamentals',
  aliases: ['admin-fundamentals', 'sn-admin-fundamentals', 'sna-fundamentals'],
  title: 'ServiceNow Administration Fundamentals',
  subtitle: 'Master platform administration: data schema architecture, Users/Groups/Roles governance, UI Policies vs. Client Scripts, Business Rules execution order, Access Control Lists (ACLs), and Update Sets.',
  moduleTitle: 'Platform Foundations',
  moduleIndex: 1,
  lessonIndex: 2,
  duration: '45 min read & lab',
  level: 'Core Administrator',
  category: 'Platform Administration',
  overview: 'This comprehensive guide covers the core technical competencies required for any enterprise ServiceNow System Administrator and the Certified System Administrator (CSA) exam. You will master database schema configuration (tables, dictionary columns, and inheritance), user-group-role access control, client-side UI Policies vs. Client Scripts, server-side Business Rules execution order, Access Control List (ACL) evaluation logic, and release management using Update Sets.',
  toc: [
    { id: 'introduction', title: 'Introduction' },
    { id: 'lesson-overview', title: 'Lesson overview' },
    { id: 'database-schema-and-tables', title: 'Database Schema & Table Inheritance' },
    { id: 'user-group-role-architecture', title: 'User, Group & Role Architecture' },
    { id: 'ui-policies-vs-client-scripts', title: 'UI Policies vs. Client Scripts' },
    { id: 'server-side-logic-and-business-rules', title: 'Business Rules & Execution Sequence' },
    { id: 'security-governance-and-acls', title: 'Security Governance & Access Control Lists (ACLs)' },
    { id: 'update-sets-and-application-lifecycle', title: 'Update Sets & Release Management' },
    { id: 'assignment', title: 'Assignment' },
    { id: 'knowledge-check', title: 'Knowledge check' },
    { id: 'additional-resources', title: 'Additional resources' },
  ],
  assignment: {
    title: 'Assignment',
    description: 'Execute these critical enterprise administration tasks in your ServiceNow Personal Developer Instance (PDI).',
    tasks: [
      'Create and name a new active Update Set: "Platform Admin Lab - Customizations v1".',
      'Navigate to Tables & Columns (sys_db_object.list) and inspect table inheritance on the task table.',
      'Configure a new custom choice field on the Incident table using Form Designer.',
      'Build a declarative UI Policy that makes your custom field mandatory when Incident State changes to "In Progress".',
      'Elevate privileges to security_admin, inspect the Incident table ACL rules, and test rule evaluation with the Debug Security tool.',
      'Mark your Update Set as "Complete", export the XML payload, and understand how it promotes to target instances.',
    ],
  },
  prevLesson: {
    slug: 'welcome-to-servicenow',
    title: 'Welcome to ServiceNow',
  },
  nextLesson: {
    slug: 'certified-system-administrator-csa',
    title: 'Certified System Administrator (CSA) Milestone',
  },
  renderContent: () => (
    <div className="space-y-6 text-[16px] text-gray-700 dark:text-gray-300 leading-7 font-normal">

      {/* Section 1: Introduction */}
      <section id="introduction">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Introduction
        </h3>
        <p className="my-5">
          As a ServiceNow System Administrator, you hold the keys to the enterprise digital kingdom. 
        </p>
        <p className="my-5">
          With the <code>admin</code> role assigned to your account, you have the power to alter relational database schemas, deploy automation scripts that process millions of records, dictate who can view sensitive executive salaries, and grant access permissions across global business units. 
        </p>
        <p className="my-5">
          However, with immense power comes immense architectural responsibility. Novice administrators often make the catastrophic mistake of treating ServiceNow like an ad-hoc scripting canvas: hardcoding sys_ids into client scripts, assigning roles directly to individual users, modifying base out-of-the-box (OOTB) scripts without documentation, and skipping change control. Six months later, the platform grinds to a halt during an upgrade, and technical debt cripples delivery.
        </p>
        <p className="my-5">
          <strong>Great ServiceNow administrators do not just build features; they govern sustainable digital architectures.</strong>
        </p>
        <p className="my-5">
          In this lesson, you will master the foundational pillars of ServiceNow administration. You will learn how the relational schema operates beneath the surface, how to enforce the universal <em>Users &rarr; Groups &rarr; Roles</em> security model, when to choose declarative UI Policies over procedural Client Scripts, how Business Rules execute on the server, how the Contextual Security Engine evaluates Access Control Lists (ACLs), and how to package customizations cleanly into Update Sets.
        </p>

        <figure className="my-8 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] shadow-sm">
          <img 
            src="/images/csa-certification-guide-2026.png" 
            alt="ServiceNow Certified System Administrator (CSA) Guide & Blueprint" 
            className="w-full h-auto object-cover max-h-[420px]"
            loading="lazy"
          />
          <figcaption className="p-3 bg-gray-50 dark:bg-gray-900/60 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 text-center font-medium">
            Figure 2.1: Certified System Administrator (CSA) &mdash; Core platform administration, configuration management, and governance blueprint.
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
          <li>Understand the core relational database metadata tables: <code>sys_db_object</code>, <code>sys_dictionary</code>, and <code>sys_documentation</code>.</li>
          <li>Analyze table extension, inheritance, and the architectural distinction between base tables, extended tables, and custom tables (<code>u_</code> prefix).</li>
          <li>Implement the mandatory enterprise security hierarchy: <em>Users belong to Groups; Groups hold Roles</em>.</li>
          <li>Contrast declarative <strong>UI Policies</strong> against procedural <strong>Client Scripts</strong> (onLoad, onChange, onSubmit, onCellEdit).</li>
          <li>Trace the server-side execution pipeline of <strong>Business Rules</strong> (Before, After, Async, Display) and protect against infinite recursion.</li>
          <li>Master the <strong>Access Control List (ACL)</strong> evaluation algorithm (Table-level before Field-level, specific before wildcard <code>*</code>).</li>
          <li>Capture, govern, preview, resolve collisions, and commit <strong>Update Sets</strong> across DEV, TEST, and PROD.</li>
        </ul>
      </section>

      {/* Section 3: Database Schema & Table Inheritance */}
      <section id="database-schema-and-tables">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Database Schema &amp; Table Inheritance
        </h3>
        <p className="my-5">
          Everything in ServiceNow lives in a relational database. Every user account, business rule, incident record, and configuration menu is simply a row in a database table.
        </p>
        <p className="my-5">
          The database structure itself is governed by three foundational <strong>Data Dictionary</strong> tables:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6">
          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] shadow-xs">
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-2 font-mono text-sm text-blue-600 dark:text-blue-400">sys_db_object</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              <strong>Table Definitions:</strong> Stores the master metadata for every table in the instance (e.g., <code>incident</code>, <code>task</code>, <code>cmdb_ci</code>). Defines table label, name, extension super-class, and application scope.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] shadow-xs">
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-2 font-mono text-sm text-indigo-600 dark:text-indigo-400">sys_dictionary</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              <strong>Field Definitions:</strong> Stores column attributes for every field on every table: data type (String, Choice, Reference, Integer), maximum length, mandatory state, read-only state, and default values.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] shadow-xs">
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-2 font-mono text-sm text-emerald-600 dark:text-emerald-400">sys_documentation</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              <strong>Labels &amp; Language:</strong> Stores the human-readable display label, plural label, and field hints/tooltips in different language translations without altering the underlying database column name.
            </p>
          </div>
        </div>

        <h4 className="text-[17px] font-semibold text-gray-900 dark:text-white mt-6 mb-2">
          Table Hierarchy &amp; Polymorphic Inheritance
        </h4>
        <p className="my-5">
          ServiceNow utilizes object-oriented database inheritance. Instead of creating isolated tables for every department, tables can <strong>extend</strong> an existing parent table:
        </p>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-6 bg-gray-50 dark:bg-gray-900/50 my-6">
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-blue-100/60 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60">
              <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider">Base Table</span>
              <h5 className="font-semibold text-gray-900 dark:text-white text-base mt-1">task (The Universal Work Container)</h5>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Holds shared operational columns: <code>number</code>, <code>priority</code>, <code>state</code>, <code>assigned_to</code>, <code>assignment_group</code>, <code>short_description</code>, <code>work_notes</code>.
              </p>
            </div>

            <div className="pl-6 border-l-2 border-dashed border-gray-300 dark:border-gray-700 space-y-3">
              <div className="p-3 rounded-lg bg-white dark:bg-[#111111] border border-gray-200 dark:border-gray-800">
                <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">incident (extends task)</span>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">Inherits all task columns + adds <code>caller_id</code>, <code>severity</code>, <code>incident_state</code>, <code>close_code</code>.</p>
              </div>
              <div className="p-3 rounded-lg bg-white dark:bg-[#111111] border border-gray-200 dark:border-gray-800">
                <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400">problem (extends task)</span>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">Inherits all task columns + adds <code>root_cause</code>, <code>workaround</code>, <code>is_known_error</code>, <code>first_reported_by_task</code>.</p>
              </div>
              <div className="p-3 rounded-lg bg-white dark:bg-[#111111] border border-gray-200 dark:border-gray-800">
                <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">change_request (extends task)</span>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">Inherits all task columns + adds <code>type</code> (Standard/Normal/Emergency), <code>risk</code>, <code>backout_plan</code>, <code>cab_required</code>.</p>
              </div>
            </div>
          </div>
        </div>

        <p className="my-5">
          <strong>Why this matters:</strong> Any custom business rule, SLA definition, or approval workflow configured on the parent <code>task</code> table automatically functions across all child tables without rewriting a single line of code!
        </p>

        <figure className="my-8 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] shadow-sm">
          <img 
            src="/images/data-foundations-cmdb-csdm-guide-2026.png" 
            alt="ServiceNow Data Foundations Schema & Table Relationships" 
            className="w-full h-auto object-cover max-h-[420px]"
            loading="lazy"
          />
          <figcaption className="p-3 bg-gray-50 dark:bg-gray-900/60 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 text-center font-medium">
            Figure 2.2: Data Schema Foundations &mdash; Base tables (task, cmdb_ci), extended child tables, and dictionary inheritance.
          </figcaption>
        </figure>
      </section>

      {/* Section 4: User, Group & Role Architecture */}
      <section id="user-group-role-architecture">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          The Golden Rule of Security: Users, Groups &amp; Roles
        </h3>
        <p className="my-5">
          In enterprise ServiceNow administration, there is one inviolable rule that you must memorize for your career and for the CSA exam:
        </p>

        <div className="p-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-md my-6 text-center">
          <div className="text-xs uppercase tracking-widest font-semibold text-blue-200 mb-1">The Enterprise Security Rule</div>
          <div className="text-xl sm:text-2xl font-bold tracking-tight">
            NEVER assign Roles directly to Users.
          </div>
          <div className="text-sm text-blue-100 mt-2 font-medium">
            Always assign Users to Groups &rarr; Assign Roles to Groups &rarr; Users Inherit Roles.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6">
          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111]">
            <Users className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-2" />
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">Users (sys_user)</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Individual person records containing identity details (username, email, department, manager, VIP status, location). Typically synchronized from corporate identity providers (Microsoft Entra ID / Okta) via SCIM or LDAP.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111]">
            <Layers className="w-6 h-6 text-indigo-600 dark:text-indigo-400 mb-2" />
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">Groups (sys_user_group)</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Collections of users who share a common operational responsibility (e.g., <em>Database Support</em>, <em>Service Desk</em>, <em>Network Approvers</em>). Groups are the targets of ticket assignments (<code>assignment_group</code>) and approval requests.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111]">
            <Shield className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mb-2" />
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">Roles (sys_user_role)</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Access keys that grant permission to perform specific operations (create, read, write, delete) on tables, modules, forms, and APIs. Roles can contain other roles (<strong>Role Inheritance</strong>). For example, the <code>admin</code> role contains virtually all platform roles.
            </p>
          </div>
        </div>

        <div className="flex gap-4 p-5 my-6 rounded-r-lg bg-gray-50 dark:bg-gray-900/40 border-l-4 border-l-rose-500">
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">
              admin vs. security_admin: Understanding Role Elevation
            </h4>
            <p className="text-[15px] text-gray-700 dark:text-gray-300 leading-relaxed m-0">
              Holding the <code>admin</code> role allows you to configure forms, write business rules, and build catalogs. However, <code>admin</code> alone <strong>cannot</strong> create or modify Access Control Lists (ACLs). To edit ACLs, an administrator must hold the <code>security_admin</code> role and explicitly click their user avatar to select <strong>Elevate Roles</strong>, checking the <code>security_admin</code> box for that active session. This dual-control governance prevents rogue or accidental security changes.
            </p>
          </div>
        </div>

        <figure className="my-8 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] shadow-sm">
          <img 
            src="/images/platform/users-groups-roles-model.svg" 
            alt="ServiceNow Users, Groups, and Roles Architecture" 
            className="w-full h-auto object-cover"
            loading="lazy"
          />
          <figcaption className="p-3 bg-gray-50 dark:bg-gray-900/60 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 text-center font-medium">
            Figure 2.3: The Enterprise Security Model &mdash; Users belong to Groups, Groups hold Roles, and Users inherit Roles dynamically.
          </figcaption>
        </figure>
      </section>

      {/* Section 5: UI Policies vs. Client Scripts */}
      <section id="ui-policies-vs-client-scripts">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Client-Side Logic: UI Policies vs. Client Scripts
        </h3>
        <p className="my-5">
          When configuring forms, you frequently need dynamic behavior: making a field mandatory when a checkbox is checked, hiding internal technical fields from callers, or making the resolution code read-only once closed.
        </p>
        <p className="my-5">
          ServiceNow provides two distinct mechanisms for client-side manipulation:
        </p>

        <div className="overflow-x-auto my-6">
          <table className="w-full text-left border-collapse border border-gray-200 dark:border-gray-800 text-sm">
            <thead className="bg-gray-100 dark:bg-gray-800/60 font-semibold text-gray-800 dark:text-gray-200">
              <tr>
                <th className="p-3 border border-gray-200 dark:border-gray-800">Feature</th>
                <th className="p-3 border border-gray-200 dark:border-gray-800">UI Policies (sys_ui_policy)</th>
                <th className="p-3 border border-gray-200 dark:border-gray-800">Client Scripts (sys_script_client)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              <tr>
                <td className="p-3 font-semibold">Implementation Style</td>
                <td className="p-3 text-emerald-600 dark:text-emerald-400 font-medium">Declarative (No-Code condition builder)</td>
                <td className="p-3 text-indigo-600 dark:text-indigo-400 font-medium">Procedural (JavaScript code via g_form)</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Primary Use Cases</td>
                <td className="p-3">Dynamically toggling Mandatory, Visible, or Read-Only based on field conditions.</td>
                <td className="p-3">Complex algorithmic calculations, regex validation, field population, alerts, confirmation popups.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Reverse If False?</td>
                <td className="p-3">Native single-click checkbox (automatically reverses when condition no longer matches).</td>
                <td className="p-3">Requires writing explicit <code>if / else</code> JavaScript statements.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Execution Triggers</td>
                <td className="p-3">Evaluates on form load and whenever condition fields change value.</td>
                <td className="p-3">Explicit trigger types: <code>onLoad</code>, <code>onChange</code>, <code>onSubmit</code>, <code>onCellEdit</code>.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Architectural Preference</td>
                <td className="p-3 text-emerald-600 dark:text-emerald-400 font-bold">&#9733; Always Prefer First (OOTB Best Practice)</td>
                <td className="p-3 text-gray-500">Use only when UI Policies cannot meet the requirement.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 6: Business Rules & Execution Sequence */}
      <section id="server-side-logic-and-business-rules">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Server-Side Logic: Business Rules &amp; Execution Pipeline
        </h3>
        <p className="my-5">
          While UI Policies and Client Scripts run in the user's web browser, <strong>Business Rules</strong> run entirely on the server when database records are queried, inserted, updated, or deleted:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111]">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-mono text-xs font-bold">BEFORE</span>
              <h4 className="font-semibold text-gray-900 dark:text-white text-base">Before Database Operation</h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Executes <em>before</em> the record change is committed to the database. Use to validate data, calculate values, or abort transactions via <code>current.setAbortAction(true)</code>. <strong>Crucial Rule:</strong> Never call <code>current.update()</code> inside a Before rule (doing so causes an infinite recursive loop!).
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111]">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono text-xs font-bold">AFTER</span>
              <h4 className="font-semibold text-gray-900 dark:text-white text-base">After Database Operation</h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Executes <em>immediately after</em> the record change has been committed to the database. Use to update related records on other tables (e.g., closing child tasks when the parent request closes) while the user waits for the page to refresh.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111]">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-mono text-xs font-bold">ASYNC</span>
              <h4 className="font-semibold text-gray-900 dark:text-white text-base">Asynchronous Execution</h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Queues the script in the <code>sys_trigger</code> scheduler to execute in the background after the database operation finishes. The user is released immediately without UI freezing. Ideal for outbound REST API calls, heavy integrations, and batch updates.
            </p>
          </div>

          <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111]">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-mono text-xs font-bold">DISPLAY</span>
              <h4 className="font-semibold text-gray-900 dark:text-white text-base">Display (Pre-Render)</h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Executes when a record is queried before the form renders in the browser. Used exclusively to load server data into the <code>g_scratchpad</code> object so that client scripts can read server values without making expensive synchronous GlideRecord queries.
            </p>
          </div>
        </div>

        <figure className="my-8 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] shadow-sm">
          <img 
            src="/images/platform/business-rules-lifecycle.svg" 
            alt="ServiceNow Business Rules Server-Side Execution Pipeline" 
            className="w-full h-auto object-cover"
            loading="lazy"
          />
          <figcaption className="p-3 bg-gray-50 dark:bg-gray-900/60 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 text-center font-medium">
            Figure 2.4: Business Rules Lifecycle &mdash; Before rules, MariaDB commit point, After rules, and the sys_trigger Async scheduler queue.
          </figcaption>
        </figure>
      </section>

      {/* Section 7: Security Governance & ACLs */}
      <section id="security-governance-and-acls">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Security Governance &amp; Access Control Lists (ACLs)
        </h3>
        <p className="my-5">
          In ServiceNow, security is enforced at the database layer via <strong>Access Control Lists (ACLs)</strong> on the <code>sys_security_acl</code> table. Unlike client scripts (which can easily be bypassed by editing the browser DOM or using REST APIs), ACLs protect data universally across forms, lists, web services, and reports.
        </p>

        <h4 className="text-[17px] font-semibold text-gray-900 dark:text-white mt-6 mb-2">
          The Two-Tier ACL Evaluation Algorithm
        </h4>
        <p className="my-5">
          To read or write to any field on a record, a user must pass <strong>both</strong> the Table-level check AND the Field-level check:
        </p>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-6 bg-slate-900 text-slate-200 font-mono text-xs leading-6 my-6 shadow-md">
          <div className="text-amber-400 font-bold text-sm mb-2 font-sans">ACL Evaluation Pipeline:</div>
          <div>1. TABLE-LEVEL CHECK: Does the user have permission to access the table?</div>
          <div className="pl-4 text-slate-400">&rarr; Checks incident.none (specific table)</div>
          <div className="pl-4 text-slate-400">&rarr; If none exists, falls back to parent task.none</div>
          <div className="pl-4 text-slate-400">&rarr; If neither exists, falls back to *.none (wildcard base)</div>
          <div className="my-2 border-b border-slate-700"></div>
          <div>2. FIELD-LEVEL CHECK: If Table-level passed, can the user access the specific field?</div>
          <div className="pl-4 text-slate-400">&rarr; Checks incident.short_description (specific table + specific field)</div>
          <div className="pl-4 text-slate-400">&rarr; If none exists, checks parent task.short_description</div>
          <div className="pl-4 text-slate-400">&rarr; If neither exists, checks incident.* (table wildcard)</div>
          <div className="pl-4 text-slate-400">&rarr; If none exists, checks *.* (universal wildcard fallback)</div>
          <div className="mt-3 text-emerald-400 font-bold">RESULT: If BOTH evaluations return TRUE &rarr; ACCESS GRANTED. Otherwise &rarr; DENIED.</div>
        </div>

        <p className="my-5">
          Each individual ACL rule evaluates three gate conditions in order:
          <strong> Roles</strong> (does user hold required role?) &rarr; 
          <strong> Condition</strong> (does record match filter query?) &rarr; 
          <strong> Script</strong> (does advanced JavaScript return <code>answer = true</code>?).
        </p>

        <figure className="my-8 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] shadow-sm">
          <img 
            src="/images/platform/acl-evaluation-flowchart.svg" 
            alt="ServiceNow Contextual Security ACL Evaluation Flowchart" 
            className="w-full h-auto object-cover"
            loading="lazy"
          />
          <figcaption className="p-3 bg-gray-50 dark:bg-gray-900/60 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 text-center font-medium">
            Figure 2.5: Contextual Security ACL Evaluation Flow &mdash; Two-tier hierarchical resolution from table-level (incident.none &rarr; task.none &rarr; *.none) to field-level checks.
          </figcaption>
        </figure>
      </section>

      {/* Section 8: Update Sets & Release Management */}
      <section id="update-sets-and-application-lifecycle">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Update Sets &amp; Release Management
        </h3>
        <p className="my-5">
          An <strong>Update Set</strong> (table <code>sys_update_set</code>) is a container that records configuration changes and customizations made in a development instance so they can be packaged, exported, and promoted to TEST and PROD:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
          <div className="border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-5 bg-emerald-50/50 dark:bg-emerald-950/20">
            <h4 className="font-semibold text-emerald-900 dark:text-emerald-300 text-base mb-2">What IS Captured in an Update Set</h4>
            <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1.5 list-disc pl-5">
              <li>Table &amp; dictionary field modifications (new columns)</li>
              <li>Business Rules, Client Scripts, Script Includes</li>
              <li>UI Policies, UI Actions, Form Layouts, Views</li>
              <li>Workflows and Flow Designer flows</li>
              <li>Access Control Rules (ACLs) and System Properties</li>
            </ul>
          </div>

          <div className="border border-rose-200 dark:border-rose-800/60 rounded-xl p-5 bg-rose-50/50 dark:bg-rose-950/20">
            <h4 className="font-semibold text-rose-900 dark:text-rose-300 text-base mb-2">What IS NOT Captured (Data Records)</h4>
            <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1.5 list-disc pl-5">
              <li>Transactional records (Incidents, Changes, Problems)</li>
              <li>User accounts (<code>sys_user</code>) and Group records</li>
              <li>CMDB Configuration Items (CIs)</li>
              <li>Schedules, log files, and homepages</li>
              <li><em>Note:</em> Data must be exported via XML or migrated with Import Sets.</li>
            </ul>
          </div>
        </div>

        <h4 className="text-[17px] font-semibold text-gray-900 dark:text-white mt-6 mb-2">
          The 4-Step Release Promotion Process
        </h4>
        <ol className="list-decimal pl-[26px] my-4 space-y-2 text-[15px]">
          <li><strong>Develop &amp; Complete:</strong> In DEV, set your Update Set state to <em>Complete</em>. Once marked Complete, no further changes can be added.</li>
          <li><strong>Retrieve in Target:</strong> In TEST, navigate to <strong>Update Sets &gt; Retrieved Update Sets</strong> and pull the update set via remote instance connection or export/import XML.</li>
          <li><strong>Preview Update Set:</strong> Click <strong>Preview Update Set</strong>. The platform scans for missing dependencies and collisions with existing customizations. If collisions appear, you must resolve them before committing.</li>
          <li><strong>Commit Update Set:</strong> Click <strong>Commit Update Set</strong>. The payload applies to the target instance database, permanently activating the changes.</li>
        </ol>

        <figure className="my-8 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111] shadow-sm">
          <img 
            src="/images/platform/update-set-lifecycle.svg" 
            alt="ServiceNow Update Set Promotion and Deployment Lifecycle" 
            className="w-full h-auto object-cover"
            loading="lazy"
          />
          <figcaption className="p-3 bg-gray-50 dark:bg-gray-900/60 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 text-center font-medium">
            Figure 2.6: Update Set Promotion Pipeline &mdash; Capturing configuration changes in DEV, previewing and resolving collisions in TEST, and committing safely to PROD.
          </figcaption>
        </figure>
      </section>

      {/* Section 9: Assignment */}
      <section id="assignment">
        <h3 className="text-[20px] font-semibold text-gray-900 dark:text-white mt-10 mb-4 tracking-tight">
          Assignment
        </h3>
        <p className="my-5">
          Execute this end-to-end administration lifecycle in your ServiceNow Personal Developer Instance (PDI):
        </p>

        <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-6 bg-white dark:bg-[#111111] my-6 space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white text-base">Task 1: Create a Scoped or Global Update Set</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Navigate to <strong>System Update Sets &gt; Local Update Sets</strong>. Click <strong>New</strong>. Name it <em>"Admin Lab - Incident Enhancements v1"</em>. Set State to <em>In progress</em>. Click <strong>Submit and Make Current</strong>. Confirm in the application picker that this Update Set is now active.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white text-base">Task 2: Build a No-Code Declarative UI Policy</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Navigate to <code>sys_ui_policy.list</code> on the <code>incident</code> table. Click <strong>New</strong>.
                Set Short Description to: <em>"Make Close Notes Mandatory on Resolved"</em>.
                Set Condition: <code>State is Resolved</code>.
                Save the header. Under the <strong>UI Policy Actions</strong> related list, add <code>close_notes</code> and set <strong>Mandatory</strong> to <code>True</code>. Check the <strong>Reverse if false</strong> checkbox. Open an active incident in another tab and verify that Close Notes dynamically becomes mandatory only when state transitions to Resolved.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white text-base">Task 3: Inspect Customer Updates &amp; Mark Complete</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Open your active Update Set record. Scroll down to the <strong>Customer Updates</strong> related list. Observe the XML rows created for your UI Policy and UI Policy Action. Change the Update Set state from <em>In progress</em> to <strong>Complete</strong> and click <strong>Save</strong>. You have now created a clean, shippable enterprise change artifact!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Knowledge check */}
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
              <span>1. Why should you never assign security roles directly to user accounts?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Assigning roles directly to individual users leads to access sprawl, audit failures, and administrative chaos. When an employee changes departments or leaves the company, revoking dozens of individual roles is error-prone. The mandatory enterprise best practice is to assign roles to Groups, and place users into Groups. When an employee transfers, removing them from the Group automatically revokes all associated roles cleanly.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex items-center justify-between cursor-pointer font-semibold text-gray-900 dark:text-white">
              <span>2. When should you use a UI Policy instead of a Client Script?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Always prefer <strong>UI Policies</strong> first whenever the requirement involves dynamically making fields mandatory, visible, or read-only based on field conditions. UI Policies are declarative, upgrade-safe, and feature a native "Reverse if false" capability. Reserve <strong>Client Scripts</strong> only for complex programmatic requirements (such as regex string validation, mathematical calculations, confirmation popups, or asynchronous data queries).
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex items-center justify-between cursor-pointer font-semibold text-gray-900 dark:text-white">
              <span>3. Why is it an anti-pattern to call current.update() inside a Before Business Rule?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              A "Before" Business Rule runs automatically immediately prior to the database insert or update operation. Calling <code>current.update()</code> explicitly forces another update transaction, which re-triggers all Before business rules on that table, causing an infinite recursive loop that locks the database thread and crashes the user session. In Before rules, simply assign values to <code>current.field_name = 'value'</code> and let the engine commit automatically.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex items-center justify-between cursor-pointer font-semibold text-gray-900 dark:text-white">
              <span>4. In what order does the ServiceNow Contextual Security Engine evaluate Access Control Lists (ACLs)?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              To access any field, the user must pass <strong>both</strong> the Table-level ACL and the Field-level ACL:
              <br />
              1. <strong>Table-level evaluation:</strong> Evaluates specific table (<code>incident.none</code>) &rarr; parent table (<code>task.none</code>) &rarr; wildcard (<code>*.none</code>).
              <br />
              2. <strong>Field-level evaluation:</strong> If table-level passed, evaluates specific field (<code>incident.caller_id</code>) &rarr; parent field (<code>task.caller_id</code>) &rarr; table wildcard (<code>incident.*</code>) &rarr; universal wildcard (<code>*.*</code>).
              <br />
              Both gates must return <code>true</code> for access to be granted.
            </div>
          </details>

          <details className="group border border-gray-200 dark:border-gray-800 rounded-xl p-5 bg-white dark:bg-[#111111] [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex items-center justify-between cursor-pointer font-semibold text-gray-900 dark:text-white">
              <span>5. What types of records are NOT captured in an Update Set, and how are they migrated?</span>
              <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Update Sets capture <strong>configuration and schema changes</strong> (scripts, tables, fields, views, ACLs, flows), but do <strong>NOT</strong> capture data records (such as Incidents, Changes, Users, Groups, CMDB CIs, or Schedules). Data records must be migrated between instances using XML Export/Import, CSV data sources via Import Sets, or IntegrationHub spokes.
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
          This section contains helpful links to related content. It isn’t required, so consider it a bonus if you want to dive deeper into platform administration:
        </p>
        <ul className="list-disc pl-[26px] my-5 space-y-2">
          <li>
            <a 
              href="https://docs.servicenow.com/bundle/xanadu-platform-administration/page/administer/contextual-security/concept/access-control-rules.html" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium"
            >
              ServiceNow Official Docs: Access Control Rules (ACLs) <ExternalLink className="w-3.5 h-3.5 inline" />
            </a>
            &mdash; Detailed specification of rule evaluation order, security admin elevation, and debugging.
          </li>
          <li>
            <a 
              href="https://nowlearning.servicenow.com/lxp/en/pages/learning-plan-detail?id=lp_overview&sys_id=2081d48adb3020509a2786a3b24bcb3d" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium"
            >
              Now Learning: ServiceNow Administration Fundamentals On-Demand <ExternalLink className="w-3.5 h-3.5 inline" />
            </a>
            &mdash; The prerequisite official curriculum for the Certified System Administrator (CSA) credential.
          </li>
          <li>
            <a 
              href="https://docs.servicenow.com/bundle/xanadu-application-development/page/build/system-update-sets/concept/system-update-sets.html" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium"
            >
              ServiceNow Official Docs: System Update Sets <ExternalLink className="w-3.5 h-3.5 inline" />
            </a>
            &mdash; Master update set retrieval, collision resolution, and promotion governance.
          </li>
        </ul>
      </section>

    </div>
  )
};
