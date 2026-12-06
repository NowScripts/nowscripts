import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronDown, ArrowRight, RotateCcw, Scale } from 'lucide-react';
import { SEO } from '../components/SEO';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';
import { createBreadcrumbSchema } from '../utils/schemaHelper';

export interface BlogPostItem {
  id: string;
  slug: string;
  title: string;
  tags: string[];
  image: string;
  link: string;
  date: string;
  featured?: boolean;
}

export const FEATURED_BLOG: BlogPostItem = {
  id: 'servicenow-fortune-500-2026',
  slug: 'servicenow-is-a-fortune-500-company-for-the-fourth-year-in-a-row',
  title: 'ServiceNow Is a Fortune 500 Company for the Fourth Year in a Row',
  tags: ['Strategy', 'Enterprise AI', 'Fortune 500'],
  image: '/images/blogs/servicenow-fortune-500-2026.jpg',
  link: '/blogs/servicenow-is-a-fortune-500-company-for-the-fourth-year-in-a-row',
  date: 'Nov 19, 2026',
  featured: true
};

export const BLOG_POSTS: BlogPostItem[] = [
  {
    id: 'fortune-500-2026',
    slug: 'servicenow-is-a-fortune-500-company-for-the-fourth-year-in-a-row',
    title: 'ServiceNow Is a Fortune 500 Company for the Fourth Year in a Row',
    tags: ['Strategy', 'Enterprise AI', 'Fortune 500'],
    image: '/images/blogs/servicenow-fortune-500-2026.jpg',
    link: '/blogs/servicenow-is-a-fortune-500-company-for-the-fourth-year-in-a-row',
    date: 'Nov 19, 2026'
  }
];

const AVAILABLE_TAGS = [
  'All Tags',
  'Strategy',
  'Enterprise AI',
  'Fortune 500'
];

export default function Blogs() {
  const [selectedTag, setSelectedTag] = useState<string>('All Tags');
  const [selectedSort, setSelectedSort] = useState<'newest' | 'oldest' | 'az' | 'za'>('newest');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Filter & sort logic
  const filteredPosts = useMemo(() => {
    let list = [...BLOG_POSTS];

    // Filter by Tag
    if (selectedTag !== 'All Tags') {
      list = list.filter(item => item.tags.includes(selectedTag));
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(item => 
        item.title.toLowerCase().includes(q) ||
        item.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Sort
    switch (selectedSort) {
      case 'oldest':
        list = [...list].reverse();
        break;
      case 'az':
        list = [...list].sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'za':
        list = [...list].sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'newest':
      default:
        break;
    }

    return list;
  }, [selectedTag, selectedSort, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / 9));

  const handleReset = () => {
    setSelectedTag('All Tags');
    setSelectedSort('newest');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const breadcrumbSchema = createBreadcrumbSchema([
    { name: 'Home', url: 'https://www.nowscripts.in/' },
    { name: 'Blog', url: 'https://www.nowscripts.in/blogs' }
  ]);

  return (
    <div className="bg-[#F8F5F0] min-h-screen text-[#171A1E] font-sans selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950">
      <SEO 
        title="NowScripts Blog | ServiceNow Architecture, AI & Enterprise Strategy"
        description="Verified ServiceNow platform intelligence, weekly enterprise analysis, architecture blueprints, and implementation strategies for IT leaders and developers."
        canonicalUrl="https://www.nowscripts.in/blogs"
        ogImage="https://www.nowscripts.in/images/blogs/servicenow-fortune-500-2026.jpg"
        schema={[breadcrumbSchema]}
      />

      {/* =========================================================================
          HERO BANNER
          ========================================================================= */}
      <section className="relative w-full h-[280px] sm:h-[340px] lg:h-[380px] overflow-hidden">
        {/* Background photo of professionals smiling & fist-bumping */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&q=80')"
          }}
        />
        {/* Soft Dark Vignette / Contrast Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/20" />

        {/* Hero Title */}
        <div className="relative max-w-[1240px] h-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-medium text-white tracking-tight drop-shadow-sm">
            Blog
          </h1>
        </div>
      </section>

      {/* =========================================================================
          FILTER BAR (Floating container overlapping Hero)
          ========================================================================= */}
      <section className="relative z-20 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 -mt-7 sm:-mt-8 mb-12 sm:mb-16">
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-[0_4px_25px_rgba(0,0,0,0.06)] border border-[#E8E4DD] p-3 sm:p-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            
            {/* TAGS Dropdown */}
            <div className="sm:col-span-3 relative">
              <select
                value={selectedTag}
                onChange={(e) => {
                  setSelectedTag(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full appearance-none bg-[#F5F2EF] hover:bg-[#EFEBE6] text-[#171A1E] text-xs sm:text-sm font-medium rounded-lg px-3.5 py-2.5 sm:py-3 pr-8 focus:outline-none focus:ring-1 focus:ring-black cursor-pointer transition-colors"
              >
                {AVAILABLE_TAGS.map(tag => (
                  <option key={tag} value={tag}>
                    {tag === 'All Tags' ? 'TAGS' : tag}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* SORT Dropdown */}
            <div className="sm:col-span-3 relative">
              <select
                value={selectedSort}
                onChange={(e) => {
                  setSelectedSort(e.target.value as any);
                  setCurrentPage(1);
                }}
                className="w-full appearance-none bg-[#F5F2EF] hover:bg-[#EFEBE6] text-[#171A1E] text-xs sm:text-sm font-medium rounded-lg px-3.5 py-2.5 sm:py-3 pr-8 focus:outline-none focus:ring-1 focus:ring-black cursor-pointer transition-colors"
              >
                <option value="newest">BY NEWEST</option>
                <option value="oldest">BY OLDEST</option>
                <option value="az">TITLE (A - Z)</option>
                <option value="za">TITLE (Z - A)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* SEARCH Input */}
            <div className="sm:col-span-4 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="SEARCH..."
                className="w-full bg-[#F5F2EF] text-[#171A1E] placeholder:text-gray-400 placeholder:text-xs sm:placeholder:text-sm text-xs sm:text-sm font-medium rounded-lg px-3.5 py-2.5 sm:py-3 pr-9 focus:outline-none focus:ring-1 focus:ring-black transition-colors"
              />
              <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* RESET Button */}
            <div className="sm:col-span-2">
              <button
                onClick={handleReset}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-[#171A1E] hover:bg-black text-white text-xs sm:text-sm font-medium rounded-lg px-4 py-2.5 sm:py-3 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          COMPARISON HUB CALLOUT
          ========================================================================= */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 mb-12 sm:mb-16">
        <Link
          to="/compare"
          className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#CDE1F8] bg-[#EDF4FF] px-5 py-4 sm:px-6 transition-colors hover:bg-[#E3EEFF]"
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <span className="mt-0.5 sm:mt-0 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0D3880] text-white">
              <Scale className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#0D3880]">
                Comparing ServiceNow with another platform?
              </p>
              <p className="mt-0.5 text-xs sm:text-sm text-[#33557F] leading-relaxed">
                Independent, source-linked guides to Jira Service Management, BMC Helix, Freshservice, Salesforce, and more.
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0D3880]">
            View comparisons
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </section>

      {/* =========================================================================
          FEATURED / HERO BLOG CARD
          ========================================================================= */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 mb-12 sm:mb-16">
        <div className="bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-[0_4px_25px_rgba(0,0,0,0.04)] border border-[#E8E4DD] grid grid-cols-1 lg:grid-cols-12 transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] group">
          
          {/* Left Column: Image with Overlaid Tags */}
          <div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto overflow-hidden">
            <img 
              src={FEATURED_BLOG.image} 
              alt={FEATURED_BLOG.title} 
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
            {/* Overlaid Dark Tag Pills on Bottom Right of Image */}
            <div className="absolute bottom-4 right-4 flex items-center gap-1.5 flex-wrap z-10">
              {FEATURED_BLOG.tags.map((tag, idx) => (
                <span 
                  key={idx} 
                  className="bg-[#171A1E]/90 backdrop-blur-sm text-white text-[11px] sm:text-xs font-semibold px-2.5 py-1 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Right Column: Content Body */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-medium text-[#171A1E] leading-tight tracking-tight mb-4 sm:mb-6">
                {FEATURED_BLOG.title}
              </h2>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-normal mb-8">
                For a software company that started as a help desk tool, landing on the Fortune 500 once is an achievement. Staying there four years running says something about how much of the modern enterprise now runs on one platform.
              </p>
            </div>

            <div>
              <Link
                to={FEATURED_BLOG.link}
                className="inline-flex items-center gap-2 bg-[#171A1E] hover:bg-black text-white text-xs sm:text-sm font-semibold rounded-lg px-5 py-3 transition-all duration-200 group-hover:gap-3"
              >
                <span>Read Full Article</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* =========================================================================
          WEEKLY PUBLICATION CADENCE BANNER
          ========================================================================= */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-4 px-6 bg-white border border-[#E8E4DD] rounded-xl shadow-xs">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs sm:text-sm font-semibold text-[#171A1E]">
              Weekly Enterprise Intelligence
            </span>
            <span className="text-gray-300 hidden sm:inline">•</span>
            <span className="text-xs sm:text-sm text-gray-600 hidden sm:inline">
              Updated weekly with verified ServiceNow data, architectural insights, and platform benchmarks.
            </span>
          </div>
          <span className="text-xs font-semibold text-[#0D3880] bg-[#EDF4FF] px-3 py-1 rounded-full border border-[#CDE1F8]">
            Updated Weekly
          </span>
        </div>
      </section>

      {/* =========================================================================
          BLOG GRID (Responsive Cards)
          ========================================================================= */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
          
          {filteredPosts.map((post) => (
            <article 
              key={post.id}
              className="bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E8E4DD] flex flex-col justify-between transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] group"
            >
              <div>
                {/* Top Image with Overlaid Tags */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-100">
                  <img 
                    src={post.image} 
                    alt={post.title} 
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  {/* Overlaid Tags on Bottom Right */}
                  <div className="absolute bottom-3 right-3 flex items-center gap-1.5 flex-wrap z-10">
                    {post.tags.map((tag, idx) => (
                      <span 
                        key={idx} 
                        className="bg-[#171A1E]/90 backdrop-blur-sm text-white text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 sm:p-7">
                  <h3 className="text-lg sm:text-[21px] font-serif font-medium text-[#171A1E] leading-snug tracking-tight line-clamp-3">
                    {post.title}
                  </h3>
                </div>
              </div>

              {/* Bottom Action Button */}
              <div className="p-6 sm:p-7 pt-0">
                <Link
                  to={post.link}
                  className="inline-flex items-center gap-2 bg-[#171A1E] hover:bg-black text-white text-xs sm:text-sm font-semibold rounded-lg px-4 py-2.5 transition-all duration-200 group-hover:gap-3"
                >
                  <span>Learn More</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </article>
          ))}

        </div>
      </section>

      {/* =========================================================================
          PAGINATION BAR
          ========================================================================= */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          
          {/* Previous Button */}
          <button
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            className="px-4 py-2 rounded-md bg-white border border-[#E2DED9] text-xs sm:text-sm font-medium text-[#171A1E] disabled:opacity-40 disabled:cursor-not-allowed hover:enabled:bg-stone-50 transition-colors shadow-2xs"
          >
            Previous
          </button>

          {/* Current Page Status */}
          <span className="text-xs sm:text-sm font-medium text-[#171A1E] px-2 select-none">
            Page {currentPage} of {totalPages}
          </span>

          {/* Next Button */}
          <button
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            className="px-4 py-2 rounded-md bg-white border border-[#E2DED9] text-xs sm:text-sm font-medium text-[#171A1E] disabled:opacity-40 disabled:cursor-not-allowed hover:enabled:bg-stone-50 transition-colors shadow-2xs cursor-pointer"
          >
            Next
          </button>

        </div>
      </section>

      {/* Platform Dark Footer */}
      <DarkFooterSimple />
    </div>
  );
}
