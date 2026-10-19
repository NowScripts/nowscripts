import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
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

// Current active blogs (updating one by one per user request)
export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: '3',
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
    id: '1',
    slug: 'csa-certification-guide-2026',
    title: 'ServiceNow Certified System Administrator (CSA): Complete Certification Guide for Beginners (2026)',
    date: 'January 2026',
    image: '/images/csa-certification-guide-2026.png',
    link: '/blogs/csa-certification-guide-2026',
    description: 'A comprehensive beginner guide to the ServiceNow Certified System Administrator (CSA) certification. Covers official 2026 blueprint domains, exam structure, hands-on PDI exercises, and a 4-week study plan.',
    category: 'ServiceNow Certifications'
  }
];

export default function Blogs() {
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
    <div className="bg-[#222426] min-h-screen text-white font-sans selection:bg-purple-500/30 selection:text-white">
      <SEO 
        title="Blogs & Technical Articles | NowScripts"
        description="Fuel your curiosity, realign your perspective, and unblock your mind: Check out the latest ServiceNow blogs and always stay ahead."
        canonicalUrl="https://www.nowscripts.in/blogs"
        schema={[breadcrumbSchema]}
      />

      {/* =========================================================================
          FULL-WIDTH HERO BANNER (Edge-to-Edge)
          ========================================================================= */}
      <section className="w-full bg-[#1A1A1A] border-b border-white/5">
        <div className="w-full max-w-[1920px] mx-auto">
          <img 
            src="/images/blogs-hero-banner.png" 
            alt="Blogs - Fuel your curiosity, realign your perspective, and unblock your mind: Check out the latest blogs and always stay ahead." 
            className="w-full h-auto object-cover max-h-[420px] block"
          />
        </div>
      </section>

      {/* =========================================================================
          LATEST POSTS (Dark Background & White Cards Grid)
          ========================================================================= */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16 pb-28 sm:pb-36">
        
        {/* Section Heading */}
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white text-center mb-12 sm:mb-16 tracking-tight">
          Latest Posts
        </h2>

        {/* 3-Column White Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
          {allArticles.map((article) => (
            <article key={article.id} className="h-full">
              <Link 
                to={article.link}
                className="group bg-white rounded-lg p-7 sm:p-8 flex flex-col justify-between h-full min-h-[440px] sm:min-h-[480px] shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5"
              >
                <div>
                  {/* Date with Calendar Icon */}
                  <div className="flex items-center gap-2 text-xs text-gray-500 font-medium mb-4">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    <span>{article.date}</span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg sm:text-[19px] font-bold text-[#111827] leading-snug tracking-tight group-hover:text-purple-700 transition-colors">
                    {article.title}
                  </h3>
                </div>

                {/* Thumbnail / Badge at Bottom */}
                <div className="w-full flex justify-center items-center pt-8 pb-2">
                  <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-xl overflow-hidden flex items-center justify-center p-2">
                    <img 
                      src={article.image} 
                      alt={article.title} 
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </main>

      {/* Page Footer */}
      <DarkFooterSimple />
    </div>
  );
}
