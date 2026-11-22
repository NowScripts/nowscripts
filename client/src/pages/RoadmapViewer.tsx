import { useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Award,
  CheckCircle2,
  Layers,
  Sparkles,
  ChevronRight,
  GraduationCap,
  HelpCircle,
} from 'lucide-react';
import { roadmaps } from '../data/roadmapsData';
import { ADDITIONAL_COURSE_SLUG_MAP } from '../data/nowAssistTypes';
import { OdinBadge } from '../components/roadmap/OdinBadge';
import { SEO } from '../components/SEO';
import { createBreadcrumbSchema, createCourseSchema } from '../utils/schemaHelper';
import type { RoadmapNode } from '../types/roadmap';

// ─── Lesson type badge styling ────────────────────────────────────────────────
function getNodeBadge(node: RoadmapNode) {
  if (node.type === 'certification') {
    return {
      label: 'Certification Milestone',
      icon: <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
      tagClass: 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60',
    };
  }
  if (node.type === 'paid') {
    return {
      label: node.duration ? `${node.duration} ILT` : 'Instructor-Led (ILT)',
      icon: <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" />,
      tagClass: 'bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800/60',
    };
  }
  if (node.type === 'accreditation') {
    return {
      label: 'Accreditation',
      icon: <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />,
      tagClass: 'bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800/60',
    };
  }
  if (node.type === 'delta') {
    return {
      label: 'Delta / Ongoing',
      icon: <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
      tagClass: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60',
    };
  }
  return {
    label: 'On-Demand (O)',
    icon: <BookOpen className="w-4 h-4 text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300" />,
    tagClass: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60',
  };
}

// ─── Section item generator ───────────────────────────────────────────────────
interface CurriculumSection {
  title: string;
  items: RoadmapNode[];
}

function buildCurriculumSections(nodes: RoadmapNode[], roadmapId: string): CurriculumSection[] {
  // Custom curated sections for primary flagship paths
  if (roadmapId === 'system-administrator') {
    return [
      {
        title: 'Platform Foundations',
        items: nodes.slice(0, 2),
      },
      {
        title: 'Core Certification Milestone',
        items: nodes.slice(2, 4),
      },
      {
        title: 'Testing, Upgrades & Advanced Admin',
        items: nodes.slice(4, 7),
      },
      {
        title: 'Now Assist & Generative AI',
        items: nodes.slice(7),
      },
    ];
  }

  if (roadmapId.startsWith('developer')) {
    const certIndex = nodes.findIndex(n => n.type === 'certification');
    if (certIndex > 0) {
      return [
        { title: 'Core Scripting & Prerequisites', items: nodes.slice(0, certIndex) },
        { title: 'Certification Milestone & Beyond', items: nodes.slice(certIndex) },
      ];
    }
  }

  // General 2-stage or 3-stage breakdown for implementer paths
  if (nodes.length <= 4) {
    return [
      { title: 'Core Curriculum & Milestones', items: nodes },
    ];
  }

  const mid = Math.ceil(nodes.length / 2);
  return [
    { title: 'Foundation & Configuration', items: nodes.slice(0, mid) },
    { title: 'Implementation & Credentialing', items: nodes.slice(mid) },
  ];
}

export default function RoadmapViewer() {
  const { slug } = useParams<{ slug: string }>();

  const roadmap = useMemo(() => roadmaps.find(r => r.slug === slug), [slug]);

  if (!roadmap) {
    return <Navigate to="/paths" replace />;
  }

  const sections = useMemo(() => {
    return buildCurriculumSections(roadmap.nodes, roadmap.id);
  }, [roadmap]);

  // Determine badge type
  const getBadgeType = (cat: string, id: string) => {
    if (id.includes('system-admin')) return 'system-administrator';
    if (id.includes('developer')) return 'developer';
    if (cat.includes('Intelligence') || id.includes('ai')) return 'ai';
    if (id.includes('platform-owner')) return 'platform';
    if (cat.includes('Bridging') || id.includes('bridging')) return 'bridging';
    return 'implementer';
  };

  const badgeType = getBadgeType(roadmap.category, roadmap.id);

  const breadcrumbSchema = useMemo(() => createBreadcrumbSchema([
    { name: 'Home', url: 'https://www.nowscripts.in/' },
    { name: 'Learning Paths', url: 'https://www.nowscripts.in/paths' },
    { name: roadmap.title, url: `https://www.nowscripts.in/paths/${roadmap.slug}` },
  ]), [roadmap]);

  const courseSchema = useMemo(() => createCourseSchema({
    name: `${roadmap.title} Learning Path`,
    description: roadmap.description,
    url: `https://www.nowscripts.in/paths/${roadmap.slug}`,
    educationalLevel: roadmap.category || 'All Levels',
  }), [roadmap]);

  // Compute related learning paths based on category and domain
  const relatedRoadmaps = useMemo(() => {
    const sameCategory = roadmaps.filter(r => r.id !== roadmap.id && r.category === roadmap.category);
    const foundation = roadmaps.find(r => r.id === 'system-administrator');
    const others = roadmaps.filter(r => r.id !== roadmap.id && r.category !== roadmap.category);

    const pool = [
      ...sameCategory,
      ...(foundation && roadmap.id !== 'system-administrator' ? [foundation] : []),
      ...others
    ];

    const result: typeof roadmaps = [];
    for (const item of pool) {
      if (!result.some(r => r.id === item.id)) {
        result.push(item);
      }
      if (result.length === 3) break;
    }
    return result;
  }, [roadmap]);

  // Contextual interview prep link
  const relatedInterview = useMemo(() => {
    const s = `${roadmap.slug} ${roadmap.title}`.toLowerCase();
    if (s.includes('admin') || s.includes('csa') || s.includes('platform-owner')) {
      return { title: 'ServiceNow CSA Interview Questions', url: '/interview-prep/csa', desc: '100+ Administration & Configuration scenario questions with verified answers.' };
    }
    if (s.includes('develop') || s.includes('cad') || s.includes('script') || s.includes('api')) {
      return { title: 'ServiceNow CAD Developer Questions', url: '/interview-prep/cad', desc: 'Real-world scripting, Business Rules, Script Includes & Glide API questions.' };
    }
    if (s.includes('itsm') || s.includes('service-management') || s.includes('incident') || s.includes('change')) {
      return { title: 'ITSM Implementation Interview Questions', url: '/interview-prep/itsm', desc: 'Incident, Change, Problem & Service Catalog workflow scenarios.' };
    }
    return { title: 'Technical Interview Preparation', url: '/interview-prep', desc: '250+ scenario-based ServiceNow interview questions and architecture explanations.' };
  }, [roadmap]);

  return (
    <div className="bg-gray-50 dark:bg-[#090909] min-h-screen font-sans text-gray-600 dark:text-[#D4D4D4] pb-32 pt-20 transition-colors duration-200">
      <SEO
        title={`${roadmap.title} Roadmap & Learning Path | NowScripts`}
        description={roadmap.description}
        canonicalUrl={`https://www.nowscripts.in/paths/${roadmap.slug}`}
        type="article"
        schema={[breadcrumbSchema, courseSchema]}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6">

        {/* ── Breadcrumbs & Back Navigation ── */}
        <div className="flex items-center justify-between mb-8 text-sm">
          <Link
            to="/paths"
            className="inline-flex items-center gap-1.5 text-gray-500 dark:text-[#A3A3A3] hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> All Paths
          </Link>

          <nav className="hidden sm:flex items-center gap-1.5 text-xs text-gray-500 dark:text-[#A3A3A3]">
            <Link to="/" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors">Home</Link>
            <span>/</span>
            <Link to="/paths" className="hover:text-gray-900 dark:hover:text-[#F5F5F5] transition-colors">Paths</Link>
            <span>/</span>
            <span className="text-gray-800 dark:text-[#F5F5F5] font-medium truncate max-w-[200px]">{roadmap.title}</span>
          </nav>
        </div>

        {/* ── Course Header Area (Matching The Odin Project Course Page) ── */}
        <div className="flex flex-col items-center mb-8">
          <div className="shadow-sm rounded-full flex w-24 h-24 sm:w-28 sm:h-28 bg-white dark:bg-[#171717] border border-gray-200 dark:border-[#303030] items-center justify-center p-2 mb-4">
            <OdinBadge type={badgeType} size={92} />
          </div>

          <h1 className="text-center text-3xl sm:text-4xl font-medium text-gray-800 dark:text-[#F5F5F5] tracking-tight">
            {roadmap.title} Course
          </h1>
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-700 dark:text-orange-400 mt-2">
            {roadmap.category} • {roadmap.moduleCount} Courses
          </p>
        </div>

        {/* ── Overview Section ── */}
        <div className="mb-8">
          <h2 className="text-lg font-medium text-gray-800 dark:text-[#F5F5F5] mb-2">Overview</h2>
          <p className="text-gray-600 dark:text-[#A3A3A3] leading-relaxed text-[15px]">
            {roadmap.description} This path follows the official ServiceNow University 2026 course structure, designed to take you from initial platform requirements to full production implementation and certified accreditation.
          </p>
        </div>

        {/* ── Course Curriculum Section ── */}
        <div className="border-b border-gray-200 dark:border-[#303030] pb-3 mb-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-[#A3A3A3]">
            Course Curriculum
          </span>
        </div>

        {/* ── ODIN PROJECT SECTION CARDS & LESSON LISTS ── */}
        <div className="space-y-8">
          {sections.map((section, sIndex) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: sIndex * 0.05 }}
              className="bg-white dark:bg-[#121212] shadow-sm rounded-lg border border-gray-200 dark:border-[#303030] overflow-hidden"
            >
              {/* Section Header */}
              <div className="px-6 py-4 border-b border-gray-100 dark:border-[#262626] flex items-center justify-between bg-white dark:bg-[#121212]">
                <h3 className="text-lg font-medium text-gray-800 dark:text-[#F5F5F5]">
                  {section.title}
                </h3>
                <span className="text-xs font-medium text-gray-500 dark:text-[#A3A3A3]">
                  {section.items.length} {section.items.length === 1 ? 'Course' : 'Courses'}
                </span>
              </div>

              {/* Lesson List */}
              <div className="p-3 sm:p-4 space-y-1">
                {section.items.map((node) => {
                  const badge = getNodeBadge(node);
                  const lessonSlug = node.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                  const targetUrl = `/paths/${roadmap.slug}/lessons/${lessonSlug}`;

                  return (
                    <Link
                      key={node.id}
                      to={targetUrl}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1c1c1c] transition-colors group cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 grow min-w-0 pr-3">
                        <div className="flex-shrink-0">
                          {badge.icon}
                        </div>
                        <span className="text-[15px] font-medium text-gray-800 dark:text-[#E5E5E5] group-hover:text-black dark:group-hover:text-white transition-colors truncate">
                          {node.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full border font-medium whitespace-nowrap flex-shrink-0 ${badge.tagClass}`}
                        >
                          {badge.label}
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          ))}

          {/* Additional Recommended Courses Section Card */}
          {roadmap.additionalCourses.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: sections.length * 0.05 }}
              className="bg-white dark:bg-[#121212] shadow-sm rounded-lg border border-gray-200 dark:border-[#303030] overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 dark:border-[#262626] flex items-center justify-between bg-white dark:bg-[#121212]">
                <h3 className="text-lg font-medium text-gray-800 dark:text-[#F5F5F5]">
                  Additional Recommended Courses
                </h3>
                <span className="text-xs font-medium text-gray-500 dark:text-[#A3A3A3]">
                  {roadmap.additionalCourses.length} Electives
                </span>
              </div>

              <div className="p-3 sm:p-4 space-y-1">
                {roadmap.additionalCourses.map((course, idx) => {
                  const targetSlug = ADDITIONAL_COURSE_SLUG_MAP[course];
                  const itemContent = (
                    <div className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1c1c1c] transition-colors group">
                      <div className="flex items-center gap-3.5 grow min-w-0 pr-3">
                        <BookOpen className="w-4 h-4 text-gray-400 group-hover:text-blue-600 dark:text-gray-500 dark:group-hover:text-blue-400 flex-shrink-0" />
                        <span className="text-[15px] font-medium text-gray-800 dark:text-[#E5E5E5] group-hover:text-blue-600 dark:group-hover:text-white transition-colors truncate">
                          {course}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-xs px-2.5 py-0.5 rounded-full border border-gray-200 dark:border-[#303030] bg-gray-50 dark:bg-[#1c1c1c] text-gray-600 dark:text-[#A3A3A3] font-medium whitespace-nowrap">
                          Recommended
                        </span>
                        {targetSlug && (
                          <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-transform" />
                        )}
                      </div>
                    </div>
                  );

                  return targetSlug ? (
                    <Link
                      key={idx}
                      to={`/paths/${roadmap.slug}/lessons/${targetSlug}`}
                      className="block focus:outline-none"
                    >
                      {itemContent}
                    </Link>
                  ) : (
                    <div key={idx}>{itemContent}</div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>

        {/* ── Official ServiceNow University Legend & Pricing Banner ── */}
        <div className="mt-12 bg-white dark:bg-[#121212] border border-gray-200 dark:border-[#303030] rounded-lg p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0" />
            <h4 className="text-sm font-semibold text-gray-800 dark:text-[#F5F5F5]">
              ServiceNow University Legend (© 2026)
            </h4>
          </div>
          <p className="text-xs text-gray-500 dark:text-[#A3A3A3] leading-relaxed mb-4">
            Legend: O = No-charge on-demand · 2D = 1,900 LC, 2-day ILT · 3D = 2,700 LC, 3-day ILT · LC = Learning Credit · ILT = Instructor-led Training · Cert = certification · Micro = micro-certification · Accred = accreditation · Delta = ongoing delta testing. Pricing effective Feb 4, 2025.
          </p>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 font-medium">
              O: On-Demand (Free)
            </span>
            <span className="px-2.5 py-1 rounded bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800/60 font-medium">
              2D/3D: Instructor-Led Training
            </span>
            <span className="px-2.5 py-1 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 font-medium">
              Cert: Mainline Certification
            </span>
            <span className="px-2.5 py-1 rounded bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60 font-medium">
              Accred: Delivery Accreditation
            </span>
          </div>
        </div>

        {/* ── Related Learning Paths & Next Steps ── */}
        <section className="mt-14" aria-labelledby="related-paths-heading">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 id="related-paths-heading" className="text-xl font-bold text-gray-900 dark:text-[#F5F5F5] tracking-tight">
                Related Learning Paths
              </h2>
              <p className="text-xs text-gray-500 dark:text-[#A3A3A3] mt-1">
                Continue your ServiceNow career journey with interconnected curriculum tracks.
              </p>
            </div>
            <Link
              to="/paths"
              className="text-xs font-semibold text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white inline-flex items-center gap-1 transition-colors"
            >
              <span>View all 44 paths</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedRoadmaps.map((rel) => (
              <Link
                key={rel.id}
                to={`/paths/${rel.slug}`}
                className="bg-white dark:bg-[#121212] border border-gray-200 dark:border-[#303030] rounded-lg p-5 shadow-sm hover:border-gray-400 dark:hover:border-gray-600 transition-all group flex flex-col justify-between"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800/50 inline-block mb-3">
                    {rel.categoryTag || 'SPECIALIZATION'}
                  </span>
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-1">
                    {rel.title}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-[#A3A3A3] mt-2 line-clamp-2 leading-relaxed">
                    {rel.description}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-gray-100 dark:border-[#262626] flex items-center justify-between text-xs text-gray-500 dark:text-[#888888]">
                  <span>{rel.moduleCount} Courses</span>
                  <span className="font-semibold text-gray-700 dark:text-gray-300 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                    Explore Path <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Cross-Platform Technical Resources ── */}
        <section className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6" aria-label="Complementary learning resources">
          <Link
            to="/learn"
            className="p-5 rounded-lg border border-gray-200 dark:border-[#303030] bg-white dark:bg-[#121212] shadow-sm hover:border-sky-400 dark:hover:border-sky-600 transition-colors group flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 flex items-center justify-center mb-3">
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                Hands-on Documentation
              </h3>
              <p className="text-xs text-gray-500 dark:text-[#A3A3A3] mt-1.5 leading-relaxed">
                Explore 1,300+ technical lessons, Glide APIs, Business Rules, and live platform labs.
              </p>
            </div>
            <span className="mt-4 text-xs font-semibold text-sky-600 dark:text-sky-400 inline-flex items-center gap-1">
              Browse Lessons <ArrowRight className="w-3 h-3" />
            </span>
          </Link>

          <Link
            to={relatedInterview.url}
            className="p-5 rounded-lg border border-gray-200 dark:border-[#303030] bg-white dark:bg-[#121212] shadow-sm hover:border-amber-400 dark:hover:border-amber-600 transition-colors group flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 flex items-center justify-center mb-3">
                <HelpCircle className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                {relatedInterview.title}
              </h3>
              <p className="text-xs text-gray-500 dark:text-[#A3A3A3] mt-1.5 leading-relaxed">
                {relatedInterview.desc}
              </p>
            </div>
            <span className="mt-4 text-xs font-semibold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
              Practice Questions <ArrowRight className="w-3 h-3" />
            </span>
          </Link>

          <Link
            to="/certifications"
            className="p-5 rounded-lg border border-gray-200 dark:border-[#303030] bg-white dark:bg-[#121212] shadow-sm hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors group flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mb-3">
                <GraduationCap className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Certification Center
              </h3>
              <p className="text-xs text-gray-500 dark:text-[#A3A3A3] mt-1.5 leading-relaxed">
                Track your blueprint readiness for official CSA, CAD, and CIS mainline certifications.
              </p>
            </div>
            <span className="mt-4 text-xs font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
              Check Blueprint <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        </section>

      </div>
    </div>
  );
}
