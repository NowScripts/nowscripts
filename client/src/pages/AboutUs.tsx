import React, { useEffect } from 'react';
import { Mail } from 'lucide-react';
import { useAuth } from '../contexts/Auth';
import { useAppContext } from '../App';
import { SEO } from '../components/SEO';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';

export default function AboutUs() {
  const { isAuthenticated } = useAuth();
  const { hideNavbar } = useAppContext();

  useEffect(() => {
    document.title = "About Us - NowScripts";
  }, []);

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
        "name": "About",
        "item": "https://www.nowscripts.in/about"
      }
    ]
  };

  return (
    <div className="bg-white min-h-[calc(100vh-80px)] text-[#111928] font-sans selection:bg-now-primary/20 selection:text-now-primary w-full overflow-hidden">
      <SEO 
        title="About NowScripts | The ServiceNow Learning Platform"
        description="Learn about NowScripts, a platform that makes ServiceNow learning simple and practical."
        canonicalUrl="https://www.nowscripts.in/about"
        schema={[
          breadcrumbSchema,
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            "name": "About NowScripts",
            "description": "Making ServiceNow learning clear, practical, and actually understandable.",
            "url": "https://www.nowscripts.in/about"
          }
        ]}
      />
      {/* SECTION 1 - Statement Block */}
      <section className="pt-8 pb-12 md:pt-16 md:pb-20 px-4 md:px-8 max-w-7xl mx-auto">
        <Breadcrumbs />
        <div className="bg-[#FAFAFA] rounded-[1.5rem] p-8 md:p-12 lg:p-16 border border-gray-200/60 shadow-sm mt-8">
          <h1 className="text-3xl md:text-[44px] font-[800] text-black mb-12 md:mb-16 tracking-tight leading-[1.2] max-w-4xl mx-auto text-center">
            Making ServiceNow learning simple and practical.
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 max-w-5xl mx-auto text-left">
            <div className="space-y-6">
              <p className="text-[15px] md:text-[16px] text-[#333333] leading-[1.8] font-medium">
                NowScripts helps you learn ServiceNow in a simple and clear way.
              </p>
              <p className="text-[15px] md:text-[16px] text-[#333333] leading-[1.8] font-medium">
                We turn complex topics, documentation, and real examples into easy lessons.
              </p>
            </div>
            <div>
              <p className="text-[15px] md:text-[16px] text-[#333333] leading-[1.8] font-medium">
                You can follow learning paths, practice interview questions, and build your skills step by step.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 - Our Story & Timeline */}
      <section className="py-16 md:py-24 px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          
          {/* Left Column: Our Story */}
          <div className="flex flex-col">
            <h2 className="text-3xl md:text-4xl font-extrabold mb-8 text-[#111928] tracking-tight">Our Story</h2>
            <img
              src="/images/founder.png"
              alt="Kanam Ramu, founder of NowScripts"
              className="w-32 h-32 md:w-36 md:h-36 object-cover rounded-2xl mb-8 border border-gray-200 shadow-sm"
            />
            <div className="space-y-6 text-lg text-gray-600 leading-relaxed font-medium">
              <p>
                I am Kanam Ramu, the founder of NowScripts.
              </p>
              <p>
                I started NowScripts to make ServiceNow easier to learn, not only to help people pass exams.
              </p>
              <p>
                I collect useful information and turn it into learning paths, interview questions, and practical exercises.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="https://www.linkedin.com/in/kanamramu581/"
                  target="_blank"
                  rel="noreferrer"
                  title="Kanam Ramu on LinkedIn"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0A66C2] text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#084f96] hover:shadow-md"
                  aria-label="Connect with Kanam Ramu on LinkedIn"
                >
                  <span className="text-base font-black leading-none" aria-hidden="true">in</span>
                </a>
                <a
                  href="mailto:kanamram@gmail.com"
                  title="Email Kanam Ramu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-[#111928] shadow-sm transition hover:-translate-y-0.5 hover:border-[#FF5A5F] hover:shadow-md"
                  aria-label="Email Kanam Ramu"
                >
                  <Mail className="h-4 w-4 text-[#FF5A5F]" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Contributor: below the founder on mobile, beneath the main columns on desktop */}
          <div className="order-2 lg:order-3 lg:col-span-2 rounded-[1.5rem] border border-gray-200/70 bg-[#FAFAFA] p-8 md:p-12 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center gap-8">
              <img
                src="/images/balu-nagulapalli.jpg"
                alt="Balu Nagulapalli, founding member of NowScripts"
                className="w-28 h-28 md:w-36 md:h-36 object-cover rounded-2xl border border-gray-200 shadow-sm"
              />
              <div className="max-w-3xl">
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#FF5A5F] mb-3">
                  The people building NowScripts
                </p>
                <h2 className="text-3xl md:text-4xl font-extrabold text-[#111928] tracking-tight mb-5">
                  Founding Member
                </h2>
                <h3 className="text-2xl font-bold text-[#111928] mb-4">Balu Nagulapalli</h3>
                <p className="text-base md:text-lg text-gray-600 leading-relaxed font-medium">
                  A founding member of NowScripts who helps shape the platform and supports its growth.
                </p>
                <p className="mt-4 text-base md:text-lg text-gray-600 leading-relaxed font-medium">
                  He helps learners find clear guidance, practice with confidence, and grow their ServiceNow careers.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="https://www.linkedin.com/in/balu-nagulapalli/"
                target="_blank"
                rel="noreferrer"
                title="Balu Nagulapalli on LinkedIn"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0A66C2] text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#084f96] hover:shadow-md"
                aria-label="Connect with Balu Nagulapalli on LinkedIn"
              >
                <span className="text-base font-black leading-none" aria-hidden="true">in</span>
              </a>
              <a
                href="mailto:balunagulapalli22@gmail.com"
                title="Email Balu Nagulapalli"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-[#111928] shadow-sm transition hover:-translate-y-0.5 hover:border-[#FF5A5F] hover:shadow-md"
                aria-label="Email Balu Nagulapalli"
              >
                <Mail className="h-4 w-4 text-[#FF5A5F]" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Column: Timeline */}
          <div className="order-3 lg:order-2 flex flex-col">
            <h2 className="text-3xl md:text-4xl font-extrabold mb-12 text-[#111928] tracking-tight">Timeline</h2>
            
            <div className="relative ml-4 md:ml-2">
              {/* Vertical connecting line */}
              <div className="absolute left-[9px] top-3 bottom-0 w-[2px] bg-gray-200"></div>

              {/* Timeline Entry: 2026 */}
              <div className="relative pl-10 md:pl-12 pb-12">
                {/* Circle Marker */}
                <div className="absolute left-0 top-1.5 w-5 h-5 rounded-full bg-white border-[5px] border-[#FF5A5F]"></div>
                
                <div className="text-3xl md:text-4xl font-extrabold text-[#111928] mb-5 tracking-tight">2026</div>
                <ul className="space-y-4">
                  <li className="text-lg text-gray-600 leading-relaxed font-medium flex items-start gap-3">
                    <span className="text-[#FF5A5F] mt-2.5 text-[10px]">●</span>
                    <span>NowScripts founded.</span>
                  </li>
                  <li className="text-lg text-gray-600 leading-relaxed font-medium flex items-start gap-3">
                    <span className="text-[#FF5A5F] mt-2.5 text-[10px]">●</span>
                    <span>Started with CSA and CAD learning paths and interview practice.</span>
                  </li>
                </ul>
              </div>

              {/* Add more timeline entries here in the future following the same pattern */}
            </div>
          </div>

        </div>
      </section>

      <DarkFooterSimple />
    </div>
  );
}
