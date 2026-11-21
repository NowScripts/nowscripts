import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, X, Award, Sparkles, Layers } from 'lucide-react';
import { SEO } from '../components/SEO';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { RoadmapCard } from '../components/roadmap/RoadmapCard';
import { OdinBadge } from '../components/roadmap/OdinBadge';
import FloatingAIBotButton from '../components/FloatingAIBotButton';
import { roadmaps } from '../data/roadmapsData';
import { createBreadcrumbSchema } from '../utils/schemaHelper';

const breadcrumbSchema = createBreadcrumbSchema([
  { name: 'Home', url: 'https://www.nowscripts.in/' },
  { name: 'Learning Paths', url: 'https://www.nowscripts.in/paths' },
]);

const itemListSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  'name': 'ServiceNow Learning Paths & Roadmaps',
  'description': 'Role-based ServiceNow learning roadmaps covering CSA, CAD, CIS, ITOM, and Now Assist AI.',
  'itemListElement': roadmaps.map((r, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': r.title,
    'url': `https://www.nowscripts.in/paths/${r.slug}`
  }))
};

const CATEGORIES = [
  { id: 'all', label: 'All Paths' },
  { id: 'Developer', label: 'Developer Tracks' },
  { id: 'Artificial Intelligence', label: 'AI Training' },
  { id: 'Implementer Paths', label: 'Implementer Specializations' },
  { id: 'Process and Platform Owner', label: 'Platform Owner' },
  { id: 'Bridging the Gap', label: 'Bridging the Gap' },
] as const;

export default function RoadmapDashboard() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  // Universal Foundation Path (System Administrator)
  const foundationPath = useMemo(() => {
    return roadmaps.find(r => r.id === 'system-administrator') || roadmaps[0];
  }, []);

  // Filtered specialization paths
  const filteredSpecializations = useMemo(() => {
    const q = query.trim().toLowerCase();
    
    return roadmaps.filter(r => {
      // Don't show foundation in the lower grid unless searching specifically
      if (!q && r.id === foundationPath.id) return false;

      // Category filter
      if (activeCategory !== 'all') {
        if (activeCategory === 'Developer') {
          if (!r.title.toLowerCase().includes('developer')) return false;
        } else if (activeCategory === 'Process and Platform Owner') {
          if (!r.title.toLowerCase().includes('process and platform owner')) return false;
        } else if (r.category !== activeCategory) {
          return false;
        }
      }

      // Search query filter
      if (q) {
        return (
          r.title.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.additionalCourses.some(c => c.toLowerCase().includes(q))
        );
      }

      return true;
    });
  }, [query, activeCategory, foundationPath]);

  // Check if query matches foundation
  const matchesFoundation = useMemo(() => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      foundationPath.title.toLowerCase().includes(q) ||
      foundationPath.description.toLowerCase().includes(q) ||
      'foundations system administrator csa'.includes(q)
    );
  }, [query, foundationPath]);

  return (
    <div className="bg-gray-50 dark:bg-[#090909] min-h-screen font-sans selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950 pb-32 pt-20 transition-colors duration-200">
      <SEO
        title="ServiceNow Learning Paths & Career Roadmaps | NowScripts"
        description="Explore 40+ structured ServiceNow learning paths modeled on official enterprise specializations. Step-by-step curriculum for CSA, CAD, Now Assist AI, ITSM, and ITOM."
        canonicalUrl="https://www.nowscripts.in/paths"
        schema={[breadcrumbSchema, itemListSchema]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Breadcrumb Navigation ── */}
        <div className="mb-4 text-gray-500 dark:text-[#A3A3A3]">
          <Breadcrumbs />
        </div>

        {/* ── Page Heading ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-6 mb-12 text-center"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-medium text-gray-800 dark:text-[#F5F5F5] tracking-tight">
            All Paths
          </h1>
        </motion.div>

        {/* ── Foundations Hero Card (Monochrome Odin Style) ── */}
        {matchesFoundation && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full bg-white dark:bg-[#171717] shadow-sm rounded-lg border border-gray-200 dark:border-[#303030] overflow-hidden hover:shadow-md hover:border-gray-400 dark:hover:border-[#737373] transition-all"
          >
            {/* Top Row: Circular Badge, Title, and Explore Button */}
            <div className="p-8 pb-6 border-b border-gray-200 dark:border-[#303030] flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                <OdinBadge type="foundations" size={96} />
                <div>
                  <h2 className="text-2xl sm:text-3xl font-medium text-gray-800 dark:text-[#F5F5F5]">
                    <Link to={`/paths/${foundationPath.slug}`} className="hover:underline">
                      Foundations
                    </Link>
                  </h2>
                  <p className="text-xs font-semibold text-gray-500 dark:text-[#A3A3A3] uppercase tracking-wider mt-1">
                    {foundationPath.title} • {foundationPath.moduleCount} Core Courses
                  </p>
                </div>
              </div>

              <Link
                to={`/paths/${foundationPath.slug}`}
                className="w-full sm:w-auto inline-flex items-center justify-center px-10 sm:px-12 py-3 rounded text-sm font-semibold bg-[#2b3544] hover:bg-[#1f2937] dark:bg-[#F5F5F5] dark:hover:bg-[#E5E5E5] text-white dark:text-[#090909] transition-colors flex-shrink-0 shadow-sm"
              >
                Explore
              </Link>
            </div>

            {/* Bottom Row: Foundations Description */}
            <div className="p-8">
              <p className="text-gray-600 dark:text-[#A3A3A3] text-[15px] sm:text-base leading-relaxed">
                This is where it all begins! A comprehensive hands-on introduction to platform fundamentals, administration, and essential tools you'll need to master ServiceNow. You'll learn what ServiceNow professionals actually do, core workflows, automated testing, and the critical knowledge required for the Certified System Administrator (CSA) credential — the bedrock requirement for all subsequent tracks.
              </p>
            </div>
          </motion.div>
        )}

        {/* ── Structural Visual Section Divider ── */}
        <div className="relative my-14 sm:my-16">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300 dark:border-[#303030]"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="px-4 bg-gray-50 dark:bg-[#090909] text-2xl font-medium text-gray-800 dark:text-[#F5F5F5] transition-colors">
              Then choose a learning path:
            </span>
          </div>
        </div>

        {/* ── Search & Filter Controls ── */}
        <div className="mb-10 space-y-4">
          {/* Search Bar */}
          <div className="relative max-w-md mx-auto sm:mx-0">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-[#737373] pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search paths (e.g. CAD, ITSM, Now Assist, GRC)..."
              className="w-full pl-11 pr-10 py-2.5 text-sm border border-gray-300 dark:border-[#303030] rounded-md bg-white dark:bg-[#171717] text-gray-800 dark:text-[#F5F5F5] shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-600 focus:border-gray-500 transition-all placeholder:text-gray-400 dark:placeholder:text-[#737373]"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#737373] hover:text-gray-700 dark:hover:text-[#F5F5F5] transition-colors"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border ${
                  activeCategory === cat.id
                    ? 'bg-gray-900 text-white dark:bg-[#F5F5F5] dark:text-[#090909] border-gray-900 dark:border-[#F5F5F5] font-semibold shadow-xs'
                    : 'bg-white dark:bg-[#171717] text-gray-600 dark:text-[#A3A3A3] border-gray-200 dark:border-[#303030] hover:text-gray-900 dark:hover:text-[#F5F5F5] hover:border-gray-300 dark:hover:border-[#404040]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Empty State ── */}
        {filteredSpecializations.length === 0 && !matchesFoundation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 bg-white dark:bg-[#171717] rounded-lg border border-gray-200 dark:border-[#303030] shadow-sm"
          >
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-gray-800 dark:text-[#F5F5F5] font-semibold text-lg">No learning paths match "{query}"</p>
            <p className="text-gray-500 dark:text-[#A3A3A3] text-sm mt-1">Try another keyword or reset your filter.</p>
            <button
              onClick={() => {
                setQuery('');
                setActiveCategory('all');
              }}
              className="mt-5 px-5 py-2 text-xs font-semibold rounded bg-[#2b3544] hover:bg-[#1f2937] dark:bg-[#F5F5F5] dark:hover:bg-[#E5E5E5] text-white dark:text-[#090909] transition-colors"
            >
              Reset Filters
            </button>
          </motion.div>
        )}

        {/* ── 2-Column Responsive Track Cards Grid (Monochrome Odin Style) ── */}
        {filteredSpecializations.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredSpecializations.map((roadmap, i) => (
              <RoadmapCard key={roadmap.id} roadmap={roadmap} index={i} />
            ))}
          </div>
        )}

        {/* ── ServiceNow University Legend & Pricing Reference ── */}
        <div className="mt-20 pt-12 border-t border-gray-200 dark:border-[#303030]">
          <div className="bg-white dark:bg-[#171717] rounded-lg border border-gray-200 dark:border-[#303030] p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Award className="w-5 h-5 text-gray-700 dark:text-[#D4D4D4] flex-shrink-0" />
              <h3 className="text-lg font-medium text-gray-800 dark:text-[#F5F5F5]">
                ServiceNow University Course Legend & Accreditation Guide
              </h3>
            </div>
            <p className="text-xs text-gray-500 dark:text-[#A3A3A3] mb-6">
              Source: ServiceNow University Learning Paths (© 2026). Courses follow strict official prerequisites. Pricing effective Feb 4, 2025.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-800/40">
                <span className="font-bold text-emerald-800 dark:text-emerald-400 block mb-1">O (On-Demand)</span>
                <span className="text-emerald-700 dark:text-emerald-300">No-charge on-demand self-paced training</span>
              </div>
              <div className="p-3.5 rounded-lg bg-sky-50/70 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-800/40">
                <span className="font-bold text-sky-800 dark:text-sky-400 block mb-1">2D / 3D ILT</span>
                <span className="text-sky-700 dark:text-sky-300">2-day (1,900 LC) / 3-day (2,700 LC) Instructor-Led Training</span>
              </div>
              <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-800/40">
                <span className="font-bold text-amber-800 dark:text-amber-400 block mb-1">Cert / Micro</span>
                <span className="text-amber-700 dark:text-amber-300">Mainline Certification or Micro-Certification Exam</span>
              </div>
              <div className="p-3.5 rounded-lg bg-teal-50/70 dark:bg-teal-950/20 border border-teal-100 dark:border-teal-800/40">
                <span className="font-bold text-teal-800 dark:text-teal-400 block mb-1">Accred / Delta</span>
                <span className="text-teal-700 dark:text-teal-300">Partner Delivery Accreditation & Ongoing Delta testing</span>
              </div>
            </div>

            {/* Additional Resources: Training Bundles & Career Journeys */}
            <div className="mt-6 pt-6 border-t border-gray-100 dark:border-[#303030] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <Layers className="w-5 h-5 text-gray-700 dark:text-[#D4D4D4] mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-medium text-gray-800 dark:text-[#F5F5F5]">Training Bundles</h4>
                  <p className="text-xs text-gray-500 dark:text-[#A3A3A3] mt-0.5">
                    Curated Digital, In-Person, and Blended learning bundles designed to accelerate organizational time to value.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-gray-700 dark:text-[#D4D4D4] mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-medium text-gray-800 dark:text-[#F5F5F5]">Career Journeys</h4>
                  <p className="text-xs text-gray-500 dark:text-[#A3A3A3] mt-0.5">
                    Job-level credential mappings: AI System Admin, AI Application Developer, AI Implementer, AI Business Process Analyst, AI Platform Owner, and AI Support Specialist.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Complete 44-Path Crawlable Topic Directory ── */}
        <section className="mt-16 bg-white dark:bg-[#121212] rounded-lg border border-gray-200 dark:border-[#303030] p-6 sm:p-8 shadow-sm" aria-labelledby="paths-directory-heading">
          <div className="mb-6">
            <h3 id="paths-directory-heading" className="text-lg font-bold text-gray-900 dark:text-[#F5F5F5] tracking-tight">
              Complete ServiceNow Learning Paths Index (44 Roadmaps)
            </h3>
            <p className="text-xs text-gray-500 dark:text-[#A3A3A3] mt-1">
              Browse the complete official curriculum directory by specialization.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 text-xs">
            {['Core Role-Based', 'Artificial Intelligence', 'Implementer Paths', 'Bridging the Gap'].map((cat) => {
              const catRoadmaps = roadmaps.filter(r => r.category === cat);
              return (
                <div key={cat} className="space-y-3">
                  <h4 className="font-semibold text-gray-900 dark:text-white uppercase tracking-wider text-[11px] pb-1 border-b border-gray-100 dark:border-[#262626]">
                    {cat} ({catRoadmaps.length})
                  </h4>
                  <ul className="space-y-2">
                    {catRoadmaps.map((r) => (
                      <li key={r.id}>
                        <Link
                          to={`/paths/${r.slug}`}
                          className="text-gray-600 dark:text-[#A3A3A3] hover:text-now-primary dark:hover:text-white transition-colors block leading-snug"
                        >
                          {r.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

      </div>

      <FloatingAIBotButton />
    </div>
  );
}
