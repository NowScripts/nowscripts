import { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronDown, ChevronUp, BookOpen, Home } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { roadmaps } from '../data/roadmapsData';
import { RoadmapFlowChart, RoadmapLegend } from '../components/roadmap/RoadmapFlowChart';
import { SEO } from '../components/SEO';
import type { CategoryType } from '../types/roadmap';

// ─── Category accent colour maps ──────────────────────────────────────────────
const CATEGORY_COLORS: Record<CategoryType, {
  pill: string; pillText: string; bg: string; text: string; border: string;
}> = {
  'Core Role-Based': {
    pill: 'bg-blue-100', pillText: 'text-blue-700',
    bg: 'from-blue-600 to-indigo-800', text: 'text-blue-600', border: 'border-blue-200',
  },
  'Artificial Intelligence': {
    pill: 'bg-violet-100', pillText: 'text-violet-700',
    bg: 'from-violet-600 to-purple-800', text: 'text-violet-600', border: 'border-violet-200',
  },
  'Implementer Paths': {
    pill: 'bg-emerald-100', pillText: 'text-emerald-700',
    bg: 'from-emerald-600 to-teal-700', text: 'text-emerald-600', border: 'border-emerald-200',
  },
  'Bridging the Gap': {
    pill: 'bg-orange-100', pillText: 'text-orange-700',
    bg: 'from-orange-500 to-amber-600', text: 'text-orange-600', border: 'border-orange-200',
  },
};

// ─── Lucide icon helper ────────────────────────────────────────────────────────
function getIcon(name: string, className = 'w-5 h-5') {
  // @ts-ignore
  const Icon = LucideIcons[name];
  return Icon ? <Icon className={className} /> : <BookOpen className={className} />;
}

// ─── Collapsible additional courses section ────────────────────────────────────
function AdditionalCourses({ courses, accentText, accentBorder }: {
  courses: string[];
  accentText: string;
  accentBorder: string;
}) {
  const [open, setOpen] = useState(false);
  if (!courses.length) return null;

  return (
    <div className={`border ${accentBorder} rounded-2xl overflow-hidden bg-white shadow-sm`}>
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors"
      >
        <div>
          <p className={`font-bold text-sm ${accentText}`}>Additional Recommended Courses</p>
          <p className="text-xs text-gray-400 mt-0.5">{courses.length} supplementary courses</p>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <ul className="px-5 pb-5 space-y-2">
              {courses.map((course, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-gray-600">
                  <span className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-gray-300" />
                  {course}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Breadcrumb ───────────────────────────────────────────────────────────────
function RoadmapBreadcrumb({ category, title }: { category: string; title: string }) {
  return (
    <nav className="flex items-center gap-1.5 text-[13px] text-gray-500 mb-6 flex-wrap font-medium">
      <Link to="/" className="hover:text-white transition-colors inline-flex items-center gap-1.5">
        <Home className="w-3.5 h-3.5" /> Home
      </Link>
      <span className="text-gray-700">/</span>
      <Link to="/roadmaps" className="hover:text-white transition-colors">Roadmaps</Link>
      <span className="text-gray-700">/</span>
      <span className="text-gray-300">{category}</span>
      <span className="text-gray-700">/</span>
      <span className="text-white font-semibold line-clamp-1">{title}</span>
    </nav>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function RoadmapViewer() {
  const { slug } = useParams<{ slug: string }>();
  const roadmap = roadmaps.find(r => r.slug === slug);

  if (!roadmap) {
    return <Navigate to="/roadmaps" replace />;
  }

  const colors = CATEGORY_COLORS[roadmap.category] ?? CATEGORY_COLORS['Implementer Paths'];

  return (
    <div className="bg-[#1e1e1e] min-h-screen font-sans pb-32 pt-24 border-t border-gray-800">
      <SEO
        title={`${roadmap.title} — ServiceNow Learning Roadmap`}
        description={roadmap.description}
        canonicalUrl={`https://www.nowscripts.in/roadmaps/${roadmap.slug}`}
      />

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Back link ── */}
        <Link
          to="/roadmaps"
          className="inline-flex items-center gap-2 text-[13px] font-bold text-gray-400 hover:text-white transition-colors mb-4 uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Roadmaps
        </Link>

        {/* ── Breadcrumb ── */}
        <RoadmapBreadcrumb category={roadmap.category} title={roadmap.title} />

        {/* ── Hero banner ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className={`w-full rounded-2xl bg-gradient-to-br ${colors.bg} p-8 md:p-12 mb-10 relative overflow-hidden shadow-2xl border border-white/10`}
        >
          {/* Decorative blob */}
          <div className="absolute right-0 bottom-0 w-96 h-96 bg-white/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-start gap-8">
            {/* Icon */}
            <div className="flex-shrink-0 w-20 h-20 bg-black/20 border border-white/20 rounded-2xl backdrop-blur-md flex items-center justify-center text-white shadow-xl">
              {getIcon(roadmap.iconName, 'w-10 h-10')}
            </div>

            <div className="flex-1 mt-1">
              {/* Category pill */}
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-widest uppercase bg-black/30 text-white mb-3 backdrop-blur-sm border border-white/10`}>
                {roadmap.category}
              </span>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-4 tracking-tight">
                {roadmap.title}
              </h1>
              <p className="text-white/80 text-[15px] md:text-base leading-relaxed max-w-3xl mb-6">
                {roadmap.description}
              </p>

              {/* Stats row */}
              <div className="flex flex-wrap gap-3 text-[13px] font-bold">
                <span className="bg-black/30 backdrop-blur-sm border border-white/15 text-white px-4 py-2 rounded-lg shadow-sm">
                  {roadmap.moduleCount} courses
                </span>
                {roadmap.additionalCourses.length > 0 && (
                  <span className="bg-black/30 backdrop-blur-sm border border-white/15 text-white px-4 py-2 rounded-lg shadow-sm">
                    +{roadmap.additionalCourses.length} recommended
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Legend ── */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-[#242424] border border-gray-800 rounded-2xl px-6 py-4 mb-8 shadow-sm"
        >
          <p className="text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-3">Legend</p>
          <RoadmapLegend />
        </motion.div>

        {/* ── React Flow chart ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="mb-10"
        >
          <h2 className="text-[15px] font-bold text-gray-300 mb-4 uppercase tracking-wider flex items-center gap-2">
            <div className="w-1.5 h-6 bg-blue-500 rounded-full"></div>
            Learning Path Flowchart
          </h2>
          <RoadmapFlowChart nodes={roadmap.nodes} />
        </motion.div>

        {/* ── Additional courses (collapsible) ── */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <AdditionalCourses
            courses={roadmap.additionalCourses}
            accentText={colors.text}
            accentBorder={colors.border}
          />
        </motion.div>

      </div>
    </div>
  );
}
