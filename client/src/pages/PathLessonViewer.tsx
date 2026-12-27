import { useState, useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { 
  BookOpen, 
  ChevronDown, 
  ChevronLeft,
  CheckCircle2, 
  ArrowRight,
  ArrowLeft,
  X,
  ExternalLink
} from "lucide-react";
import LandingNavbar from "../components/LandingNavbar";
import { FooterV2 } from "../components/landing/FooterV2";
import { SEO } from "../components/SEO";
import { createBreadcrumbSchema, createLearningResourceSchema } from "../utils/schemaHelper";
import { nowAssistLessons } from "../data/nowAssistLessons";
import { NOW_ASSIST_MODULES } from "../data/nowAssistTypes";

interface ModuleSection {
  title: string;
  isOpenDefault?: boolean;
  lessons: {
    slug: string;
    title: string;
    duration?: string;
  }[];
}

const SYSTEM_ADMINISTRATOR_MODULES: ModuleSection[] = [
  {
    title: "Platform Foundations",
    isOpenDefault: true,
    lessons: [
      { slug: "welcome-to-servicenow", title: "Welcome to ServiceNow", duration: "20 min" },
      { slug: "servicenow-administration-fundamentals", title: "ServiceNow Administration Fundamentals", duration: "45 min" },
    ]
  },
  {
    title: "Core Certification Milestone",
    isOpenDefault: false,
    lessons: [
      { slug: "certified-system-administrator-csa", title: "Certified System Administrator (CSA)", duration: "60 min" },
      { slug: "subscription-management-overview", title: "Subscription Management Overview", duration: "25 min" },
    ]
  },
  {
    title: "Testing, Upgrades & Advanced Admin",
    isOpenDefault: false,
    lessons: [
      { slug: "automated-test-framework-essentials", title: "Automated Test Framework Essentials", duration: "35 min" },
      { slug: "servicenow-upgrade-essentials", title: "ServiceNow Upgrade Essentials", duration: "30 min" },
      { slug: "servicenow-administration-advanced", title: "ServiceNow Administration Advanced", duration: "50 min" },
    ]
  },
  {
    title: "Now Assist & Generative AI",
    isOpenDefault: false,
    lessons: [
      { slug: "introduction-to-generative-ai", title: "Introduction to Generative AI", duration: "25 min" },
      { slug: "now-assist-essentials", title: "Now Assist Essentials", duration: "35 min" },
      { slug: "now-assist-for-creator-essentials", title: "Now Assist for Creator Essentials", duration: "30 min" },
    ]
  }
];

const FALLBACK_MODULES: ModuleSection[] = [
  {
    title: "Foundation & Configuration",
    isOpenDefault: true,
    lessons: [
      { slug: "introduction-to-generative-ai", title: "Introduction to Generative AI", duration: "25 min" },
      { slug: "now-assist-essentials", title: "Now Assist Essentials & Admin Configuration", duration: "35 min" },
      { slug: "introduction-to-agentic-ai", title: "Introduction to Agentic AI & Autonomous Workflows", duration: "30 min" },
    ]
  },
  {
    title: "Implementation & Credentialing",
    isOpenDefault: false,
    lessons: [
      { slug: "ai-agent-essentials", title: "AI Agent Essentials & Tool Configuration", duration: "40 min" },
      { slug: "ai-agent-delivery-accreditation", title: "AI Agent Delivery Accreditation", duration: "45 min" },
    ]
  }
];

export default function PathLessonViewer() {
  const { slug = "now-assist-ai-agent", lessonSlug = "introduction-to-generative-ai" } = useParams();

  // Normalize lesson key
  const activeLessonKey = useMemo(() => {
    if (lessonSlug && nowAssistLessons[lessonSlug]) {
      return lessonSlug;
    }
    if (slug === "system-administrator") {
      return "welcome-to-servicenow";
    }
    if (slug === "now-assist-ai-agent" || !slug) {
      if (lessonSlug === "how-this-course-will-work" || lessonSlug === "introduction-to-generative-ai") {
        return "introduction-to-generative-ai";
      }
      return "introduction-to-generative-ai";
    }
    return "introduction-to-generative-ai";
  }, [slug, lessonSlug]);

  const currentLesson = nowAssistLessons[activeLessonKey];

  const activeModules = useMemo(() => {
    if (slug === "now-assist-ai-agent") {
      return NOW_ASSIST_MODULES;
    }
    if (slug === "system-administrator") {
      return SYSTEM_ADMINISTRATOR_MODULES;
    }
    return FALLBACK_MODULES;
  }, [slug]);

  const courseTitle = useMemo(() => {
    if (slug === "now-assist-ai-agent") {
      return "Now Assist & Agentic AI";
    }
    if (slug === "system-administrator") {
      return "System Administrator";
    }
    return "Foundations";
  }, [slug]);

  const tocSections = useMemo(() => {
    return currentLesson?.toc || [];
  }, [currentLesson]);

  const [activeSection, setActiveSection] = useState(tocSections[0]?.id || "introduction");
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  
  // Track open/close state of modules in left accordion
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({
    "Foundation & Configuration": true,
    "Implementation & Credentialing": true,
    "Platform Foundations": true,
  });

  // Automatically ensure the module containing the active lesson is open
  useEffect(() => {
    if (currentLesson?.moduleTitle) {
      setOpenModules(prev => ({
        ...prev,
        [currentLesson.moduleTitle]: true,
      }));
    }
  }, [currentLesson?.moduleTitle]);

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

  // Completion state in localStorage
  useEffect(() => {
    const key = `nowscripts_completed_${slug}_${activeLessonKey}`;
    setIsCompleted(localStorage.getItem(key) === "true");
  }, [slug, activeLessonKey]);

  const toggleComplete = () => {
    const key = `nowscripts_completed_${slug}_${activeLessonKey}`;
    const next = !isCompleted;
    setIsCompleted(next);
    localStorage.setItem(key, String(next));
  };

  // Reset scroll to top when changing lessons
  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [activeLessonKey]);

  // Scroll spy for table of contents
  useEffect(() => {
    if (tocSections.length === 0) return;
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 140;
      for (let i = tocSections.length - 1; i >= 0; i--) {
        const el = document.getElementById(tocSections[i].id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(tocSections[i].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [tocSections]);

  const isUnknownLesson = Boolean(lessonSlug && !nowAssistLessons[lessonSlug] && lessonSlug !== 'how-this-course-will-work');
  const pathSlug = slug || 'now-assist-ai-agent';
  const lessonCanonical = `https://www.nowscripts.in/paths/${pathSlug}/lessons/${activeLessonKey}`;

  const breadcrumbSchema = createBreadcrumbSchema([
    { name: 'Home', url: 'https://www.nowscripts.in/' },
    { name: 'Learning Paths', url: 'https://www.nowscripts.in/paths' },
    { name: courseTitle, url: `https://www.nowscripts.in/paths/${pathSlug}` },
    { name: currentLesson?.title || 'Lesson', url: lessonCanonical }
  ]);

  const learningResourceSchema = createLearningResourceSchema({
    name: currentLesson?.title || `${courseTitle} Lesson`,
    description: currentLesson?.subtitle || `Learn ServiceNow ${courseTitle} fundamentals and certification prep.`,
    url: lessonCanonical,
    category: courseTitle,
    isPartOfCourseUrl: `https://www.nowscripts.in/paths/${pathSlug}`,
    isPartOfCourseName: courseTitle
  });

  return (
    <div className="min-h-screen bg-white dark:bg-[#090909] flex flex-col font-sans text-gray-700 dark:text-gray-300 selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950 antialiased transition-colors duration-200">
      <SEO 
        title={`${currentLesson?.title || 'Lesson'} | ${courseTitle} Path | NowScripts`}
        description={currentLesson?.subtitle || `Learn ServiceNow ${courseTitle} with hands-on labs and certification prep.`}
        canonicalUrl={lessonCanonical}
        noindex={isUnknownLesson}
        schema={!isUnknownLesson ? [breadcrumbSchema, learningResourceSchema] : undefined}
      />

      <LandingNavbar />

      {/* Main Container - Exact Odin Flex Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto pt-16 md:pt-20">
        
        {/* ── LEFT SIDEBAR: Course Navigation (Exact Odin Aside: w-72, px-6 py-6) ── */}
        {isSidebarOpen && (
          <aside 
            id="course-navigation"
            className="w-72 shrink-0 border-r border-gray-200 dark:border-gray-800 p-6 hidden lg:block overflow-y-auto max-h-[calc(100vh-80px)] sticky top-20 bg-white dark:bg-[#090909]"
          >
            {/* Back to course link */}
            <Link 
              to={`/paths/${slug}`}
              className="inline-flex items-center text-[13px] font-medium text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 mb-3 transition-colors"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              <span>Back to course</span>
            </Link>

            {/* Course Title (Exact Odin: text-xl font-bold text-gray-900 mt-1 mb-6) */}
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-1 mb-6 tracking-tight">
              {courseTitle}
            </h2>

            {/* Modules Accordion List */}
            <div className="space-y-3.5">
              {activeModules.map((mod) => {
                const isOpen = openModules[mod.title] ?? mod.isOpenDefault ?? true;
                return (
                  <div key={mod.title} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => toggleModule(mod.title)}
                      className="w-full flex items-center justify-between py-2 px-2.5 rounded-md text-[14px] font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/70 transition-colors"
                    >
                      <span className="truncate pr-2">{mod.title}</span>
                      <ChevronDown 
                        className={`w-4 h-4 text-gray-400 dark:text-gray-500 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
                      />
                    </button>

                    {isOpen && (
                      <ul className="space-y-0.5 pt-1 pl-1">
                        {mod.lessons.map((les) => {
                          const isLesActive = les.slug === activeLessonKey || (les.slug === "introduction-to-generative-ai" && lessonSlug === "how-this-course-will-work");
                          return (
                            <li key={les.slug}>
                              <Link
                                to={`/paths/${slug}/lessons/${les.slug}`}
                                className={`flex items-center gap-2.5 py-2 px-3 rounded-md text-[14px] transition-colors ${
                                  isLesActive
                                    ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-semibold"
                                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-white"
                                }`}
                              >
                                <BookOpen className={`w-4 h-4 flex-shrink-0 ${isLesActive ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`} />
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

        {/* ── MOBILE DRAWER: Course Navigation (Exact Odin Mobile Drawer) ── */}
        {isMobileDrawerOpen && (
          <>
            {/* Dark Backdrop */}
            <div 
              onClick={() => setIsMobileDrawerOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px] z-[9998] lg:hidden transition-opacity cursor-pointer"
              aria-hidden="true"
            />

            {/* Close ✕ Button in Dark Backdrop */}
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(false)}
              className="fixed top-3.5 right-4 z-[10000] p-2 text-white hover:text-gray-300 transition-colors lg:hidden focus:outline-none"
              aria-label="Close course drawer"
            >
              <X className="w-6 h-6 stroke-[2.5]" />
            </button>

            {/* Drawer Container */}
            <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white dark:bg-[#090909] border-r border-gray-200 dark:border-gray-800 z-[9999] p-6 overflow-y-auto shadow-2xl lg:hidden flex flex-col">
              <Link 
                to={`/paths/${slug}`}
                onClick={() => setIsMobileDrawerOpen(false)}
                className="inline-flex items-center text-[13px] font-medium text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 mb-3 transition-colors"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                <span>Back to course</span>
              </Link>

              <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-1 mb-6 tracking-tight">
                {courseTitle}
              </h2>

              <div className="space-y-3.5">
                {activeModules.map((mod) => {
                  const isOpen = openModules[mod.title] ?? mod.isOpenDefault ?? true;
                  return (
                    <div key={mod.title} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => toggleModule(mod.title)}
                        className="w-full flex items-center justify-between py-2 px-2.5 rounded-md text-[14px] font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/70 transition-colors"
                      >
                        <span className="truncate pr-2">{mod.title}</span>
                        <ChevronDown 
                          className={`w-4 h-4 text-gray-400 dark:text-gray-500 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
                        />
                      </button>

                      {isOpen && (
                        <ul className="space-y-0.5 pt-1 pl-1">
                          {mod.lessons.map((les) => {
                            const isLesActive = les.slug === activeLessonKey || (les.slug === "introduction-to-generative-ai" && lessonSlug === "how-this-course-will-work");
                            return (
                              <li key={les.slug}>
                                <Link
                                  to={`/paths/${slug}/lessons/${les.slug}`}
                                  onClick={() => setIsMobileDrawerOpen(false)}
                                  className={`flex items-center gap-2.5 py-2 px-3 rounded-md text-[14px] transition-colors ${
                                    isLesActive
                                      ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-semibold"
                                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-white"
                                  }`}
                                >
                                  <BookOpen className={`w-4 h-4 flex-shrink-0 ${isLesActive ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`} />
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

        {/* ── CENTER COLUMN: Main Lesson Article (Exact Odin Content Style) ── */}
        <main className="flex-1 min-w-0 px-6 sm:px-10 lg:px-14 py-6 xl:py-8">
          <article className="max-w-[680px] mx-auto xl:mx-0">
            
            {/* Top Row: Sidebar Toggle Button (Exact Odin Placement & SVG) */}
            <div className="mb-5">
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined" && window.innerWidth < 1024) {
                    setIsMobileDrawerOpen(true);
                  } else {
                    setIsSidebarOpen(!isSidebarOpen);
                  }
                }}
                aria-label="Toggle course contents"
                className="inline-flex items-center justify-center p-1.5 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                title="Toggle course contents"
              >
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  strokeWidth="1.5" 
                  stroke="currentColor" 
                  className="h-5 w-5"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" strokeLinecap="round" strokeLinejoin="round"></rect>
                  <path d="M9 3v18" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
              </button>
            </div>

            {/* H1 Lesson Title (Exact Odin Style: text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-8) */}
            <header className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                {currentLesson?.title || "Lesson"}
              </h1>
            </header>

            {/* Rendered Lesson Body in Exact Odin Content Style */}
            <div className="lesson-content prose dark:prose-invert max-w-none">
              {currentLesson ? (
                currentLesson.renderContent()
              ) : (
                <div className="py-12 text-center text-gray-500">Lesson content coming soon.</div>
              )}
            </div>

            {/* Bottom GitHub Contribution & Report Links (Exact Odin Layout) */}
            <div className="flex flex-col gap-2 mt-12 pt-8 border-t border-gray-200 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <a 
                  href="https://github.com/NowScripts/nowscripts" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline hover:no-underline text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <span>Edit on GitHub</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <Link 
                  to="/support" 
                  className="inline-flex items-center gap-1 underline hover:no-underline text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <span>See lesson changelog</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Link 
                  to="/support" 
                  className="inline-flex items-center gap-1 underline hover:no-underline text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <span>Report broken link</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <span className="hidden sm:inline text-gray-300 dark:text-gray-700">•</span>
                <Link 
                  to="/support" 
                  className="inline-flex items-center gap-1 underline hover:no-underline text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <span>Report other issue/suggestion</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Bottom Navigation Bar & Action Buttons (Exact Odin Style) */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pb-16">
              {/* Previous Button */}
              {currentLesson?.prevLesson ? (
                <Link
                  to={`/paths/${slug}/lessons/${currentLesson.prevLesson.slug}`}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-medium text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors min-w-32 flex items-center justify-center gap-1.5 w-full sm:w-auto"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous</span>
                </Link>
              ) : (
                <div className="hidden sm:block min-w-32" />
              )}

              {/* Mark as Complete Button (Teal #0f766e matching Odin) */}
              <button
                type="button"
                onClick={toggleComplete}
                className={`px-6 py-2.5 rounded-md text-sm font-medium text-white transition-colors w-full sm:w-auto min-w-[220px] flex items-center justify-center gap-2 ${
                  isCompleted
                    ? "bg-teal-800 dark:bg-teal-700 hover:bg-teal-900"
                    : "bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-700"
                }`}
              >
                {isCompleted ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Lesson Completed</span>
                  </>
                ) : (
                  <span>Mark as complete</span>
                )}
              </button>

              {/* Next Button */}
              {currentLesson?.nextLesson ? (
                <Link
                  to={`/paths/${slug}/lessons/${currentLesson.nextLesson.slug}`}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-medium text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors min-w-32 flex items-center justify-center gap-1.5 w-full sm:w-auto"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <div className="hidden sm:block min-w-32" />
              )}
            </div>

          </article>
        </main>

        {/* ── RIGHT SIDEBAR: Lesson contents (Exact Odin Style: w-64, py-6 pr-6) ── */}
        <aside className="w-64 shrink-0 hidden xl:block py-6 pr-6 bg-white dark:bg-[#090909]">
          <div className="sticky top-20">
            <h4 className="text-[14px] font-semibold text-gray-800 dark:text-gray-200 mb-4 tracking-tight">
              Lesson contents
            </h4>
            <ul className="border-l border-gray-200 dark:border-gray-800 space-y-3.5 text-[14px]">
              {tocSections.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className={`block py-0.5 pl-4 pr-2 text-[13.5px] leading-snug transition-colors ${
                        isActive
                          ? "border-l-2 border-[#c5820e] dark:border-amber-500 bg-gray-100/80 dark:bg-gray-800/60 text-gray-900 dark:text-white font-medium rounded-r-md -ml-[1px]"
                          : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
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
