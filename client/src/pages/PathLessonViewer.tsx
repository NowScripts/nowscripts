import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { 
  BookOpen, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2, 
  ArrowRight,
  X
} from "lucide-react";
import LandingNavbar from "../components/LandingNavbar";
import { FooterV2 } from "../components/landing/FooterV2";
import { SEO } from "../components/SEO";

interface ModuleSection {
  title: string;
  isOpenDefault?: boolean;
  lessons: {
    slug: string;
    title: string;
  }[];
}

const MODULES: ModuleSection[] = [
  {
    title: "Introduction",
    isOpenDefault: true,
    lessons: [
      { slug: "how-this-course-will-work", title: "How This Course Will Work" },
      { slug: "introduction-to-web-development", title: "Introduction to Web Development" },
      { slug: "motivation-and-mindset", title: "Motivation and Mindset" },
      { slug: "asking-for-help", title: "Asking For Help" },
      { slug: "join-the-odin-community", title: "Join the Odin Community" },
    ]
  },
  {
    title: "Prerequisites",
    isOpenDefault: false,
    lessons: [
      { slug: "computer-basics", title: "Computer Basics" },
    ]
  },
  {
    title: "Git Basics",
    isOpenDefault: false,
    lessons: [
      { slug: "git-intro", title: "Introduction to Git" },
    ]
  },
  {
    title: "HTML Foundations",
    isOpenDefault: false,
    lessons: [
      { slug: "html-intro", title: "Introduction to HTML" },
    ]
  },
  {
    title: "CSS Foundations",
    isOpenDefault: false,
    lessons: [
      { slug: "css-intro", title: "Introduction to CSS" },
    ]
  },
  {
    title: "Flexbox",
    isOpenDefault: false,
    lessons: [
      { slug: "flexbox-intro", title: "Introduction to Flexbox" },
    ]
  },
  {
    title: "JavaScript Basics",
    isOpenDefault: false,
    lessons: [
      { slug: "javascript-basics", title: "JavaScript Basics" },
    ]
  }
];

const TOC_SECTIONS = [
  { id: "introduction", title: "Introduction" },
  { id: "lesson-overview", title: "Lesson overview" },
  { id: "how-it-works", title: "How it works" },
  { id: "a-note-about-tools", title: "A note about tools" },
  { id: "a-note-about-human-language", title: "A note about human language" },
  { id: "what-comes-next", title: "What comes next" },
  { id: "assignment", title: "Assignment" },
];

export default function PathLessonViewer() {
  const { slug = "now-assist-ai-agent", lessonSlug = "how-this-course-will-work" } = useParams();

  const [activeSection, setActiveSection] = useState("introduction");
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({
    "Introduction": true
  });

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileDrawerOpen]);

  const toggleModule = (title: string) => {
    setOpenModules(prev => ({
      ...prev,
      [title]: !prev[title]
    }));
  };

  // Completion state
  useEffect(() => {
    const key = `nowscripts_completed_${slug}_${lessonSlug}`;
    setIsCompleted(localStorage.getItem(key) === "true");
  }, [slug, lessonSlug]);

  const toggleComplete = () => {
    const key = `nowscripts_completed_${slug}_${lessonSlug}`;
    const next = !isCompleted;
    setIsCompleted(next);
    localStorage.setItem(key, String(next));
  };

  // Scroll spy
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 120;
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

  return (
    <div className="min-h-screen bg-white dark:bg-[#090909] flex flex-col font-sans text-gray-800 dark:text-[#D4D4D4] antialiased transition-colors duration-200">
      <SEO 
        title="How This Course Will Work | The Odin Project Style | NowScripts"
        description="Learn how the Now Assist AI Agent path works, from foundational concepts to hands-on enterprise practice."
        canonicalUrl={`https://www.nowscripts.in/paths/${slug}/lessons/${lessonSlug}`}
      />

      <LandingNavbar />

      {/* Main Container */}
      <div className="flex-1 flex max-w-[1400px] w-full mx-auto pt-16 md:pt-20">
        
        {/* ── LEFT SIDEBAR: Course Contents (Exact Odin Style) ── */}
        {isSidebarOpen && (
          <aside className="w-[280px] shrink-0 border-r border-gray-200 dark:border-[#303030] p-6 hidden lg:block overflow-y-auto max-h-[calc(100vh-80px)] sticky top-20">
            {/* Back to course link */}
            <Link 
              to={`/paths/${slug}`}
              className="text-[13px] text-gray-500 dark:text-[#A3A3A3] hover:text-gray-900 dark:hover:text-[#F5F5F5] flex items-center gap-1.5 mb-3 transition-colors"
            >
              <span>&lsaquo;</span>
              <span>Back to course</span>
            </Link>

            {/* Course Title with underline matching Odin Reference */}
            <h2 className="text-[20px] font-bold text-gray-900 dark:text-[#F5F5F5] underline underline-offset-4 decoration-2 decoration-gray-900 dark:decoration-[#F5F5F5] mb-6 tracking-tight">
              Foundations
            </h2>

            {/* Modules Accordion List */}
            <div className="space-y-4">
              {MODULES.map((mod) => {
                const isOpen = !!openModules[mod.title];
                return (
                  <div key={mod.title} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => toggleModule(mod.title)}
                      className="w-full flex items-center justify-between py-1.5 text-left text-[14px] font-semibold text-gray-800 dark:text-[#D4D4D4] hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors"
                    >
                      <span>{mod.title}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-gray-400 dark:text-[#737373]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400 dark:text-[#737373]" />
                      )}
                    </button>

                    {isOpen && (
                      <ul className="space-y-0.5 pt-1">
                        {mod.lessons.map((les) => {
                          const isActive = les.slug === lessonSlug;
                          return (
                            <li key={les.slug}>
                              <Link
                                to={`/paths/${slug}/lessons/${les.slug}`}
                                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-[14px] transition-colors ${
                                  isActive
                                    ? "bg-gray-100 dark:bg-[#262626] text-gray-900 dark:text-[#F5F5F5] font-semibold"
                                    : "text-gray-600 dark:text-[#A3A3A3] hover:text-gray-900 dark:hover:text-[#F5F5F5] hover:bg-gray-50 dark:hover:bg-[#171717]"
                                }`}
                              >
                                <BookOpen className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-gray-600 dark:text-[#D4D4D4]' : 'text-gray-400 dark:text-[#737373]'}`} />
                                <span className="truncate">{les.title}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        {/* ── MOBILE DRAWER: Course Contents (Exact Odin Style Image 2) ── */}
        {isMobileDrawerOpen && (
          <>
            {/* Dark Backdrop */}
            <div 
              onClick={() => setIsMobileDrawerOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px] z-[9998] lg:hidden transition-opacity cursor-pointer"
              aria-hidden="true"
            />

            {/* Close ✕ Button in Dark Backdrop (Top Right matching Image 2) */}
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(false)}
              className="fixed top-3.5 right-4 z-[10000] p-2 text-white hover:text-gray-300 transition-colors lg:hidden focus:outline-none"
              aria-label="Close course drawer"
            >
              <X className="w-6 h-6 stroke-[2.5]" />
            </button>

            {/* Drawer Container (Sliding in from Left) */}
            <div className="fixed inset-y-0 left-0 w-[300px] max-w-[82vw] bg-white dark:bg-[#090909] border-r border-gray-200 dark:border-[#303030] z-[9999] p-6 overflow-y-auto shadow-2xl lg:hidden flex flex-col">
              {/* Back to course link */}
              <Link 
                to={`/paths/${slug}`}
                onClick={() => setIsMobileDrawerOpen(false)}
                className="text-[13px] text-gray-500 dark:text-[#A3A3A3] hover:text-gray-900 dark:hover:text-[#F5F5F5] flex items-center gap-1.5 mb-3 transition-colors"
              >
                <span>&lsaquo;</span>
                <span>Back to course</span>
              </Link>

              {/* Course Title with underline matching Odin Reference */}
              <h2 className="text-[20px] font-bold text-gray-900 dark:text-[#F5F5F5] underline underline-offset-4 decoration-2 decoration-gray-900 dark:decoration-[#F5F5F5] mb-6 tracking-tight">
                Foundations
              </h2>

              {/* Modules Accordion List */}
              <div className="space-y-4">
                {MODULES.map((mod) => {
                  const isOpen = !!openModules[mod.title];
                  return (
                    <div key={mod.title} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => toggleModule(mod.title)}
                        className="w-full flex items-center justify-between py-1.5 text-left text-[14px] font-semibold text-gray-800 dark:text-[#D4D4D4] hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors"
                      >
                        <span>{mod.title}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-gray-400 dark:text-[#737373]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400 dark:text-[#737373]" />
                        )}
                      </button>

                      {isOpen && (
                        <ul className="space-y-0.5 pt-1">
                          {mod.lessons.map((les) => {
                            const isActive = les.slug === lessonSlug;
                            return (
                              <li key={les.slug}>
                                <Link
                                  to={`/paths/${slug}/lessons/${les.slug}`}
                                  onClick={() => setIsMobileDrawerOpen(false)}
                                  className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-[14px] transition-colors ${
                                    isActive
                                      ? "bg-gray-100 dark:bg-[#262626] text-gray-900 dark:text-[#F5F5F5] font-semibold"
                                      : "text-gray-600 dark:text-[#A3A3A3] hover:text-gray-900 dark:hover:text-[#F5F5F5] hover:bg-gray-50 dark:hover:bg-[#171717]"
                                  }`}
                                >
                                  <BookOpen className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-gray-600 dark:text-[#D4D4D4]' : 'text-gray-400 dark:text-[#737373]'}`} />
                                  <span className="truncate">{les.title}</span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* ── CENTER COLUMN: Main Lesson Article (Exact Odin Style) ── */}
        <main className="flex-1 min-w-0 px-5 sm:px-12 lg:px-16 py-6 sm:py-8">
          <div className="max-w-[700px] mx-auto">
            
            {/* Top Row: Sidebar Toggle Button (Matching ◫ icon in Odin Image 1) */}
            <div className="mb-4 sm:mb-6">
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined" && window.innerWidth < 1024) {
                    setIsMobileDrawerOpen(true);
                  } else {
                    setIsSidebarOpen(!isSidebarOpen);
                  }
                }}
                className="text-gray-500 dark:text-[#A3A3A3] hover:text-gray-800 dark:hover:text-[#F5F5F5] p-1 -ml-1 rounded transition-colors inline-flex items-center justify-center"
                title="Toggle course contents"
                aria-label="Toggle course contents"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18" />
                </svg>
              </button>
            </div>

            {/* H1 Lesson Title matching Image 1 */}
            <h1 className="text-[32px] sm:text-[38px] font-bold text-gray-900 dark:text-[#F5F5F5] tracking-tight leading-tight mb-8">
              How This Course Will Work
            </h1>

            {/* Section: Introduction */}
            <section id="introduction" className="mb-8">
              <h2 className="text-[22px] font-bold text-gray-900 dark:text-[#F5F5F5] mb-4 tracking-tight">
                Introduction
              </h2>
              
              <div className="space-y-4 text-[16px] text-gray-700 dark:text-[#D4D4D4] leading-[1.75] font-normal">
                <p>
                  NowScripts is an open-source community dedicated to providing the best information sources to take you from zero to an enterprise-ready ServiceNow developer.
                </p>

                <p>
                  In this unit, we'll learn about how the Now Assist AI platform works and start thinking about the basics of generative AI, prompt grounding, and agentic workflows.
                </p>

                <p>
                  Each of the following sections and lessons covers essential baseline knowledge. Even if you have no previous artificial intelligence experience, this material should help you gain a useful understanding of the moving parts involved in creating and serving AI capabilities on ServiceNow.
                </p>

                <p>
                  We will start by getting familiar with the Generative AI Controller and your Personal Developer Instance (PDI). Next, we'll set up a development environment and learn about prompt engineering and context grounding. Then we'll build our first agentic workflows.
                </p>
              </div>
            </section>

            {/* Section: Lesson overview */}
            <section id="lesson-overview" className="mb-8 pt-4">
              <h2 className="text-[22px] font-bold text-gray-900 dark:text-[#F5F5F5] mb-4 tracking-tight">
                Lesson overview
              </h2>
              <p className="text-[16px] text-gray-700 dark:text-[#D4D4D4] leading-[1.75] mb-3">
                This section contains a general overview of topics that you will learn in this lesson.
              </p>
              <ul className="space-y-2 text-[16px] text-gray-700 dark:text-[#D4D4D4] leading-[1.75] list-disc pl-6">
                <li>How this course will work.</li>
                <li>The tools you will use throughout the curriculum.</li>
                <li>How to approach problem solving when you are stuck.</li>
                <li>Where to find help in the community.</li>
              </ul>
            </section>

            {/* Section: How it works */}
            <section id="how-it-works" className="mb-8 pt-4">
              <h2 className="text-[22px] font-bold text-gray-900 dark:text-[#F5F5F5] mb-4 tracking-tight">
                How it works
              </h2>
              <div className="space-y-4 text-[16px] text-gray-700 dark:text-[#D4D4D4] leading-[1.75]">
                <p>
                  Our curriculum is structured to guide you through a curated path of reading materials, platform documentation, practical exercises, and knowledge checks. You won't be passively watching endless videos; rather, you'll be actively reading, building, and troubleshooting on your own ServiceNow instance.
                </p>
                <p>
                  Each lesson breaks down complex platform concepts into bite-sized explanations followed by realistic scenarios. When you finish reading a lesson, complete the assignment to reinforce what you've learned before marking the lesson complete.
                </p>
              </div>
            </section>

            {/* Section: A note about tools */}
            <section id="a-note-about-tools" className="mb-8 pt-4">
              <h2 className="text-[22px] font-bold text-gray-900 dark:text-[#F5F5F5] mb-4 tracking-tight">
                A note about tools
              </h2>
              <div className="space-y-4 text-[16px] text-gray-700 dark:text-[#D4D4D4] leading-[1.75]">
                <p>
                  Throughout this path, your primary workshop will be a free <strong>Personal Developer Instance (PDI)</strong> provided by ServiceNow, along with the official product documentation at docs.servicenow.com.
                </p>
                <p>
                  You'll also interact with the Now Assist Admin Console, the Generative AI Controller, and Background Scripts for testing server-side logic. Make sure to keep your PDI active by logging into it regularly.
                </p>
              </div>
            </section>

            {/* Section: A note about human language */}
            <section id="a-note-about-human-language" className="mb-8 pt-4">
              <h2 className="text-[22px] font-bold text-gray-900 dark:text-[#F5F5F5] mb-4 tracking-tight">
                A note about human language
              </h2>
              <div className="space-y-4 text-[16px] text-gray-700 dark:text-[#D4D4D4] leading-[1.75]">
                <p>
                  Generative AI interacts with natural human language, but underneath the surface, ServiceNow systems communicate in structured data: sys_ids, reference fields, JSON payloads, and REST endpoints.
                </p>
                <p>
                  Learning to bridge the gap between human language prompts and precise database records is the core skill of modern ServiceNow AI engineering.
                </p>
              </div>
            </section>

            {/* Section: What comes next */}
            <section id="what-comes-next" className="mb-8 pt-4">
              <h2 className="text-[22px] font-bold text-gray-900 dark:text-[#F5F5F5] mb-4 tracking-tight">
                What comes next
              </h2>
              <div className="space-y-4 text-[16px] text-gray-700 dark:text-[#D4D4D4] leading-[1.75]">
                <p>
                  In the upcoming lessons, we will dive straight into the foundational mechanics of generative AI: how tokens work, how LLMs are grounded in enterprise CMDB records, and how Now Assist eliminates hallucinations using strict platform access controls.
                </p>
              </div>
            </section>

            {/* Section: Assignment */}
            <section id="assignment" className="mb-12 pt-4">
              <h2 className="text-[22px] font-bold text-gray-900 dark:text-[#F5F5F5] mb-4 tracking-tight">
                Assignment
              </h2>
              <div className="space-y-3 text-[16px] text-gray-700 dark:text-[#D4D4D4] leading-[1.75]">
                <p>Before proceeding, take a few minutes to complete these baseline steps:</p>
                <ol className="space-y-2 list-decimal pl-6">
                  <li>
                    Bookmark the official <a href="https://docs.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-gray-900 dark:text-[#F5F5F5] underline font-medium hover:text-black dark:hover:text-white">ServiceNow Product Documentation</a>.
                  </li>
                  <li>
                    Join our <Link to="/community" className="text-gray-900 dark:text-[#F5F5F5] underline font-medium hover:text-black dark:hover:text-white">NowScripts Community</Link> to connect with fellow learners and get help when stuck.
                  </li>
                  <li>
                    Log in to <a href="https://developer.servicenow.com" target="_blank" rel="noopener noreferrer" className="text-gray-900 dark:text-[#F5F5F5] underline font-medium hover:text-black dark:hover:text-white">developer.servicenow.com</a> and confirm your Personal Developer Instance (PDI) is active and running.
                  </li>
                </ol>
              </div>
            </section>

            {/* Bottom GitHub Contribution Links matching Odin Reference */}
            <div className="border-t border-gray-200 dark:border-[#303030] mt-16 pt-8 flex items-center justify-between text-[13px] text-gray-500 dark:text-[#737373]">
              <div className="flex items-center gap-4">
                <a 
                  href="https://github.com/kRamu81" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-gray-900 dark:hover:text-[#F5F5F5] underline"
                >
                  Edit on GitHub
                </a>
                <Link to="/support" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] underline">
                  Report broken link
                </Link>
              </div>
            </div>

            {/* Bottom Action Buttons matching Odin Reference */}
            <div className="flex items-center justify-center gap-4 mt-8 pb-16">
              <button
                type="button"
                onClick={toggleComplete}
                className={`px-6 py-2.5 rounded-md text-[14px] font-semibold transition-colors flex items-center gap-2 ${
                  isCompleted
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-[#2b3544] hover:bg-[#1f2937] dark:bg-[#262626] dark:hover:bg-[#303030] dark:border dark:border-[#404040] text-white"
                }`}
              >
                {isCompleted ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Completed</span>
                  </>
                ) : (
                  <span>Mark as complete</span>
                )}
              </button>

              <Link
                to={`/paths/${slug}/lessons/introduction-to-web-development`}
                className="px-5 py-2.5 border border-gray-300 dark:border-[#303030] rounded-md text-gray-700 dark:text-[#D4D4D4] hover:bg-gray-50 dark:hover:bg-[#171717] hover:text-gray-900 dark:hover:text-[#F5F5F5] text-[14px] font-medium transition-colors flex items-center gap-1.5"
              >
                <span>Next lesson</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

          </div>
        </main>

        {/* ── RIGHT COLUMN: Lesson contents (matching Image 1) ── */}
        <aside className="w-[220px] shrink-0 hidden xl:block p-6">
          <div className="sticky top-24">
            <h3 className="text-[14px] font-semibold text-gray-900 dark:text-[#F5F5F5] mb-4">
              Lesson contents
            </h3>
            <ul className="border-l border-gray-200 dark:border-[#303030] pl-4 space-y-3.5 text-[14px]">
              {TOC_SECTIONS.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className={`block transition-colors ${
                        isActive
                          ? "text-gray-900 dark:text-[#F5F5F5] font-medium"
                          : "text-gray-500 dark:text-[#737373] hover:text-gray-800 dark:hover:text-[#D4D4D4]"
                      }`}
                    >
                      {sec.title}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

      </div>

      <FooterV2 />
    </div>
  );
}
