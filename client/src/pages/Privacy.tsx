import React, { useState, useEffect } from 'react';
import { SEO } from '../components/SEO';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';

export default function Privacy() {
  const [activeTab, setActiveTab] = useState('everyone');
  const [activeSection, setActiveSection] = useState('intro');

  useEffect(() => {
    document.title = "Privacy Policy - NowScripts";
    window.scrollTo(0, 0);
  }, []);

  // Update active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const sections = [
        'intro',
        'values',
        'why-we-process',
        'your-rights',
        'where-we-send',
        'how-long',
        'how-we-protect',
        'cookies',
        'contact'
      ];

      const scrollPosition = window.scrollY + 200;

      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -90;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const tabs = [
    { id: 'everyone', label: 'For everyone' },
    { id: 'developers', label: 'For developers & learners' },
    { id: 'enterprise', label: 'For enterprise teams' },
    { id: 'contributors', label: 'For community contributors' },
    { id: 'partners', label: 'For partners & mentors' },
    { id: 'visitors', label: 'For platform visitors' },
  ];

  const sidebarLinks = [
    { id: 'intro', label: 'Introduction' },
    { id: 'values', label: 'Our values' },
    { id: 'why-we-process', label: 'Why we process your information' },
    { id: 'your-rights', label: 'Your rights over your information' },
    { id: 'where-we-send', label: 'Where we send your information' },
    { id: 'how-long', label: 'How long do we retain your information' },
    { id: 'how-we-protect', label: 'How we keep your information safe' },
    { id: 'cookies', label: 'Cookies and tracking technologies' },
    { id: 'contact', label: 'How to contact us' },
  ];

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
        "name": "Privacy Policy",
        "item": "https://www.nowscripts.in/privacy"
      }
    ]
  };

  const privacySchema = {
    "@context": "https://schema.org",
    "@type": "DigitalDocument",
    "name": "NowScripts Privacy Policy",
    "description": "How NowScripts collects, uses, and safeguards personal data for learners, developers, and visitors.",
    "url": "https://www.nowscripts.in/privacy",
    "dateModified": "2026-10-18"
  };

  return (
    <div className="bg-white min-h-screen text-[#212326] font-sans selection:bg-sky-200 dark:selection:bg-sky-400 selection:text-slate-900 dark:selection:text-slate-950">
      <SEO 
        title="Privacy Policy - NowScripts"
        description="Learn how NowScripts collects, processes, and protects your personal data and developer learning history."
        canonicalUrl="https://www.nowscripts.in/privacy"
        schema={[breadcrumbSchema, privacySchema]}
      />

      {/* =========================================================================
          SUB-NAVBAR / AUDIENCE TABS (Shopify Style)
          ========================================================================= */}
      <div className="border-b border-[#E1E3E5] bg-white sticky top-0 z-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 flex items-center gap-6 overflow-x-auto no-scrollbar">
          
          {/* Label + Divider */}
          <div className="flex items-center gap-4 py-3 shrink-0">
            <span className="text-sm font-semibold text-gray-900">Privacy Policy</span>
            <span className="h-4 w-[1px] bg-gray-300"></span>
          </div>

          {/* Horizontal Tabs */}
          <nav className="flex items-center gap-6 shrink-0" aria-label="Privacy audience">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  type="button"
                  className={`py-3.5 text-xs sm:text-[13px] font-semibold tracking-normal transition-colors relative whitespace-nowrap ${
                    isActive 
                      ? 'text-black' 
                      : 'text-[#6D7175] hover:text-black'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-black"></span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* =========================================================================
          HERO BANNER (Light Mint / Soft Ice Background)
          ========================================================================= */}
      <header className="bg-[#EEF8F5] py-16 sm:py-20 md:py-24 px-6 text-center border-b border-[#E1E3E5]/60">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-black text-[#1A1A1A] tracking-tight mb-4">
            Privacy Policy
          </h1>
          <p className="text-2xl sm:text-3xl text-[#525252] font-normal mb-6">
            How NowScripts handles your data
          </p>
          <p className="text-xs sm:text-sm text-[#737373] font-medium">
            Updated October 18, 2026
          </p>
        </div>
      </header>

      {/* =========================================================================
          MAIN TWO-COLUMN LAYOUT
          ========================================================================= */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* ---------------------------------------------------------------------
              LEFT COLUMN: Sticky Sidebar Navigation
              --------------------------------------------------------------------- */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-20">
            <nav className="space-y-4" aria-label="Privacy sections">
              {sidebarLinks.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => scrollTo(link.id)}
                    type="button"
                    className={`block w-full text-left text-[14px] leading-snug transition-all ${
                      isActive
                        ? 'border-l-[2px] border-black pl-3.5 font-bold text-black'
                        : 'pl-4 font-normal text-[#5c5f62] hover:text-black hover:font-medium'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* ---------------------------------------------------------------------
              RIGHT COLUMN: Main Privacy Policy Content
              --------------------------------------------------------------------- */}
          <main className="lg:col-span-8 space-y-16 text-[#303030] text-[15px] sm:text-[16px] leading-[1.8]">
            
            {/* Section 1: Introduction */}
            <section id="intro" className="scroll-mt-28">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-6 tracking-tight">
                Introduction
              </h2>
              <p className="mb-4">
                In our mission to make ServiceNow learning and developer enablement better for everyone at NowScripts, we collect and use information about you, our:
              </p>
              <ul className="space-y-2 mb-6 list-disc pl-5">
                <li>
                  <a href="#developers" onClick={(e) => { e.preventDefault(); setActiveTab('developers'); }} className="text-[#008060] font-medium underline hover:text-[#004C3F]">
                    developers & learners
                  </a>{' '}
                  who use NowScripts roadmaps, tutorials, interactive labs, and practice questions to accelerate their ServiceNow careers
                </li>
                <li>
                  <a href="#enterprise" onClick={(e) => { e.preventDefault(); setActiveTab('enterprise'); }} className="text-[#008060] font-medium underline hover:text-[#004C3F]">
                    enterprise teams
                  </a>{' '}
                  who leverage NowScripts implementation blueprints, code accelerators, and team skill assessments
                </li>
                <li>
                  <a href="#contributors" onClick={(e) => { e.preventDefault(); setActiveTab('contributors'); }} className="text-[#008060] font-medium underline hover:text-[#004C3F]">
                    community contributors
                  </a>{' '}
                  who publish technical blog posts, share interview experiences, and answer peer questions
                </li>
                <li>
                  <a href="#partners" onClick={(e) => { e.preventDefault(); setActiveTab('partners'); }} className="text-[#008060] font-medium underline hover:text-[#004C3F]">
                    partners and mentors
                  </a>{' '}
                  who review code, author curriculum modules, or provide certification coaching
                </li>
                <li>
                  visitors to{' '}
                  <a href="https://www.nowscripts.in" className="text-[#008060] font-medium underline hover:text-[#004C3F]">
                    NowScripts' websites
                  </a>
                  , or anyone contacting{' '}
                  <a href="mailto:support@nowscripts.com" className="text-[#008060] font-medium underline hover:text-[#004C3F]">
                    NowScripts support
                  </a>
                </li>
              </ul>
              <p>
                This Privacy Policy will help you better understand how we collect, use, and share your personal information. If we change our privacy practices, we may update this privacy policy. If any changes are significant, we will let you know by email or through an in-app notification.
              </p>
            </section>

            {/* Section 2: Our values */}
            <section id="values" className="scroll-mt-28 border-t border-[#E1E3E5] pt-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-6 tracking-tight">
                Our values
              </h2>
              <p className="mb-6">
                Trust is the foundation of the NowScripts community. We adhere to three core data stewardship principles:
              </p>

              <div className="space-y-6">
                <div className="border-l-2 border-[#008060] pl-4">
                  <h3 className="font-bold text-[#1A1A1A] text-lg mb-1">
                    1. Your data is your data
                  </h3>
                  <p className="text-[#525252]">
                    We believe your personal learning history, exam mock scores, and private project drafts belong strictly to you. We only collect the minimal information necessary to deliver, personalize, and secure your educational experience.
                  </p>
                </div>

                <div className="border-l-2 border-[#008060] pl-4">
                  <h3 className="font-bold text-[#1A1A1A] text-lg mb-1">
                    2. We protect your information from others
                  </h3>
                  <p className="text-[#525252]">
                    We will never sell, rent, license, or monetize your personal information or contact details to third-party data brokers, advertisers, or spammers. Period.
                  </p>
                </div>

                <div className="border-l-2 border-[#008060] pl-4">
                  <h3 className="font-bold text-[#1A1A1A] text-lg mb-1">
                    3. We give you full control
                  </h3>
                  <p className="text-[#525252]">
                    You can inspect your data, update your public profile, export your certificates and progress records, or permanently delete your account at any time directly through your account settings.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 3: Why we process your information */}
            <section id="why-we-process" className="scroll-mt-28 border-t border-[#E1E3E5] pt-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-6 tracking-tight">
                Why we process your information
              </h2>
              <p className="mb-4">
                We generally process your information when we need to fulfill a contractual obligation (e.g. to provide you with your course access and certificate verification), or where we or someone we work with has a legitimate business reason. These legitimate interests include:
              </p>
              <ul className="space-y-2 mb-6 list-disc pl-5">
                <li>Providing, maintaining, and improving NowScripts learning tools, code sandboxes, and interactive roadmaps</li>
                <li>Tracking your lesson progress, roadmap milestones, and practice quiz performance</li>
                <li>Verifying and issuing tamper-proof digital certificates of completion</li>
                <li>Preventing risk, fraud, automated content scraping, and abusive behavior across our community</li>
                <li>Providing customer support and answering technical inquiries</li>
                <li>Sending essential transactional notifications, password resets, and product updates (you can opt out of non-essential communications at any time)</li>
              </ul>
            </section>

            {/* Section 4: Your rights over your information */}
            <section id="your-rights" className="scroll-mt-28 border-t border-[#E1E3E5] pt-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-6 tracking-tight">
                Your rights over your information
              </h2>
              <p className="mb-4">
                We believe you should have control over your personal information regardless of where you live. Depending on your jurisdiction (such as under the European GDPR, California CCPA/CPRA, or India DPDP Act), you have the right to:
              </p>
              <ul className="space-y-2 mb-6 list-disc pl-5">
                <li><strong>Access:</strong> Request a copy of the personal information we hold about you</li>
                <li><strong>Correction:</strong> Update, amend, or correct inaccurate or incomplete profile details</li>
                <li><strong>Erasure:</strong> Request the deletion of your account and associated personal data</li>
                <li><strong>Portability:</strong> Obtain an export of your learning data, achievements, and submitted posts in a structured, machine-readable format</li>
                <li><strong>Withdraw Consent:</strong> Revoke consent for optional data processing (such as newsletter updates) without affecting prior lawful processing</li>
              </ul>
              <p>
                To exercise any of these rights, please visit your account profile settings or email us at{' '}
                <a href="mailto:privacy@nowscripts.com" className="text-[#008060] font-medium underline hover:text-[#004C3F]">
                  privacy@nowscripts.com
                </a>
                . We will respond to your request within thirty (30) days.
              </p>
            </section>

            {/* Section 5: Where we send your information */}
            <section id="where-we-send" className="scroll-mt-28 border-t border-[#E1E3E5] pt-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-6 tracking-tight">
                Where we send your information
              </h2>
              <p className="mb-4">
                To operate our global learning platform, NowScripts uses secure cloud infrastructure hosted in industry-leading data centers. We may transmit, process, and store your information outside your country of residence, including on servers located in India, the United States, and the European Union.
              </p>
              <p>
                Whenever we transfer personal information across international boundaries, we ensure appropriate safeguards are in place, including standard contractual clauses (SCCs) and robust encryption standards, ensuring your data remains protected under equivalent standards of data privacy laws.
              </p>
            </section>

            {/* Section 6: How long do we retain your information */}
            <section id="how-long" className="scroll-mt-28 border-t border-[#E1E3E5] pt-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-6 tracking-tight">
                How long do we retain your information
              </h2>
              <p className="mb-4">
                We retain your personal information only for as long as your account is active, or as necessary to provide you with our Services, comply with our legal obligations, resolve disputes, and enforce our agreements.
              </p>
              <p>
                If you choose to delete your account, we will erase your personal identification records within thirty (30) days, except for anonymized aggregated analytics and public forum discussions which may be anonymized to preserve discussion context.
              </p>
            </section>

            {/* Section 7: How we keep your information safe */}
            <section id="how-we-protect" className="scroll-mt-28 border-t border-[#E1E3E5] pt-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-6 tracking-tight">
                How we keep your information safe
              </h2>
              <p className="mb-4">
                We implement industry-standard physical, technical, and organizational security controls to protect your personal information against unauthorized access, destruction, loss, alteration, or disclosure:
              </p>
              <ul className="space-y-2 mb-6 list-disc pl-5">
                <li>End-to-end transport layer security (TLS 1.2/1.3) with HTTPS encryption across all web traffic</li>
                <li>One-way cryptographic password hashing using salted bcrypt algorithms</li>
                <li>Role-based access controls (RBAC) ensuring only authorized engineers can access production databases</li>
                <li>Continuous automated vulnerability scanning and DDoS mitigation</li>
              </ul>
            </section>

            {/* Section 8: Cookies and tracking technologies */}
            <section id="cookies" className="scroll-mt-28 border-t border-[#E1E3E5] pt-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-6 tracking-tight">
                Cookies and tracking technologies
              </h2>
              <p className="mb-4">
                NowScripts uses cookies and local storage tokens strictly for essential functionality and basic analytics:
              </p>
              <ul className="space-y-2 mb-6 list-disc pl-5">
                <li><strong>Essential Authentication:</strong> Secure session cookies and JWT tokens to keep you logged in and verify your authorization</li>
                <li><strong>User Preferences:</strong> Storing your preferred theme, reading mode, and code viewer settings</li>
                <li><strong>Aggregated Telemetry:</strong> Anonymized performance telemetry to detect slow queries and optimize page speed</li>
              </ul>
              <p>
                We do NOT deploy intrusive cross-site tracking pixels or sell behavioural advertising data to third-party ad networks.
              </p>
            </section>

            {/* Section 9: How to contact us */}
            <section id="contact" className="scroll-mt-28 border-t border-[#E1E3E5] pt-12 pb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-6 tracking-tight">
                How to contact us
              </h2>
              <p className="mb-4">
                If you have questions, comments, or concerns about this Privacy Policy or your personal information, or if you would like to exercise any of your privacy rights, please reach out to our privacy officer:
              </p>
              
              <div className="bg-[#F6F6F7] border border-[#E1E3E5] rounded-xl p-6 space-y-2 text-sm sm:text-base text-[#303030]">
                <p className="font-bold text-[#1A1A1A]">NowScripts Data Protection Officer</p>
                <p>Email: <a href="mailto:privacy@nowscripts.com" className="text-[#008060] font-medium underline hover:text-[#004C3F]">privacy@nowscripts.com</a> / <a href="mailto:kanamram@gmail.com" className="text-[#008060] font-medium underline hover:text-[#004C3F]">kanamram@gmail.com</a></p>
                <p>Address: Flat No. 101, Sri Sai Krishna Residency, H. No. 1-2-234/13, Arvind Nagar Colony, Domalguda, Himayatnagar, Hyderabad, Telangana, 500029, India</p>
              </div>
            </section>

          </main>

        </div>
      </div>

      {/* Footer */}
      <DarkFooterSimple />
    </div>
  );
}
