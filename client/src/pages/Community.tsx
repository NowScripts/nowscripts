import { useState } from "react";
import { Link } from "react-router-dom";
import { 
  BookOpen, 
  ShieldCheck, 
  HelpCircle, 
  Lightbulb, 
  Users, 
  ExternalLink, 
  ArrowRight, 
  Check, 
  X, 
  ChevronRight, 
  Copy, 
  CheckCircle2, 
  Heart,
  Terminal,
  Code2,
  Cpu,
  Layers,
  Sparkles,
  Search,
  MessageSquare
} from "lucide-react";
import LandingNavbar from "../components/LandingNavbar";
import { FooterV2 } from "../components/landing/FooterV2";
import { SEO } from "../components/SEO";
import { createBreadcrumbSchema } from '../utils/schemaHelper';

// Discord SVG Icon matching Odin's Discord button
function DiscordIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
    </svg>
  );
}

function GithubIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/>
    </svg>
  );
}

function LinkedinIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
    </svg>
  );
}

// Community Guides Data
interface CommunityGuide {
  id: string;
  title: string;
  shortDesc: string;
  icon: any;
  content: {
    overview: string;
    dos: string[];
    donts: string[];
    extraTip?: string;
    templateCode?: string;
  };
}

const COMMUNITY_GUIDES: CommunityGuide[] = [
  {
    id: "rules",
    title: "Rules",
    shortDesc: "Guidelines for keeping our space welcoming, professional, and safe for all ServiceNow developers.",
    icon: ShieldCheck,
    content: {
      overview: "NowScripts is built on trust, respect, and technical rigor. Whether you are a fresher preparing for CSA or an Enterprise Architect designing scoped apps, everyone is entitled to a psychologically safe, supportive learning environment.",
      dos: [
        "Be welcoming and encouraging to developers of all skill levels, from freshers to master architects.",
        "Ask questions about ServiceNow concepts, official curriculum, flow design, scripting, and system architecture.",
        "Sanitize all code snippets before sharing: remove customer instance URLs, client credentials, client names, and production data.",
        "Ask technical questions in public channels so everyone in the community can learn from the discussion.",
        "Help others by guiding them to understand the solution rather than dumping raw copy-paste scripts.",
        "Report any misconduct, harassment, or confidential data leakage to community moderators immediately."
      ],
      donts: [
        "Do NOT share, request, or discuss certification exam dumps or brain dumps (strictly violates ServiceNow Certification Candidate Agreement and NDA).",
        "Do NOT share private client credentials, production credentials, or proprietary company intellectual property.",
        "Do NOT send unsolicited direct messages (DMs) asking for private tutoring, paid assignment completion, or job proxies.",
        "Do NOT spam promotional marketing links, pirated course files, or affiliate spam.",
        "Do NOT post low-effort messages like 'Hi, can anyone help?' without stating the problem, instance release, and error logs."
      ],
      extraTip: "Assume positive intent in all interactions. Technical feedback should be delivered constructively with clear explanations of platform best practices."
    }
  },
  {
    id: "expectations",
    title: "Expectations",
    shortDesc: "What you can expect from the community, and what the community expects from you.",
    icon: Users,
    content: {
      overview: "Our community is volunteer-driven. We are working professionals, mentors, and aspirants who donate time to elevate ServiceNow engineering standards worldwide.",
      dos: [
        "Expect constructive peer review on your Client Scripts, Business Rules, Script Includes, and Flow actions.",
        "Expect help understanding error logs, execution call stacks, and platform quirks (e.g., async GlideAjax execution, display Business Rule scratchpads).",
        "Contribute back by answering questions in areas you feel confident in, even if it's pointing to documentation.",
        "Treat community channels as a professional development environment, similar to enterprise Slack or Teams."
      ],
      donts: [
        "Do not expect community members to do your daily employment tasks, client deliverables, or homework for you.",
        "Do not expect instant answers at all hours; developers volunteer in different timezones across the globe.",
        "Do not abandon a thread once you solve your issue — reply with the solution so the next developer learns from it."
      ],
      extraTip: "The most successful ServiceNow developers in our community are those who learn in public, document their findings, and share interview insights."
    }
  },
  {
    id: "how_to_ask",
    title: "How to Ask Technical Questions",
    shortDesc: "How to write high-signal ServiceNow questions that get solved quickly and accurately.",
    icon: HelpCircle,
    content: {
      overview: "Good questions get fast, thorough answers. In ServiceNow development, small details like whether code runs client-side or server-side completely change the solution.",
      dos: [
        "State your ServiceNow release family (e.g., Xanadu, Washington DC, Vancouver).",
        "Specify the exact execution context: Is it an onSubmit Client Script, an after Business Rule, a Script Include, or a Flow Designer Custom Action?",
        "State the exact error message from the browser console, ServiceNow Script Debugger, or `syslog`.",
        "Provide a minimal, sanitized reproducible example of your script using markdown code blocks.",
        "Explain what you have already tried and what documentation you looked up."
      ],
      donts: [
        "Do not post screenshots of raw code when you can paste formatted text.",
        "Do not leave out business requirements — explain what outcome you are trying to achieve (avoid the XY Problem).",
        "Do not post sensitive client identifiers (change 'acme_corp.service-now.com' to 'dev12345.service-now.com')."
      ],
      extraTip: "Copy and paste this template when asking a question in our Discord or forum channels:",
      templateCode: `**ServiceNow Release:** Washington DC (or Xanadu)
**Context:** After Update Business Rule on [incident] table
**Goal:** Auto-populate assigned_to based on custom CMDB CI support group
**What I Tried:** Created a Script Include with GlideRecord query on sys_user_grmember
**Error/Behavior:** Script runs, but gr.next() returns false even when records exist
**Sanitized Code:**
\`\`\`javascript
(function executeRule(current, previous /*null when async*/) {
    var gr = new GlideRecord('sys_user_grmember');
    gr.addQuery('group', current.cmdb_ci.support_group);
    gr.query();
    if (gr.next()) {
        current.assigned_to = gr.getValue('user');
    }
})(current, previous);
\`\`\``
    }
  },
  {
    id: "before_asking",
    title: "Help Yourself Before Asking Others",
    shortDesc: "Self-debugging techniques and official resources to check before posting.",
    icon: Search,
    content: {
      overview: "The fastest way to grow as a ServiceNow engineer is learning to diagnose issues using the platform's built-in developer tooling before reaching for external help.",
      dos: [
        "Check the Official ServiceNow Developer Portal (developer.servicenow.com) for API references (e.g., GlideRecordSecure, GlideDateTime, GlideAjax, RESTMessageV2).",
        "Use the ServiceNow Script Debugger with breakpoints to step through server-side script execution line by line.",
        "Inspect System Logs (System Logs > System Log > All) and search by your script's unique log prefix (`gs.info('NowScripts Debug: ...')`).",
        "Test individual server methods in 'Scripts - Background' on a Personal Developer Instance (PDI) with rollback enabled.",
        "Check the browser console (F12 > Console / Network) for Client Script syntax errors or failed REST/GlideAjax responses."
      ],
      donts: [
        "Do not run untested scripts with `setWorkflow(false)` or `autoSysFields(false)` without understanding data cascade implications.",
        "Do not execute background scripts directly in customer production instances."
      ],
      extraTip: "Always wrap background script queries in a transaction or test with `gr.setLimit(5)` before running bulk updates across thousands of records."
    }
  },
  {
    id: "how_to_help",
    title: "How to Help Others Solve Coding Problems",
    shortDesc: "Mentorship principles for guiding fellow developers to true platform mastery.",
    icon: Lightbulb,
    content: {
      overview: "Helping others is the single best way to deepen your own ServiceNow mastery. When answering, focus on explaining platform architecture rather than providing copy-paste band-aids.",
      dos: [
        "Guide the developer to understand WHY their code failed (e.g., synchronous GlideRecord in Client Script blocking UI, or missing `gr.initialize()`).",
        "Advise ServiceNow best practices: recommend GlideAggregate for counting instead of `gr.getRowCount()`, use Display Business Rules with `g_scratchpad` over synchronous GlideRecord, and leverage Flow Designer for low-code paths.",
        "Point developers to official documentation, Release Notes, or NowScripts learning modules so they understand the foundation.",
        "Praise clean code, thoughtful questions, and developers who follow up with their lessons learned."
      ],
      donts: [
        "Do not be condescending or dismissive toward beginners who do not yet understand ServiceNow conventions.",
        "Do not write entire complex client deliverables from scratch for someone; teach them the pattern so they can build it."
      ],
      extraTip: "Socratic questioning works wonders: 'What does `gr.getValue('sys_id')` return compared to `gr.sys_id` when accessing reference objects in loops?'"
    }
  }
];

// Active Channels Data
const CHANNELS = [
  {
    name: "#csa-foundations",
    badge: "CSA",
    desc: "Platform administration, dictionary overrides, UI policies, business rules, ACLs, and update set governance.",
    icon: ShieldCheck,
    color: "text-emerald-700 bg-emerald-50 border-emerald-200"
  },
  {
    name: "#cad-scripting-and-apis",
    badge: "CAD",
    desc: "Server-side & client-side scripting, Script Includes, GlideAjax, Scripted REST APIs, and scoped applications.",
    icon: Code2,
    color: "text-amber-800 bg-amber-50 border-amber-200"
  },
  {
    name: "#flow-and-integration-hub",
    badge: "Integration",
    desc: "Flow Designer, custom Spokes, Data Stream actions, transform maps, Kafka/REST webhooks, and subflows.",
    icon: Layers,
    color: "text-sky-800 bg-sky-50 border-sky-200"
  },
  {
    name: "#now-assist-and-ai",
    badge: "Generative AI",
    desc: "Now Assist skills, AI Agents, Controller configuration, Prompt templates, and autonomous agentic workflows.",
    icon: Sparkles,
    color: "text-purple-800 bg-purple-50 border-purple-200"
  },
  {
    name: "#code-reviews-and-best-practices",
    badge: "Review",
    desc: "Share your scripts and architectural patterns for constructive feedback from senior ServiceNow developers.",
    icon: Terminal,
    color: "text-indigo-800 bg-indigo-50 border-indigo-200"
  },
  {
    name: "#career-and-interviews",
    badge: "Careers",
    desc: "Real interview questions, salary benchmarks, resume feedback, and mock interview practice.",
    icon: Users,
    color: "text-rose-800 bg-rose-50 border-rose-200"
  }
];

export default function Community() {
  const [activeGuide, setActiveGuide] = useState<CommunityGuide | null>(null);
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  const handleCopyTemplate = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      <SEO 
        title="NowScripts Community | ServiceNow Developers, Mentorship & Collaboration"
        description="Join thousands of ServiceNow developers, administrators, and architects. Discuss Glide scripts, prepare for CSA and CAD certifications, share interview tips, and solve real-world platform challenges."
        canonicalUrl="https://www.nowscripts.in/community"
        schema={[
          createBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Community", url: "/community" }
          ])
        ]}
      />

      <LandingNavbar />

      <main className="flex-1 pt-24 md:pt-28 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Hero Section matching Odin Project Community */}
          <div className="text-center py-10 md:py-16">
            
            {/* Concentric Circle Badge matching Odin Mascot Badge */}
            <div className="inline-flex items-center justify-center w-24 h-24 mb-6 rounded-full bg-[#fff7ed] border-4 border-[#ea580c] shadow-sm relative">
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#ea580c]/60 flex items-center justify-center bg-white">
                <Users className="w-8 h-8 text-[#ea580c]" />
              </div>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight mb-6">
              Join the Community
            </h1>

            <p className="max-w-2xl mx-auto text-lg text-gray-600 leading-relaxed mb-6">
              Learning ServiceNow development is a long journey, but you don't have to do it alone. 
              Working and collaborating with other developers is an important part of being a ServiceNow engineer, 
              so we encourage you to join our community, where you can grow alongside other developers, 
              collaborate on scripts and flows, prepare for certifications (CSA, CAD, CIS), review real-world code, and help each other learn.
            </p>

            {/* Pre-condition Callout with anchor links */}
            <p className="text-sm text-gray-500 mb-8">
              Before joining, please read our{" "}
              <button 
                onClick={() => {
                  const el = document.getElementById("guides-section");
                  el?.scrollIntoView({ behavior: "smooth" });
                  setActiveGuide(COMMUNITY_GUIDES[0]);
                }}
                className="text-[#ea580c] hover:underline font-semibold"
              >
                community rules
              </button>{" "}
              and{" "}
              <button 
                onClick={() => {
                  const el = document.getElementById("guides-section");
                  el?.scrollIntoView({ behavior: "smooth" });
                  setActiveGuide(COMMUNITY_GUIDES[1]);
                }}
                className="text-[#ea580c] hover:underline font-semibold"
              >
                community expectations
              </button>.
            </p>

            {/* Primary Action Button matching Odin Project button--primary */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4">
              <a
                href="https://discord.gg/BjEYHTwnc"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-10 py-4 rounded-md bg-[#2b3544] hover:bg-[#1f2937] text-white font-semibold text-base shadow-sm transition-all group"
              >
                <DiscordIcon className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform" />
                <span>Join our Discord server</span>
              </a>

              <a
                href="https://github.com/NowScripts"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-md bg-white hover:bg-gray-50 text-gray-800 font-semibold text-base border border-gray-300 shadow-sm transition-all"
              >
                <GithubIcon className="w-5 h-5 text-gray-700" />
                <span>GitHub Community</span>
              </a>

              <a
                href="https://www.linkedin.com/company/nowscripts"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-md bg-white hover:bg-gray-50 text-gray-800 font-semibold text-base border border-gray-300 shadow-sm transition-all"
              >
                <LinkedinIcon className="w-5 h-5 text-[#0A66C2]" />
                <span>LinkedIn Network</span>
              </a>
            </div>

            <p className="text-xs text-gray-400">
              Our real-time community chat is hosted on Discord, an external chat platform.
            </p>
          </div>

          {/* Dedicated Community Channels Grid */}
          <div className="mt-8 mb-16">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Where the Conversations Happen
              </h2>
              <p className="text-sm text-gray-600 max-w-xl mx-auto">
                Dedicated channels organized by ServiceNow specializations to keep discussions focused and high-signal.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CHANNELS.map((ch) => {
                const IconComponent = ch.icon;
                return (
                  <div 
                    key={ch.name}
                    className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:border-gray-300 transition-all flex items-start gap-4"
                  >
                    <div className="p-2.5 rounded-lg bg-gray-50 border border-gray-100 flex-shrink-0 mt-0.5">
                      <IconComponent className="w-5 h-5 text-gray-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono font-bold text-gray-900 text-sm">{ch.name}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${ch.color}`}>
                          {ch.badge}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {ch.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Community Guides Subsystem (matching Odin Project /guides/community) */}
          <div id="guides-section" className="mt-12 mb-16 pt-8 border-t border-gray-200">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Community Guides
              </h2>
              <p className="text-sm text-gray-600">
                Everything you need to know about participating, asking questions, and collaborating in the NowScripts community.
              </p>
            </div>

            {/* List of 5 Guide Cards */}
            <div className="space-y-3">
              {COMMUNITY_GUIDES.map((guide) => {
                const GuideIcon = guide.icon;
                const isSelected = activeGuide?.id === guide.id;

                return (
                  <div key={guide.id} className="rounded-lg transition-all">
                    <button
                      onClick={() => setActiveGuide(isSelected ? null : guide)}
                      className={`w-full p-4 rounded-lg border text-left transition-all flex items-center justify-between ${
                        isSelected 
                          ? "bg-orange-50/50 border-[#ea580c] shadow-sm" 
                          : "bg-white border-gray-200 hover:border-gray-300 shadow-sm"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-2.5 rounded-md ${isSelected ? 'bg-orange-100 text-[#ea580c]' : 'bg-gray-100 text-gray-600'}`}>
                          <GuideIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 text-base flex items-center gap-2">
                            <span>{guide.title}</span>
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {guide.shortDesc}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                        <span>{isSelected ? "Collapse" : "Read Guide"}</span>
                        <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'rotate-90 text-[#ea580c]' : 'text-gray-400'}`} />
                      </div>
                    </button>

                    {/* Expanded Guide Content Reader */}
                    {isSelected && (
                      <div className="mt-2 p-6 bg-white rounded-lg border border-gray-200 shadow-sm animate-fadeIn">
                        <div className="prose prose-sm max-w-none text-gray-700">
                          <p className="text-sm leading-relaxed mb-6 font-medium text-gray-800">
                            {guide.content.overview}
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            {/* Do's Column */}
                            <div className="p-4 rounded-lg bg-emerald-50/60 border border-emerald-200">
                              <h4 className="font-bold text-emerald-900 text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                <span>Do's</span>
                              </h4>
                              <ul className="space-y-2 text-xs text-emerald-950">
                                {guide.content.dos.map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <span className="text-emerald-600 font-bold">•</span>
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Don'ts Column */}
                            <div className="p-4 rounded-lg bg-rose-50/60 border border-rose-200">
                              <h4 className="font-bold text-rose-900 text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                <X className="w-4 h-4 text-rose-600" />
                                <span>Don'ts</span>
                              </h4>
                              <ul className="space-y-2 text-xs text-rose-950">
                                {guide.content.donts.map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <span className="text-rose-600 font-bold">•</span>
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Template Code Block if present */}
                          {guide.content.templateCode && (
                            <div className="mb-6">
                              <div className="flex items-center justify-between bg-gray-800 text-gray-300 px-4 py-2 rounded-t-md text-xs font-mono">
                                <span>Recommended Question Template</span>
                                <button
                                  onClick={() => handleCopyTemplate(guide.content.templateCode!)}
                                  className="flex items-center gap-1 text-gray-300 hover:text-white transition-colors"
                                >
                                  {copiedTemplate ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                                      <span className="text-emerald-400">Copied!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>Copy Template</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <pre className="bg-gray-900 text-gray-100 p-4 rounded-b-md text-xs font-mono overflow-x-auto leading-relaxed border border-gray-800">
                                <code>{guide.content.templateCode}</code>
                              </pre>
                            </div>
                          )}

                          {guide.content.extraTip && (
                            <div className="p-4 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                              <Lightbulb className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                              <p className="leading-relaxed">
                                <strong className="font-semibold">Pro Tip: </strong>
                                {guide.content.extraTip}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick link to In-App Discussions Feed */}
          <div className="mb-12 bg-white rounded-lg border border-gray-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div>
              <h3 className="text-base font-bold text-gray-900 mb-1">
                Prefer In-App Discussions?
              </h3>
              <p className="text-xs text-gray-600">
                Browse questions, community shared code snippets, and interview experiences directly on the platform.
              </p>
            </div>
            <Link
              to="/discussions"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-colors whitespace-nowrap"
            >
              <span>View Discussions Feed</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>

        {/* Support Us Banner Strip matching Odin Project's Support Us Box */}
        <section className="w-full bg-gray-100 border-y border-gray-200 py-16 px-4">
          <div className="max-w-xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 tracking-tight">
              Support NowScripts!
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed mb-8">
              NowScripts is maintained and powered by an open community of ServiceNow practitioners. 
              Join us in empowering developers and freshers around the globe by contributing real interview questions, 
              curating production code examples, or starring our GitHub repository!
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="https://github.com/NowScripts"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-6 py-3 rounded-md bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-semibold text-sm shadow-sm transition-colors"
              >
                Learn more on GitHub
              </a>
              <a
                href="https://github.com/NowScripts"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-6 py-3 rounded-md bg-[#2b3544] hover:bg-[#1f2937] text-white font-semibold text-sm shadow-sm transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Contribute on GitHub</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

      </main>

      <FooterV2 />
    </div>
  );
}
