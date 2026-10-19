import React from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';

export interface BlogArticle {
  id: string;
  slug: string;
  title: string;
  date: string;
  image: string;
  link: string;
  description?: string;
  category?: string;
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: '1',
    slug: 'data-foundations-cmdb-csdm-guide-2026',
    title: 'ServiceNow Data Foundations (CMDB & CSDM) Certification: Complete Guide for 2026',
    date: 'January 2026',
    image: '/images/data-foundations-cmdb-csdm-guide-2026.png',
    link: '/blogs/data-foundations-cmdb-csdm-guide-2026',
    description: 'A complete preparation guide to the ServiceNow CIS-Data Foundations (CMDB & CSDM) certification: Configuration, Ingestion, Governance (35%), Insight, and CSDM fundamentals.',
    category: 'ServiceNow Certifications'
  },
  {
    id: '2',
    slug: 'cad-certification-guide-2026',
    title: 'ServiceNow Certified Application Developer (CAD): Complete Certification Guide for 2026',
    date: 'January 2026',
    image: '/images/cad-certification-guide-2026.png',
    link: '/blogs/cad-certification-guide-2026',
    description: 'A comprehensive 2026 guide to the ServiceNow Certified Application Developer (CAD) certification. Covers all 6 blueprint domains, scripting, ACL security, Flow Designer, REST integrations, and study strategies.',
    category: 'ServiceNow Certifications'
  },
  {
    id: '3',
    slug: 'csa-certification-guide-2026',
    title: 'ServiceNow Certified System Administrator (CSA): Complete Certification Guide for Beginners (2026)',
    date: 'January 2026',
    image: '/images/csa-certification-guide-2026.png',
    link: '/blogs/csa-certification-guide-2026',
    description: 'A comprehensive beginner guide to the ServiceNow Certified System Administrator (CSA) certification. Covers official 2026 blueprint domains, exam structure, hands-on PDI exercises, and a 4-week study plan.',
    category: 'ServiceNow Certifications'
  },
  {
    id: '4',
    slug: 'brazil-release',
    title: 'Claim Your Brazil Developer Passport Badge: Step-by-Step Guide',
    date: 'September 2026',
    image: '/dev-passport-brazil.png',
    link: '/blogs/brazil-release',
    description: 'The Developer Passport for ServiceNow\'s Brazil release is officially underway. Here is how you can claim your limited edition badge and level up your developer profile.',
    category: 'Platform Updates'
  },
  {
    id: '5',
    slug: 'brazil-pdi',
    title: 'Upgrade to a Brazil Personal Developer Instance (PDI): What’s New?',
    date: 'September 2026',
    image: '/upgrade-pdi-brazil.png',
    link: '/blogs/brazil-pdi',
    description: 'Discover the top new features in the Brazil release on PDIs, including ServiceNow SDK updates, Build Agent AI, and Studio enhancements.',
    category: 'Platform Updates'
  },
  {
    id: '6',
    slug: 'agentic-workflows',
    title: 'The Rise of Agentic Workflows in ServiceNow Enterprise Architecture',
    date: 'September 2026',
    image: '/agentic-ai-blog.jpg',
    link: '/blogs/agentic-workflows',
    description: 'Generative AI is evolving into autonomous agentic workflows that orchestrate cross-table logic, triage alerts, and remediate platform tasks.',
    category: 'AI & Automation'
  }
];

export default function Blogs() {
  const featuredArticle = BLOG_ARTICLES[0];
  const allArticles = BLOG_ARTICLES;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.nowscripts.in/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Blogs",
        "item": "https://www.nowscripts.in/blogs"
      }
    ]
  };

  return (
    <div className="bg-white min-h-screen text-stone-900 font-sans selection:bg-[#ff4b2b]/15 selection:text-[#ff4b2b]">
      <SEO 
        title="Blogs & Technical Articles | NowScripts"
        description="Fuel your curiosity and unblock your mind with the latest ServiceNow certification guides, platform architecture insights, and real-world developer tutorials."
        canonicalUrl="https://www.nowscripts.in/blogs"
        schema={[breadcrumbSchema]}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-24 sm:pb-32">
        
        {/* =========================================================================
            SECTION 1: LATEST ARTICLE (Featured Layout Matching Reference Screenshot)
            ========================================================================= */}
        <section className="mb-16 sm:mb-24">
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-stone-900 mb-8 sm:mb-10">
            Latest article
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Featured Image (Large 16:10 / 16:9 box with subtle border & rounded corners) */}
            <div className="lg:col-span-7">
              <Link to={featuredArticle.link} className="block group">
                <div className="aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl overflow-hidden bg-stone-100 shadow-xs border border-stone-200/80">
                  <img 
                    src={featuredArticle.image} 
                    alt={featuredArticle.title} 
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
              </Link>
            </div>

            {/* Featured Article Meta & Read Button (Clean Minimalist Column) */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <Link to={featuredArticle.link} className="group">
                <h2 className="text-2xl sm:text-3xl font-medium sm:font-semibold text-stone-900 leading-tight tracking-tight mb-4 group-hover:text-[#ff4b2b] transition-colors">
                  {featuredArticle.title}
                </h2>
              </Link>

              <p className="text-xs sm:text-sm text-stone-400 font-normal mb-6">
                {featuredArticle.date}
              </p>

              <div>
                <Link 
                  to={featuredArticle.link}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs sm:text-sm font-medium transition-all active:scale-95"
                >
                  <span>Read article</span>
                  <span className="text-xs transition-transform group-hover:translate-x-0.5">→</span>
                </Link>
              </div>
            </div>

          </div>
        </section>

        {/* =========================================================================
            SECTION 2: ALL ARTICLES (Clean 3-Column Grid Matching Reference Screenshot)
            ========================================================================= */}
        <section>
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-stone-900 mb-8 sm:mb-10">
            All articles
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 sm:gap-y-14">
            {allArticles.map((article) => (
              <article key={article.id} className="group">
                <Link to={article.link} className="block">
                  {/* Clean Card Image */}
                  <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-stone-100 border border-stone-200/70 shadow-2xs mb-3.5">
                    <img 
                      src={article.image} 
                      alt={article.title} 
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>

                  {/* Clean Headline Directly Below */}
                  <h3 className="text-sm sm:text-base font-semibold text-stone-900 leading-snug tracking-tight group-hover:text-[#ff4b2b] transition-colors">
                    {article.title}
                  </h3>
                </Link>
              </article>
            ))}
          </div>
        </section>

      </main>

      {/* Page Footer */}
      <DarkFooterSimple />
    </div>
  );
}
