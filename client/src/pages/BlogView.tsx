import React from 'react';
import { 
  Calendar, 
  Eye, 
  ArrowLeft, 
  ArrowRight,
  Clock, 
  BookOpen, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  Layers, 
  HelpCircle,
  Award,
  Terminal,
  Share2,
  ListOrdered,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';
import LawFirmsOndaroPost from './blog/LawFirmsOndaroPost';
import ServiceNowFortune500Post from './blog/ServiceNowFortune500Post';

interface BlogTocItem {
  id: string;
  label: string;
}

interface BlogPost {
  title: string;
  category: string;
  date: string;
  views: string;
  readingTime: string;
  heroImage: string;
  author: {
    name: string;
    role: string;
    time: string;
    avatar: string;
  };
  tags: string[];
  toc: BlogTocItem[];
  content: React.ReactNode;
}

const BLOG_DATA: Record<string, BlogPost> = {
  'csa-certification-guide-2026': {
    title: 'ServiceNow Certified System Administrator (CSA): Complete Certification Guide for Beginners (2026)',
    category: 'ServiceNow Certifications',
    date: 'January 2026',
    views: '1,420 Live Views',
    readingTime: '12–15 min read',
    heroImage: '/images/csa-certification-guide-2026.png',
    author: {
      name: 'NowScripts Team',
      role: 'Platform Specialists',
      time: 'Updated for January 2026 Blueprint',
      avatar: 'N'
    },
    tags: ['ServiceNow', 'CSA', 'System Administrator', 'Certification Guide', 'Exam Blueprint'],
    toc: [
      { id: 'introduction', label: 'Introduction' },
      { id: 'what-is-csa', label: 'What Is ServiceNow CSA?' },
      { id: 'why-important', label: 'Why Is CSA Certification Important?' },
      { id: 'exam-structure', label: 'Exam Structure & Key Details' },
      { id: 'exam-syllabus', label: 'Six Official Blueprint Domains' },
      { id: 'how-to-prepare', label: 'How to Prepare Effectively' },
      { id: 'four-week-plan', label: 'Structured 4-Week Study Plan' },
      { id: 'common-mistakes', label: 'Common Mistakes to Avoid' },
      { id: 'after-passing', label: 'What to Do After Passing CSA' },
      { id: 'maintaining', label: 'Maintaining Your Certification' },
      { id: 'faq', label: 'Frequently Asked Questions' },
      { id: 'conclusion', label: 'Conclusion & References' }
    ],
    content: (
      <>
        {/* =========================================================================
            INTRODUCTION
            ========================================================================= */}
        <div id="introduction" className="scroll-mt-24 mb-10">
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-4">
            ServiceNow has become an important platform for organizations looking to streamline IT operations, automate business processes, and improve employee and customer experiences. As organizations adopt ServiceNow, professionals with a strong understanding of its platform capabilities, configuration, and administration can pursue opportunities across administration, development, consulting, and implementation.
          </p>
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-4">
            The <strong>ServiceNow Certified System Administrator (CSA)</strong> certification is an entry-level credential designed to validate foundational knowledge of the ServiceNow platform.
          </p>
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed">
            This guide explains what the CSA certification is, who should pursue it, how the exam works, the topics covered, how to prepare effectively, and what to learn after certification.
          </p>
        </div>

        {/* =========================================================================
            SECTION 1: WHAT IS SERVICENOW CSA CERTIFICATION?
            ========================================================================= */}
        <section id="what-is-csa" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">1</span>
            What Is ServiceNow CSA Certification?
          </h2>
          
          <p className="text-gray-700 leading-relaxed mb-4">
            The ServiceNow Certified System Administrator certification validates your foundational knowledge and ability to configure, implement, and maintain a ServiceNow instance.
          </p>
          <p className="text-gray-700 leading-relaxed mb-6">
            It demonstrates familiarity with the platform&apos;s navigation, application configuration, data management, security controls, self-service capabilities, and automation features. CSA is particularly relevant to individuals who want to establish a foundation in ServiceNow before progressing into more specialized technical or functional roles.
          </p>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-600" />
              Who should pursue CSA?
            </h3>
            <p className="text-sm text-gray-600 mb-4">The certification is suitable for:</p>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span><strong>Students and recent graduates</strong> interested in enterprise cloud technology.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span><strong>Beginners</strong> entering the ServiceNow ecosystem.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span><strong>IT support professionals</strong> looking to expand their platform knowledge.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span><strong>System administrators</strong> responsible for configuring and maintaining applications.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span><strong>ServiceNow developers</strong> who want a stronger understanding of core platform mechanics.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span><strong>Consultants and implementation professionals</strong> who work with ServiceNow solutions.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span><strong>Professionals transitioning</strong> from other IT service management platforms.</span>
              </li>
            </ul>
          </div>

          <p className="text-gray-700 leading-relaxed mb-4">
            You do <em>not</em> need to be an experienced JavaScript developer to begin studying for CSA. However, familiarity with databases, system administration, and IT service management concepts can help.
          </p>
          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg text-sm text-amber-900 leading-relaxed">
            <strong>Experience Note:</strong> Official guidance recommends approximately <strong>three to six months</strong> of experience using or maintaining a ServiceNow instance, although this is an advisory recommendation rather than a mandatory prerequisite.
          </div>
        </section>

        {/* =========================================================================
            SECTION 2: WHY IS CSA CERTIFICATION IMPORTANT?
            ========================================================================= */}
        <section id="why-important" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">2</span>
            Why Is CSA Certification Important?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Establishes Foundational Platform Knowledge</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                CSA encourages you to understand how the ServiceNow platform works, how applications are configured, and how users interact with records and workflows.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Supports Career Development</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                The certification strengthens your profile when applying for entry-level ServiceNow roles, validating structured training to potential employers.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Creates a Foundation for Advanced Learning</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                CSA serves as the required gatekeeper starting point for exploring CAD (Certified Application Developer) and CIS implementation pathways.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Builds Confidence with Terminology</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Understanding lists, forms, tables, access controls, workflows, and configuration makes it easier to communicate effectively on enterprise projects.
              </p>
            </div>
          </div>

          <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg text-sm text-red-900 leading-relaxed">
            <strong>Important Reality Check:</strong> Certification demonstrates assessed theoretical and baseline practical knowledge. It does not automatically prove that someone can independently deliver complex implementations or solve every real-world business edge case without further hands-on experience.
          </div>
        </section>

        {/* =========================================================================
            SECTION 3: SERVICENOW CSA EXAM STRUCTURE
            ========================================================================= */}
        <section id="exam-structure" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">3</span>
            ServiceNow CSA Exam Structure
          </h2>

          <p className="text-gray-700 leading-relaxed mb-6">
            The current official exam blueprint, updated in <strong>January 2026</strong>, specifies the following examination format:
          </p>

          <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm mb-6">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-100 text-gray-900 font-bold uppercase text-xs tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3.5">Exam Characteristic</th>
                  <th className="px-6 py-3.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Certification Name</td>
                  <td className="px-6 py-3.5">Certified System Administrator (CSA)</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Question Count</td>
                  <td className="px-6 py-3.5 font-bold text-purple-700">60 questions</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Duration</td>
                  <td className="px-6 py-3.5">90 minutes</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Question Formats</td>
                  <td className="px-6 py-3.5">Multiple-choice (single response) and Multiple-select (choose all correct responses)</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Exam Delivery</td>
                  <td className="px-6 py-3.5">Online proctored (Webassessor) or approved test centre, subject to regional availability</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Passing Score</td>
                  <td className="px-6 py-3.5 text-gray-500 italic">The exact cut score is not publicly disclosed by ServiceNow</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Recommended Experience</td>
                  <td className="px-6 py-3.5">Approximately 3–6 months using or maintaining an instance</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg text-sm text-blue-900 leading-relaxed mb-4">
            <strong>Multiple-Select Scoring Warning:</strong> For multiple-select questions, candidates must choose <em>all</em> correct responses (the question prompt will state how many to select, e.g., &quot;Choose 3&quot;). <strong>Partial credit is not awarded</strong>.
          </div>

          <p className="text-gray-700 text-sm leading-relaxed">
            Your result is reported as a conditional pass or fail immediately after submission, subject to the certification program&apos;s review procedures. Always verify the latest requirements through{' '}
            <a 
              href="https://nowlearning.servicenow.com/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-purple-700 font-semibold underline inline-flex items-center gap-1"
            >
              ServiceNow University <ExternalLink className="w-3 h-3" />
            </a>.
          </p>
        </section>

        {/* =========================================================================
            SECTION 4: CSA EXAM SYLLABUS: SIX DOMAINS EXPLAINED
            ========================================================================= */}
        <section id="exam-syllabus" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">4</span>
            CSA Exam Syllabus: Six Domains Explained
          </h2>

          <p className="text-gray-700 leading-relaxed mb-6">
            The official January 2026 blueprint assigns the following weightings to the six exam domains:
          </p>

          {/* Weightings Summary Table */}
          <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm mb-10">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-100 text-gray-900 font-bold uppercase text-xs tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3.5">Domain</th>
                  <th className="px-6 py-3.5 text-right">Exam Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-medium text-gray-900">1. Platform Overview and Navigation</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">7%</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-medium text-gray-900">2. Instance Configuration</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">10%</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-medium text-gray-900">3. Configuring Applications for Collaboration</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">20%</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-medium text-gray-900">4. Self-Service and Automation</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">20%</td>
                </tr>
                <tr className="hover:bg-purple-50/60 bg-purple-50/30 transition-colors font-semibold">
                  <td className="px-6 py-3 text-purple-900">5. Database Management and Platform Security (Highest Weighting)</td>
                  <td className="px-6 py-3 text-right font-extrabold text-purple-800 text-base">30%</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-medium text-gray-900">6. Data Migration and Integration</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">13%</td>
                </tr>
                <tr className="bg-gray-50 font-bold border-t-2 border-gray-300">
                  <td className="px-6 py-3.5 text-gray-900">Total</td>
                  <td className="px-6 py-3.5 text-right text-gray-900">100%</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Deep Dive into Each Domain */}
          <div className="space-y-8">
            
            {/* Domain 1 */}
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl font-bold text-gray-900">
                  Domain 1: Platform Overview and Navigation
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                  7% Weight
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Introduces the core ServiceNow platform architecture, fundamental capabilities, multi-tenant instance concepts, and the modern UI.
              </p>
              <div className="mb-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Topics to study:</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-gray-700">
                  <li className="flex items-center gap-2">• Overview of ServiceNow architecture</li>
                  <li className="flex items-center gap-2">• Platform capabilities and services</li>
                  <li className="flex items-center gap-2">• Understanding a multi-instance model</li>
                  <li className="flex items-center gap-2">• Next Experience Unified Navigation</li>
                  <li className="flex items-center gap-2">• Application navigation & modules</li>
                  <li className="flex items-center gap-2">• User menu, favorites & history</li>
                </ul>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
                <strong>Practical exercise:</strong> Log into your Personal Developer Instance (PDI), locate the Application Navigator, pin modules, favorite the Incident table, open a list and form, and inspect system information under your User Menu.
              </div>
            </div>

            {/* Domain 2 */}
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl font-bold text-gray-900">
                  Domain 2: Instance Configuration
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                  10% Weight
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Focuses on configuring the instance globally and understanding the distinction between user personalization and global customization.
              </p>
              <div className="mb-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Topics to study:</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-gray-700">
                  <li className="flex items-center gap-2">• Installing applications and plugins</li>
                  <li className="flex items-center gap-2">• Basic system branding & company logos</li>
                  <li className="flex items-center gap-2">• Personalizing user profile preferences</li>
                  <li className="flex items-center gap-2">• System-wide system settings</li>
                  <li className="flex items-center gap-2">• Understanding configuration vs personalization</li>
                </ul>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
                <strong>Practical exercise:</strong> Open System Properties &gt; Basic Configuration UI16. Update the instance title and banner logo. Compare that change with changing your personal time zone or theme preference.
              </div>
            </div>

            {/* Domain 3 */}
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl font-bold text-gray-900">
                  Domain 3: Configuring Applications for Collaboration
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                  20% Weight
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Covers list mechanics, form anatomy, field layout, task workflows, visual task boards, dashboards, and automated email notifications.
              </p>
              <div className="mb-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Topics to study:</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-gray-700">
                  <li className="flex items-center gap-2">• Lists, filters, breadcrumbs, and tags</li>
                  <li className="flex items-center gap-2">• List and form anatomy</li>
                  <li className="flex items-center gap-2">• Form configuration & Form Designer</li>
                  <li className="flex items-center gap-2">• Form templates & insert and stay</li>
                  <li className="flex items-center gap-2">• Task management & record states</li>
                  <li className="flex items-center gap-2">• Visual Task Boards (Freeform, Flexible, Guided)</li>
                  <li className="flex items-center gap-2">• Platform Analytics & Dashboards</li>
                  <li className="flex items-center gap-2">• System Notifications (When to send, Who receives, What it will contain)</li>
                </ul>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
                <strong>Practical exercise:</strong> Filter the Incident table for High Priority unresolved incidents using breadcrumbs. Open Form Designer on the Incident table, add a custom choice field, configure a Form Template, and create a Visual Task Board.
              </div>
            </div>

            {/* Domain 4 */}
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl font-bold text-gray-900">
                  Domain 4: Self-Service and Automation
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                  20% Weight
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Focuses on enabling end-users to find answers, request enterprise catalog goods/services, and automate approvals and orchestrations.
              </p>
              <div className="space-y-3 mb-4">
                <div>
                  <h4 className="text-xs font-bold text-gray-900 mb-1">Knowledge Management</h4>
                  <p className="text-xs text-gray-600">Knowledge bases, article lifecycles (Draft, Review, Published, Retired), workflows, and user criteria controlling read/write access.</p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-900 mb-1">Service Catalog</h4>
                  <p className="text-xs text-gray-600">Catalogs, Categories, Catalog Items, Order Guides, Variables, and Variable Sets.</p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-900 mb-1">Workflow Studio & Flow Designer</h4>
                  <p className="text-xs text-gray-600">Triggers (Record, Schedule, Application), Actions, Data pills, and automated approval logic.</p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-900 mb-1">Virtual Agent</h4>
                  <p className="text-xs text-gray-600">Conversational natural-language self-service bots assisting users with common catalog requests and knowledge searches.</p>
                </div>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
                <strong>Practical exercise:</strong> Build a Catalog Item in Catalog Builder with three variables (Single Line Text, Multiple Choice, Select Box). Connect it to a Flow Designer workflow that routes an approval to the user&apos;s manager.
              </div>
            </div>

            {/* Domain 5 */}
            <div className="border-2 border-purple-300 rounded-xl p-6 bg-purple-50/20 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl font-bold text-purple-950">
                  Domain 5: Database Management and Platform Security
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-600 text-white shadow-sm">
                  30% Weight (Highest Impact)
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                The most heavily tested area on the exam. Covers database architecture, schema relationships, Access Control Lists (ACLs), Import Sets, CMDB, and reporting.
              </p>
              <div className="mb-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Topics to study:</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-gray-700">
                  <li className="flex items-center gap-2">• Tables, records, fields, and sys_id</li>
                  <li className="flex items-center gap-2">• Table inheritance & the Task/CMDB base tables</li>
                  <li className="flex items-center gap-2">• Users, Groups, and Roles</li>
                  <li className="flex items-center gap-2">• Access Control Lists (Table.* vs Table.field evaluation)</li>
                  <li className="flex items-center gap-2">• Import Sets, Data Sources & Transform Maps</li>
                  <li className="flex items-center gap-2">• Coalesce fields to prevent duplicate records</li>
                  <li className="flex items-center gap-2">• CMDB fundamentals, CIs, and Dependency Views</li>
                  <li className="flex items-center gap-2">• Reports, report types, sharing & scheduled runs</li>
                </ul>
              </div>
              <div className="bg-white border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900 shadow-sm">
                <strong>Practical exercise:</strong> Create an Excel sheet with 5 sample users. Import it via System Import Sets &gt; Load Data, create a Transform Map, set the email field as <em>Coalesce = true</em>, and verify how re-running the import updates existing records instead of duplicating them.
              </div>
            </div>

            {/* Domain 6 */}
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl font-bold text-gray-900">
                  Domain 6: Data Migration and Integration
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                  13% Weight
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Covers capturing and promoting configuration changes between instances, data vs configuration rules, and platform integration basics.
              </p>
              <div className="mb-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Topics to study:</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-gray-700">
                  <li className="flex items-center gap-2">• Update Sets anatomy & lifecycle</li>
                  <li className="flex items-center gap-2">• What is captured vs what is NOT captured in Update Sets</li>
                  <li className="flex items-center gap-2">• Retrieving, previewing, and committing Update Sets</li>
                  <li className="flex items-center gap-2">• Resolving Update Set collision errors</li>
                  <li className="flex items-center gap-2">• Web services (REST, SOAP), IntegrationHub, and LDAP</li>
                  <li className="flex items-center gap-2">• Instance cloning overview & system clone exclusions</li>
                </ul>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
                <strong>Practical exercise:</strong> Create a new Update Set and make it Current. Add a new field to the Incident form. Mark the Update Set as &apos;Complete&apos;. Export the Update Set as XML and inspect the XML structure to see how sys_metadata records are tracked.
              </div>
            </div>

          </div>
        </section>

        {/* =========================================================================
            SECTION 5: HOW TO PREPARE FOR THE CSA EXAM
            ========================================================================= */}
        <section id="how-to-prepare" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">5</span>
            How to Prepare for the CSA Exam
          </h2>

          <p className="text-gray-700 leading-relaxed mb-6">
            A structured preparation method can help you cover the syllabus systematically without feeling overwhelmed:
          </p>

          <div className="space-y-4 mb-6">
            <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold text-xs shrink-0 mt-0.5">1</span>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Complete Official ServiceNow Training</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Review the official preparation path provided on <a href="https://nowlearning.servicenow.com/" target="_blank" rel="noopener noreferrer" className="text-purple-700 font-semibold underline">Now Learning</a>, specifically <em>ServiceNow Administration Fundamentals (SNAF)</em> on-demand or instructor-led.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold text-xs shrink-0 mt-0.5">2</span>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Spend Time in a Personal Developer Instance (PDI)</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Practical familiarity is the single most effective way to understand platform behavior. Request a free developer instance from the <a href="https://developer.servicenow.com/" target="_blank" rel="noopener noreferrer" className="text-purple-700 font-semibold underline">ServiceNow Developer site</a> and build real catalog items, user groups, and security rules.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold text-xs shrink-0 mt-0.5">3</span>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Review the Official Exam Blueprint as a Checklist</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Use the blueprint as a systematic checklist. Confirm that you can locate each feature in an instance and articulate why it exists.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold text-xs shrink-0 mt-0.5">4</span>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Take Structured Study Notes</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Maintain concise notes for high-yield topics: User-Group-Role inheritance, ACL execution order, Coalesce rules, and Task table hierarchy.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold text-xs shrink-0 mt-0.5">5</span>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Practice Scenario-Based Questions</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  CSA questions present real workplace scenarios rather than simple vocabulary definitions. Train yourself to identify what an administrator should configure in a given business problem.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold text-xs shrink-0 mt-0.5">6</span>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Review Weak Areas Before Exam Day</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Focus your final 48 hours on the highest-weight domains (Database Management & Security at 30% and Collaboration & Automation at 20% each).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 6: SAMPLE FOUR-WEEK PREPARATION PLAN
            ========================================================================= */}
        <section id="four-week-plan" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">6</span>
            Sample Four-Week Preparation Plan
          </h2>

          <p className="text-gray-700 leading-relaxed mb-6">
            If you have access to a PDI and can dedicate <strong>1–2 hours each day</strong>, here is an effective four-week roadmap:
          </p>

          <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm mb-6">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-100 text-gray-900 font-bold uppercase text-xs tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3.5">Week</th>
                  <th className="px-6 py-3.5">Primary Focus</th>
                  <th className="px-6 py-3.5">Suggested Activities</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-purple-700 whitespace-nowrap">Week 1</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">Platform Navigation & Configuration</td>
                  <td className="px-6 py-4 text-gray-600">Explore the Next Experience interface, user settings, lists, breadcrumb filters, form views, and application modules. Practice personal settings vs system-wide settings.</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-purple-700 whitespace-nowrap">Week 2</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">Collaboration & Self-Service</td>
                  <td className="px-6 py-4 text-gray-600">Study task management, Visual Task Boards, system notifications, Knowledge Management workflows, Service Catalog items, and Flow Designer actions.</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-purple-700 whitespace-nowrap">Week 3</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">Database & Security (Crucial 30%)</td>
                  <td className="px-6 py-4 text-gray-600">Focus on tables, fields, users, groups, roles, ACLs (table vs field level), Import Sets, Transform Maps with Coalesce, and CMDB relationships.</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-purple-700 whitespace-nowrap">Week 4</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">Migration, Integration & Blueprint Review</td>
                  <td className="px-6 py-4 text-gray-600">Review Update Sets (retrieving, previewing, committing), export/import workflows, IntegrationHub concepts, and complete full-length blueprint review.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500 italic">
            * Adjust this schedule to reflect your individual background and daily study availability.
          </p>
        </section>

        {/* =========================================================================
            SECTION 7: COMMON PREPARATION MISTAKES TO AVOID
            ========================================================================= */}
        <section id="common-mistakes" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">7</span>
            Common Preparation Mistakes to Avoid
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                Over-relying on memorization
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed">
                Understanding where settings are located in an instance and how features interact is significantly more helpful than memorizing flashcard definitions.
              </p>
            </div>

            <div className="p-5 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                Ignoring domain weightings
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed">
                The blueprint specifically assigns 30% to Database Management and Security. Candidates who over-study navigation (7%) but neglect ACLs and Import Sets struggle.
              </p>
            </div>

            <div className="p-5 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                Neglecting hands-on PDI practice
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed">
                Reading documentation without clicking through an instance makes it difficult to answer practical scenario questions on exam day.
              </p>
            </div>

            <div className="p-5 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                Confusing data with configuration
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed">
                Ensure you know exactly which records are captured in Update Sets (business rules, workflows, form layouts) vs operational data (incidents, users, tasks).
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 8: WHAT TO DO AFTER PASSING CSA
            ========================================================================= */}
        <section id="after-passing" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">8</span>
            What to Do After Passing CSA
          </h2>

          <p className="text-gray-700 leading-relaxed mb-6">
            Earning your CSA certification is an important career milestone. To translate your certification into career progression:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">1. Build Portfolio Projects</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Create full-stack catalog solutions, scoped apps, and automated workflows in your PDI. Document them on GitHub or LinkedIn to prove hands-on implementation capabilities.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">2. Advance to CAD or CIS</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Choose your next specialization:
              </p>
              <ul className="text-xs text-gray-600 space-y-1 mt-2 list-disc list-inside">
                <li><strong>CAD:</strong> Certified Application Developer (Scripting & Scoped Apps)</li>
                <li><strong>CIS-ITSM:</strong> Certified Implementation Specialist in Service Management</li>
                <li><strong>CIS-CSM / HRSD:</strong> Customer Service & HR Workflows</li>
              </ul>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">3. Engage in the Community</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Participate in the ServiceNow Community, answer beginner questions, join local ServiceNow User Groups (SNUGs), and build professional network connections.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">4. Target Practical Roles</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Apply for Junior ServiceNow Administrator, Platform Support Analyst, or Associate Consultant roles where you can work under experienced platform architects.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 9: MAINTAINING YOUR CERTIFICATION
            ========================================================================= */}
        <section id="maintaining" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">9</span>
            Maintaining Your Certification
          </h2>

          <p className="text-gray-700 leading-relaxed mb-4">
            ServiceNow continuously evolves with semi-annual platform releases. To maintain your credential and avoid expiration:
          </p>

          <div className="space-y-3 bg-slate-50 border border-slate-200 p-5 rounded-xl text-sm text-gray-700">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
              <div>
                <strong>Delta Assessments:</strong> ServiceNow typically requires certified professionals to complete a short, unproctored online delta assessment on Now Learning following major platform releases (usually 5–10 questions within a specified window).
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
              <div>
                <strong>Monitor Now Learning Deadlines:</strong> Regularly verify your credential status and deadline dates on your official Now Learning profile to prevent expiration.
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
              <div>
                <strong>Review Release Notes:</strong> Study official release notes for changes in navigation, deprecations, and new feature sets.
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 10: FREQUENTLY ASKED QUESTIONS (FAQ)
            ========================================================================= */}
        <section id="faq" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-6 flex items-center gap-3">
            <HelpCircle className="w-8 h-8 text-purple-700" />
            10. Frequently Asked Questions (FAQ)
          </h2>

          <div className="space-y-4">
            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q1: Is ServiceNow CSA hard for beginners?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                The CSA exam is very manageable for beginners who prepare thoroughly. Hands-on practice in a Personal Developer Instance is especially valuable for building confidence with the interface and configuration settings.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q2: Can I take the CSA exam without formal experience?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Yes. While official guidance suggests three to six months of experience, anyone who meets the training and registration requirements on Now Learning can take the exam.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q3: How many questions are on the CSA exam?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                The official January 2026 blueprint specifies <strong>60 questions</strong> to be completed within a <strong>90-minute</strong> window.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q4: What happens if I fail the CSA exam?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                ServiceNow allows retakes subject to waiting periods (e.g., waiting 3 days after attempt 1) and retake fees. Always check current retake policies on ServiceNow University.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q5: Does the CSA certification expire?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Certifications remain current as long as you complete the required delta assessments during official release cycles.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q6: Which domain has the highest weighting?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                <strong>Database Management and Platform Security</strong> carries the highest weighting at <strong>30%</strong> of the exam.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q7: Do I need JavaScript for CSA?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                No. CSA focuses primarily on administration, navigation, and no-code/low-code configuration. Deep JavaScript scripting is tested in the Certified Application Developer (CAD) exam.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q8: Where can I get a ServiceNow developer instance?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                You can request a free Personal Developer Instance (PDI) by registering at{' '}
                <a href="https://developer.servicenow.com/" target="_blank" rel="noopener noreferrer" className="text-purple-700 font-semibold underline">
                  developer.servicenow.com
                </a>.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q9: How much does the CSA exam cost?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Exam voucher pricing varies depending on whether you take on-demand or instructor-led training. Verify current pricing through ServiceNow University.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q10: What is the difference between CSA and CAD?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                CSA validates foundational administration, navigation, and configuration skills. CAD (Certified Application Developer) focuses on building custom scoped applications, client/server scripting, and REST APIs.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            CONCLUSION & REFERENCES
            ========================================================================= */}
        <section id="conclusion" className="scroll-mt-24 pt-6 border-t border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Conclusion</h2>
          <p className="text-gray-700 leading-relaxed mb-6">
            The ServiceNow Certified System Administrator (CSA) certification is a practical and widely recognized entry point into the ServiceNow ecosystem. By studying the six domains in the official blueprint, practicing regularly in a Personal Developer Instance, and taking structured notes, you can build both exam readiness and valuable workplace skills.
          </p>
          <p className="text-gray-900 font-bold mb-8">
            Good luck with your preparation!
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mb-8">
            <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-purple-700" />
              Official References & Useful Links
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <li>
                <a 
                  href="https://nowlearning.servicenow.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>ServiceNow University (Now Learning)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a 
                  href="https://developer.servicenow.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>ServiceNow Developer Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a 
                  href="https://docs.servicenow.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>ServiceNow Official Documentation</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a 
                  href="https://www.servicenow.com/community/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>ServiceNow Community</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-500 leading-relaxed">
            <strong>Disclaimer:</strong> ServiceNow is a registered trademark of ServiceNow, Inc. Certification requirements, blueprints, cut scores, and policies are subject to change by ServiceNow. Always verify current exam guidelines through official ServiceNow channels.
          </div>
        </section>
      </>
    )
  },
  'cad-certification-guide-2026': {
    title: 'ServiceNow Certified Application Developer (CAD): Complete Certification Guide for 2026',
    category: 'ServiceNow Certifications',
    date: 'January 2026',
    views: '1,280 Live Views',
    readingTime: '12–15 min read',
    heroImage: '/images/cad-certification-guide-2026.png',
    author: {
      name: 'NowScripts Team',
      role: 'Developer Editorial Team',
      time: 'Updated for January 2026 Blueprint',
      avatar: 'N'
    },
    tags: ['ServiceNow', 'CAD', 'Application Developer', 'Scripting', 'Studio & Flow Designer'],
    toc: [
      { id: 'introduction', label: 'Introduction' },
      { id: 'what-is-cad', label: 'What Is ServiceNow CAD Certification?' },
      { id: 'who-should-pursue', label: 'Who Should Pursue CAD?' },
      { id: 'why-valuable', label: 'Why Is CAD Certification Valuable?' },
      { id: 'exam-structure', label: 'Exam Structure & Format' },
      { id: 'six-domains', label: 'Six Official CAD Exam Domains' },
      { id: 'learning-resources', label: 'Recommended Learning Resources' },
      { id: 'practical-strategy', label: 'Practical Preparation Strategy' },
      { id: 'four-week-plan', label: 'Structured 4-Week Study Plan' },
      { id: 'common-mistakes', label: 'Common Mistakes to Avoid' },
      { id: 'after-cad', label: 'Career Opportunities After CAD' },
      { id: 'maintaining-cad', label: 'Maintaining Certification & Delta Exams' },
      { id: 'faq', label: 'Frequently Asked Questions' },
      { id: 'conclusion', label: 'Conclusion & References' }
    ],
    content: (
      <>
        {/* =========================================================================
            INTRODUCTION
            ========================================================================= */}
        <div id="introduction" className="scroll-mt-24 mb-10">
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-4">
            ServiceNow is more than an IT service management platform. It provides a robust, enterprise-grade development environment where organizations can create applications, automate business processes, integrate external systems, and solve complex operational challenges.
          </p>
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-4">
            The <strong>ServiceNow Certified Application Developer (CAD)</strong> certification is designed for professionals who want to demonstrate their ability to design, develop, secure, automate, and manage custom applications on the ServiceNow platform.
          </p>
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed">
            If you have already started learning ServiceNow administration or completed the Certified System Administrator (CSA) certification, CAD is a natural next step toward developing deeper technical skills. In this guide, we will explore the CAD certification, its exam structure, all six exam domains, recommended learning resources, hands-on preparation strategies, and career opportunities after certification.
          </p>
        </div>

        {/* =========================================================================
            SECTION 1: WHAT IS SERVICENOW CAD CERTIFICATION?
            ========================================================================= */}
        <section id="what-is-cad" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">1</span>
            What Is ServiceNow CAD Certification?
          </h2>
          
          <p className="text-gray-700 leading-relaxed mb-4">
            The Certified Application Developer certification validates knowledge and skills required to develop applications on the ServiceNow platform. It focuses on building applications that solve real business problems through data modeling, user interface configuration, scripting, security, automation, and integration.
          </p>
          <p className="text-gray-700 leading-relaxed mb-6">
            Unlike a learning path focused primarily on platform navigation and baseline administration, CAD emphasizes how to design and implement custom application functionality within scoped architectures.
          </p>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-600" />
              What does a CAD-certified developer learn to do?
            </h3>
            <p className="text-sm text-gray-600 mb-4">A candidate should develop the ability to:</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-gray-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Design an application around business requirements.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Create tables, fields, and schema relationships.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Configure forms, lists, and application modules.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Write and debug client-side and server-side scripts.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Secure applications using access controls (ACLs) and application scope.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Automate processes using workflows, Flow Designer, events, and scheduled jobs.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Import external data and integrate with REST APIs.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Manage application source code and deployment via Git.</span>
              </li>
            </ul>
          </div>

          <div className="bg-purple-50/80 border-l-4 border-purple-600 p-4 rounded-r-lg text-sm text-purple-900 leading-relaxed">
            <strong>Core Philosophy:</strong> The goal is not simply to memorize platform features or script syntax. It is to understand how those features work together to create scalable, maintainable enterprise applications.
          </div>
        </section>

        {/* =========================================================================
            SECTION 2: WHO SHOULD PURSUE CAD CERTIFICATION?
            ========================================================================= */}
        <section id="who-should-pursue" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">2</span>
            Who Should Pursue CAD Certification?
          </h2>

          <p className="text-gray-700 leading-relaxed mb-4">
            CAD is suitable for anyone who wants to move toward technical, engineering, and consulting roles in the ServiceNow ecosystem. Recommended audiences include:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 text-sm text-gray-700">
            <div className="p-3.5 bg-white border border-gray-200 rounded-lg flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
              <span><strong>ServiceNow developers</strong> looking to certify their core platform skills.</span>
            </div>
            <div className="p-3.5 bg-white border border-gray-200 rounded-lg flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
              <span><strong>CSA-certified administrators</strong> transitioning into developer careers.</span>
            </div>
            <div className="p-3.5 bg-white border border-gray-200 rounded-lg flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
              <span><strong>Software engineers</strong> seeking enterprise cloud application skills.</span>
            </div>
            <div className="p-3.5 bg-white border border-gray-200 rounded-lg flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
              <span><strong>JavaScript developers</strong> exploring low-code enterprise platforms.</span>
            </div>
            <div className="p-3.5 bg-white border border-gray-200 rounded-lg flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
              <span><strong>Technical consultants</strong> delivering customized client implementations.</span>
            </div>
            <div className="p-3.5 bg-white border border-gray-200 rounded-lg flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
              <span><strong>Computer science students</strong> deepening their enterprise cloud portfolio.</span>
            </div>
          </div>

          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg text-sm text-amber-900 leading-relaxed">
            <strong>Is CSA required before CAD?</strong> CSA is a very useful foundation, but the CAD exam blueprint does not list CSA as a mandatory prerequisite. However, learners should thoroughly understand platform administration, tables, forms, access controls, and navigation before attempting more advanced development scenarios. ServiceNow recommends approximately <strong>six months of hands-on application development experience</strong>.
          </div>
        </section>

        {/* =========================================================================
            SECTION 3: WHY IS CAD CERTIFICATION VALUABLE?
            ========================================================================= */}
        <section id="why-valuable" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">3</span>
            Why Is CAD Certification Valuable?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Validates Development Knowledge</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                CAD proves familiarity with the major phases of creating ServiceNow applications, including architecture, scripting, security, automation, and integration.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Builds on Administration Skills</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Administrators who learn to develop applications can handle technically demanding tasks and better anticipate how configuration choices affect application behavior.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Structured Development Roadmap</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                The certification blueprint identifies the major technical competencies candidates should master, making it easier to organize focused practical learning.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Supports Professional Growth</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                CAD strengthens a candidate&apos;s resume when applying for ServiceNow developer or technical consulting opportunities across enterprise partners.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm sm:col-span-2 lg:col-span-2">
              <h4 className="font-bold text-gray-900 mb-2">Encourages Better Application Design</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Understanding data models, application scope, access controls, and Git source control helps developers create applications that are easier to maintain and deploy without technical debt.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 4: CAD EXAM STRUCTURE
            ========================================================================= */}
        <section id="exam-structure" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">4</span>
            CAD Exam Structure
          </h2>

          <p className="text-gray-700 leading-relaxed mb-6">
            The official ServiceNow CAD exam blueprint updated in <strong>January 2026</strong> specifies the following examination format:
          </p>

          <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm mb-6">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-100 text-gray-900 font-bold uppercase text-xs tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3.5">Exam Detail</th>
                  <th className="px-6 py-3.5">Information</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Certification Name</td>
                  <td className="px-6 py-3.5">Certified Application Developer (CAD)</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Number of Questions</td>
                  <td className="px-6 py-3.5 font-bold text-purple-700">60 questions</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Duration</td>
                  <td className="px-6 py-3.5">90 minutes</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Question Types</td>
                  <td className="px-6 py-3.5">Multiple-choice and multiple-select (no partial credit)</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Recommended Experience</td>
                  <td className="px-6 py-3.5">Approximately six months of application development</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Exam Delivery</td>
                  <td className="px-6 py-3.5">Online proctored or approved Pearson VUE test centre, subject to availability</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Passing Score</td>
                  <td className="px-6 py-3.5 text-gray-500 italic">The cut score is not publicly disclosed</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg text-sm text-blue-900 leading-relaxed mb-4">
            <strong>Multiple-Select Rule:</strong> For multiple-select questions, candidates must choose all correct responses. Partial credit is not provided.
          </div>

          <p className="text-gray-700 text-sm leading-relaxed">
            For current registration instructions, voucher pricing, training requirements, and scheduling policies, consult{' '}
            <a 
              href="https://nowlearning.servicenow.com/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-purple-700 font-semibold underline inline-flex items-center gap-1"
            >
              ServiceNow University (Now Learning) <ExternalLink className="w-3 h-3" />
            </a>.
          </p>
        </section>

        {/* =========================================================================
            SECTION 5: CAD EXAM SYLLABUS: ALL SIX DOMAINS
            ========================================================================= */}
        <section id="six-domains" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">5</span>
            CAD Exam Syllabus: All Six Domains
          </h2>

          <p className="text-gray-700 leading-relaxed mb-6">
            The official January 2026 exam blueprint divides the CAD exam into six core domains:
          </p>

          {/* Weighting Table */}
          <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm mb-6">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-100 text-gray-900 font-bold uppercase text-xs tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3.5">Domain</th>
                  <th className="px-6 py-3.5 text-right">Exam Weighting</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-semibold text-gray-900">1. Designing and Creating an Application</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">20%</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-semibold text-gray-900">2. Application User Interface</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">20%</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-semibold text-gray-900">3. Security and Restricting Access</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">20%</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-semibold text-gray-900">4. Application Automation</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">20%</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-medium text-gray-900">5. Working with External Data</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">10%</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-medium text-gray-900">6. Managing Applications</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">10%</td>
                </tr>
                <tr className="bg-purple-50/60 font-bold border-t-2 border-purple-200">
                  <td className="px-6 py-3.5 text-purple-950">Total</td>
                  <td className="px-6 py-3.5 text-right text-purple-950">100%</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-xs sm:text-sm text-purple-950 mb-10">
            <strong>Key Study Strategy:</strong> The first four domains each contribute <strong>20% of the exam (80% total)</strong>. Prioritize these four domains in your hands-on coding practice while ensuring you also understand external data imports and Git application management.
          </div>

          {/* Deep Dive Cards */}
          <div className="space-y-8">
            
            {/* Domain 1 */}
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl font-bold text-gray-900">
                  Domain 1: Designing and Creating an Application
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                  20% Weight
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Covers deciding what an application should do, determining platform suitability, data modeling, application scope, and organizing artifacts.
              </p>
              <div className="mb-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Key topics:</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-gray-700">
                  <li className="flex items-center gap-2">• Determining if ServiceNow is suitable for a proposed app</li>
                  <li className="flex items-center gap-2">• Designing and implementing a data model</li>
                  <li className="flex items-center gap-2">• Creating application modules & navigation paths</li>
                  <li className="flex items-center gap-2">• Understanding application scope (Global vs Scoped)</li>
                  <li className="flex items-center gap-2">• Creating tables and custom fields</li>
                  <li className="flex items-center gap-2">• Extending existing tables (e.g. Task) when appropriate</li>
                </ul>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
                <strong>Practical exercise:</strong> Build a simple equipment management application with an equipment table, assignment fields, and a module for viewing records. Before creating new tables, consider whether an existing platform table already provides the needed functionality.
              </div>
            </div>

            {/* Domain 2 */}
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl font-bold text-gray-900">
                  Domain 2: Application User Interface
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                  20% Weight
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Designing the interfaces users interact with, implementing client-side scripts, server-side business rules, and Record Producers.
              </p>
              <div className="mb-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Key topics:</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-gray-700">
                  <li className="flex items-center gap-2">• Creating and customizing forms & Form Designer</li>
                  <li className="flex items-center gap-2">• Adding, modifying, and removing fields</li>
                  <li className="flex items-center gap-2">• Configuring tables and list views</li>
                  <li className="flex items-center gap-2">• Client-side scripting (onLoad, onChange, onSubmit, onCellEdit)</li>
                  <li className="flex items-center gap-2">• Server-side scripting (Business Rules: before, after, async, display)</li>
                  <li className="flex items-center gap-2">• Testing, log statements (gs.info), and Script Debugger</li>
                  <li className="flex items-center gap-2">• Record Producers for Service Portal / catalog submission</li>
                </ul>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
                <strong>Practical exercise:</strong> Create a custom form, add relevant fields, configure an onChange Client Script that warns users upon high priority selection, and test a server-side Business Rule. Remember: critical business logic must always be validated on the server!
              </div>
            </div>

            {/* Domain 3 */}
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl font-bold text-gray-900">
                  Domain 3: Security and Restricting Access
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                  20% Weight
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Security is a core part of application development. Applications must provide the right information and capabilities only to authorized users.
              </p>
              <div className="mb-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Key topics:</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-gray-700">
                  <li className="flex items-center gap-2">• Restricting access to applications and modules by role</li>
                  <li className="flex items-center gap-2">• Access Control Lists (ACLs: Create, Read, Write, Delete)</li>
                  <li className="flex items-center gap-2">• Creating, testing, and debugging access controls (ACL Debugger)</li>
                  <li className="flex items-center gap-2">• GlideSystem security methods (gs.hasRole, gs.getUserID)</li>
                  <li className="flex items-center gap-2">• Application scope boundaries and cross-scope access privileges</li>
                  <li className="flex items-center gap-2">• Protection policies for script includes and application artifacts</li>
                </ul>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-xs sm:text-sm text-red-950 mb-3">
                <strong>Crucial Rule:</strong> Do not assume that hiding a UI Action button or form field via UI Policy or Client Script is sufficient to secure data. Always validate access on the server side using ACLs.
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
                <strong>Practical exercise:</strong> Create a test table and configure an ACL that restricts write access to members of an approval group. Test the behavior using impersonation across multiple user accounts.
              </div>
            </div>

            {/* Domain 4 */}
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl font-bold text-gray-900">
                  Domain 4: Application Automation
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                  20% Weight
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Automated processes that execute in response to events, schedules, or configured conditions without human intervention.
              </p>
              <div className="mb-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Key topics:</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-gray-700">
                  <li className="flex items-center gap-2">• Workflow & Flow Designer (Triggers, Actions, Subflows)</li>
                  <li className="flex items-center gap-2">• Application Properties (separating config from hardcoded scripts)</li>
                  <li className="flex items-center gap-2">• Event Registry & event generation (gs.eventQueue)</li>
                  <li className="flex items-center gap-2">• Scheduled Script Executions for background recurring tasks</li>
                  <li className="flex items-center gap-2">• Utility Script Includes (reusable server-side classes)</li>
                  <li className="flex items-center gap-2">• Inbound email actions and automated email notifications</li>
                </ul>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
                <strong>Practical exercise:</strong> Build a flow in Flow Designer that routes a new equipment request for manager approval, triggers an event upon rejection, and dispatches a notification with record data pills.
              </div>
            </div>

            {/* Domain 5 */}
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl font-bold text-gray-900">
                  Domain 5: Working with External Data
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                  10% Weight
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Importing external datasets, staging tables, data transformation, and integrating ServiceNow with third-party web services via REST APIs.
              </p>
              <div className="mb-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Key topics:</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-gray-700">
                  <li className="flex items-center gap-2">• Importing CSV and Excel files into Import Sets</li>
                  <li className="flex items-center gap-2">• Transform Maps, Field Maps, and Transform Scripts (onBefore, onAfter)</li>
                  <li className="flex items-center gap-2">• Coalescing on unique fields to prevent record duplication</li>
                  <li className="flex items-center gap-2">• Outbound REST Messages (HTTP GET/POST, endpoints, query parameters)</li>
                  <li className="flex items-center gap-2">• Inbound Table API and Scripted REST APIs</li>
                  <li className="flex items-center gap-2">• Testing and debugging integrations via REST API Explorer</li>
                </ul>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
                <strong>Practical exercise:</strong> Create an Outbound REST Message calling a free public mock API. Execute the test run in ServiceNow, parse the JSON response in a Script Include, and populate a custom table.
              </div>
            </div>

            {/* Domain 6 */}
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xl font-bold text-gray-900">
                  Domain 6: Managing Applications
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                  10% Weight
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Application lifecycle management, Delegated Development, version control, code reviews, and ServiceNow Git integration.
              </p>
              <div className="mb-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Key topics:</h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-gray-700">
                  <li className="flex items-center gap-2">• Downloading and installing applications via ServiceNow Store / Application Repository</li>
                  <li className="flex items-center gap-2">• Delegated Development (granting granular developer permissions without admin role)</li>
                  <li className="flex items-center gap-2">• Source code management & ServiceNow Studio Git integration</li>
                  <li className="flex items-center gap-2">• Linking an application to source control, commits, and stashes</li>
                  <li className="flex items-center gap-2">• Understanding the difference between Git integration and Update Sets</li>
                </ul>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
                <strong>Practical exercise:</strong> In ServiceNow Studio, link a scoped application to a free GitHub repository. Make a change to a form layout, commit the change to Git, and inspect the XML commit payload on GitHub.
              </div>
            </div>

          </div>
        </section>

        {/* =========================================================================
            SECTION 6: RECOMMENDED LEARNING RESOURCES
            ========================================================================= */}
        <section id="learning-resources" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">6</span>
            Recommended Learning Resources
          </h2>

          <p className="text-gray-700 leading-relaxed mb-6">
            Start with official training and documentation before relying on third-party summaries:
          </p>

          <div className="space-y-4">
            <div className="p-5 border border-gray-200 rounded-xl bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-600" />
                ServiceNow University (Now Learning)
              </h4>
              <p className="text-sm text-gray-600 mb-3">
                Provides official learning resources, courses, certification information, and learning paths. Recommended courses:
              </p>
              <ul className="text-xs sm:text-sm text-gray-700 space-y-1 list-disc list-inside">
                <li><em>Welcome to ServiceNow</em></li>
                <li><em>Scripting in ServiceNow Fundamentals</em></li>
                <li><em>Application Development Fundamentals (ADF)</em></li>
              </ul>
            </div>

            <div className="p-5 border border-gray-200 rounded-xl bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-purple-600" />
                ServiceNow Developer Program
              </h4>
              <p className="text-sm text-gray-600">
                Get a free Personal Developer Instance (PDI) at <a href="https://developer.servicenow.com/" target="_blank" rel="noopener noreferrer" className="text-purple-700 font-semibold underline">developer.servicenow.com</a> with complete development access, API guides, and hands-on developer training modules.
              </p>
            </div>

            <div className="p-5 border border-gray-200 rounded-xl bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                <ExternalLink className="w-5 h-5 text-purple-600" />
                Product Documentation & Blueprint
              </h4>
              <p className="text-sm text-gray-600">
                Consult <a href="https://www.servicenow.com/docs/" target="_blank" rel="noopener noreferrer" className="text-purple-700 font-semibold underline">docs.servicenow.com</a> for exact GlideRecord, GlideAjax, and GlideSystem API syntax. Use the official CAD exam blueprint as your revision checklist.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 7: HOW TO PREPARE FOR CAD: A PRACTICAL STRATEGY
            ========================================================================= */}
        <section id="practical-strategy" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">7</span>
            How to Prepare for CAD: A Practical Strategy
          </h2>

          <div className="space-y-4 mb-6">
            <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold text-xs shrink-0 mt-0.5">1</span>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Strengthen Platform Fundamentals</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Understand tables, forms, records, application navigation, roles, and access controls before moving into complex application development.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold text-xs shrink-0 mt-0.5">2</span>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Master JavaScript Fundamentals</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Practice variables, functions, conditions, loops, objects, arrays, and error handling. Then learn how ServiceNow server-side Rhino / ECMAScript contexts differ from standard browser JavaScript.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold text-xs shrink-0 mt-0.5">3</span>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Practice Client-Side & Server-Side Scripting</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Master Client Scripts, Business Rules, Script Includes, and GlideRecord. Understand where each executes, what data objects it can access, and how to test with Script Debugger.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold text-xs shrink-0 mt-0.5">4</span>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Build a Complete Scoped Application</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Rather than isolated scripts, build a complete end-to-end Equipment Request application in Studio: custom schema, form layout, client validation, server rules, role-based ACLs, flow approvals, and Git repository sync.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold text-xs shrink-0 mt-0.5">5</span>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Practice Scenario-Based Questions</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Train yourself to select the correct architectural feature for a business requirement (e.g. choosing between Client Script and Business Rule, Transform Map vs REST API, Flow vs Event).
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-bold text-xs shrink-0 mt-0.5">6</span>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Review Weak Areas with Deep Conceptual Understanding</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Revisit tricky topics like Cross-Scope Access, GlideAjax asynchronous callbacks, and Script Include inheritance until you can explain them clearly.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 8: SAMPLE FOUR-WEEK CAD STUDY PLAN
            ========================================================================= */}
        <section id="four-week-plan" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">8</span>
            Sample Four-Week CAD Study Plan
          </h2>

          <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm mb-4">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-100 text-gray-900 font-bold uppercase text-xs tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3.5">Week</th>
                  <th className="px-6 py-3.5">Focus</th>
                  <th className="px-6 py-3.5">Practical Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-purple-700 whitespace-nowrap">Week 1</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">Application Design & User Interfaces</td>
                  <td className="px-6 py-4 text-gray-600">Build custom tables, modules, forms, and client scripts. Practice Form Designer and Record Producers.</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-purple-700 whitespace-nowrap">Week 2</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">Security & Automation</td>
                  <td className="px-6 py-4 text-gray-600">Configure ACLs, test with ACL Debugger, build reusable Script Includes, and design approval flows in Flow Designer.</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-purple-700 whitespace-nowrap">Week 3</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">External Data & Application Management</td>
                  <td className="px-6 py-4 text-gray-600">Practice Import Sets, Transform Maps, Outbound REST integrations, Delegated Development, and Git source control.</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-purple-700 whitespace-nowrap">Week 4</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">Full Revision & Mock Scenarios</td>
                  <td className="px-6 py-4 text-gray-600">Review all six domains against the blueprint checklist and revisit weak scripting and security topics.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500 italic">
            * Suggested plan for developers with baseline JavaScript familiarity. Beginners should spend extra time on JavaScript syntax before Week 1.
          </p>
        </section>

        {/* =========================================================================
            SECTION 9: COMMON MISTAKES TO AVOID
            ========================================================================= */}
        <section id="common-mistakes" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">9</span>
            Common Mistakes to Avoid
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-1 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                Memorizing scripts without understanding
              </h4>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                Learn execution context, inputs, outputs, and the effect of each API call rather than memorizing syntax.
              </p>
            </div>

            <div className="p-4 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-1 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                Ignoring server-side security
              </h4>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                Application functionality is incomplete if unauthorized users can access or tamper with records via direct API calls.
              </p>
            </div>

            <div className="p-4 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-1 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                Using scripts for every requirement
              </h4>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                Platform configuration and declarative automation (Flow Designer) are often simpler to maintain than custom scripts.
              </p>
            </div>

            <div className="p-4 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-1 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                Skipping proper data modeling
              </h4>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                Poorly designed tables, fields, and relationships create long-term architectural debt and report performance issues.
              </p>
            </div>

            <div className="p-4 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-1 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                Practicing only isolated examples
              </h4>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                Build an integrated end-to-end application that combines data, forms, security, and automated workflows.
              </p>
            </div>

            <div className="p-4 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-1 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                Relying entirely on exam dumps
              </h4>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                Unauthorized exam dumps contain outdated and incorrect answers. Prioritize official training and legitimate PDI practice.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 10: WHAT COMES AFTER CAD?
            ========================================================================= */}
        <section id="after-cad" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">10</span>
            What Comes After CAD?
          </h2>

          <p className="text-gray-700 leading-relaxed mb-6">
            CAD can serve as an ideal foundation for several advanced career pathways in the ServiceNow ecosystem:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">ServiceNow Application Developer</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Continue deepening skills in advanced JavaScript, scoped application design, server-side APIs, and automated testing (ATF).
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Integration Developer</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Develop advanced expertise in REST/SOAP APIs, IntegrationHub custom spokes, MID Server integrations, and webhook event streaming.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">ITSM Implementation Specialist</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Combine developer skills with domain knowledge in Incident, Problem, Change, and Request Management (CIS-ITSM).
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">App Engine Specialist</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Master App Engine Studio (AES), UI Builder, Next Experience Workspaces, and low-code governance frameworks.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm sm:col-span-2">
              <h4 className="font-bold text-gray-900 mb-2">Technical Lead & Certified Technical Architect (CTA)</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                With real-world delivery experience, explore ServiceNow&apos;s CTA and Certified Master Architect (CMA) programs to design multi-instance enterprise solutions.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 11: MAINTAINING YOUR CAD CERTIFICATION
            ========================================================================= */}
        <section id="maintaining-cad" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">11</span>
            Maintaining Your CAD Certification
          </h2>

          <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl text-sm text-gray-700 space-y-3">
            <p className="leading-relaxed">
              ServiceNow mainline certifications are subject to the certification maintenance program:
            </p>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
              <div>
                <strong>Delta Assessments:</strong> Certified professionals must complete annual online delta assessments for new platform releases to stay current.
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
              <div>
                <strong>Annual Certification Maintenance:</strong> Maintain your certification fee and monitor expiration deadlines on your official Now Learning profile.
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 12: FREQUENTLY ASKED QUESTIONS (FAQ)
            ========================================================================= */}
        <section id="faq" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-6 flex items-center gap-3">
            <HelpCircle className="w-8 h-8 text-purple-700" />
            12. Frequently Asked Questions (FAQ)
          </h2>

          <div className="space-y-4">
            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q1. What is the ServiceNow CAD certification?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                CAD validates foundational skills in designing, developing, securing, automating, integrating, and managing applications on ServiceNow.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q2. Is CSA mandatory for CAD?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                The official CAD blueprint does not list CSA as a mandatory prerequisite, although CSA knowledge is a useful foundation.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q3. How many questions are on the CAD exam?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                The January 2026 official blueprint specifies <strong>60 questions</strong> in <strong>90 minutes</strong>.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q4. Is coding required for CAD?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Yes, scripting knowledge is important. Candidates should understand JavaScript fundamentals and ServiceNow&apos;s client-side and server-side scripting capabilities.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q5. What are the most important CAD exam domains?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                The first four domains each account for 20% of the exam: application design, user interfaces, security, and automation. Together, they represent <strong>80%</strong> of the published blueprint.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q6. How much practical experience is recommended?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                ServiceNow recommends approximately six months of hands-on application development experience. This is a recommendation rather than a mandatory waiting period.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q7. Can I prepare using a Personal Developer Instance?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Yes. A PDI is ideal for practicing application development, configuration, scripting, and supported integrations at zero cost.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q8. What should I build before attempting CAD?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Try developing a complete application that includes a custom data model, forms, scripts, access controls, workflow automation, and a data import or REST integration.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q9. Does CAD guarantee a developer job?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                No certification alone guarantees employment. It validates assessed knowledge, but employers also evaluate project experience, technical problem-solving, and communication skills.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q10. Where can I find the official CAD syllabus?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Use the <a href="https://learning.servicenow.com/kb?id=kb_article_view&sysparm_article=KB0011498" target="_blank" rel="noopener noreferrer" className="text-purple-700 font-semibold underline">official ServiceNow CAD Exam Blueprint (KB0011498)</a>.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            CONCLUSION & REFERENCES
            ========================================================================= */}
        <section id="conclusion" className="scroll-mt-24 pt-6 border-t border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Conclusion</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            The ServiceNow Certified Application Developer certification is a valuable milestone for professionals who want to move beyond basic platform administration and develop practical application-building skills.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            The six exam domains cover the core development lifecycle: designing applications, building interfaces, securing access, automating processes, integrating external data, and managing application source code. The most effective preparation combines official training, JavaScript fundamentals, hands-on development, and regular revision.
          </p>
          <p className="text-gray-700 leading-relaxed mb-6">
            Rather than studying only to pass the exam, aim to understand how each platform capability solves a business problem. Build complete applications, test different scenarios, and learn to explain your design decisions.
          </p>
          <p className="text-gray-900 font-bold mb-8">
            Start learning with NowScripts: strengthen your ServiceNow fundamentals, practice development scenarios, and build the skills needed to progress toward becoming a confident ServiceNow developer.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mb-8">
            <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-purple-700" />
              Official References & Useful Links
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <li>
                <a 
                  href="https://learning.servicenow.com/kb?id=kb_article_view&sysparm_article=KB0011498" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>ServiceNow CAD Exam Blueprint (KB0011498)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a 
                  href="https://nowlearning.servicenow.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>ServiceNow University (Now Learning)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a 
                  href="https://developer.servicenow.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>ServiceNow Developer Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a 
                  href="https://www.servicenow.com/docs/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>ServiceNow Product Documentation</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li className="sm:col-span-2">
                <a 
                  href="https://nowben.com/servicenow-certified-application-developer-cad-certification-guide/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>Original NowBen CAD Certification Guide</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-500 leading-relaxed">
            <strong>Editorial note:</strong> Exam details in this guide reflect the January 2026 official blueprint. ServiceNow is a registered trademark of ServiceNow, Inc. Certification requirements, blueprints, and policies can change. Always verify current information through official ServiceNow channels.
          </div>
        </section>
      </>
    )
  },
  'data-foundations-cmdb-csdm-guide-2026': {
    title: 'ServiceNow Data Foundations (CMDB & CSDM) Certification: Complete Guide for 2026',
    category: 'ServiceNow Certifications',
    date: 'January 2026',
    views: '1,640 Live Views',
    readingTime: '15–18 min read',
    heroImage: '/images/data-foundations-cmdb-csdm-guide-2026.png',
    author: {
      name: 'NowScripts Team',
      role: 'ITOM & CMDB Architects',
      time: 'Updated for Official Blueprint (Nov 2025 / 2026)',
      avatar: 'N'
    },
    tags: ['ServiceNow', 'CMDB', 'CSDM', 'Data Foundations', 'ITOM Architecture'],
    toc: [
      { id: 'introduction', label: 'Introduction' },
      { id: 'what-is-df', label: 'What Is the Data Foundations Certification?' },
      { id: 'what-is-cmdb', label: 'What Is a CMDB & Why It Matters' },
      { id: 'what-is-csdm', label: 'What Is CSDM?' },
      { id: 'who-should-pursue', label: 'Who Should Pursue This Certification?' },
      { id: 'why-important', label: 'Why Is Data Foundations Important?' },
      { id: 'exam-structure', label: 'Exam Structure & Syllabus' },
      { id: 'domain-1-config', label: 'Domain 1: Configuration (15%)' },
      { id: 'domain-2-ingest', label: 'Domain 2: Ingest (19%)' },
      { id: 'domain-3-govern', label: 'Domain 3: Govern (35%)' },
      { id: 'domain-4-insight', label: 'Domain 4: Insight (20%)' },
      { id: 'domain-5-csdm', label: 'Domain 5: CSDM Fundamentals (11%)' },
      { id: 'resources', label: 'Recommended Learning Resources' },
      { id: 'study-plan', label: 'Practical 4-Week Study Plan' },
      { id: 'mistakes', label: 'Common Mistakes to Avoid' },
      { id: 'career', label: 'Career Opportunities' },
      { id: 'maintenance', label: 'Certification Maintenance' },
      { id: 'faq', label: 'Frequently Asked Questions' },
      { id: 'conclusion', label: 'Conclusion & References' }
    ],
    content: (
      <>
        {/* =========================================================================
            INTRODUCTION
            ========================================================================= */}
        <div id="introduction" className="scroll-mt-24 mb-10">
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-4">
            A Configuration Management Database (CMDB) is one of the most critical foundations of the ServiceNow platform. It helps organizations understand their IT infrastructure, applications, services, and the operational relationships between them.
          </p>
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-4">
            However, creating a CMDB is only the beginning. Maintaining accurate configuration data, preventing duplicate records, managing upstream and downstream relationships, and ensuring that data remains reliable are the real enterprise challenges.
          </p>
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-4">
            The <strong>ServiceNow Certified Implementation Specialist – Data Foundations (CMDB and CSDM)</strong> certification validates the knowledge needed to design, govern, and operationalize a CMDB aligned with the Common Service Data Model (CSDM).
          </p>
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed">
            This comprehensive guide covers the certification, official exam structure, all five exam domains, important CMDB and CSDM concepts, recommended resources, and a practical preparation strategy.
          </p>
        </div>

        {/* =========================================================================
            SECTION 1: WHAT IS THE DATA FOUNDATIONS CERTIFICATION?
            ========================================================================= */}
        <section id="what-is-df" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">1</span>
            What Is the Data Foundations Certification?
          </h2>
          
          <p className="text-gray-700 leading-relaxed mb-4">
            The Data Foundations certification, commonly referred to as <strong>CIS-DF (CMDB and CSDM)</strong>, focuses on building and maintaining reliable configuration data within ServiceNow.
          </p>
          
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-600" />
              Core Competencies Validated
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-gray-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>CMDB architecture & configuration item (CI) management</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>CI Class Manager & configuration item class inheritance</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Identification and Reconciliation Engine (IRE) rules</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Data ingestion methods: Discovery, SGC, IntegrationHub ETL</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>CMDB health, Data Manager, governance & remediation</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>CI relationships, Query Builder & dependency visualization</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Common Service Data Model (CSDM) domains and framework</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>CMDB reporting, dashboards, and operational data stewardship</span>
              </li>
            </ul>
          </div>

          <div className="bg-purple-50/80 border-l-4 border-purple-600 p-4 rounded-r-lg text-sm text-purple-900 leading-relaxed">
            <strong>Key Distinction:</strong> Unlike a certification focused on a single product feature, this credential emphasizes how configuration data is collected, structured, maintained, governed, and used across the entire ServiceNow platform ecosystem.
          </div>
        </section>

        {/* =========================================================================
            SECTION 2: WHAT IS A CMDB?
            ========================================================================= */}
        <section id="what-is-cmdb" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">2</span>
            What Is a CMDB?
          </h2>

          <p className="text-gray-700 leading-relaxed mb-4">
            A Configuration Management Database stores information about configuration items (CIs) and their relationships. A configuration item is any hardware, software, or logical component that needs to be managed to deliver or support an enterprise service.
          </p>

          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm mb-6">
            <h4 className="font-bold text-gray-900 mb-2">Real-World Scenario: Understanding a Business Application</h4>
            <p className="text-sm text-gray-600 leading-relaxed mb-3">
              Imagine an organization relies on an online banking application. The application depends on web tiers, application servers, database clusters, network load balancers, and external payment APIs.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              If a database fails, understanding these relationships in the CMDB helps support teams instantly identify which business services are degraded, which VIP users are impacted, and which change window may have introduced the incident.
            </p>
          </div>

          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg text-sm text-amber-900 leading-relaxed">
            <strong>Why is CMDB data quality critical?</strong> An inaccurate CMDB causes teams to make erroneous decisions. Duplicate servers, outdated ownership information, and missing relationships lead to faulty change risk scores and prolonged incident outages. The objective is never simply to populate the CMDB with raw records—it is to maintain data that is accurate, complete, governed, and actionable.
          </div>
        </section>

        {/* =========================================================================
            SECTION 3: WHAT IS CSDM?
            ========================================================================= */}
        <section id="what-is-csdm" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">3</span>
            What Is CSDM?
          </h2>

          <p className="text-gray-700 leading-relaxed mb-4">
            The <strong>Common Service Data Model (CSDM)</strong> is ServiceNow&apos;s standardized prescriptive framework for organizing service-related data and relationships across the platform.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            Without a consistent data model, different teams (ITSM, ITOM, APM, Security) describe the same service in disconnected ways. CSDM provides a common blueprint that connects business applications, services, technical infrastructure, and business capabilities together.
          </p>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-gray-700 mb-4">
            <strong className="text-gray-900 block mb-1">Key Architectural Distinction:</strong>
            <em>The CMDB stores the raw configuration item records and relationships. CSDM provides the standardized framework for organizing and consuming that service-related data consistently.</em>
          </div>
        </section>

        {/* =========================================================================
            SECTION 4: WHO SHOULD PURSUE THIS CERTIFICATION?
            ========================================================================= */}
        <section id="who-should-pursue" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">4</span>
            Who Should Pursue This Certification?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 text-sm text-gray-700">
            <div className="p-3.5 bg-white border border-gray-200 rounded-lg flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
              <span><strong>CMDB Administrators</strong> and Configuration Managers</span>
            </div>
            <div className="p-3.5 bg-white border border-gray-200 rounded-lg flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
              <span><strong>CMDB Librarians & Data Stewards</strong></span>
            </div>
            <div className="p-3.5 bg-white border border-gray-200 rounded-lg flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
              <span><strong>ITOM, Discovery & Service Mapping Engineers</strong></span>
            </div>
            <div className="p-3.5 bg-white border border-gray-200 rounded-lg flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
              <span><strong>ServiceNow Developers & Integration Specialists</strong></span>
            </div>
            <div className="p-3.5 bg-white border border-gray-200 rounded-lg flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
              <span><strong>Technical Consultants & Implementation Specialists</strong></span>
            </div>
            <div className="p-3.5 bg-white border border-gray-200 rounded-lg flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0"></span>
              <span><strong>Platform Owners & Enterprise Architects</strong></span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm text-gray-700">
            <h4 className="font-bold text-gray-900 mb-2">Recommended Background</h4>
            <p className="text-gray-600 mb-3">ServiceNow&apos;s official blueprint recommends:</p>
            <ul className="space-y-1.5 text-xs sm:text-sm list-disc list-inside text-gray-600">
              <li>Familiarity with industry configuration and ITSM terminology</li>
              <li>ServiceNow Certified System Administrator (CSA) foundational knowledge</li>
              <li>Two or more years of hands-on CMDB experience</li>
              <li>Foundational understanding of CSDM 4.0 / 5.0 concepts</li>
              <li>Experience handling duplicate CIs, IRE rules, and compliance remediation</li>
              <li>Familiarity with CI lifecycle processes and multisource CMDB concepts</li>
            </ul>
          </div>
        </section>

        {/* =========================================================================
            SECTION 5: WHY IS THIS CERTIFICATION IMPORTANT?
            ========================================================================= */}
        <section id="why-important" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">5</span>
            Why Is This Certification Important?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Improves CMDB Governance</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Learn to maintain trustworthy configuration data through defined class ownership, data certification policies, and automated lifecycle remediation.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Supports Better Service Visibility</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Accurate CI relationships allow operations teams to understand cross-tier dependencies and rapidly assess the blast radius of changes and outages.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Strengthens Data Quality Management</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Leverage CMDB Health indicators (Completeness, Correctness, Compliance) to proactively find orphan, stale, and duplicate CIs.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Mandatory Prerequisite for Implementation Tracks</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                ServiceNow requires Data Foundations before achieving several implementation specialist certifications across ITAM, ITOM, ITSM, and SecOps.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 6: EXAM STRUCTURE AND OFFICIAL SYLLABUS
            ========================================================================= */}
        <section id="exam-structure" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">6</span>
            Exam Structure and Official Syllabus
          </h2>

          <p className="text-gray-700 leading-relaxed mb-6">
            According to the official ServiceNow exam blueprint updated in <strong>November 2025</strong>, the exam specifications are as follows:
          </p>

          <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm mb-6">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-100 text-gray-900 font-bold uppercase text-xs tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3.5">Exam Characteristic</th>
                  <th className="px-6 py-3.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Certification Name</td>
                  <td className="px-6 py-3.5">CIS – Data Foundations (CMDB and CSDM)</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Questions</td>
                  <td className="px-6 py-3.5 font-bold text-purple-700">75 questions</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Duration</td>
                  <td className="px-6 py-3.5">90 minutes</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Question Formats</td>
                  <td className="px-6 py-3.5">Multiple-choice, multiple-select, matching, and scenario-based implementation questions</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Exam Delivery</td>
                  <td className="px-6 py-3.5">Online proctored or approved test centre via Webassessor</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-gray-900">Passing Score</td>
                  <td className="px-6 py-3.5 text-gray-500 italic">The cut score is not publicly disclosed</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Domain Weightings Table */}
          <h3 className="text-lg font-bold text-gray-900 mb-3">Official Domain Weightings</h3>
          <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm mb-6">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-100 text-gray-900 font-bold uppercase text-xs tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3.5">Domain</th>
                  <th className="px-6 py-3.5 text-right">Weighting</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-semibold text-gray-900">1. Configuration</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">15%</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-semibold text-gray-900">2. Ingest</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">19%</td>
                </tr>
                <tr className="hover:bg-purple-50/60 bg-purple-50/30 transition-colors font-bold">
                  <td className="px-6 py-3 text-purple-950">3. Govern (Highest Weighting)</td>
                  <td className="px-6 py-3 text-right font-extrabold text-purple-800 text-base">35%</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-semibold text-gray-900">4. Insight</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">20%</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3 font-semibold text-gray-900">5. CSDM Fundamentals</td>
                  <td className="px-6 py-3 text-right font-bold text-purple-700">11%</td>
                </tr>
                <tr className="bg-gray-50 font-bold border-t-2 border-gray-300">
                  <td className="px-6 py-3.5 text-gray-900">Total</td>
                  <td className="px-6 py-3.5 text-right text-gray-900">100%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* =========================================================================
            SECTION 7: DOMAIN 1: CONFIGURATION — 15%
            ========================================================================= */}
        <section id="domain-1-config" className="scroll-mt-24 mb-14">
          <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-xl font-bold text-gray-900">
                7. Domain 1: Configuration — 15%
              </h3>
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                15% Weight
              </span>
            </div>
            <p className="text-sm text-gray-700 mb-4">
              Covers how configuration items are organized, class inheritance hierarchies, and how the platform maintains unique, reliable records.
            </p>

            <div className="space-y-4 mb-4">
              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">CI Class Manager</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  The centralized interface for exploring CI classes, attributes, identification rules, reconciliation rules, and health configurations. Class hierarchies allow child classes (e.g. Linux Server) to inherit fields from parent classes (Server, Computer, Hardware, CI) while maintaining specialized attributes.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">Identification and Reconciliation Engine (IRE)</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  IRE ensures data integrity across multi-source ingestion by applying identification rules (matching existing records by serial number, MAC, or name) and reconciliation rules (governing which data source has authoritative priority to update specific attributes).
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">Multisource CMDB & CMDB 360</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Captures raw attributes from multiple discovery sources before reconciliation. CMDB 360 provides visual analytics comparing values supplied by ServiceNow Discovery, SCCM, Intune, and Dynatrace.
                </p>
              </div>
            </div>

            <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
              <strong>Practical preparation:</strong> Open CI Class Manager in your instance. Navigate the hierarchy from <em>cmdb_ci</em> down to <em>cmdb_ci_win_server</em>. Inspect identification rules, criteria order, and reconciliation priority rules.
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 8: DOMAIN 2: INGEST — 19%
            ========================================================================= */}
        <section id="domain-2-ingest" className="scroll-mt-24 mb-14">
          <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-xl font-bold text-gray-900">
                8. Domain 2: Ingest — 19%
              </h3>
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                19% Weight
              </span>
            </div>
            <p className="text-sm text-gray-700 mb-4">
              Focuses on how configuration data enters the CMDB through automated discovery, external connectors, ETL pipelines, and manual processes.
            </p>

            <div className="space-y-4 mb-4">
              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">ServiceNow Discovery & MID Server</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Automated agentless IP scanning across enterprise networks via MID Servers (Management, Instrumentation, and Discovery) deployed behind corporate firewalls.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">Service Graph Connectors (SGC)</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Pre-built, certified integrations bringing third-party data (AWS, Azure, Microsoft SCCM/Intune, Jamf, Dynatrace) into the CMDB while strictly enforcing IRE rules and CSDM alignment.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">IntegrationHub ETL & Import Sets</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Modern visual ETL tool that maps external spreadsheet and API payloads into CMDB target classes while leveraging IRE to avoid duplicates.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">Asset vs. CI Alignment</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Assets (alm_asset) manage financial, contractual, and procurement lifecycles. CIs (cmdb_ci) manage operational attributes, dependencies, and service delivery. Understand how dual creation and synchronization rules operate.
                </p>
              </div>
            </div>

            <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
              <strong>Practical preparation:</strong> Compare ingestion channels in a development environment. Import a sample CSV through IntegrationHub ETL and test how IRE prevents duplicate record creation.
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 9: DOMAIN 3: GOVERN — 35%
            ========================================================================= */}
        <section id="domain-3-govern" className="scroll-mt-24 mb-14">
          <div className="border-2 border-purple-300 rounded-xl p-6 bg-purple-50/20 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-xl font-bold text-purple-950">
                9. Domain 3: Govern — 35% (Highest Weighting)
              </h3>
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-600 text-white shadow-sm">
                35% Weight
              </span>
            </div>
            <p className="text-sm text-gray-700 mb-4">
              The most heavily weighted domain on the exam. Focuses on data quality measurement, health scorecards, automated lifecycle policies, and de-duplication tasks.
            </p>

            <div className="space-y-4 mb-4">
              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">CMDB Health: The 3 C&apos;s & 6 Underlying Metrics</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  The three primary health dimensions are <strong>Completeness</strong> (mandatory and recommended attributes), <strong>Correctness</strong> (orphans, duplicates, staleness), and <strong>Compliance</strong> (adherence to audit baselines). The official blueprint tests all six underlying metrics and scheduled collector jobs.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">CMDB Data Manager</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Policy-driven governance engine for automating CI lifecycle tasks: Retiring stale CIs, archiving legacy records, and triggering CI attestation workflows for CI owners.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">Duplicate Remediation</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Reviewing Duplicate CI tasks (reconcile_duplicate_task), selecting the master CI, merging related records, and resolving the underlying identifier rules to prevent recurrence.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">CMDB Workspace & Principal Classes</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  CMDB Workspace centralizes data stewardship. Marking classes as <em>Principal Classes</em> simplifies CI lookups and incident categorization across ITSM and ITOM.
                </p>
              </div>
            </div>

            <div className="bg-white border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900 shadow-sm">
              <strong>Practical preparation:</strong> Review the CMDB Health Dashboard. Inspect an Orphan Rule and a Staleness Rule. Execute a de-duplication task in CMDB Workspace and review how related incident references are reconciled.
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 10: DOMAIN 4: INSIGHT — 20%
            ========================================================================= */}
        <section id="domain-4-insight" className="scroll-mt-24 mb-14">
          <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-xl font-bold text-gray-900">
                10. Domain 4: Insight — 20%
              </h3>
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                20% Weight
              </span>
            </div>
            <p className="text-sm text-gray-700 mb-4">
              Focuses on using CMDB data to extract operational value, explore relationship topologies, build complex queries, and assess service impact.
            </p>

            <div className="space-y-4 mb-4">
              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">CMDB Query Builder & Saved Queries</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  A visual query tool allowing users to build relationship-aware queries across multiple CI classes without writing complex SQL or GlideRecord scripts.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">Natural Language Query (NLQ)</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Enables users to ask operational questions in plain English (e.g. &quot;Show all Linux servers in Dallas with critical incidents&quot;) and auto-generates platform filters.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">Dependency Views & Unified Map</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Interactive topological graphs displaying upstream and downstream relationships, allowing change managers and incident responders to visualize failure blast radius.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">CMDB Data Foundations Dashboard & Playbooks</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Curated dashboards providing actionable diagnostic scores across Customizations, Data Management, and CSDM Readiness, accompanied by guided playbooks.
                </p>
              </div>
            </div>

            <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
              <strong>Practical preparation:</strong> Build a query in Query Builder finding all Application Services that depend on SQL Databases running on virtual servers. Open Dependency Views on an Application Service and inspect upstream dependencies.
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 11: DOMAIN 5: CSDM FUNDAMENTALS — 11%
            ========================================================================= */}
        <section id="domain-5-csdm" className="scroll-mt-24 mb-14">
          <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-xl font-bold text-gray-900">
                11. Domain 5: CSDM Fundamentals — 11%
              </h3>
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800">
                11% Weight
              </span>
            </div>
            <p className="text-sm text-gray-700 mb-4">
              Focuses on the CSDM prescriptive framework, domain taxonomy, stakeholder mapping, and table boundaries.
            </p>

            <div className="space-y-4 mb-4">
              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">The Four CSDM Domains</h4>
                <ul className="text-xs sm:text-sm text-gray-600 space-y-1 list-disc list-inside">
                  <li><strong>Foundation:</strong> Base reference data (Users, Groups, Locations, Companies, Cost Centers).</li>
                  <li><strong>Design:</strong> Conceptual architecture (Business Capabilities, Business Applications).</li>
                  <li><strong>Manage Technical Services:</strong> Operational IT assets (Application Services, Technical Services, Offerings, CIs).</li>
                  <li><strong>Sell / Consume:</strong> Business-facing services (Business Services, Business Service Offerings, Catalog Items).</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-1">Mapping CIs to the Correct Domain</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Understanding why a Business Application (cmdb_ci_business_app) is a design-time entity that is never used in Incident Management, while an Application Service (cmdb_ci_service_auto) represents the deployed operational stack.
                </p>
              </div>
            </div>

            <div className="bg-purple-50/80 border border-purple-200 rounded-lg p-4 text-xs sm:text-sm text-purple-900">
              <strong>Practical preparation:</strong> Study the official CSDM 4.0/5.0 whitepaper diagram. Practice placing entities (e.g. SAP ERP, SAP Production, Database Hosting, Incident) into their respective CSDM domains.
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 12: RECOMMENDED PREPARATION RESOURCES
            ========================================================================= */}
        <section id="resources" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">12</span>
            Recommended Preparation Resources
          </h2>

          <div className="space-y-4">
            <div className="p-5 border border-gray-200 rounded-xl bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-600" />
                ServiceNow University (Now Learning) Official Courses
              </h4>
              <ul className="text-xs sm:text-sm text-gray-700 space-y-1.5 list-disc list-inside">
                <li><em>CMDB Fundamentals</em> & <em>CMDB Health Deep Dive</em></li>
                <li><em>Common Service Data Model (CSDM) Fundamentals</em></li>
                <li><em>CMDB Health Micro-Certification Simulator</em></li>
                <li><em>Configure the CMDB Micro-Certification Simulator</em></li>
                <li><em>ServiceNow Platform Implementation</em> & <em>Now Create</em> methodologies</li>
              </ul>
            </div>

            <div className="p-5 border border-gray-200 rounded-xl bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-purple-600" />
                Hands-on Simulators & Developer PDIs
              </h4>
              <p className="text-sm text-gray-600">
                Complete the official micro-certification simulators on Now Learning. Request a free PDI at <a href="https://developer.servicenow.com/" target="_blank" rel="noopener noreferrer" className="text-purple-700 font-semibold underline">developer.servicenow.com</a> to test CI Class Manager, Data Manager policies, and IRE rules.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 13: FOUR-WEEK STUDY PLAN
            ========================================================================= */}
        <section id="study-plan" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">13</span>
            Four-Week Study Plan
          </h2>

          <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm mb-4">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-100 text-gray-900 font-bold uppercase text-xs tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3.5">Week</th>
                  <th className="px-6 py-3.5">Focus</th>
                  <th className="px-6 py-3.5">Practice Objective</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-purple-700 whitespace-nowrap">Week 1</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">Configuration and IRE (15%)</td>
                  <td className="px-6 py-4 text-gray-600">Master CI Class Manager, class hierarchies, identification rules, reconciliation priority rules, and Multisource CMDB 360.</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-purple-700 whitespace-nowrap">Week 2</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">Ingest (19%)</td>
                  <td className="px-6 py-4 text-gray-600">Compare Discovery, MID Server setups, Service Graph Connectors, IntegrationHub ETL, Import Sets, and Asset-to-CI sync.</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-purple-700 whitespace-nowrap">Week 3</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">Govern (35%) & Insight (20%)</td>
                  <td className="px-6 py-4 text-gray-600">Deep dive into CMDB Health 3 C&apos;s, Data Manager lifecycle policies, de-duplication tasks, Query Builder, and Unified Map.</td>
                </tr>
                <tr className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-purple-700 whitespace-nowrap">Week 4</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">CSDM Fundamentals (11%) & Revision</td>
                  <td className="px-6 py-4 text-gray-600">Practice stakeholder domain mapping, complete full-length blueprint review, and revisit scenario-based questions.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500 italic">
            * Because Govern carries 35% of the exam, dedicate sufficient time to governance policies and health metrics.
          </p>
        </section>

        {/* =========================================================================
            SECTION 14: COMMON MISTAKES TO AVOID
            ========================================================================= */}
        <section id="mistakes" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">14</span>
            Common Mistakes to Avoid
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-1 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                Focusing only on Discovery
              </h4>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                Discovery is only one ingestion method. The exam tests Service Graph Connectors, IntegrationHub ETL, manual management, and governance extensively.
              </p>
            </div>

            <div className="p-4 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-1 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                Ignoring IRE mechanics
              </h4>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                Skipping identification criteria and reconciliation rules will cause failure on multi-source ingestion and de-duplication questions.
              </p>
            </div>

            <div className="p-4 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-1 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                Underestimating the Govern domain
              </h4>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                Govern accounts for 35% of total points. Master CMDB Health score calculation, de-duplication tasks, and Data Manager policies.
              </p>
            </div>

            <div className="p-4 border border-red-200 bg-red-50/30 rounded-xl">
              <h4 className="font-bold text-red-900 mb-1 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                Treating CSDM as just a table list
              </h4>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                Understand the conceptual purpose of each CSDM domain and how services relate to technical infrastructure.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 15: CAREER OPPORTUNITIES
            ========================================================================= */}
        <section id="career" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">15</span>
            Career Opportunities After Data Foundations
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">CMDB Administrator</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Maintains configuration records, data quality dashboards, CI relationships, and enterprise governance workflows.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">ITOM / Discovery Engineer</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Configures MID Servers, automated IP discovery schedules, and Service Graph Connectors for hybrid cloud environments.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Service Mapping Specialist</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Builds top-down application dependency maps that give executive visibility into critical business services.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Implementation Consultant</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Guides enterprise clients through CMDB architecture, IRE rules, and multi-phase CSDM adoption.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm sm:col-span-2">
              <h4 className="font-bold text-gray-900 mb-2">Platform Architect</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Leverages service modeling and configuration data to design scalable multi-instance platform architectures.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 16: CERTIFICATION MAINTENANCE & PREREQUISITES
            ========================================================================= */}
        <section id="maintenance" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-4 flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-sm font-bold">16</span>
            Certification Maintenance & Implementation Prerequisites
          </h2>

          <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl text-sm text-gray-700 space-y-3">
            <p className="leading-relaxed">
              ServiceNow mainline certifications require ongoing maintenance through annual delta assessments and maintenance fees.
            </p>
            <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg text-purple-950 font-medium">
              <strong>Crucial Implementation Prerequisite:</strong> The Data Foundations certification is mandatory before achieving several Implementation Specialist credentials in ITAM (HAM, SAM), ITOM (Discovery, Service Mapping, Event Management), ITSM, and SecOps.
            </div>
            <p className="text-xs text-gray-500">
              Refer to the official <a href="https://learning.servicenow.com/kb?id=kb_article_view&sysparm_article=KB0013315" target="_blank" rel="noopener noreferrer" className="text-purple-700 underline font-semibold">Data Foundations prerequisite announcement (KB0013315)</a> for complete track policies.
            </p>
          </div>
        </section>

        {/* =========================================================================
            SECTION 17: FREQUENTLY ASKED QUESTIONS (FAQ)
            ========================================================================= */}
        <section id="faq" className="scroll-mt-24 mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-6 flex items-center gap-3">
            <HelpCircle className="w-8 h-8 text-purple-700" />
            17. Frequently Asked Questions (FAQ)
          </h2>

          <div className="space-y-4">
            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q1. What is the ServiceNow Data Foundations certification?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                It validates the skills needed to design, implement, govern, and operationalize a ServiceNow CMDB aligned with the Common Service Data Model (CSDM).
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q2. What is the difference between CMDB and CSDM?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                CMDB stores configuration item records and relationships. CSDM provides the standardized framework for organizing service-related data consistently across platform products.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q3. How many questions are on the exam?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                The official blueprint specifies <strong>75 questions</strong> to be completed within a <strong>90-minute</strong> window.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q4. Which exam domain has the highest weight?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                <strong>Govern</strong> carries the highest weighting at <strong>35%</strong> of the exam.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q5. Is CSA knowledge useful?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Yes. The official blueprint recommends CSA foundational knowledge along with CMDB experience and CSDM understanding.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q6. Is Discovery the only way to populate a CMDB?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                No. Data can also enter through Service Graph Connectors, IntegrationHub ETL, Import Sets, external REST APIs, and manual entry.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q7. Why is IRE important?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                IRE (Identification and Reconciliation Engine) prevents duplicate records when multiple data sources report on the same CI and governs which source has update authority.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q8. What are the three commonly discussed CMDB Health dimensions?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Completeness, Correctness, and Compliance. The blueprint also tests the six underlying health metrics and scheduled jobs.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q9. Is this certification useful for developers?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Yes. Developers who build custom integrations, applications, and workflows using CMDB data benefit from understanding its class structure and IRE mechanics.
              </p>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-bold text-gray-900 mb-2">Q10. Where can I find the official syllabus?</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Use the <a href="https://nowlearning.servicenow.com/kb?id=kb_article_view&sysparm_article=KB0012913" target="_blank" rel="noopener noreferrer" className="text-purple-700 font-semibold underline">official ServiceNow Data Foundations exam blueprint (KB0012913)</a>.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            CONCLUSION & REFERENCES
            ========================================================================= */}
        <section id="conclusion" className="scroll-mt-24 pt-6 border-t border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Conclusion</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            The ServiceNow Data Foundations (CMDB and CSDM) certification is a vital milestone for professionals who want to understand how reliable configuration data powers modern enterprise service management.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            A successful CMDB implementation is not measured merely by the number of configuration items it contains. Its true value comes from accurate records, trusted relationships, clear ownership, and data that supports meaningful operational decisions.
          </p>
          <p className="text-gray-900 font-bold mb-8">
            Continue your learning journey with NowScripts: build your ServiceNow knowledge, practice real-world scenarios, and develop the technical foundation needed for enterprise implementations.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mb-8">
            <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-purple-700" />
              Official References & Useful Links
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <li>
                <a 
                  href="https://nowlearning.servicenow.com/kb?id=kb_article_view&sysparm_article=KB0012913" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>Data Foundations Exam Blueprint (KB0012913)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a 
                  href="https://nowlearning.servicenow.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>ServiceNow University (Now Learning)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a 
                  href="https://developer.servicenow.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>ServiceNow Developer Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a 
                  href="https://www.servicenow.com/docs/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>ServiceNow Product Documentation</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li className="sm:col-span-2">
                <a 
                  href="https://nowben.com/servicenow-data-foundations-cmdb-and-csdm-certification-guide/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-purple-700 hover:text-purple-900 font-medium underline flex items-center gap-1.5"
                >
                  <span>Original NowBen Data Foundations Certification Guide</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-500 leading-relaxed">
            <strong>Editorial note:</strong> Exam details and domain weightings in this article reflect the official blueprint updated in November 2025. ServiceNow is a registered trademark of ServiceNow, Inc. Certification requirements, blueprints, and policies can change. Always verify current information through official ServiceNow channels.
          </div>
        </section>
      </>
    )
  }
};

export function OndaroBlogDetailView({ slug }: { slug?: string }) {
  const [subscribed, setSubscribed] = React.useState(false);

  // Look up post or default to Fortified Quarterly Issue #7
  const defaultSlug = 'fortified-quarterly-issue-7';
  const post = ONDARO_POSTS_INFO[slug || defaultSlug] || {
    title: 'Fortified Quarterly Issue #7: Modernizing Public Health and Safety for Greater Readiness',
    tags: ['Blog', 'Public Sector'],
    date: 'Oct 5, 2026',
    issueSubtitle: 'MAGAZINE ISSUE #7',
    coverImage: '/fortified-quarterly-nowscripts.png',
    p1: 'Public safety has always depended on one quiet assumption: when agencies show up to help each other, the people, data, and systems behind them will hold. That assumption is under pressure. Qualification records still live on paper. Veteran staff are retiring faster than agencies can replace them. Critical services run on tools that were never built to work together.',
    p2: 'Modernizing Public Health and Safety for Greater Readiness looks at how agencies can replace that assumption with something they can actually verify. The contributors cover wildfire lines, transportation networks, and workers\' comp programs, and show how connected platforms and well-governed AI help public sector teams act with confidence. Inside this issue, you\'ll find:',
    bulletItems: [
      'A cover story from NowScripts Sr. Account Executive Matt Gramlet on the trust gap between agencies, and what CAL FIRE’s move to digital qualification records shows about closing it',
      'James Haslam on why a retiring workforce may be a bigger public safety risk than crumbling roads, and what agencies should prioritize over the next 24 months',
      'An expert Q&A with NowScripts Senior Architects Crystal Gallivan and Ty Higley on moving workers’ comp case management onto a single connected record while keeping human sign-off where it matters',
      'A ServiceNow perspective from Steve Makoni on phased migration, listening to frontline workers, and the one question every CIO should ask a partner before signing'
    ],
    closing: 'At its heart, this issue is about people more than technology. It asks whether the people keeping communities safe can trust the information in front of them when it counts, and whether the systems behind them were built to extend that trust beyond their own walls.'
  };

  return (
    <div className="bg-white min-h-screen text-[#171A1E] font-sans selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950">
      <SEO 
        title={`${post.title} | NowScripts Blog`}
        description={post.p1}
        canonicalUrl={`https://www.nowscripts.in/blogs/${slug || defaultSlug}`}
      />

      {/* =========================================================================
          HERO / TITLE AREA (Soft Mint Green Background: #E8F5E9 fading into off-white)
          ========================================================================= */}
      <section className="bg-gradient-to-b from-[#E8F5E9] via-[#E8F5E9]/80 to-[#FAF9F6] pt-10 sm:pt-14 pb-14 sm:pb-20 border-b border-[#DCECDC]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Back Navigation & Breadcrumb */}
          <div className="mb-6 sm:mb-8">
            <Link 
              to="/blogs" 
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700 hover:text-black transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to all articles</span>
            </Link>
          </div>

          {/* Tags */}
          <div className="flex items-center gap-2 mb-3">
            {post.tags.map((tag, idx) => (
              <span 
                key={idx} 
                className="bg-[#171A1E] text-white text-[11px] sm:text-xs font-semibold px-3 py-1 rounded"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Date */}
          <p className="text-xs sm:text-sm text-gray-600 font-medium mb-4">
            {post.date}
          </p>

          {/* Title - Large, bold, black serif title */}
          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-serif font-bold text-[#171A1E] tracking-tight leading-[1.2] max-w-4xl">
            {post.title}
          </h1>

        </div>
      </section>

      {/* =========================================================================
          MAIN CONTENT SECTION (White Background)
          ========================================================================= */}
      <main className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        
        {/* Top Two-Column Layout (Matching Reference: 16:9 Feature Image + Contact Box) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch mb-14 sm:mb-18">
          
          {/* Left Column (Feature Magazine Image - 16:9 ratio, approx 66% width) */}
          <div className="lg:col-span-8 rounded-2xl overflow-hidden shadow-xs border border-amber-200/60 bg-[#FFBB72] flex items-center justify-center">
            <img 
              src={post.coverImage || '/fortified-quarterly-nowscripts.png'} 
              alt={post.title}
              className="w-full h-full object-cover rounded-2xl"
            />
          </div>

          {/* Right Column (Contact Box - approx 33% width, matching typography & styling) */}
          <div className="lg:col-span-4 bg-[#FFECA0] rounded-2xl p-6 sm:p-7 md:p-8 flex flex-col justify-between relative overflow-hidden shadow-xs border border-amber-300/40">
            {/* White Hand-drawn Doodle Swirl in Bottom Right */}
            <svg
              className="absolute -bottom-2 -right-2 w-32 h-32 pointer-events-none text-white/80"
              viewBox="0 0 140 140"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M 125 10 C 90 5, 95 50, 110 65 C 122 76, 130 60, 118 42 C 102 18, 55 35, 60 85 C 64 110, 92 118, 100 125" />
              <path d="M 86 123 L 100 125 L 96 110" />
            </svg>

            <div className="relative z-10">
              <h3 className="text-xl sm:text-2xl font-bold text-[#171A1E] leading-snug mb-5 font-sans">
                We’re with you for what comes next
              </h3>
              
              <div className="space-y-4 text-xs sm:text-[13px] md:text-sm text-[#2D3139] leading-relaxed font-sans">
                <p>
                  You’re working in a rapidly shifting environment.
                </p>
                <p>
                  Global dynamics, AI advancements, heavy competition—the only certainty is change.
                </p>
                <p>
                  We get it. And we’re here to help you harness the full potential of ServiceNow to simplify transformation.
                </p>
                <p className="font-semibold text-[#171A1E]">
                  Let’s navigate the future together.
                </p>
              </div>
            </div>

            <div className="relative z-10 pt-6">
              <Link
                to="/collaborate"
                className="inline-flex items-center gap-2 bg-[#171A1E] hover:bg-black text-white px-5 py-2.5 rounded text-xs sm:text-sm font-semibold transition-all hover:gap-3 shadow-xs"
              >
                <span>Contact Us</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>

        {/* =========================================================================
            ARTICLE BODY (Clean Left-Aligned Paragraphs)
            ========================================================================= */}
        <article className="max-w-4xl mx-auto mb-16 sm:mb-20">
          
          {/* Opening Paragraph */}
          <p className="text-base sm:text-lg text-[#171A1E]/90 leading-relaxed font-normal mb-6">
            {post.p1}
          </p>

          {/* Second Paragraph */}
          <p className="text-base sm:text-lg text-[#171A1E]/90 leading-relaxed font-normal mb-8">
            {post.p2}
          </p>

          {/* Bullet List of 4 Key Stories / Contributors */}
          <div className="bg-[#FAF9F6] border border-[#EAE6DF] rounded-2xl p-6 sm:p-8 mb-8 space-y-4 shadow-2xs">
            {post.bulletItems?.map((bullet, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#171A1E] mt-2.5 shrink-0" />
                <p className="text-sm sm:text-base text-gray-800 leading-relaxed font-normal">
                  {bullet}
                </p>
              </div>
            ))}
          </div>

          {/* Closing Paragraph */}
          <p className="text-base sm:text-lg text-[#171A1E] leading-relaxed font-medium italic border-l-4 border-slate-900 pl-4 py-1">
            "{post.closing}"
          </p>

        </article>

        {/* =========================================================================
            SUBSCRIBE SECTION (Centered, Light Background with Green Accent)
            ========================================================================= */}
        <section className="bg-[#F8F6F1] border border-[#EAE6DE] rounded-2xl p-6 sm:p-12 mb-18 sm:mb-24 relative overflow-hidden shadow-2xs">
          {/* Decorative soft green dotted ring behind magazine */}
          <div 
            className="absolute -left-12 -top-12 w-64 h-64 rounded-full opacity-25 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(#10B981 2px, transparent 2px)',
              backgroundSize: '12px 12px'
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
            
            {/* Left: Magazine Thumbnail */}
            <div className="md:col-span-4 flex justify-center">
              <div className="w-36 sm:w-44 aspect-[3/4] bg-slate-900 rounded-xl overflow-hidden shadow-xl border-4 border-white transform -rotate-2 hover:rotate-0 transition-transform">
                <img 
                  src="https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=400&q=80" 
                  alt="Fortified Magazine Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Right: Copy & Button */}
            <div className="md:col-span-8 text-center md:text-left">
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#171A1E] tracking-tight mb-2">
                Subscribe to receive Fortified Quarterly
              </h3>
              <p className="text-sm sm:text-base text-gray-600 mb-6 max-w-xl">
                Get full digital editions, executive technical insights, and ServiceNow architecture breakdowns delivered straight to your inbox every quarter.
              </p>

              {subscribed ? (
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-50 text-emerald-800 text-sm font-semibold border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Thank you for subscribing to Fortified Quarterly!</span>
                </div>
              ) : (
                <button
                  onClick={() => setSubscribed(true)}
                  className="inline-flex items-center gap-2 bg-[#171A1E] hover:bg-black text-white px-6 py-3 rounded-lg text-sm font-semibold transition-all shadow-xs cursor-pointer"
                >
                  <span>Subscribe Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

          </div>
        </section>

        {/* =========================================================================
            RECOMMENDED ARTICLES SECTION (3-Column Grid)
            ========================================================================= */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#EAE6DE]">
            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#171A1E] tracking-tight">
              Recommended Articles
            </h3>
            <Link 
              to="/blogs" 
              className="text-xs sm:text-sm font-semibold text-[#171A1E] hover:underline flex items-center gap-1 group"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
            
            {/* Card 1 */}
            <article className="bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E8E4DD] flex flex-col justify-between transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] group">
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-100">
                  <img 
                    src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80" 
                    alt="Why Law Firms Choose NowScripts as Their ServiceNow Partner" 
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="absolute bottom-3 right-3 flex items-center gap-1 flex-wrap z-10">
                    <span className="bg-[#171A1E]/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded">STRATEGY</span>
                    <span className="bg-[#171A1E]/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded">BLOG</span>
                    <span className="bg-[#171A1E]/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded">AI</span>
                  </div>
                </div>
                <div className="p-6">
                  <h4 className="text-lg sm:text-[20px] font-serif font-medium text-[#171A1E] leading-snug tracking-tight">
                    Why Law Firms Choose NowScripts as Their ServiceNow Partner
                  </h4>
                </div>
              </div>
              <div className="p-6 pt-0">
                <Link
                  to="/blogs/why-law-firms-choose-servicenow-partner"
                  className="inline-flex items-center gap-2 bg-[#171A1E] hover:bg-black text-white text-xs sm:text-sm font-semibold rounded-lg px-4 py-2.5 transition-all group-hover:gap-3"
                >
                  <span>Learn more</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </article>

            {/* Card 2 */}
            <article className="bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E8E4DD] flex flex-col justify-between transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] group">
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-100">
                  <img 
                    src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80" 
                    alt="Healthcare Runs on People. Your Systems Should Too." 
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="absolute bottom-3 right-3 flex items-center gap-1 flex-wrap z-10">
                    <span className="bg-[#171A1E]/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded">CRM</span>
                  </div>
                </div>
                <div className="p-6">
                  <h4 className="text-lg sm:text-[20px] font-serif font-medium text-[#171A1E] leading-snug tracking-tight">
                    Healthcare Runs on People. Your Systems Should Too.
                  </h4>
                </div>
              </div>
              <div className="p-6 pt-0">
                <Link
                  to="/blogs/healthcare-systems-servicenow"
                  className="inline-flex items-center gap-2 bg-[#171A1E] hover:bg-black text-white text-xs sm:text-sm font-semibold rounded-lg px-4 py-2.5 transition-all group-hover:gap-3"
                >
                  <span>Learn more</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </article>

            {/* Card 3 */}
            <article className="bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E8E4DD] flex flex-col justify-between transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] group">
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-100">
                  <img 
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80" 
                    alt="CRM is a resolution problem, not a ticketing problem" 
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="absolute bottom-3 right-3 flex items-center gap-1 flex-wrap z-10">
                    <span className="bg-[#171A1E]/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded">BLOG</span>
                    <span className="bg-[#171A1E]/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded">CRM</span>
                  </div>
                </div>
                <div className="p-6">
                  <h4 className="text-lg sm:text-[20px] font-serif font-medium text-[#171A1E] leading-snug tracking-tight">
                    CRM is a resolution problem, not a ticketing problem
                  </h4>
                </div>
              </div>
              <div className="p-6 pt-0">
                <Link
                  to="/blogs/crm-resolution-not-ticketing"
                  className="inline-flex items-center gap-2 bg-[#171A1E] hover:bg-black text-white text-xs sm:text-sm font-semibold rounded-lg px-4 py-2.5 transition-all group-hover:gap-3"
                >
                  <span>Learn more</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </article>

          </div>
        </section>

      </main>

      {/* Platform Dark Footer */}
      <DarkFooterSimple />
    </div>
  );
}

const ONDARO_POSTS_INFO: Record<string, {
  title: string;
  tags: string[];
  date: string;
  issueSubtitle?: string;
  coverImage?: string;
  p1: string;
  p2: string;
  bulletItems: string[];
  closing: string;
}> = {
  'fortified-quarterly-issue-7': {
    title: 'Fortified Quarterly Issue #7: Modernizing Public Health and Safety for Greater Readiness',
    tags: ['Blog', 'Public Sector'],
    date: 'Oct 5, 2026',
    issueSubtitle: 'MAGAZINE ISSUE #7',
    coverImage: '/fortified-quarterly-nowscripts.png',
    p1: 'Public safety has always depended on one quiet assumption: when agencies show up to help each other, the people, data, and systems behind them will hold. That assumption is under pressure. Qualification records still live on paper. Veteran staff are retiring faster than agencies can replace them. Critical services run on tools that were never built to work together.',
    p2: 'Modernizing Public Health and Safety for Greater Readiness looks at how agencies can replace that assumption with something they can actually verify. The contributors cover wildfire lines, transportation networks, and workers\' comp programs, and show how connected platforms and well-governed AI help public sector teams act with confidence. Inside this issue, you\'ll find:',
    bulletItems: [
      'A cover story from NowScripts Sr. Account Executive Matt Gramlet on the trust gap between agencies, and what CAL FIRE’s move to digital qualification records shows about closing it',
      'James Haslam on why a retiring workforce may be a bigger public safety risk than crumbling roads, and what agencies should prioritize over the next 24 months',
      'An expert Q&A with NowScripts Senior Architects Crystal Gallivan and Ty Higley on moving workers’ comp case management onto a single connected record while keeping human sign-off where it matters',
      'A ServiceNow perspective from Steve Makoni on phased migration, listening to frontline workers, and the one question every CIO should ask a partner before signing'
    ],
    closing: 'At its heart, this issue is about people more than technology. It asks whether the people keeping communities safe can trust the information in front of them when it counts, and whether the systems behind them were built to extend that trust beyond their own walls.'
  },
  'why-law-firms-choose-servicenow-partner': {
    title: 'Why Law Firms Choose NowScripts as Their ServiceNow Partner',
    tags: ['Strategy', 'Blog', 'AI'],
    date: 'Oct 12, 2026',
    issueSubtitle: 'STRATEGY BRIEFING',
    coverImage: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
    p1: 'The legal services landscape is undergoing unprecedented transformation. As enterprise clients demand faster response times, greater pricing transparency, and ironclad information security, law firms are turning to ServiceNow to modernize practice management, automate contract review, and streamline legal intake.',
    p2: 'In this strategic review, we explore why premier legal enterprises choose specialized partner architects over generalist integrators. Key operational insights include:',
    bulletItems: [
      'Architecting secure, multi-tenant matter management and ethical walls on the ServiceNow Now Platform',
      'Eliminating billable hour leakages with automated intake workflows and document assembly triggers',
      'Deploying safe, governed Generative AI agents to triage inbound client inquiries without exposing sensitive matter data',
      'Integrating ServiceNow seamlessly with core document management systems like iManage and NetDocuments'
    ],
    closing: 'For modern law firms, operational excellence is no longer just back-office efficiency—it is a competitive differentiator that wins business and protects firm reputation.'
  },
  'healthcare-systems-servicenow': {
    title: 'Healthcare Runs on People. Your Systems Should Too.',
    tags: ['CRM', 'Blog'],
    date: 'Oct 10, 2026',
    issueSubtitle: 'HEALTHCARE BRIEFING',
    coverImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
    p1: 'Healthcare workers are under relentless pressure. Clinical teams navigate fragmented EHR interfaces, disjointed hospital communications, and manual scheduling bottlenecks that pull attention away from patient care.',
    p2: 'Putting people at the center of healthcare technology means designing systems that anticipate clinical needs rather than adding administrative friction. Inside this analysis:',
    bulletItems: [
      'Streamlining patient intake, referrals, and scheduling onto unified clinician portals',
      'Automating biomedical equipment tracking and maintenance with ServiceNow Healthcare Operations',
      'Connecting frontline nursing staff directly with facilities, pharmacy, and central supply through mobile workspaces',
      'Ensuring HIPAA-compliant data exchange and auditability across all patient interaction touchpoints'
    ],
    closing: 'When digital platforms empower caregivers with transparent, timely information, hospital operations thrive and patient care reaches its highest standard.'
  },
  'crm-resolution-not-ticketing': {
    title: 'CRM is a resolution problem, not a ticketing problem',
    tags: ['Blog', 'CRM'],
    date: 'Sep 28, 2026',
    issueSubtitle: 'CSM PERSPECTIVES',
    coverImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
    p1: 'Traditional CRM applications were built to track customer contacts, log calls, and report ticket numbers. But in the modern enterprise, logging a ticket is not what customers want—they want their issue permanently resolved.',
    p2: 'Moving from basic ticketing to true end-to-end resolution requires connecting customer engagement channels directly to the middle and back-office teams who actually fix the root problem. We explore:',
    bulletItems: [
      'Why isolated customer service desks create duplicate work and customer frustration',
      'How ServiceNow Customer Service Management (CSM) orchestrates cross-department workflows from initial complaint to root-cause fix',
      'Deploying automated proactive customer notices before service outages generate inbound support waves',
      'Measuring real resolution velocity and First Contact Resolution (FCR) instead of arbitrary ticket close times'
    ],
    closing: 'Resolution-focused organizations stop treating customer complaints as numbers in a queue, turning service interactions into enduring customer loyalty.'
  },
  'tolerance-for-friction-enterprise-ai': {
    title: 'The Tolerance for Friction Is Gone. Here’s What That Means for Enterprise AI',
    tags: ['Strategy', 'Blog', 'AI'],
    date: 'Sep 22, 2026',
    issueSubtitle: 'AI ENTERPRISE PERSPECTIVES',
    coverImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    p1: 'Consumer expectations for instant answers and conversational simplicity have permanently altered the enterprise landscape. Employees and customers no longer tolerate clunky multi-step forms or days-long approval lags.',
    p2: 'Meeting zero-friction expectations requires enterprise AI that moves beyond chatbots into autonomous agentic action. Key themes explored in this issue:',
    bulletItems: [
      'Designing generative AI assistants with role-based guardrails and audited human validation checkpoints',
      'Connecting ServiceNow Now Assist directly with enterprise data layers without copying sensitive PII',
      'Automating complex cross-departmental approval chains that previously stalled in email queues',
      'Benchmarking employee friction reduction across HR, IT service delivery, and legal intake'
    ],
    closing: 'Removing friction is not merely an optimization goal—it is the defining metric of successful modern enterprise transformation.'
  },
  'kellanova-employee-experience': {
    title: 'From Fragmented to Foundational: How Kellanova Reimagined the Employee Experience',
    tags: ['Blog', 'AI', 'HRSD'],
    date: 'Sep 15, 2026',
    issueSubtitle: 'HRSD CASE STUDY',
    coverImage: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80',
    p1: 'Following its major corporate evolution, Kellanova faced the challenge of uniting tens of thousands of global employees across disparate regional portals, HR applications, and legacy intranets.',
    p2: 'By deploying ServiceNow Employee Center as a unified front door, Kellanova transformed fragmented interactions into a seamless employee journey. Highlights from this transformation:',
    bulletItems: [
      'Consolidating 14 regional help portals into one localized, multilingual ServiceNow Employee Center',
      'Empowering new hires with automated onboarding journeys that span HR, IT provision, and facilities setup',
      'Integrating ServiceNow Virtual Agent with Microsoft Teams for instant self-service resolutions',
      'Achieving a 40% reduction in routine HR inquiries within the first 90 days post-go-live'
    ],
    closing: 'A foundational employee experience platform turns corporate change into an opportunity for team empowerment and operational clarity.'
  },
  'ask-expert-designing-how-work-happens': {
    title: 'Ask a NowScripts Expert: Designing for How Work Really Happens',
    tags: ['Strategy', 'Blog', 'UI/UX'],
    date: 'Sep 08, 2026',
    issueSubtitle: 'EXPERT Q&A',
    coverImage: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
    p1: 'All too often, enterprise platforms are designed around rigid corporate hierarchies and theoretical processes that crumble under actual daily operational pressure.',
    p2: 'Human-centered design in ServiceNow starts by observing how technicians, agents, and front-line workers actually communicate and solve problems. Expert principles covered:',
    bulletItems: [
      'Streamlining Workspace layouts to eliminate tab fatigue and repetitive context switching',
      'Configuring contextual recommendations that present relevant knowledge base articles at the point of action',
      'Auditing user interaction telemetry to identify where employees abandon forms or submit incomplete tickets',
      'Balancing platform standardization with domain-specific flexibility for specialized technical teams'
    ],
    closing: 'When you design software around the reality of daily work, adoption ceases to be a challenge and efficiency becomes automatic.'
  },
  'ai-powered-future-consumer-innovation': {
    title: 'AI-Powered Future of Work: Lessons from 20 Years of Consumer Innovation',
    tags: ['Strategy', 'Blog', 'AI'],
    date: 'Aug 30, 2026',
    issueSubtitle: 'TECHNOLOGY BRIEFING',
    coverImage: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=800&q=80',
    p1: 'Over the past two decades, consumer platforms like smartphones, streaming services, and ride-sharing apps conditioned billions of people to expect frictionless, one-click experiences.',
    p2: 'Enterprise software is finally closing the consumer divide by leveraging AI to understand natural intent and execute tasks behind the scenes. This issue examines:',
    bulletItems: [
      'The transition from manual search to proactive algorithmic task completion in the enterprise',
      'Why prompt-based conversational interfaces are replacing complex nested navigation menus',
      'Training domain-specific AI models on ServiceNow platform data to predict incident severity accurately',
      'Preparing enterprise change management protocols for an AI-augmented workforce'
    ],
    closing: 'The tools we use at work are finally catching up to the tools we use in life—and the productivity dividends are extraordinary.'
  },
  'reimagining-work-ai-platforms': {
    title: 'Reimagining Work in the Age of AI, Expectations, and Intelligent Platforms',
    tags: ['Blog', 'AI', 'HRSD'],
    date: 'Aug 22, 2026',
    issueSubtitle: 'STRATEGIC REPORT',
    coverImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    p1: 'The convergence of artificial intelligence, intelligent orchestration platforms, and shifting workforce expectations is redefining what it means to run an efficient enterprise.',
    p2: 'Leaders must navigate both the technological possibilities and the human organizational dynamics required to succeed. Insights inside this report:',
    bulletItems: [
      'Establishing cross-functional governance councils to evaluate and prioritize AI deployment use cases',
      'Measuring platform ROI through end-to-end process acceleration rather than isolated labor displacement',
      'Protecting proprietary enterprise data while leveraging state-of-the-art foundation models',
      'Building continuous learning cultures that empower employees to build their own citizen developer automations'
    ],
    closing: 'Intelligent platforms do not replace human creativity—they liberate it from mundane operational friction.'
  },
  'slate-vs-employee-center-pro': {
    title: 'Slate vs. Employee Center Pro: What’s Actually Different',
    tags: ['Blog', 'AI', 'Employee Center'],
    date: 'Aug 14, 2026',
    issueSubtitle: 'TECHNICAL COMPARISON',
    coverImage: 'https://images.unsplash.com/photo-1573496799652-408c2ac9fe98?auto=format&fit=crop&w=800&q=80',
    p1: 'Organizations planning their ServiceNow portal roadmap frequently debate whether standard Employee Center or the upgraded Employee Center Pro license is necessary for their operational goals.',
    p2: 'This comprehensive architectural breakdown analyzes the real feature differentials, licensing considerations, and business value drivers between both tiers:',
    bulletItems: [
      'Curated content campaigns, targeted communications, and audience segmentation in Employee Center Pro',
      'Integration capabilities with external content management systems and corporate intranets',
      'Mobile app feature parity, push notifications, and frontline worker experience management',
      'Cost-benefit assessment framework for determining when to upgrade from standard Employee Center'
    ],
    closing: 'Selecting the right portal architecture ensures your digital workspace meets current employee demands while remaining cost-effective and scalable.'
  }
};

export default function BlogView() {
  const { slug } = useParams<{ slug: string }>();

  // If slug is the new Fortune 500 article (or default primary blog)
  if (
    !slug ||
    slug === 'servicenow-is-a-fortune-500-company-for-the-fourth-year-in-a-row' ||
    slug === 'servicenow-fortune-500-fourth-year' ||
    slug === 'servicenow-fortune-500-2026' ||
    slug === 'servicenow-fortune-500'
  ) {
    return <ServiceNowFortune500Post />;
  }

  // If slug is the Law Firms article, render the dedicated post
  if (slug === 'why-law-firms-choose-servicenow-partner' || slug === 'law-firms-servicenow-ondaro-blog') {
    return <LawFirmsOndaroPost />;
  }

  // If slug is explicitly one of the legacy certification guides, render legacy view
  const isLegacyCertificationGuide = slug && ['csa-certification-guide-2026', 'cad-certification-guide-2026', 'data-foundations-cmdb-csdm-guide-2026'].includes(slug);

  if (!isLegacyCertificationGuide) {
    return <ServiceNowFortune500Post />;
  }

  const blog = slug ? BLOG_DATA[slug] : null;
  const [copied, setCopied] = React.useState(false);
  const [tocOpen, setTocOpen] = React.useState(false);

  if (!blog) {
    return (
      <div className="bg-[#FAF9F6] min-h-screen pt-20 pb-24 text-center px-4">
        <SEO 
          title="Article Coming Soon | NowScripts"
          description="This ServiceNow article is currently being updated with latest platform information."
          noindex={true}
        />
        <div className="max-w-md mx-auto bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
          <BookOpen className="w-12 h-12 text-purple-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-3">Article Coming Soon</h1>
          <p className="text-gray-500 text-sm mb-6">
            This ServiceNow article is currently being updated with latest platform information. Check back soon!
          </p>
          <Link 
            to="/blogs" 
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#18181B] hover:bg-black text-white rounded-full text-xs sm:text-sm font-semibold transition-all shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all articles</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen font-sans text-[#374151] selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950">
      <SEO 
        title={`${blog.title} | NowScripts`}
        description={blog.title ? `${blog.title}. In-depth ServiceNow guide, architecture patterns, and enterprise best practices on NowScripts.` : "ServiceNow platform insights and developer guides."}
        canonicalUrl={`https://www.nowscripts.in/blogs/${slug}`}
        type="article"
      />

      {/* =========================================================================
          EDITORIAL HEADER (Matching Reference Screenshot: Warm Peach Blush Tint)
          ========================================================================= */}
      <header className="bg-[#FFF6F0] border-b border-[#F5E8E0]/60 pt-6 sm:pt-10 pb-8 sm:pb-12">
        <div className="max-w-[760px] mx-auto px-4 sm:px-6">
          
          {/* Back to Articles Navigation */}
          <div className="mb-6 sm:mb-8">
            <Link 
              to="/blogs" 
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to all articles</span>
            </Link>
          </div>

          {/* Category Pill */}
          <div className="mb-4">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase bg-white/90 text-stone-700 border border-stone-200/80 shadow-xs">
              {blog.category}
            </span>
          </div>

          {/* Title - Large Editorial Grotesque / Sans */}
          <h1 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold text-[#111827] tracking-tight leading-[1.22] mb-8">
            {blog.title}
          </h1>

          {/* Featured Hero Image Card */}
          <div className="w-full aspect-[16/10] sm:aspect-[16/9] max-h-[500px] rounded-xl sm:rounded-2xl overflow-hidden shadow-sm border border-black/5 bg-white mb-6">
            <img 
              src={blog.heroImage} 
              alt={blog.title} 
              className="w-full h-full object-contain sm:object-cover bg-white"
            />
          </div>

          {/* Author & Date Bar - Placed Below Hero Image */}
          <div className="flex items-center justify-between py-2 text-sm border-b border-[#F2E5DC]/80">
            {/* Author Avatar & Name */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                {blog.author.avatar}
              </div>
              <div>
                <span className="font-semibold text-[#111827] text-sm sm:text-base block leading-none">
                  {blog.author.name}
                </span>
              </div>
            </div>

            {/* Date & Reading Time */}
            <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 font-medium">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <span>{blog.date}</span>
              <span className="text-gray-300">•</span>
              <span>{blog.readingTime}</span>
            </div>
          </div>

        </div>
      </header>

      {/* =========================================================================
          ARTICLE CONTENT (Single-Column Centered Layout on Pure White)
          ========================================================================= */}
      <main className="max-w-[760px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
        
        {/* Table of Contents Collapsible Box */}
        <div className="mb-10 bg-[#FAF8F5] border border-stone-200/80 rounded-2xl p-5 sm:p-6 transition-all">
          <button 
            onClick={() => setTocOpen(!tocOpen)}
            className="w-full flex items-center justify-between text-left group"
          >
            <div className="flex items-center gap-2.5">
              <ListOrdered className="w-4 h-4 text-purple-600" />
              <span className="font-bold text-gray-900 text-sm sm:text-base">In this guide ({blog.toc.length} sections)</span>
            </div>
            <span className="text-xs font-semibold text-purple-600 group-hover:underline flex items-center gap-1">
              {tocOpen ? (
                <>
                  <span>Hide contents</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>View contents</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </span>
          </button>
          
          {tocOpen && (
            <nav className="mt-4 pt-4 border-t border-stone-200/80 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
              {blog.toc.map((item, idx) => (
                <a 
                  key={item.id}
                  href={`#${item.id}`} 
                  className="text-gray-600 hover:text-purple-700 hover:underline py-1 transition-colors flex items-center gap-2"
                >
                  <span className="text-xs font-mono text-gray-400 w-5">{idx + 1}.</span>
                  <span className="truncate">{item.label}</span>
                </a>
              ))}
            </nav>
          )}
        </div>

        {/* Editorial Body Content */}
        <article className="editorial-blog-content leading-[1.85] text-[#374151] text-[16px] sm:text-[17px]">
          {blog.content}
        </article>

        {/* Bottom Tag & Share Bar (Matching Reference Screenshot) */}
        <div className="mt-14 pt-6 border-t border-gray-200/80 flex flex-wrap items-center justify-between gap-4">
          
          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2">
            {blog.tags.map((tag) => (
              <span 
                key={tag}
                className="px-3 py-1 bg-[#F5F3EF] hover:bg-[#EBE7E1] text-[#4A453E] rounded-md text-xs font-medium transition-colors cursor-default"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Social Share Buttons */}
          <div className="flex items-center gap-2.5 text-gray-400">
            <Share2 className="w-4 h-4 text-gray-500 mr-1" />
            
            {/* Facebook */}
            <button
              onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank')}
              title="Share on Facebook"
              aria-label="Share on Facebook"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 hover:text-[#1877F2] transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </button>

            {/* X (Twitter) */}
            <button
              onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(blog.title)}`, '_blank')}
              title="Share on X"
              aria-label="Share on X"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 hover:text-black transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </button>

            {/* LinkedIn */}
            <button
              onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, '_blank')}
              title="Share on LinkedIn"
              aria-label="Share on LinkedIn"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 hover:text-[#0A66C2] transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
              </svg>
            </button>

            {/* WhatsApp */}
            <button
              onClick={() => window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(blog.title + ' ' + window.location.href)}`, '_blank')}
              title="Share on WhatsApp"
              aria-label="Share on WhatsApp"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 hover:text-[#25D366] transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
              </svg>
            </button>

            {/* Copy Link */}
            <button
              onClick={() => {
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(window.location.href);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }
              }}
              title="Copy Link"
              aria-label="Copy Link"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 hover:text-gray-900 transition-colors relative"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/>
              </svg>
              {copied && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] font-bold py-0.5 px-2 rounded shadow-md whitespace-nowrap">
                  Copied!
                </span>
              )}
            </button>
          </div>

        </div>

        {/* Author Bio Box */}
        <div className="mt-14 bg-[#FAF8F5] border border-stone-200/80 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 shadow-xs">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-extrabold shadow-sm shrink-0">
            {blog.author.avatar}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h4 className="text-lg font-bold text-gray-900 mb-1">{blog.author.name}</h4>
            <p className="text-xs text-purple-700 font-semibold mb-2">
              {blog.author.role} • {blog.author.time}
            </p>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              NowScripts is an independent developer platform providing structured ServiceNow learning roadmaps, real-world ITOM projects, and comprehensive certification study materials.
            </p>
          </div>
        </div>

      </main>

      {/* =========================================================================
          CORAL / SALMON EDITORIAL FOOTER ACCENT (Matching Reference Screenshot)
          ========================================================================= */}
      <section className="w-full bg-[#FFA39E] text-white py-12 px-4 mt-16">
        <div className="max-w-[760px] mx-auto text-center">
          <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3 tracking-tight">
            Ready to Advance Your ServiceNow Career?
          </h3>
          <p className="text-white/95 text-sm sm:text-base max-w-xl mx-auto mb-6 leading-relaxed">
            Explore comprehensive role-based roadmaps, hands-on enterprise ITOM labs, and blueprint study guides.
          </p>
          <Link 
            to="/paths" 
            className="inline-flex items-center gap-2 px-7 py-3 bg-white text-[#D94F45] hover:bg-stone-50 rounded-full font-bold text-sm shadow-md transition-all active:scale-95"
          >
            Explore All Paths →
          </Link>
        </div>
      </section>

      {/* Page Footer */}
      <DarkFooterSimple />
    </div>
  );
}
