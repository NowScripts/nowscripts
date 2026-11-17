import { useState, useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Home,
  Award,
  Wrench,
  CheckCircle2,
  GitBranch,
  Layers,
  Sparkles,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { roadmaps } from '../data/roadmapsData';
import { RoadmapFlowChart, RoadmapLegend } from '../components/roadmap/RoadmapFlowChart';
import { OdinBadge } from '../components/roadmap/OdinBadge';
import { SEO } from '../components/SEO';
import type { RoadmapNode } from '../types/roadmap';

// ─── Lesson type badge styling ────────────────────────────────────────────────
function getNodeBadge(node: RoadmapNode) {
  if (node.type === 'certification') {
    return {
      label: 'Certification Milestone',
      icon: <Award className="w-4 h-4 text-amber-600" />,
      tagClass: 'bg-amber-50 text-amber-800 border-amber-200',
    };
  }
  if (node.type === 'paid') {
    return {
      label: node.duration ? `${node.duration} ILT` : 'Instructor-Led (ILT)',
      icon: <Layers className="w-4 h-4 text-sky-600" />,
      tagClass: 'bg-sky-50 text-sky-800 border-sky-200',
    };
  }
  if (node.type === 'accreditation') {
    return {
      label: 'Accreditation',
      icon: <CheckCircle2 className="w-4 h-4 text-teal-600" />,
      tagClass: 'bg-teal-50 text-teal-800 border-teal-200',
    };
  }
  if (node.type === 'delta') {
    return {
      label: 'Delta / Ongoing',
      icon: <Sparkles className="w-4 h-4 text-indigo-600" />,
      tagClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    };
  }
  return {
    label: 'On-Demand (O)',
    icon: <BookOpen className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />,
    tagClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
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
  const [viewMode, setViewMode] = useState<'curriculum' | 'flowchart'>('curriculum');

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

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-600 pb-32 pt-20">
      <SEO
        title={`${roadmap.title} | ServiceNow Learning Path`}
        description={roadmap.description}
        canonicalUrl={`https://www.nowscripts.in/paths/${roadmap.slug}`}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6">

        {/* ── Breadcrumbs & Back Navigation ── */}
        <div className="flex items-center justify-between mb-8 text-sm">
          <Link
            to="/paths"
            className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-900 transition-colors font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> All Paths
          </Link>

          <nav className="hidden sm:flex items-center gap-1.5 text-xs text-gray-500">
            <Link to="/" className="hover:text-gray-900">Home</Link>
            <span>/</span>
            <Link to="/paths" className="hover:text-gray-900">Paths</Link>
            <span>/</span>
            <span className="text-gray-800 font-medium truncate max-w-[200px]">{roadmap.title}</span>
          </nav>
        </div>

        {/* ── Course Header Area (Matching The Odin Project Course Page) ── */}
        <div className="flex flex-col items-center mb-8">
          <div className="shadow-sm rounded-full flex w-24 h-24 sm:w-28 sm:h-28 bg-white border border-gray-200 items-center justify-center p-2 mb-4">
            <OdinBadge type={badgeType} size={92} />
          </div>

          <h1 className="text-center text-3xl sm:text-4xl font-medium text-gray-800 tracking-tight">
            {roadmap.title} Course
          </h1>
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-700 mt-2">
            {roadmap.category} • {roadmap.moduleCount} Courses
          </p>
        </div>

        {/* ── Overview Section ── */}
        <div className="mb-8">
          <h2 className="text-lg font-medium text-gray-800 mb-2">Overview</h2>
          <p className="text-gray-600 leading-relaxed text-[15px]">
            {roadmap.description} This path follows the official ServiceNow University 2026 course structure, designed to take you from initial platform requirements to full production implementation and certified accreditation.
          </p>
        </div>

        {/* ── View Mode Switcher (Curriculum vs Flowchart) ── */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Course Curriculum
          </span>

          <div className="flex items-center gap-1 bg-gray-200/60 p-1 rounded-lg text-xs font-medium">
            <button
              onClick={() => setViewMode('curriculum')}
              className={`px-3 py-1.5 rounded-md transition-all ${
                viewMode === 'curriculum'
                  ? 'bg-white text-gray-900 shadow-xs font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Curriculum Outline
            </button>
            <button
              onClick={() => setViewMode('flowchart')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 ${
                viewMode === 'flowchart'
                  ? 'bg-white text-gray-900 shadow-xs font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" /> Interactive Flowchart
            </button>
          </div>
        </div>

        {/* ── VIEW 1: ODIN PROJECT SECTION CARDS & LESSON LISTS ── */}
        {viewMode === 'curriculum' && (
          <div className="space-y-8">
            {sections.map((section, sIndex) => (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: sIndex * 0.05 }}
                className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden"
              >
                {/* Section Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
                  <h3 className="text-lg font-medium text-gray-800">
                    {section.title}
                  </h3>
                  <span className="text-xs font-medium text-gray-500">
                    {section.items.length} {section.items.length === 1 ? 'Course' : 'Courses'}
                  </span>
                </div>

                {/* Lesson List */}
                <div className="p-3 sm:p-4 space-y-1">
                  {section.items.map((node) => {
                    const badge = getNodeBadge(node);
                    const lessonSlug = node.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                    const targetUrl = roadmap.slug === 'now-assist-ai-agent' && node.id === 'n1'
                      ? `/paths/${roadmap.slug}/lessons/how-this-course-will-work`
                      : `/paths/${roadmap.slug}/lessons/${lessonSlug}`;

                    return (
                      <Link
                        key={node.id}
                        to={targetUrl}
                        className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors group cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5 grow min-w-0 pr-3">
                          <div className="flex-shrink-0">
                            {badge.icon}
                          </div>
                          <span className="text-[15px] font-medium text-gray-800 group-hover:text-teal-800 transition-colors truncate">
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
                className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
                  <h3 className="text-lg font-medium text-gray-800">
                    Additional Recommended Courses
                  </h3>
                  <span className="text-xs font-medium text-gray-500">
                    {roadmap.additionalCourses.length} Electives
                  </span>
                </div>

                <div className="p-3 sm:p-4 space-y-1">
                  {roadmap.additionalCourses.map((course, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex items-center gap-3.5 grow min-w-0 pr-3">
                        <BookOpen className="w-4 h-4 text-gray-400 group-hover:text-gray-600 flex-shrink-0" />
                        <span className="text-[15px] font-medium text-gray-800 group-hover:text-teal-800 transition-colors truncate">
                          {course}
                        </span>
                      </div>
                      <span className="text-xs px-2.5 py-0.5 rounded-full border border-gray-200 bg-gray-50 text-gray-600 font-medium whitespace-nowrap flex-shrink-0">
                        Recommended
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* ── VIEW 2: INTERACTIVE FLOWCHART VIEW ── */}
        {viewMode === 'flowchart' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Flowchart Legend */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-3">
                Flowchart Legend
              </p>
              <RoadmapLegend />
            </div>

            {/* Flowchart Graph */}
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm overflow-hidden">
              <RoadmapFlowChart nodes={roadmap.nodes} />
            </div>
          </motion.div>
        )}

        {/* ── Official ServiceNow University Legend & Pricing Banner ── */}
        <div className="mt-12 bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <h4 className="text-sm font-semibold text-gray-800">
              ServiceNow University Legend (© 2026)
            </h4>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed mb-4">
            Legend: O = No-charge on-demand · 2D = 1,900 LC, 2-day ILT · 3D = 2,700 LC, 3-day ILT · LC = Learning Credit · ILT = Instructor-led Training · Cert = certification · Micro = micro-certification · Accred = accreditation · Delta = ongoing delta testing. Pricing effective Feb 4, 2025.
          </p>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
              O: On-Demand (Free)
            </span>
            <span className="px-2.5 py-1 rounded bg-sky-50 text-sky-800 border border-sky-200 font-medium">
              2D/3D: Instructor-Led Training
            </span>
            <span className="px-2.5 py-1 rounded bg-amber-50 text-amber-800 border border-amber-200 font-medium">
              Cert: Mainline Certification
            </span>
            <span className="px-2.5 py-1 rounded bg-teal-50 text-teal-800 border border-teal-200 font-medium">
              Accred: Delivery Accreditation
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
