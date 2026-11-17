import { useState, useEffect, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { 
  BookOpen, 
  ChevronRight, 
  ChevronDown, 
  ChevronLeft, 
  CheckCircle2, 
  ExternalLink, 
  Copy, 
  Check, 
  Sparkles, 
  Bot, 
  Cpu, 
  Layers, 
  Terminal, 
  ShieldAlert, 
  ArrowRight, 
  ArrowLeft,
  List,
  CheckCircle,
  Menu,
  X,
  Share2,
  Bookmark
} from "lucide-react";
import LandingNavbar from "../components/LandingNavbar";
import { FooterV2 } from "../components/landing/FooterV2";
import { SEO } from "../components/SEO";
import { roadmaps } from "../data/roadmapsData";

// Course modules structure for Now Assist AI Agent
const NOW_ASSIST_MODULES = [
  {
    title: "1. Foundations of Generative AI",
    lessons: [
      { slug: "how-this-course-will-work", title: "How This Course Will Work", type: "O", duration: "15 min" },
      { slug: "introduction-to-generative-ai", title: "Introduction to Generative AI", type: "O", duration: "35 min" },
      { slug: "now-assist-essentials", title: "Now Assist Essentials & Architecture", type: "O", duration: "45 min" },
    ]
  },
  {
    title: "2. Agentic AI & Autonomous Workflows",
    lessons: [
      { slug: "introduction-to-agentic-ai", title: "Introduction to Agentic AI", type: "O", duration: "40 min" },
      { slug: "ai-agent-essentials", title: "AI Agent Essentials & Controller Setup", type: "O", duration: "50 min" },
      { slug: "ai-agent-delivery-accreditation", title: "AI Agent Delivery Accreditation Guide", type: "Accred", duration: "60 min" },
    ]
  },
  {
    title: "3. Implementer Specializations",
    lessons: [
      { slug: "now-assist-for-itsm", title: "Now Assist for ITSM Implementer", type: "Micro", duration: "55 min" },
      { slug: "now-assist-for-creator", title: "Now Assist for Creator & App Generation", type: "Micro", duration: "50 min" },
      { slug: "build-custom-ai-solutions", title: "Build Custom AI Solutions with Prompt Studio", type: "O", duration: "60 min" },
    ]
  }
];

const TOC_SECTIONS = [
  { id: "introduction", title: "Introduction" },
  { id: "learning-outcomes", title: "Learning Outcomes" },
  { id: "curriculum-structure", title: "Curriculum Structure" },
  { id: "enterprise-architecture", title: "Now Assist Architecture" },
  { id: "code-example", title: "Programmatic AI Controller" },
  { id: "pdi-setup", title: "PDI Lab Activation" },
  { id: "knowledge-check", title: "Knowledge Check" },
  { id: "assignment", title: "Assignment" },
  { id: "additional-resources", title: "Additional Resources" },
];

export default function PathLessonViewer() {
  const { slug = "now-assist-ai-agent", lessonSlug = "how-this-course-will-work" } = useParams();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("introduction");
  const [copiedCode, setCopiedCode] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Load completion state from localStorage
  useEffect(() => {
    const key = `nowscripts_lesson_${slug}_${lessonSlug}`;
    setIsCompleted(localStorage.getItem(key) === "true");
  }, [slug, lessonSlug]);

  const toggleComplete = () => {
    const key = `nowscripts_lesson_${slug}_${lessonSlug}`;
    const nextState = !isCompleted;
    setIsCompleted(nextState);
    localStorage.setItem(key, String(nextState));
  };

  // Active TOC scroll spy
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 140;
      for (let i = TOC_SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(TOC_SECTIONS[i].id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(TOC_SECTIONS[i].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const sampleScript = `// Example: Invoking ServiceNow GenAI Controller via server-side script
(function executeNowAssistSkill() {
    try {
        var incidentGr = new GlideRecord('incident');
        if (incidentGr.get('9d385017c611228701d22104cc95c371')) {
            // Instantiate ServiceNow Generative AI Controller
            var genAI = new sn_genai.GenerativeAI();
            
            // Execute pre-configured skill with contextual grounding
            var executionResult = genAI.executeSkill({
                skillName: 'sn_itsm_gen_ai.incident_summarization',
                inputs: {
                    source_record: incidentGr,
                    include_work_notes: true,
                    max_tokens: 300
                }
            });

            if (executionResult.isSuccess()) {
                var summary = executionResult.getOutputText();
                gs.info('[NowScripts AI] Incident Summary: ' + summary);
                
                // Post summary directly to Incident activity stream
                incidentGr.work_notes = "[Now Assist AI Summary]\\n" + summary;
                incidentGr.update();
            } else {
                gs.error('[NowScripts AI] Execution Error: ' + executionResult.getErrorMessage());
            }
        }
    } catch (ex) {
        gs.error('[NowScripts AI] Exception: ' + ex.getMessage());
    }
})();`;

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-gray-800">
      <SEO 
        title="How This Course Will Work | Now Assist AI Agent | NowScripts"
        description="Comprehensive lesson breakdown for Now Assist, AI Agent and Agentic Workflow on ServiceNow. Learn architecture, LLM grounding, and delivery best practices."
        canonicalUrl={`https://www.nowscripts.in/paths/${slug}/lessons/${lessonSlug}`}
      />

      <LandingNavbar />

      {/* 3-Column Odin-Style Layout Container */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto pt-16 md:pt-20">
        
        {/* ── LEFT SIDEBAR: Course Contents Drawer ── */}
        <aside 
          className={`fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-gray-200 p-6 overflow-y-auto transition-transform duration-300 lg:static lg:translate-x-0 ${
            isSidebarOpen ? "translate-x-0 shadow-2xl pt-24" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          {/* Mobile Close Button */}
          <div className="flex items-center justify-between lg:hidden mb-4 pb-2 border-b border-gray-100">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Course Contents</span>
            <button onClick={() => setIsSidebarOpen(false)} className="p-1 text-gray-500 hover:text-gray-900">
              <X className="w-5 h-5" />
            </button>
          </div>

          <Link 
            to={`/paths/${slug}`}
            className="text-xs text-gray-500 hover:text-gray-900 font-medium flex items-center gap-1.5 mb-6 group transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to course</span>
          </Link>

          <div className="mb-6">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#ea580c]">
              Learning Path
            </span>
            <h2 className="text-base font-bold text-gray-900 mt-1 leading-snug">
              Now Assist, AI Agent & Agentic Workflow
            </h2>
          </div>

          {/* Module Accordions */}
          <div className="space-y-6">
            {NOW_ASSIST_MODULES.map((mod, mIdx) => (
              <div key={mIdx} className="space-y-2">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  {mod.title}
                </h3>
                <ul className="space-y-1">
                  {mod.lessons.map((les) => {
                    const isActive = les.slug === lessonSlug;
                    return (
                      <li key={les.slug}>
                        <Link
                          to={`/paths/${slug}/lessons/${les.slug}`}
                          onClick={() => setIsSidebarOpen(false)}
                          className={`flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors group ${
                            isActive
                              ? "bg-gray-100 font-semibold text-gray-900"
                              : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate mr-2">
                            <BookOpen className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-[#ea580c]' : 'text-gray-400 group-hover:text-gray-600'}`} />
                            <span className="truncate">{les.title}</span>
                          </div>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                            les.type === 'Accred' ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {les.type}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* Backdrop for mobile sidebar */}
        {isSidebarOpen && (
          <div 
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          />
        )}

        {/* ── CENTER COLUMN: Main Lesson Article ── */}
        <main className="flex-1 min-w-0 px-6 py-8 sm:px-10 lg:px-14">
          <div className="max-w-3xl mx-auto">
            
            {/* Top Bar with Mobile Drawer Toggle & Breadcrumb */}
            <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="lg:hidden p-1.5 rounded-md text-gray-600 hover:bg-gray-100 flex items-center gap-1.5"
                >
                  <Menu className="w-4 h-4" />
                  <span className="text-xs font-semibold">Contents</span>
                </button>
                <Link to="/paths" className="hover:text-gray-900 hidden sm:inline">All Paths</Link>
                <span className="hidden sm:inline">/</span>
                <Link to={`/paths/${slug}`} className="hover:text-gray-900 truncate max-w-[180px]">Now Assist AI Agent</Link>
                <span>/</span>
                <span className="text-gray-800 font-medium">How This Course Will Work</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={toggleComplete}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md border transition-all ${
                    isCompleted
                      ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <CheckCircle2 className={`w-3.5 h-3.5 ${isCompleted ? 'text-emerald-600' : 'text-gray-400'}`} />
                  <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
                </button>
              </div>
            </div>

            {/* Lesson Title H1 matching Odin Project */}
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-8">
              How This Now Assist & AI Agent Path Will Work
            </h1>

            {/* Article Prose Body */}
            <article className="prose prose-gray max-w-none text-gray-800 leading-relaxed text-[15px]">
              
              {/* Introduction Section */}
              <section id="introduction" className="mb-10">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2 group">
                  <a href="#introduction" className="hover:text-[#ea580c] transition-colors">Introduction</a>
                </h3>
                <p>
                  Welcome to the <strong>Now Assist, AI Agent & Agentic Workflow</strong> path! 
                  Generative AI is fundamentally reshaping enterprise service operations. However, deploying enterprise AI on ServiceNow is 
                  vastly different from experimenting with consumer LLMs like ChatGPT. In enterprise production, AI must operate within strict 
                  security boundaries: it requires Configuration Management Database (CMDB) grounding, Role-Based Access Control (RBAC), 
                  Zero Data Retention (ZDR) guarantees, and full execution audit trails.
                </p>
                <p>
                  This curriculum is structured to take you from foundational generative AI principles to deploying production-ready autonomous 
                  AI agents on the ServiceNow Washington DC and Xanadu releases.
                </p>

                {/* Callout Notice Panel matching Odin Project lesson panel */}
                <div className="rounded-xl bg-orange-50/70 border border-orange-200 p-5 my-6 text-sm text-orange-950">
                  <div className="flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-[#ea580c] flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-orange-900 text-sm mb-1">
                        Prerequisites & Recommended Background
                      </h4>
                      <p className="text-xs text-orange-900 leading-relaxed">
                        Before starting this path, having completed your <strong>Certified System Administrator (CSA)</strong> fundamentals 
                        or having hands-on familiarity with ServiceNow tables, Business Rules, and Flow Designer is strongly recommended. 
                        No previous deep learning or Python expertise is required.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Learning Outcomes Section */}
              <section id="learning-outcomes" className="mb-10 pt-4 border-t border-gray-100">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2 group">
                  <a href="#learning-outcomes" className="hover:text-[#ea580c] transition-colors">Learning Outcomes</a>
                </h3>
                <p>By the end of this introductory module, you will be able to:</p>
                <ul className="space-y-2 text-sm text-gray-700 list-disc pl-5">
                  <li>Explain the architectural differences between standard Predictive Intelligence, Assistive AI (Now Assist), and Agentic AI.</li>
                  <li>Understand the three core stages of ServiceNow's AI curriculum: Foundations, Agentic AI, and Product Implementation.</li>
                  <li>Identify how the <strong>Generative AI Controller</strong> coordinates prompts, context grounding, and external LLM APIs.</li>
                  <li>Navigate the Now Assist Admin Center and verify plugin activation on your Personal Developer Instance (PDI).</li>
                  <li>Prepare effectively for the 2026 <strong>AI Agent Delivery Accreditation</strong>.</li>
                </ul>
              </section>

              {/* Curriculum Structure Section */}
              <section id="curriculum-structure" className="mb-10 pt-4 border-t border-gray-100">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2 group">
                  <a href="#curriculum-structure" className="hover:text-[#ea580c] transition-colors">Curriculum Structure</a>
                </h3>
                <p>
                  All technical AI paths in ServiceNow University follow a unified, progressive sequence:
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6 not-prose">
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      Stage 1
                    </span>
                    <h4 className="font-bold text-gray-900 text-sm mt-2 mb-1">Now Assist Foundations</h4>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Introduction to Gen AI, Now Assist Essentials, context grounding, and prompt template basics.
                    </p>
                  </div>

                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded">
                      Stage 2
                    </span>
                    <h4 className="font-bold text-gray-900 text-sm mt-2 mb-1">AI Agents & Workflows</h4>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Autonomous goal decomposition, multi-agent coordination, guardrails, and Delivery Accreditation.
                    </p>
                  </div>

                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 bg-purple-100 px-2 py-0.5 rounded">
                      Stage 3
                    </span>
                    <h4 className="font-bold text-gray-900 text-sm mt-2 mb-1">Product Specialization</h4>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Tailored implementations across ITSM, CSM, HRSD, Creator, ITOM, and custom Scoped Apps.
                    </p>
                  </div>
                </div>
              </section>

              {/* Now Assist Enterprise Architecture Section */}
              <section id="enterprise-architecture" className="mb-10 pt-4 border-t border-gray-100">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2 group">
                  <a href="#enterprise-architecture" className="hover:text-[#ea580c] transition-colors">Now Assist Architecture</a>
                </h3>
                <p>
                  The foundational layer of ServiceNow generative AI is the <strong>Generative AI Controller</strong>. 
                  When an agent requests a case summarization or a resolution note, the platform follows a secure 5-step pipeline:
                </p>
                <ol className="space-y-2 text-sm text-gray-700 list-decimal pl-5">
                  <li><strong>Trigger:</strong> An interactive UI click in the Now Assist Panel or an automated Flow Designer action.</li>
                  <li><strong>Grounding & Redaction:</strong> The platform retrieves relevant record data (caller, affected CI, work notes) while dynamically redacting PII according to Data Privacy policies.</li>
                  <li><strong>Skill Execution:</strong> The skill passes the grounded context to the Generative AI Controller.</li>
                  <li><strong>Zero Data Retention Processing:</strong> The model generates the response without retaining customer telemetry for public training.</li>
                  <li><strong>Response Injection:</strong> The validated summary is streamed back to the agent or committed directly to record journal fields.</li>
                </ol>
              </section>

              {/* Code Example Section */}
              <section id="code-example" className="mb-10 pt-4 border-t border-gray-100">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2 group">
                  <a href="#code-example" className="hover:text-[#ea580c] transition-colors">Programmatic AI Controller</a>
                </h3>
                <p>
                  While non-technical developers configure Now Assist through low-code consoles, technical implementers can invoke 
                  skills programmatically in Business Rules, Script Includes, and Scripted REST endpoints:
                </p>

                {/* Dark Monospace Code Block matching Odin Project */}
                <div className="my-6 not-prose">
                  <div className="flex items-center justify-between bg-slate-800 text-gray-300 px-4 py-2 rounded-t-lg text-xs font-mono">
                    <span className="flex items-center gap-2">
                      <Terminal className="w-3.5 h-3.5 text-orange-400" />
                      <span>Script: InvokeNowAssistSkill.js</span>
                    </span>
                    <button
                      onClick={() => handleCopyCode(sampleScript)}
                      className="flex items-center gap-1.5 text-gray-300 hover:text-white transition-colors"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy code</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="bg-slate-900 text-slate-100 p-4 rounded-b-lg text-xs font-mono overflow-x-auto leading-relaxed border border-slate-800">
                    <code>{sampleScript}</code>
                  </pre>
                </div>
              </section>

              {/* PDI Lab Activation Section */}
              <section id="pdi-setup" className="mb-10 pt-4 border-t border-gray-100">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2 group">
                  <a href="#pdi-setup" className="hover:text-[#ea580c] transition-colors">PDI Lab Activation</a>
                </h3>
                <p>
                  To complete the hands-on exercises in this track, you will need an active Personal Developer Instance (PDI):
                </p>
                <ul className="space-y-2 text-sm text-gray-700 list-disc pl-5">
                  <li>Navigate to <a href="https://developer.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-[#ea580c] hover:underline font-semibold">developer.servicenow.com</a>.</li>
                  <li>Request a release instance (Washington DC or Xanadu).</li>
                  <li>Under instance management, activate the <strong>Now Assist for ITSM</strong> or <strong>Now Assist for Creator</strong> plugin bundle.</li>
                  <li>Open your instance and navigate to <strong>All &gt; Now Assist Admin &gt; Overview</strong> to confirm license readiness.</li>
                </ul>
              </section>

              {/* Knowledge Check Section */}
              <section id="knowledge-check" className="mb-10 pt-4 border-t border-gray-100">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2 group">
                  <a href="#knowledge-check" className="hover:text-[#ea580c] transition-colors">Knowledge Check</a>
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Test your understanding before proceeding to the next lesson:
                </p>
                <div className="space-y-3 not-prose">
                  {[
                    "What role does context grounding play in preventing AI hallucinations on ServiceNow records?",
                    "How does the Generative AI Controller differ from executing a generic REST API call to an LLM provider?",
                    "What is the Zero Data Retention (ZDR) guarantee and why is it mandatory for enterprise ServiceNow deployments?",
                    "What are the two prerequisites for deploying autonomous AI Agentic workflows in production?"
                  ].map((question, qIdx) => (
                    <div key={qIdx} className="p-4 rounded-lg bg-gray-50 border border-gray-200 flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-white border border-gray-300 text-gray-700 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                        {qIdx + 1}
                      </span>
                      <p className="text-xs font-medium text-gray-800 leading-relaxed">
                        {question}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Assignment Section */}
              <section id="assignment" className="mb-10 pt-4 border-t border-gray-100">
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 not-prose">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Assignment</h3>
                  <p className="text-xs text-gray-600 mb-4">
                    Complete these actionable steps before moving forward:
                  </p>
                  <ol className="space-y-2.5 text-xs text-gray-700 list-decimal pl-5">
                    <li>Read the official <a href="https://docs.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-[#ea580c] hover:underline font-semibold">ServiceNow Now Assist Platform Architecture Overview</a>.</li>
                    <li>Verify that your Personal Developer Instance (PDI) has the Now Assist Admin Console enabled.</li>
                    <li>Review the ServiceNow University 2026 course legend: <strong>O</strong> (On-Demand), <strong>2D</strong> (2-Day ILT), and <strong>Accred</strong> (Accreditation).</li>
                  </ol>
                </div>
              </section>

              {/* Additional Resources Section */}
              <section id="additional-resources" className="mb-10 pt-4 border-t border-gray-100">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2 group">
                  <a href="#additional-resources" className="hover:text-[#ea580c] transition-colors">Additional Resources</a>
                </h3>
                <ul className="space-y-2 text-sm text-gray-700 list-disc pl-5">
                  <li><a href="https://developer.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-[#ea580c] hover:underline font-medium">ServiceNow Developer Portal GenAI Guides</a></li>
                  <li><a href="https://www.servicenow.com/community/" target="_blank" rel="noopener noreferrer" className="text-[#ea580c] hover:underline font-medium">Official ServiceNow AI & Now Assist Community</a></li>
                  <li><Link to="/community" className="text-[#ea580c] hover:underline font-medium">NowScripts #now-assist-and-ai Community Channel</Link></li>
                </ul>
              </section>

            </article>

            {/* GitHub Contribution Links matching Odin Project */}
            <div className="border-t border-gray-200 mt-12 pt-6 flex flex-wrap items-center justify-between text-xs text-gray-500 gap-4">
              <div className="flex items-center gap-4">
                <a 
                  href="https://github.com/kRamu81" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-gray-900 font-medium inline-flex items-center gap-1"
                >
                  <span>Edit on GitHub</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <Link to="/support" className="hover:text-gray-900 font-medium">
                  Report issue / suggestion
                </Link>
              </div>
              <span className="text-gray-400">
                Updated for ServiceNow Washington DC & Xanadu Releases (© 2026)
              </span>
            </div>

            {/* Bottom Next / Complete Action Row matching Odin Project */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 pb-16">
              <Link
                to={`/paths/${slug}`}
                className="w-full sm:w-auto px-5 py-2.5 border border-gray-300 rounded-md text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Path Overview</span>
              </Link>

              <button
                onClick={toggleComplete}
                className={`w-full sm:w-auto px-6 py-2.5 rounded-md text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-2 ${
                  isCompleted
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-[#2b3544] hover:bg-[#1f2937] text-white"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isCompleted ? "Completed ✓" : "Mark as complete"}</span>
              </button>

              <Link
                to={`/paths/${slug}/lessons/introduction-to-generative-ai`}
                className="w-full sm:w-auto px-5 py-2.5 border border-gray-300 rounded-md text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
              >
                <span>Next Lesson</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

          </div>
        </main>

        {/* ── RIGHT SIDEBAR: Sticky Table of Contents matching Odin Project ── */}
        <aside className="w-60 shrink-0 hidden xl:block p-6">
          <div className="sticky top-28">
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">
              Lesson contents
            </h4>
            <ul className="space-y-1 text-xs border-l-2 border-gray-200">
              {TOC_SECTIONS.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className={`block pl-3 py-1.5 transition-colors ${
                        isActive
                          ? "border-l-2 -ml-[2px] border-[#ea580c] text-gray-900 font-bold bg-orange-50/50 rounded-r"
                          : "text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      {sec.title}
                    </a>
                  </li>
                );
              })}
            </ul>

            {/* Quick Share / Bookmark Tool */}
            <div className="mt-8 pt-4 border-t border-gray-100 flex items-center gap-3 text-xs text-gray-400">
              <button 
                onClick={toggleComplete}
                className={`hover:text-gray-700 flex items-center gap-1 ${isCompleted ? 'text-emerald-600 font-semibold' : ''}`}
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{isCompleted ? "Done" : "Complete"}</span>
              </button>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  alert("Lesson link copied to clipboard!");
                }}
                className="hover:text-gray-700 flex items-center gap-1"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </aside>

      </div>

      <FooterV2 />
    </div>
  );
}
