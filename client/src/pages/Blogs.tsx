import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronDown, ArrowRight, RotateCcw } from 'lucide-react';
import { SEO } from '../components/SEO';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';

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
  id: 'featured-law-firms',
  slug: 'why-law-firms-choose-servicenow-partner',
  title: 'Why Law Firms Choose Ondaro as Their ServiceNow Partner',
  tags: ['Strategy', 'Blog', 'AI'],
  image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80',
  link: '/blogs/why-law-firms-choose-servicenow-partner',
  date: 'Oct 12, 2026',
  featured: true
};

export const BLOG_POSTS: BlogPostItem[] = [
  {
    id: 'blog-1',
    slug: 'healthcare-systems-servicenow',
    title: 'Healthcare Runs on People. Your Systems Should Too.',
    tags: ['CRM'],
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
    link: '/blogs/healthcare-systems-servicenow',
    date: 'Oct 10, 2026'
  },
  {
    id: 'blog-2',
    slug: 'fortified-quarterly-issue-7',
    title: 'Fortified Quarterly Issue #7: Modernizing Public Health and Safety for Greater Readiness',
    tags: ['Blog', 'Public Sector'],
    image: 'https://844832.fs1.hubspotusercontent-na1.net/hubfs/844832/Fortified%20Quarterly%20Feature%20Image.png',
    link: '/blogs/fortified-quarterly-issue-7',
    date: 'Oct 05, 2026'
  },
  {
    id: 'blog-3',
    slug: 'crm-resolution-not-ticketing',
    title: 'CRM is a resolution problem, not a ticketing problem',
    tags: ['Blog', 'CRM'],
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
    link: '/blogs/crm-resolution-not-ticketing',
    date: 'Sep 28, 2026'
  },
  {
    id: 'blog-4',
    slug: 'tolerance-for-friction-enterprise-ai',
    title: 'The Tolerance for Friction Is Gone. Here’s What That Means for Enterprise AI',
    tags: ['Strategy', 'Blog', 'AI'],
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    link: '/blogs/tolerance-for-friction-enterprise-ai',
    date: 'Sep 22, 2026'
  },
  {
    id: 'blog-5',
    slug: 'kellanova-employee-experience',
    title: 'From Fragmented to Foundational: How Kellanova Reimagined the Employee Experience',
    tags: ['Blog', 'AI', 'HRSD'],
    image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80',
    link: '/blogs/kellanova-employee-experience',
    date: 'Sep 15, 2026'
  },
  {
    id: 'blog-6',
    slug: 'ask-expert-designing-how-work-happens',
    title: 'Ask an Ondaro Expert: Designing for How Work Really Happens',
    tags: ['Strategy', 'Blog', 'UI/UX'],
    image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
    link: '/blogs/ask-expert-designing-how-work-happens',
    date: 'Sep 08, 2026'
  },
  {
    id: 'blog-7',
    slug: 'ai-powered-future-consumer-innovation',
    title: 'AI-Powered Future of Work: Lessons from 20 Years of Consumer Innovation',
    tags: ['Strategy', 'Blog', 'AI'],
    image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=800&q=80',
    link: '/blogs/ai-powered-future-consumer-innovation',
    date: 'Aug 30, 2026'
  },
  {
    id: 'blog-8',
    slug: 'reimagining-work-ai-platforms',
    title: 'Reimagining Work in the Age of AI, Expectations, and Intelligent Platforms',
    tags: ['Blog', 'AI', 'HRSD'],
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    link: '/blogs/reimagining-work-ai-platforms',
    date: 'Aug 22, 2026'
  },
  {
    id: 'blog-9',
    slug: 'slate-vs-employee-center-pro',
    title: 'Slate vs. Employee Center Pro: What’s Actually Different',
    tags: ['Blog', 'AI', 'Employee Center'],
    image: 'https://images.unsplash.com/photo-1573496799652-408c2ac9fe98?auto=format&fit=crop&w=800&q=80',
    link: '/blogs/slate-vs-employee-center-pro',
    date: 'Aug 14, 2026'
  }
];

const AVAILABLE_TAGS = [
  'All Tags',
  'CRM',
  'Public Sector',
  'Strategy',
  'Blog',
  'AI',
  'HRSD',
  'UI/UX',
  'Employee Center'
];

export default function Blogs() {
  const [selectedTag, setSelectedTag] = useState<string>('All Tags');
  const [selectedSort, setSelectedSort] = useState<'newest' | 'oldest' | 'az' | 'za'>('newest');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const totalPages = 12;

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

  const handleReset = () => {
    setSelectedTag('All Tags');
    setSelectedSort('newest');
    setSearchQuery('');
    setCurrentPage(1);
  };

  return (
    <div className="bg-[#F8F5F0] min-h-screen text-[#171A1E] font-sans selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950">
      <SEO 
        title="Blog & Insights | ServiceNow Technical Articles & Architecture"
        description="Explore the latest ServiceNow strategic perspectives, AI-driven transformations, and technical architecture insights."
        canonicalUrl="https://www.nowscripts.in/blogs"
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
                Discover why premier corporate law firms and legal operations teams partner with specialized enterprise architects to accelerate contract workflows, legal intake, and automated matter management.
              </p>
            </div>

            <div>
              <Link
                to={FEATURED_BLOG.link}
                className="inline-flex items-center gap-2 bg-[#171A1E] hover:bg-black text-white text-xs sm:text-sm font-semibold rounded-lg px-5 py-3 transition-all duration-200 group-hover:gap-3"
              >
                <span>Learn More</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* =========================================================================
          BLOG GRID (3-Column Layout, 9 Cards)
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
