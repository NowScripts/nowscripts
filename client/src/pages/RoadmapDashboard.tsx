import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { SEO } from '../components/SEO';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { RoadmapCard } from '../components/roadmap/RoadmapCard';
import FloatingAIBotButton from '../components/FloatingAIBotButton';
import { roadmaps, CATEGORY_ORDER } from '../data/roadmapsData';
import type { CategoryType } from '../types/roadmap';

// ─── Category header accent colours ──────────────────────────────────────────
const CATEGORY_ACCENT: Record<CategoryType, string> = {
  'Core Role-Based': 'text-blue-700',
  'Artificial Intelligence': 'text-violet-700',
  'Implementer Paths': 'text-emerald-700',
  'Bridging the Gap': 'text-orange-600',
};

const CATEGORY_DIVIDER: Record<CategoryType, string> = {
  'Core Role-Based': 'bg-blue-200',
  'Artificial Intelligence': 'bg-violet-200',
  'Implementer Paths': 'bg-emerald-200',
  'Bridging the Gap': 'bg-orange-200',
};

const CATEGORY_COUNT_BADGE: Record<CategoryType, string> = {
  'Core Role-Based': 'bg-blue-100 text-blue-600',
  'Artificial Intelligence': 'bg-violet-100 text-violet-600',
  'Implementer Paths': 'bg-emerald-100 text-emerald-600',
  'Bridging the Gap': 'bg-orange-100 text-orange-600',
};

// ─── JSON-LD schemas ──────────────────────────────────────────────────────────
const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.nowscripts.in/' },
    { '@type': 'ListItem', position: 2, name: 'Roadmaps', item: 'https://www.nowscripts.in/roadmaps' },
  ],
};

export default function RoadmapDashboard() {
  const [query, setQuery] = useState('');

  // Client-side filter
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return roadmaps;
    return roadmaps.filter(
      r =>
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q),
    );
  }, [query]);

  // Group filtered results by category (preserving order)
  const grouped = useMemo(() => {
    const map = new Map<CategoryType, typeof roadmaps>();
    CATEGORY_ORDER.forEach(cat => map.set(cat, []));
    filtered.forEach(r => map.get(r.category)?.push(r));
    return map;
  }, [filtered]);

  const courseSchemas = roadmaps.map(r => ({
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: r.title,
    description: r.description,
    provider: {
      '@type': 'Organization',
      name: 'NowScripts',
      sameAs: 'https://www.nowscripts.in/',
    },
  }));

  const totalShown = filtered.length;
  const hasResults = totalShown > 0;

  return (
    <div className="bg-[#fcfcfc] min-h-screen font-sans selection:bg-blue-500/20 selection:text-blue-600 pb-32 pt-24">
      <SEO
        title="ServiceNow Learning Roadmaps"
        description="Structured ServiceNow learning roadmaps to guide you from beginner to expert. Follow step-by-step curriculum for CSA, CAD, ITSM, CSM, and 38 more paths."
        canonicalUrl="https://www.nowscripts.in/roadmaps"
        schema={[breadcrumbSchema, ...courseSchemas]}
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Page header ── */}
        <Breadcrumbs />
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-4 mb-8"
        >
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mb-1">
            ServiceNow Learning Roadmaps
          </h1>
          <p className="text-sm text-gray-500 max-w-xl">
            {roadmaps.length} officially curated paths — from platform fundamentals to advanced
            implementation certifications.
          </p>
        </motion.div>

        {/* ── Search bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="relative max-w-md mb-10"
        >
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search paths (e.g. ITSM, GRC, Analytics…)"
            className="w-full pl-10 pr-10 py-2.5 text-sm border border-gray-200 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 transition-all placeholder:text-gray-400"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </motion.div>

        {/* ── No results ── */}
        {!hasResults && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-gray-700 font-semibold text-lg">No roadmaps match "{query}"</p>
            <p className="text-gray-400 text-sm mt-1">Try a different keyword or clear the search.</p>
            <button
              onClick={() => setQuery('')}
              className="mt-4 px-5 py-2 text-sm font-semibold rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              Clear
            </button>
          </motion.div>
        )}

        {/* ── Category sections ── */}
        {hasResults && (
          <div className="space-y-14">
            {CATEGORY_ORDER.map(category => {
              const paths = grouped.get(category) ?? [];
              if (paths.length === 0) return null;

              const accentText = CATEGORY_ACCENT[category];
              const dividerColor = CATEGORY_DIVIDER[category];
              const countBadge = CATEGORY_COUNT_BADGE[category];

              return (
                <motion.section
                  key={category}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  {/* Section header */}
                  <div className="flex items-center gap-3 mb-5">
                    <h2 className={`text-base font-extrabold tracking-tight ${accentText}`}>
                      {category}
                    </h2>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${countBadge}`}>
                      {paths.length}
                    </span>
                    <div className={`flex-1 h-px ${dividerColor} opacity-60`} />
                  </div>

                  {/* Card grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {paths.map((roadmap, i) => (
                      <RoadmapCard key={roadmap.id} roadmap={roadmap} index={i} />
                    ))}
                  </div>
                </motion.section>
              );
            })}
          </div>
        )}

        {/* ── Footer count ── */}
        {hasResults && query && (
          <p className="text-xs text-gray-400 text-center mt-12">
            Showing {totalShown} of {roadmaps.length} roadmaps
          </p>
        )}
      </div>

      <FloatingAIBotButton />
    </div>
  );
}
