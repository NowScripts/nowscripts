import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  X, 
  ChevronRight, 
  ChevronDown, 
  ChevronUp, 
  HelpCircle, 
  BookOpen, 
  Award, 
  Layers, 
  Terminal, 
  Bot, 
  Mail, 
  ExternalLink, 
  CheckCircle2, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { createBreadcrumbSchema } from '../utils/schemaHelper';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';

interface GuideItem {
  id: string;
  num: string;
  title: string;
  summary: string;
  fullAnswer: string;
  linkText?: string;
  linkUrl?: string;
  isExternal?: boolean;
  category: 'basics' | 'certs' | 'itom' | 'ai' | 'account';
}

const GUIDES: GuideItem[] = [
  {
    id: 'what-is-nowscripts',
    num: '01',
    title: 'What is NowScripts and how does it work?',
    summary: 'What NowScripts is, who it\'s for, and the structured end-to-end learning pathway for ServiceNow developers, admins, and architects.',
    fullAnswer: 'NowScripts is an independent open-learning platform dedicated to the ServiceNow developer and ITOM ecosystem. We break down complex platform capabilities into modular roadmaps, real-world hands-on projects, 2026 exam blueprints, and interactive AI interview simulations. Whether you are a beginner preparing for the CSA or a senior consultant building automated Discovery schedules and Service Maps, NowScripts provides production-grade knowledge and hands-on guidance completely free.',
    linkText: 'Explore Learning Catalog',
    linkUrl: '/learn',
    category: 'basics'
  },
  {
    id: 'setup-pdi',
    num: '02',
    title: 'How do I get and connect my Personal Developer Instance (PDI)?',
    summary: 'Step-by-step instructions to claim a free ServiceNow Developer instance on developer.servicenow.com.',
    fullAnswer: 'ServiceNow provides free, cloud-hosted Personal Developer Instances (PDIs) for hands-on practice. To get one: (1) Visit developer.servicenow.com and register for a free ServiceNow ID. (2) Click "Request an Instance" in the top navigation. (3) Choose the latest platform release (e.g., Xanadu or Washington DC). (4) Your instance URL and admin credentials will be generated within minutes. Remember: PDIs hibernate when idle and reclaim after 10 days of inactivity, so log in regularly or use NowScripts to practice update sets.',
    linkText: 'ServiceNow Developer Portal',
    linkUrl: 'https://developer.servicenow.com/',
    isExternal: true,
    category: 'basics'
  },
  {
    id: 'certifications-2026',
    num: '03',
    title: 'ServiceNow Certification Roadmaps & 2026 Blueprints',
    summary: 'Complete study guides and official blueprints for CSA, CAD, and Data Foundations (CMDB & CSDM).',
    fullAnswer: 'Our 2026 certification guides reflect the official blueprints updated for January 2026. Each guide provides domain weighting breakdowns, high-yield study topics, mock practice question breakdowns, and structured 4-week study timetables. We recommend starting with the Certified System Administrator (CSA), progressing to Certified Application Developer (CAD), and advancing to Data Foundations (CMDB & CSDM) or CIS implementation specializations.',
    linkText: 'View 2026 Certification Guides',
    linkUrl: '/blogs',
    category: 'certs'
  },
  {
    id: 'real-world-projects',
    num: '04',
    title: 'Real-World ITOM & ITSM Hands-On Projects',
    summary: 'How to build and test portfolio projects: Discovery, MID Server setup, Event Management, and Service Mapping.',
    fullAnswer: 'Theory alone won\'t land high-paying roles; enterprise hiring managers look for verifiable implementation experience. NowScripts provides 80+ end-to-end project blueprints spanning Discovery MID Server installations on Windows/Linux, IRE identification rules, automated event-to-incident routing, and CSDM 4.0 dependency mapping. Each project includes prerequisites, step-by-step implementation notes, verification queries, and resume bullet points.',
    linkText: 'Browse Learning Paths',
    linkUrl: '/paths',
    category: 'itom'
  },
  {
    id: 'pricing-and-fees',
    num: '05',
    title: 'Platform access and free pricing explained',
    summary: 'NowScripts pricing in plain terms: 100% free with no setup fees, subscriptions, or credit card requirements.',
    fullAnswer: 'NowScripts is 100% free to access. All learning roadmaps, chapter lessons, interview question banks, and lab instructions are openly available to everyone without subscription paywalls. Our mission is to democratize high-level enterprise ServiceNow engineering education and help developers land their dream roles.',
    linkText: 'Explore All Paths',
    linkUrl: '/paths',
    category: 'basics'
  },
  {
    id: 'ai-mock-interviews',
    num: '06',
    title: 'AI-Powered Mock Technical Interviews',
    summary: 'Practice live ServiceNow technical interview questions with instant automated evaluation and STAR feedback.',
    fullAnswer: 'Our AI Interview Assistant conducts realistic technical screening and scenario interviews. It tests your knowledge across Client Scripts, Business Rules, Flow Designer, ACL security, MID Server architecture, and incident management. You get instant STAR-method scoring, detailed model answers, and concrete suggestions to improve your technical communication.',
    linkText: 'Launch AI Interview Prep',
    linkUrl: '/ai-interview',
    category: 'ai'
  }
];

const COMMON_QUESTIONS = [
  'What is NowScripts?',
  'How do I get a free PDI?',
  'CSA vs CAD: Which first?',
  'Are ITOM labs 100% free?',
  'How do AI Interviews work?',
  'How to contact support?'
];

const CATEGORIES = [
  {
    id: 'platform',
    title: 'Platform Fundamentals',
    desc: 'PDI setup, user administration, roles, lists, and forms.',
    icon: BookOpen,
    link: '/learn'
  },
  {
    id: 'certs',
    title: 'Certifications & Blueprints',
    desc: 'CSA, CAD, and Data Foundations 2026 preparation guides.',
    icon: Award,
    link: '/blogs'
  },
  {
    id: 'itom',
    title: 'ITOM & Enterprise Labs',
    desc: 'Discovery, MID Server, IRE, CMDB, and Service Mapping.',
    icon: Layers,
    link: '/paths'
  },
  {
    id: 'ai',
    title: 'AI Interview Practice',
    desc: 'Mock technical interviews with instant AI feedback.',
    icon: Bot,
    link: '/ai-interview'
  }
];

export default function Support() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filter guides based on search query
  const filteredGuides = useMemo(() => {
    if (!searchQuery.trim()) return GUIDES;
    const q = searchQuery.toLowerCase();
    return GUIDES.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.fullAnswer.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleChipClick = (question: string) => {
    if (question.includes('NowScripts')) {
      setSearchQuery('What is NowScripts');
      setExpandedId('what-is-nowscripts');
    } else if (question.includes('PDI')) {
      setSearchQuery('PDI');
      setExpandedId('setup-pdi');
    } else if (question.includes('CSA')) {
      setSearchQuery('Certification');
      setExpandedId('certifications-2026');
    } else if (question.includes('ITOM') || question.includes('free')) {
      setSearchQuery('free');
      setExpandedId('pricing-and-fees');
    } else if (question.includes('AI')) {
      setSearchQuery('AI');
      setExpandedId('ai-mock-interviews');
    } else {
      setSearchQuery(question);
    }
  };

  return (
    <div className="bg-[#FAF9F5] min-h-screen font-sans text-stone-800 selection:bg-sky-200 dark:selection:bg-sky-400 selection:text-slate-900 dark:selection:text-slate-950">
      <SEO 
        title="Help Center & Support | NowScripts"
        description="Search NowScripts guides, learn ServiceNow fundamentals, explore 2026 certification roadmaps, or ask our support team a question."
        canonicalUrl="https://www.nowscripts.in/support"
        schema={[
          createBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Help & Support", url: "/support" }
          ])
        ]}
      />

      {/* =========================================================================
          HERO HEADER (Matching Reference Screenshot: Ruul Help Center Style)
          ========================================================================= */}
      <section className="pt-14 sm:pt-20 pb-10 sm:pb-14 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          
          {/* Eyebrow Label */}
          <div className="mb-3">
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.25em] text-stone-400 uppercase">
              Help Center
            </span>
          </div>

          {/* Large Hero Headline */}
          <h1 className="text-3xl sm:text-5xl md:text-[54px] font-normal text-stone-900 tracking-tight leading-[1.15] mb-4">
            How can we help?
          </h1>

          {/* Subtitle */}
          <p className="text-stone-500 text-sm sm:text-base max-w-lg mx-auto mb-8 sm:mb-10 leading-relaxed font-normal">
            Search our guides, start with the basics, or ask NowScripts a question.
          </p>

          {/* Centerpiece Floating Search Input */}
          <div className="max-w-2xl mx-auto relative mb-6">
            <div className="bg-white rounded-2xl border border-stone-200/90 shadow-[0_4px_24px_rgba(0,0,0,0.04)] hover:border-stone-300 focus-within:border-stone-400 focus-within:shadow-[0_8px_30px_rgba(0,0,0,0.07)] transition-all flex items-center px-4 sm:px-5 py-3.5 sm:py-4">
              <Search className="w-5 h-5 text-stone-400 mr-3 shrink-0" />
              
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ask or search anything..." 
                className="w-full bg-transparent text-stone-900 placeholder:text-stone-400 text-sm sm:text-base focus:outline-none"
              />

              {searchQuery ? (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-stone-400 hover:text-stone-600 transition-colors ml-2"
                  title="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-stone-400 bg-stone-100 border border-stone-200/80 px-2 py-0.5 rounded-md">
                  <span>⌘K</span>
                </div>
              )}
            </div>
          </div>

          {/* Common Questions Pill Chips (Matching Screenshot) */}
          <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto text-xs">
            <span className="text-stone-400 font-medium mr-1 text-xs">
              Common questions:
            </span>
            
            {COMMON_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => handleChipClick(q)}
                className="bg-white hover:bg-stone-50 text-stone-700 border border-stone-200/90 hover:border-stone-300 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all shadow-2xs flex items-center gap-1.5 group cursor-pointer"
              >
                <Search className="w-3 h-3 text-stone-400 group-hover:text-stone-600 transition-colors" />
                <span>{q}</span>
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* Subtle Hairline Divider */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="border-t border-stone-200/70" />
      </div>

      {/* =========================================================================
          "NEW TO NOWSCRIPTS? START HERE" (2-Column Grid Matching Reference Design)
          ========================================================================= */}
      <section className="py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          
          {/* Section Header */}
          <div className="flex items-center justify-between pb-6 mb-8 border-b border-stone-200/50">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-stone-900 tracking-tight">
                New to NowScripts? Start here
              </h2>
            </div>
            <div>
              <span className="text-xs font-medium text-stone-400 uppercase tracking-wider">
                For everyone
              </span>
            </div>
          </div>

          {/* 2-Column Numbered Guides Grid */}
          {filteredGuides.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-8 sm:p-12 text-center my-6">
              <HelpCircle className="w-10 h-10 text-stone-400 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-stone-900 mb-1">No matching articles found</h3>
              <p className="text-stone-500 text-sm max-w-md mx-auto mb-6">
                We couldn't find any guides matching "{searchQuery}". Try a different keyword like "PDI", "CSA", or "ITOM".
              </p>
              <button 
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 bg-stone-900 text-white rounded-lg text-xs font-semibold hover:bg-black transition-colors"
              >
                Clear Search Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
              {filteredGuides.map((guide) => {
                const isExpanded = expandedId === guide.id;
                return (
                  <div 
                    key={guide.id}
                    className="flex flex-col group transition-all"
                  >
                    {/* Number Identifier */}
                    <span className="text-xs font-mono font-semibold text-stone-400 tracking-wider mb-1">
                      {guide.num}
                    </span>

                    {/* Article Title Header (Clickable Accordion) */}
                    <button
                      onClick={() => toggleExpand(guide.id)}
                      className="text-left flex items-start justify-between gap-3 group/btn focus:outline-none"
                    >
                      <h3 className="text-[17px] sm:text-lg font-semibold text-stone-900 group-hover/btn:text-[#ff4b2b] transition-colors leading-snug">
                        {guide.title}
                      </h3>
                      <span className="text-stone-400 group-hover/btn:text-stone-700 mt-1 shrink-0 transition-colors">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </span>
                    </button>

                    {/* Article Summary */}
                    <p className="text-stone-500 text-xs sm:text-sm leading-relaxed mt-2 font-normal">
                      {guide.summary}
                    </p>

                    {/* Expanded Detail Box */}
                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-stone-200/80 bg-white p-4 sm:p-5 rounded-xl border shadow-xs animate-in fade-in duration-200">
                        <p className="text-stone-700 text-xs sm:text-sm leading-relaxed mb-4">
                          {guide.fullAnswer}
                        </p>
                        
                        {guide.linkText && guide.linkUrl && (
                          guide.isExternal ? (
                            <a
                              href={guide.linkUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4b2b] hover:underline"
                            >
                              <span>{guide.linkText}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ) : (
                            <Link
                              to={guide.linkUrl}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4b2b] hover:underline"
                            >
                              <span>{guide.linkText}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          )
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </section>

      {/* =========================================================================
          BROWSE BY CATEGORY SECTION
          ========================================================================= */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-[#F4F1EA]/60 border-y border-stone-200/70">
        <div className="max-w-5xl mx-auto">
          
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-semibold text-stone-900 tracking-tight mb-2">
              Browse Help by Topic
            </h2>
            <p className="text-stone-500 text-sm">
              Explore targeted learning modules, official exam roadmaps, and enterprise architecture guides.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.id}
                  to={cat.link}
                  className="bg-white rounded-2xl p-6 border border-stone-200/80 hover:border-stone-300 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-700 mb-4 group-hover:bg-[#ff4b2b] group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-stone-900 text-base mb-1.5 group-hover:text-[#ff4b2b] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-stone-500 text-xs leading-relaxed">
                      {cat.desc}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-1 text-xs font-bold text-stone-700 group-hover:text-[#ff4b2b] transition-colors">
                    <span>Explore</span>
                    <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>

        </div>
      </section>

      {/* =========================================================================
          FREQUENTLY ASKED QUESTIONS (ACCORDION)
          ========================================================================= */}
      <section className="py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-[11px] font-semibold tracking-[0.2em] text-stone-400 uppercase block mb-2">
              Troubleshooting & Support
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-stone-900 tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {[
              {
                q: 'How do I start preparing for ServiceNow CSA in 2026?',
                a: 'Begin by reviewing the official 2026 CSA exam blueprint on NowScripts. Set up a free ServiceNow Personal Developer Instance (PDI), complete the hands-on administration modules, practice creating tables, forms, and business rules, and follow our structured 4-week study plan.'
              },
              {
                q: 'What is the difference between CSA and CAD certifications?',
                a: 'The Certified System Administrator (CSA) tests foundational configuration, user roles, lists, forms, and basic administration. The Certified Application Developer (CAD) tests advanced application scoping, client and server-side scripting (GlideRecord, GlideAjax), REST API integrations, and Flow Designer automation.'
              },
              {
                q: 'Can I connect a local MID Server to my free PDI?',
                a: 'Yes! You can download the MID Server installer from your PDI (MID Server > Installation), install it on a local Windows or Linux machine, configure config.xml with your PDI credentials, and validate it. This enables real hands-on discovery and orchestration testing.'
              },
              {
                q: 'Are certificates verified on NowScripts?',
                a: 'Yes. When you complete roadmaps and interview evaluations, verifiable certificates are generated with unique IDs that can be verified publicly at /verify-certificate/:certificateId.'
              },
              {
                q: 'How can I contribute interview questions or report an error?',
                a: 'You can submit real interview questions via the "Submit an Interview" button in the navigation, or email our editorial team directly at support@nowscripts.in.'
              }
            ].map((faq, idx) => (
              <details 
                key={idx}
                className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 group transition-all open:shadow-xs"
              >
                <summary className="font-semibold text-stone-900 text-sm sm:text-base cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{faq.q}</span>
                  <span className="text-stone-400 group-open:rotate-180 transition-transform">
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </summary>
                <p className="mt-3 pt-3 border-t border-stone-100 text-stone-600 text-xs sm:text-sm leading-relaxed">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>

        </div>
      </section>

      {/* =========================================================================
          CONTACT SUPPORT CARD
          ========================================================================= */}
      <section className="pb-16 sm:pb-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-stone-900 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
            {/* Ambient subtle glow */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#ff4b2b]/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 text-center md:text-left flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-stone-300 text-xs font-medium mb-4">
                <Mail className="w-3.5 h-3.5 text-[#ff4b2b]" />
                <span>Dedicated Support</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2 tracking-tight">
                Still have questions?
              </h3>
              <p className="text-stone-300 text-xs sm:text-sm max-w-md leading-relaxed">
                Our team is here to assist you with learning roadmaps, bug reports, and certification prep inquiries.
              </p>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 shrink-0">
              <a 
                href="mailto:support@nowscripts.in"
                className="px-6 py-3 bg-white hover:bg-stone-100 text-stone-900 font-bold rounded-full text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center gap-2"
              >
                <Mail className="w-4 h-4" />
                <span>Email support@nowscripts.in</span>
              </a>
              <Link 
                to="/contact"
                className="px-6 py-3 bg-stone-800 hover:bg-stone-700 text-white font-medium rounded-full text-xs sm:text-sm border border-white/10 transition-all active:scale-95"
              >
                Contact Form
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Page Footer */}
      <DarkFooterSimple />
    </div>
  );
}
