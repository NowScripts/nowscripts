import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Users, ArrowRight, ShieldCheck, CheckCircle2, RefreshCw, FileText } from 'lucide-react';
import LandingNavbar from '../components/LandingNavbar';
import { FooterV2 } from '../components/landing/FooterV2';
import { SEO } from '../components/SEO';
import { createBreadcrumbSchema, BASE_ORGANIZATION_SCHEMA } from '../utils/schemaHelper';

function GithubIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

// --- Custom Odin-style SVG Illustrations ---

function EducationIllustration({ className = "w-20 h-20" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path 
        d="M12 24C12 24 24 20 40 26C56 20 68 24 68 24V60C68 60 56 56 40 62C24 56 12 60 12 60V24Z" 
        fill="#FEF3C7" 
        stroke="#D97706" 
        strokeWidth="3.5" 
        strokeLinejoin="round" 
      />
      <path d="M40 26V62" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 33C26 31 33 32 35 33" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20 41C26 39 33 40 35 41" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20 49C26 47 33 48 35 49" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M45 33C47 32 54 31 60 33" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M45 41C47 40 54 39 60 41" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M45 49C47 48 54 47 60 49" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M40 26L48 18H32L40 26Z" fill="#D97706" />
    </svg>
  );
}

function BuildIllustration({ className = "w-20 h-20" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Keyboard Base */}
      <rect x="14" y="24" width="52" height="30" rx="6" fill="#D97706" />
      <rect x="18" y="28" width="44" height="22" rx="4" fill="#B45309" />
      {/* Key rows */}
      <circle cx="24" cy="34" r="2" fill="#FEF3C7" />
      <circle cx="32" cy="34" r="2" fill="#FEF3C7" />
      <circle cx="40" cy="34" r="2" fill="#FEF3C7" />
      <circle cx="48" cy="34" r="2" fill="#FEF3C7" />
      <circle cx="56" cy="34" r="2" fill="#FEF3C7" />
      <circle cx="26" cy="40" r="2" fill="#FEF3C7" />
      <circle cx="34" cy="40" r="2" fill="#FEF3C7" />
      <circle cx="42" cy="40" r="2" fill="#FEF3C7" />
      <circle cx="50" cy="40" r="2" fill="#FEF3C7" />
      <rect x="30" y="44" width="20" height="3" rx="1.5" fill="#FEF3C7" />
      {/* Hands Typing */}
      <path d="M22 66C22 58 26 50 28 48C30 46 32 48 32 52L30 66H22Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
      <path d="M58 66C58 58 54 50 52 48C50 46 48 48 48 52L50 66H58Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
    </svg>
  );
}

function SupportIllustration({ className = "w-20 h-20" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Top Left User */}
      <circle cx="26" cy="24" r="6" fill="#D97706" />
      <path d="M16 40C16 34 20 32 26 32C32 32 36 34 36 40H16Z" fill="#D97706" />
      {/* Top Right User */}
      <circle cx="54" cy="24" r="6" fill="#D97706" />
      <path d="M44 40C44 34 48 32 54 32C60 32 64 34 64 40H44Z" fill="#D97706" />
      {/* Connecting Lines */}
      <path d="M26 40L40 50L54 40" stroke="#0D9488" strokeWidth="2.5" strokeDasharray="3 3" />
      {/* Bottom Center User */}
      <circle cx="40" cy="52" r="7" fill="#0D9488" />
      <path d="M28 70C28 62 33 60 40 60C47 60 52 62 52 70H28Z" fill="#0D9488" />
    </svg>
  );
}

function OpenSourceIllustration({ className = "w-20 h-20" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Globe */}
      <circle cx="40" cy="30" r="16" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
      <path d="M24 30H56" stroke="#0D9488" strokeWidth="2" />
      <path d="M40 14C45 19 47 25 47 30C47 35 45 41 40 46C35 41 33 35 33 30C33 25 35 19 40 14Z" stroke="#0D9488" strokeWidth="2" fill="none" />
      {/* 3 People at bottom */}
      <circle cx="22" cy="54" r="5" fill="#D97706" />
      <path d="M14 68C14 62 18 61 22 61C26 61 30 62 30 68H14Z" fill="#D97706" />
      <circle cx="40" cy="50" r="6" fill="#B45309" />
      <path d="M30 68C30 60 34 58 40 58C46 58 50 60 50 68H30Z" fill="#B45309" />
      <circle cx="58" cy="54" r="5" fill="#D97706" />
      <path d="M50 68C50 62 54 61 58 61C62 61 66 62 66 68H50Z" fill="#D97706" />
    </svg>
  );
}

export default function AboutUs() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const breadcrumbSchema = createBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "About", url: "/about" }
  ]);

  const organizationSchema = {
    ...BASE_ORGANIZATION_SCHEMA,
    "founder": [
      {
        "@type": "Person",
        "name": "Kanam Ramu",
        "jobTitle": "Founder",
        "sameAs": "https://www.linkedin.com/in/kanamramu581/"
      }
    ]
  };

  return (
    <div className="bg-white dark:bg-gray-900 min-h-screen text-gray-800 dark:text-gray-100 font-sans antialiased flex flex-col selection:bg-sky-200 dark:selection:bg-sky-400 selection:text-slate-900 dark:selection:text-slate-950">
      <SEO 
        title="About NowScripts | High Quality ServiceNow Education & Community"
        description="Learn about NowScripts, our open source mission, hands-on learning methodology, and the team empowering ServiceNow professionals worldwide."
        canonicalUrl="https://www.nowscripts.in/about"
        schema={[
          breadcrumbSchema,
          organizationSchema,
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            "name": "About NowScripts",
            "description": "High quality ServiceNow developer education maintained by an open source community.",
            "url": "https://www.nowscripts.in/about"
          }
        ]}
      />

      <LandingNavbar />

      <main className="flex-1 pt-24 sm:pt-28">
        
        {/* ── 1. HERO SECTION (Exact Odin Centered Layout) ── */}
        <section className="max-w-3xl mx-auto px-6 pb-16 sm:pb-20 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-[42px] font-bold text-gray-900 dark:text-white tracking-tight mb-8">
            About NowScripts
          </h1>
          <p className="text-[17px] sm:text-[18px] text-gray-600 dark:text-gray-300 leading-[1.8] font-normal">
            NowScripts is one of those &ldquo;What I wish I had when I was learning&rdquo; resources. Not everyone has access to expensive enterprise training or the thousands of dollars required for official ServiceNow bootcamps and neither of those is right for everyone anyway. This project is designed to fill in the gap for people who are trying to master ServiceNow on their own but still want a high quality, production-grade education.
          </p>
        </section>

        {/* ── 2. WHAT YOU CAN EXPECT SECTION ── */}
        <section className="max-w-3xl mx-auto px-6 pb-20 sm:pb-28">
          <h2 className="text-center text-gray-700 dark:text-gray-200 text-2xl font-semibold mb-14 tracking-tight">
            What you can expect at NowScripts
          </h2>

          <div className="space-y-12 sm:space-y-14">
            
            {/* Feature 1: Roadmap */}
            <div className="sm:grid sm:grid-cols-12 sm:gap-x-8 items-center">
              <div className="flex sm:col-span-3 justify-center mb-4 sm:mb-0">
                <EducationIllustration />
              </div>
              <div className="sm:col-span-9 text-center sm:text-left space-y-2">
                <h3 className="text-[19px] font-bold text-gray-900 dark:text-white">
                  A full roadmap to becoming a developer
                </h3>
                <p className="text-[15px] sm:text-[16px] text-gray-600 dark:text-gray-300 leading-relaxed">
                  Our free, comprehensive curriculum will equip you to be an enterprise-ready ServiceNow developer, administrator, or architect, no matter your current experience level.
                </p>
              </div>
            </div>

            {/* Feature 2: Learn by doing */}
            <div className="sm:grid sm:grid-cols-12 sm:gap-x-8 items-center">
              <div className="flex sm:col-span-3 justify-center mb-4 sm:mb-0">
                <BuildIllustration />
              </div>
              <div className="sm:col-span-9 text-center sm:text-left space-y-2">
                <h3 className="text-[19px] font-bold text-gray-900 dark:text-white">
                  Learn by doing
                </h3>
                <p className="text-[15px] sm:text-[16px] text-gray-600 dark:text-gray-300 leading-relaxed">
                  The most effective learning happens while building real applications on Personal Developer Instances (PDIs), so we have strategically placed practical challenges throughout our curriculum. These projects will make a strong portfolio for you to showcase on your resume.
                </p>
              </div>
            </div>

            {/* Feature 3: Support */}
            <div className="sm:grid sm:grid-cols-12 sm:gap-x-8 items-center">
              <div className="flex sm:col-span-3 justify-center mb-4 sm:mb-0">
                <SupportIllustration />
              </div>
              <div className="sm:col-span-9 text-center sm:text-left space-y-2">
                <h3 className="text-[19px] font-bold text-gray-900 dark:text-white">
                  Receive support from others
                </h3>
                <p className="text-[15px] sm:text-[16px] text-gray-600 dark:text-gray-300 leading-relaxed">
                  <Link to="/community" className="underline hover:no-underline font-semibold text-gray-900 dark:text-white">
                    The maintainers of the curriculum
                  </Link>{' '}
                  run a developer community, with the help of countless other volunteers, where you can receive help with anything in our curriculum and real implementation questions.
                </p>
              </div>
            </div>

            {/* Feature 4: Open Source */}
            <div className="sm:grid sm:grid-cols-12 sm:gap-x-8 items-center">
              <div className="flex sm:col-span-3 justify-center mb-4 sm:mb-0">
                <OpenSourceIllustration />
              </div>
              <div className="sm:col-span-9 text-center sm:text-left space-y-2">
                <h3 className="text-[19px] font-bold text-gray-900 dark:text-white">
                  Open source and community driven
                </h3>
                <p className="text-[15px] sm:text-[16px] text-gray-600 dark:text-gray-300 leading-relaxed">
                  You can deepen your understanding and improve your GitHub skills by contributing to our open source curriculum, scripts library, and helping others in our community.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* ── 3. OVERVIEW OF NOWSCRIPTS (Stats & Cards in Gray Section) ── */}
        <section className="bg-gray-100 dark:bg-gray-800/20 border-y border-gray-200/60 dark:border-gray-800 py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <h2 className="text-center text-2xl font-semibold text-gray-900 dark:text-white mb-12 tracking-tight">
              Overview of NowScripts
            </h2>

            {/* 3 Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
              
              <div className="bg-white dark:bg-gray-800 rounded-lg p-8 text-center shadow-xs border border-gray-100 dark:border-gray-700">
                <p className="font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white tracking-tight">
                  1000+
                </p>
                <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm sm:text-base font-medium">
                  Learners
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg p-8 text-center shadow-xs border border-gray-100 dark:border-gray-700">
                <p className="font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white tracking-tight">
                  10+
                </p>
                <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm sm:text-base font-medium">
                  Contributors
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg p-8 text-center shadow-xs border border-gray-100 dark:border-gray-700">
                <p className="font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white tracking-tight">
                  2026
                </p>
                <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm sm:text-base font-medium">
                  Founded
                </p>
              </div>

            </div>

            {/* 2 Narrative Cards: Origin (2 cols) & Open Source (1 col) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Origin Card */}
              <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg p-8 sm:p-10 shadow-xs border border-gray-100 dark:border-gray-700 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-2xl text-gray-900 dark:text-white mb-5 tracking-tight">
                    Origin of NowScripts
                  </h3>
                  <div className="space-y-4 text-[15px] sm:text-[16px] text-gray-600 dark:text-gray-300 leading-relaxed font-normal">
                    <p>
                      NowScripts provides a free open source ServiceNow coding curriculum that can be taken entirely online. Since its inception, it has helped many students get hired as ServiceNow developers and has assisted countless administrators and architects in mastering enterprise scripting.
                    </p>
                    <p>
                      <a href="https://www.linkedin.com/in/kanamramu581/" target="_blank" rel="noopener noreferrer" className="font-semibold text-gray-900 dark:text-white underline hover:no-underline">
                        Kanam Ramu
                      </a>{' '}
                      founded NowScripts in 2026. Currently it is maintained and continually improved by an active team of ServiceNow professionals and volunteers, many of whom learned and built with us.
                    </p>
                    <p>
                      Many find success from NowScripts&apos; curriculum because of its hands-on approach with learning and emphasis on building real projects. The curriculum is meticulously curated to ensure the content is up-to-date with current releases including Washington DC and Xanadu.
                    </p>
                  </div>
                </div>
              </div>

              {/* Open Source Card */}
              <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-lg p-8 sm:p-10 shadow-xs border border-gray-100 dark:border-gray-700 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-5">
                    <a 
                      href="https://github.com/NowScripts" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-gray-900 dark:text-white hover:opacity-80 transition-opacity"
                      aria-label="View NowScripts on GitHub"
                    >
                      <GithubIcon className="w-8 h-8" />
                    </a>
                    <h3 className="font-bold text-2xl text-gray-900 dark:text-white tracking-tight">
                      Open Source
                    </h3>
                  </div>
                  <div className="space-y-4 text-[15px] text-gray-600 dark:text-gray-300 leading-relaxed font-normal">
                    <p>
                      This website and the curriculum it hosts are completely open source. That means anyone can work on new features or fix existing bugs on the website.
                    </p>
                    <p>
                      This also extends to the curriculum itself—anyone can contribute new lessons, add code snippets, and improve existing guides.
                    </p>
                    <p>
                      NowScripts would not be possible without the hard work of contributors from all across the world. If you&apos;re interested in helping us make NowScripts better, please find out{' '}
                      <a 
                        href="https://github.com/NowScripts" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="font-semibold text-gray-900 dark:text-white underline hover:no-underline"
                      >
                        how to contribute.
                      </a>
                    </p>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* ── 4. TEAM SECTION ── */}
        <section className="py-16 sm:py-20 px-6 max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight mb-3">
              Maintainers &amp; Team
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-base max-w-xl mx-auto">
              Built and curated by dedicated engineers passionate about making enterprise ServiceNow skills accessible to everyone.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-center">
            
            {/* Kanam Ramu */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700 shadow-xs flex flex-col items-center">
              <img
                src="/images/founder.png"
                alt="Kanam Ramu - Founder"
                className="w-28 h-28 rounded-full object-cover shadow-xs border-2 border-amber-400/30 mb-4"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                Kanam Ramu
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Founder &amp; Architect
              </p>
              <div className="flex items-center gap-2 mt-4">
                <a
                  href="https://www.linkedin.com/in/kanamramu581/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-7 h-7 rounded-full bg-[#0A66C2] text-white flex items-center justify-center text-xs font-bold hover:opacity-90 transition-opacity"
                  title="Connect on LinkedIn"
                >
                  in
                </a>
                <a
                  href="mailto:kanamram@gmail.com"
                  className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  title="Send Email"
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Balu Nagulapalli */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700 shadow-xs flex flex-col items-center">
              <img
                src="/images/balu-nagulapalli.jpg"
                alt="Balu Nagulapalli - Operations"
                className="w-28 h-28 rounded-full object-cover shadow-xs border-2 border-amber-400/30 mb-4"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                Balu Nagulapalli
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Operations &amp; Community
              </p>
              <div className="flex items-center gap-2 mt-4">
                <a
                  href="https://www.linkedin.com/in/balu-nagulapalli/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-7 h-7 rounded-full bg-[#0A66C2] text-white flex items-center justify-center text-xs font-bold hover:opacity-90 transition-opacity"
                  title="Connect on LinkedIn"
                >
                  in
                </a>
                <a
                  href="mailto:balunagulapalli22@gmail.com"
                  className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  title="Send Email"
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Community Maintainer 1 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700 shadow-xs flex flex-col items-center">
              <div className="w-28 h-28 rounded-full bg-amber-50 dark:bg-amber-950/30 border-2 border-dashed border-amber-200 dark:border-amber-800/40 flex flex-col items-center justify-center text-amber-600 dark:text-amber-400 mb-4">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                Curriculum Maintainers
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Content &amp; Code Review
              </p>
              <span className="inline-block mt-4 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                Open Source
              </span>
            </div>

            {/* Community Contributors */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700 shadow-xs flex flex-col items-center">
              <div className="w-28 h-28 rounded-full bg-teal-50 dark:bg-teal-950/30 border-2 border-dashed border-teal-200 dark:border-teal-800/40 flex flex-col items-center justify-center text-teal-600 dark:text-teal-400 mb-4">
                <GithubIcon className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                Global Contributors
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                10+ Contributors &amp; Growing
              </p>
              <a 
                href="https://github.com/NowScripts" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="inline-flex items-center gap-1 mt-4 text-[12px] font-semibold text-teal-700 dark:text-teal-300 hover:underline"
              >
                Join the team <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

          </div>
        </section>

        {/* ── 4.5. EDITORIAL PRINCIPLES & COMMUNITY STANDARDS ── */}
        <section id="editorial-policy" className="py-16 sm:py-20 px-6 max-w-6xl mx-auto border-t border-gray-200/60 dark:border-gray-800">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-3 border border-emerald-200 dark:border-emerald-800/60">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Editorial Standards &amp; Transparency
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight mb-3">
              Editorial Principles &amp; Technical Standards
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-base max-w-2xl mx-auto">
              Our editorial philosophy focuses on practical usefulness, safe coding practices, and community peer review as the ServiceNow platform evolves.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-xs flex flex-col">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">Developer-Tested Core Examples</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Core scripting tutorials (such as GlideRecord queries, Business Rules, and Script Includes) are authored and tested on ServiceNow Personal Developer Instances (PDIs) with an emphasis on production safety and performance.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-xs flex flex-col">
              <div className="w-10 h-10 rounded-lg bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 flex items-center justify-center mb-4">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">Release Alignment Focus</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                ServiceNow introduces family updates twice yearly. We focus our ongoing maintenance on core learning tracks (Administration, CAD, and ITSM) to align foundational concepts with current versions (Washington DC and Xanadu).
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-xs flex flex-col">
              <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 flex items-center justify-center mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">Open Community Peer Review</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                With a broad curriculum, community contributions are essential. If you notice an outdated API, broken code snippet, or release difference, our curriculum is open source on GitHub and we welcome pull requests and feedback.
              </p>
            </div>
          </div>
        </section>

        {/* ── 5. WANT TO CONTACT US? SECTION (with NowScripts Mascot) ── */}
        <section id="contact-us" className="max-w-4xl mx-auto px-6 mb-16">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xs border border-gray-200 dark:border-gray-700 p-8 sm:p-12 flex flex-col md:flex-row items-center gap-8 md:gap-12">
            
            {/* Left: Mascot Image */}
            <div className="flex-1 flex justify-center">
              <img 
                src="/images/nowscripts-mascot.png" 
                alt="NowScripts Mascot" 
                className="h-64 sm:h-72 w-auto object-contain drop-shadow-md"
              />
            </div>

            {/* Right: Contact Copy and Actions */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight">
                Want to contact us?
              </h2>
              <p className="text-gray-600 dark:text-gray-300 text-[15px] sm:text-[16px] leading-relaxed mb-8">
                Connect with our friendly community on{' '}
                <a 
                  href="https://discord.gg/22ubf5fVR" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="font-semibold underline hover:no-underline text-gray-900 dark:text-white"
                >
                  Discord
                </a>
                , a chat and networking platform, or{' '}
                <a 
                  href="mailto:kanamram@gmail.com" 
                  className="font-medium underline hover:no-underline text-gray-900 dark:text-white"
                >
                  send us an email
                </a>
                .
              </p>

              <div>
                <a
                  href="https://discord.gg/22ubf5fVR"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 font-semibold text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors shadow-xs text-sm"
                >
                  Chat on Discord
                </a>
              </div>
            </div>

          </div>
        </section>

        {/* ── 6. SUPPORT / GIVE BACK BANNER ── */}
        <section className="bg-gray-50 dark:bg-gray-900 py-14 px-6 text-center border-t border-gray-200/60 dark:border-gray-800">
          <div className="max-w-2xl mx-auto">
            <p className="text-[17px] sm:text-[18px] text-gray-700 dark:text-gray-300 leading-relaxed mb-6 font-normal">
              If you want to give back to our community, you can do so by contributing to our open source projects, or by supporting our educational mission.
            </p>
            <div className="flex items-center justify-center gap-4">
              <a
                href="https://github.com/NowScripts"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-[#0c6655] hover:bg-[#0a5547] text-white font-semibold text-sm rounded-md transition-colors shadow-xs"
              >
                Contribute
              </a>
              <Link
                to="/support"
                className="px-5 py-2.5 bg-[#0c6655] hover:bg-[#0a5547] text-white font-semibold text-sm rounded-md transition-colors shadow-xs"
              >
                Donate
              </Link>
            </div>
          </div>
        </section>

      </main>

      {/* ── 7. FOOTER ── */}
      <FooterV2 />
    </div>
  );
}
