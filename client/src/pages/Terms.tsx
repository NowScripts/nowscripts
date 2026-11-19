import React, { useState, useEffect } from 'react';
import { Printer, ListFilter, Globe, ChevronDown, Check } from 'lucide-react';
import { SEO } from '../components/SEO';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';

export default function Terms() {
  const [languageOpen, setLanguageOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');

  useEffect(() => {
    document.title = "Terms and Conditions - NowScripts";
    window.scrollTo(0, 0);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español' },
    { code: 'de', name: 'Deutsch' },
    { code: 'fr', name: 'Français' },
    { code: 'it', name: 'Italiano' },
    { code: 'pt', name: 'Português' },
    { code: 'ja', name: '日本語' },
    { code: 'hi', name: 'हिन्दी' },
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
        "name": "Terms and Conditions",
        "item": "https://www.nowscripts.in/terms"
      }
    ]
  };

  const legalDocumentSchema = {
    "@context": "https://schema.org",
    "@type": "DigitalDocument",
    "name": "NowScripts Terms and Conditions",
    "description": "Terms and conditions governing the access, educational use, and community interaction on NowScripts.",
    "url": "https://www.nowscripts.in/terms",
    "publisher": {
      "@type": "Organization",
      "name": "NowScripts",
      "url": "https://www.nowscripts.in/"
    },
    "dateModified": "2026-10-18"
  };

  return (
    <div className="bg-white min-h-screen text-[#111827] font-sans selection:bg-sky-200 dark:selection:bg-sky-400 selection:text-slate-900 dark:selection:text-slate-950">
      <SEO 
        title="Terms and Conditions - NowScripts"
        description="Review the terms and conditions governing your use of NowScripts, our educational content, developer tools, and community services."
        canonicalUrl="https://www.nowscripts.in/terms"
        schema={[breadcrumbSchema, legalDocumentSchema]}
      />

      {/* Main Document Container */}
      <main className="max-w-[860px] mx-auto px-6 sm:px-8 pt-8 sm:pt-12 pb-20">
        
        {/* Top Utility Bar: Print Button */}
        <div className="flex justify-end mb-4 print:hidden">
          <button
            onClick={handlePrint}
            type="button"
            className="p-2 text-gray-700 hover:text-black hover:bg-gray-100 rounded-md transition-colors"
            title="Print Terms and Conditions"
            aria-label="Print this page"
          >
            <Printer className="w-5 h-5" />
          </button>
        </div>

        {/* Main Document Title */}
        <h1 className="font-serif text-3xl sm:text-4xl md:text-[44px] font-normal text-gray-900 text-center tracking-tight mb-8">
          NowScripts Terms and Conditions
        </h1>

        {/* Controls Row: Effective Date & Language Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 print:hidden">
          <div className="text-sm sm:text-[15px] font-bold text-gray-900">
            Effective Date: <span className="font-semibold text-gray-800">18 Oct 2026</span>
          </div>

          {/* Language Selector Pill Button */}
          <div className="relative">
            <button
              onClick={() => setLanguageOpen(!languageOpen)}
              type="button"
              className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#EFEFEF] hover:bg-gray-200 text-gray-800 text-sm font-semibold rounded-full transition-colors"
              aria-expanded={languageOpen}
            >
              <ListFilter className="w-4 h-4 text-gray-700" />
              <span>Language</span>
            </button>

            {/* Dropdown Menu */}
            {languageOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-lg py-2 z-30 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  Select Language
                </div>
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setSelectedLanguage(lang.name);
                      setLanguageOpen(false);
                    }}
                    type="button"
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-between transition-colors"
                  >
                    <span>{lang.name}</span>
                    {selectedLanguage === lang.name && (
                      <Check className="w-4 h-4 text-emerald-600" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Summary of Changes Box */}
        <section className="mb-8 pt-2">
          <h2 className="text-base sm:text-[17px] font-bold text-gray-900 mb-2.5">
            Summary of Changes
          </h2>
          <p className="text-sm sm:text-[15px] text-gray-700 leading-relaxed mb-3">
            This summary is intended to help you better understand recent changes to NowScripts' Terms and how the changes may impact you. We encourage you to review the Terms in their entirety, along with the Privacy Statement.
          </p>
          <p className="text-sm sm:text-[15px] text-gray-700 mb-2">
            The most recent changes:
          </p>
          <ul className="space-y-1.5 text-sm sm:text-[15px] text-gray-700 list-disc pl-5 leading-relaxed">
            <li>
              In Sections 2 and 3, clarifying language regarding access and use of NowScripts Content and Your Content;
            </li>
            <li>
              In Section 10, updating our agreement to arbitrate disputes that cannot be resolved informally; and
            </li>
            <li>
              Improving legibility and otherwise simplifying the Terms.
            </li>
          </ul>
        </section>

        {/* Horizontal Divider */}
        <hr className="border-t border-gray-200 my-8" />

        {/* Welcome Intro Paragraph */}
        <p className="text-sm sm:text-[15px] text-gray-700 leading-relaxed mb-6">
          Welcome to NowScripts®, the world's premier online ServiceNow developer learning and career acceleration resource to build production-grade workflows, master platform architecture, and share technical discoveries with fellow practitioners. Please read the following Terms carefully, as they govern your use of products and services offered by NowScripts and our affiliates. To help you read these Terms, we have broken them down into the following sections:
        </p>

        {/* Numbered Table of Contents / Hyperlinked List */}
        <ol className="space-y-2 mb-12 text-sm sm:text-[15px] text-[#0A66C2] font-normal leading-relaxed list-decimal pl-6">
          <li>
            <a href="#intro" className="hover:underline">Introduction to Services</a>
          </li>
          <li>
            <a href="#content" className="hover:underline">NowScripts Content</a>
          </li>
          <li>
            <a href="#your-content" className="hover:underline">Your Content</a>
          </li>
          <li>
            <a href="#renewals" className="hover:underline">Renewals and Cancellations for NowScripts Services</a>
          </li>
          <li>
            <a href="#termination" className="hover:underline">Termination or Suspension of Your Account</a>
          </li>
          <li>
            <a href="#warranties" className="hover:underline">No Guarantees or Warranties</a>
          </li>
          <li>
            <a href="#liability" className="hover:underline">NowScripts' Limited Liability</a>
          </li>
          <li>
            <a href="#indemnity" className="hover:underline">Your Indemnity</a>
          </li>
          <li>
            <a href="#other-companies" className="hover:underline">Services Offered by Other Companies</a>
          </li>
          <li>
            <a href="#dispute-resolution" className="hover:underline">Dispute Resolution, Arbitration and Class Action Waiver</a>
          </li>
          <li>
            <a href="#miscellaneous" className="hover:underline">Miscellaneous</a>
          </li>
        </ol>

        {/* Horizontal Divider */}
        <hr className="border-t border-gray-200 my-8" />

        {/* =========================================================================
            DETAILED LEGAL SECTIONS
            ========================================================================= */}
        <div className="space-y-12 text-sm sm:text-[15px] text-gray-700 leading-relaxed">
          
          {/* Section 1 */}
          <section id="intro" className="scroll-mt-20">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              1. Introduction to Services
            </h2>
            <div className="space-y-3.5">
              <p>
                NowScripts ("NowScripts," "we," "us," or "our") provides a suite of educational technologies, curated learning paths (including CSA, CAD, CIS, ITSM, and ITOM), interactive project blueprints, technical interview preparation modules, code accelerators, community discussion boards, and digital certification verification (collectively, the "Services").
              </p>
              <p>
                <strong>Eligibility:</strong> You must be at least 13 years old (or at least 16 years old if residing in the European Economic Area or United Kingdom) to create an account or use our Services. By registering an account or otherwise accessing NowScripts, you represent that you meet these age requirements and possess the legal capacity to enter into a binding agreement.
              </p>
              <p>
                <strong>Account Registration & Security:</strong> To participate in community discussions, track your roadmap progress, or earn verified certification badges, you must create a NowScripts account. You agree to provide accurate, current, and complete registration information. You are solely responsible for safeguarding your login credentials and for all activities that occur under your account. You agree to notify us immediately at <a href="mailto:support@nowscripts.com" className="text-[#0A66C2] hover:underline">support@nowscripts.com</a> of any unauthorized access.
              </p>
              <p>
                <strong>Modifications to Services and Terms:</strong> We may update, enhance, or modify our Services and these Terms periodically to reflect evolving platform features, security standards, and legal requirements. When we make material changes, we will update the "Effective Date" at the top of this page. Your continued use of NowScripts following the posting of updated Terms constitutes your binding acceptance of the revised Terms.
              </p>
            </div>
          </section>

          {/* Section 2 */}
          <section id="content" className="scroll-mt-20">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              2. NowScripts Content
            </h2>
            <div className="space-y-3.5">
              <p>
                <strong>Ownership:</strong> All content made available on NowScripts—including educational text, module syllabi, flowcharts, architecture diagrams, question banks, interactive quizzes, video walk-throughs, proprietary software scripts, and user interface designs (the "NowScripts Content")—is the property of NowScripts or its licensors and is protected by copyright, trademark, and intellectual property laws.
              </p>
              <p>
                <strong>Limited Educational License:</strong> Subject to your ongoing compliance with these Terms, NowScripts grants you a personal, non-exclusive, non-transferable, revocable license to access, view, and read NowScripts Content solely for your individual, non-commercial education, skill development, and certification preparation.
              </p>
              <p>
                <strong>Use of Code Snippets:</strong> Code snippets, business rules, client scripts, script includes, and Flow Designer actions provided in our tutorials may be adapted and integrated into your personal development instances (PDIs) or employer environments for operational purposes. However, you may not package, redistribute, sublicense, or commercially resell our code libraries or course curricula as standalone training or competing services.
              </p>
              <p>
                <strong>Prohibited Conduct:</strong> You agree not to:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Scrape, crawl, harvest, or bulk-export NowScripts Content or interview question banks using automated bots, spiders, or scrapers;</li>
                <li>Ingest or train artificial intelligence models, large language models (LLMs), or machine learning systems on NowScripts proprietary courseware without prior written consent;</li>
                <li>Decompile, reverse-engineer, or attempt to derive the source code of any proprietary platform component;</li>
                <li>Remove, alter, or obscure any copyright notices, watermarks, or trademark attributions.</li>
              </ul>
            </div>
          </section>

          {/* Section 3 */}
          <section id="your-content" className="scroll-mt-20">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              3. Your Content
            </h2>
            <div className="space-y-3.5">
              <p>
                <strong>User Submissions:</strong> You may have the opportunity to submit, post, or publish articles, interview experiences, comments, questions, code examples, portfolio projects, and profile data (collectively, "Your Content"). You retain full ownership of the intellectual property rights in Your Content.
              </p>
              <p>
                <strong>License to NowScripts:</strong> By submitting or publishing Your Content on NowScripts, you grant NowScripts a non-exclusive, worldwide, royalty-free, perpetual, irrevocable, sublicensable, and transferable license to host, store, cache, reproduce, format, display, distribute, and promote Your Content across our platform and associated communication channels.
              </p>
              <p>
                <strong>Community Standards & Strict Restrictions:</strong> You represent and warrant that Your Content:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Does NOT disclose confidential, proprietary, or non-disclosure agreement (NDA) protected material belonging to your employers, clients, or third parties;</li>
                <li>Does NOT contain verbatim exam questions or official exam brain dumps that violate ServiceNow Certification Exam Candidate Agreements;</li>
                <li>Does NOT contain malicious software, viruses, corrupted scripts, or destructive payloads;</li>
                <li>Does NOT infringe upon any third party's copyright, patent, trademark, trade secret, or privacy rights;</li>
                <li>Is not abusive, harassing, defamatory, fraudulent, or unlawful.</li>
              </ul>
              <p>
                <strong>Content Moderation:</strong> NowScripts reserves the right, but is not obligated, to review, flag, edit, or remove any User Content at our sole discretion, without prior notice, if we believe it violates these Terms, infringes legal rights, or compromises community safety.
              </p>
            </div>
          </section>

          {/* Section 4 */}
          <section id="renewals" className="scroll-mt-20">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              4. Renewals and Cancellations for NowScripts Services
            </h2>
            <div className="space-y-3.5">
              <p>
                <strong>Free and Premium Tiers:</strong> NowScripts provides both freely accessible educational roadmaps and optional premium offerings, including verified certification testing, advanced hands-on lab sandbox access, and personalized mentorship tools.
              </p>
              <p>
                <strong>Billing and Automatic Renewal:</strong> If you purchase a subscription or recurring plan, you authorize NowScripts (or our designated payment processors) to charge your payment method on a recurring basis until you cancel. You are responsible for all applicable taxes and transaction fees.
              </p>
              <p>
                <strong>Cancellation:</strong> You may cancel your recurring subscription at any time through your Account Settings. Your cancellation will take effect at the conclusion of your current billing period, and you will maintain access to premium features until that date.
              </p>
              <p>
                <strong>Refund Policy:</strong> Due to the immediate digital delivery and interactive nature of developer courseware, interview simulator access, and credentialing exams, payments are non-refundable once content has been accessed, except where required by mandatory consumer protection statutes.
              </p>
            </div>
          </section>

          {/* Section 5 */}
          <section id="termination" className="scroll-mt-20">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              5. Termination or Suspension of Your Account
            </h2>
            <div className="space-y-3.5">
              <p>
                <strong>Termination by NowScripts:</strong> We reserve the right to suspend or terminate your account and restrict your access to all or part of our Services immediately, without prior notice or liability, for any reason, including:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Breach or violation of any provision of these Terms or Community Standards;</li>
                <li>Attempted automated scraping, denial-of-service, or infrastructure tampering;</li>
                <li>Account credential sharing, unauthorized reselling, or commercial exploitation;</li>
                <li>Requests by law enforcement or government agencies.</li>
              </ul>
              <p>
                <strong>Termination by You:</strong> You may terminate your account at any time by navigating to your profile settings or submitting an account deletion request to <a href="mailto:support@nowscripts.com" className="text-[#0A66C2] hover:underline">support@nowscripts.com</a>. Upon termination, your right to access private account dashboards ceases, but public forum contributions and anonymized statistics may be retained pursuant to our Privacy Policy.
              </p>
            </div>
          </section>

          {/* Section 6 */}
          <section id="warranties" className="scroll-mt-20">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              6. No Guarantees or Warranties
            </h2>
            <div className="space-y-3.5">
              <p>
                <strong>"AS IS" and "AS AVAILABLE":</strong> All Services and NowScripts Content are provided strictly on an "AS IS" and "AS AVAILABLE" basis. To the maximum extent permitted by law, NowScripts disclaims all warranties of any kind, whether express, implied, or statutory, including warranties of merchantability, fitness for a particular purpose, title, and non-infringement.
              </p>
              <p>
                <strong>Independent Educational Platform:</strong> <em>NowScripts is an independent learning community and platform. NowScripts is NOT affiliated with, sponsored by, authorized by, or endorsed by ServiceNow, Inc.</em> "ServiceNow," the ServiceNow logo, "Now Platform," "ITSM," "ITOM," and related names are registered trademarks of ServiceNow, Inc. Any references to ServiceNow products are made strictly for educational, descriptive, and nominative fair use purposes.
              </p>
              <p>
                <strong>No Career, Exam, or Employment Guarantees:</strong> While our curricula, mock questions, and roadmaps are developed to reflect industry standards, NowScripts does not guarantee that using our platform will result in passing official certification exams (such as CSA, CAD, or CIS), securing employment offers, or achieving specific salary benchmarks.
              </p>
              <p>
                <strong>Code Execution Disclaimer:</strong> All scripts, code samples, business rules, and architectural guidance are provided for instructional and testing purposes in sandboxes or Personal Developer Instances (PDIs). You assume full responsibility for reviewing, testing, and verifying any code prior to running or deploying it in enterprise, staging, or production environments.
              </p>
            </div>
          </section>

          {/* Section 7 */}
          <section id="liability" className="scroll-mt-20">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              7. NowScripts' Limited Liability
            </h2>
            <div className="space-y-3.5">
              <p>
                To the fullest extent permitted by applicable law, in no event shall NowScripts, its founders, directors, employees, partners, agents, or contributors be liable for any indirect, incidental, special, consequential, or punitive damages—including, without limitation, loss of profits, data corruption, loss of goodwill, system downtime, business interruption, or instance failure—resulting from:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Your access to, use of, or inability to access or use the Services;</li>
                <li>Any conduct or content of any third party or community member on the platform;</li>
                <li>Any code, script, or technical recommendation implemented in third-party or corporate instances;</li>
                <li>Unauthorized access, use, or alteration of your transmissions or data.</li>
              </ul>
              <p>
                <strong>Aggregate Liability Cap:</strong> In no event shall the total aggregate liability of NowScripts for all claims arising out of or related to these Terms or the Services exceed the greater of the total amount paid by you to NowScripts in the twelve (12) months preceding the claim, or one hundred United States dollars ($100 USD).
              </p>
            </div>
          </section>

          {/* Section 8 */}
          <section id="indemnity" className="scroll-mt-20">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              8. Your Indemnity
            </h2>
            <div className="space-y-3.5">
              <p>
                You agree to defend, indemnify, and hold harmless NowScripts, its founders, affiliates, directors, officers, employees, contractors, and agents from and against any and all claims, damages, obligations, losses, liabilities, costs, or debt, and expenses (including reasonable legal and attorneys' fees) arising out of or resulting from:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Your use of and access to the Services;</li>
                <li>Your violation of any provision of these Terms or the Community Standards;</li>
                <li>Your violation of any third-party right, including any intellectual property, confidentiality, NDA, or privacy right;</li>
                <li>Any claim that Your Content caused damage, infringement, or loss to a third party.</li>
              </ul>
            </div>
          </section>

          {/* Section 9 */}
          <section id="other-companies" className="scroll-mt-20">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              9. Services Offered by Other Companies
            </h2>
            <div className="space-y-3.5">
              <p>
                Our platform may contain links, references, or integrations with third-party software, cloud infrastructure, or external websites (e.g., ServiceNow Developer Program, GitHub, MongoDB, Google Cloud, and external identity providers).
              </p>
              <p>
                NowScripts does not control, supervise, or assume responsibility for the content, privacy policies, availability, or operational practices of any third-party platforms. When you access external services—such as logging into your personal developer instance or viewing external documentation—your interactions are governed solely by the terms and policies of those third-party providers.
              </p>
            </div>
          </section>

          {/* Section 10 */}
          <section id="dispute-resolution" className="scroll-mt-20">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              10. Dispute Resolution, Arbitration and Class Action Waiver
            </h2>
            <div className="space-y-3.5">
              <p>
                <strong>PLEASE READ THIS SECTION CAREFULLY. IT AFFECTS YOUR LEGAL RIGHTS, INCLUDING YOUR RIGHT TO FILE A LAWSUIT IN COURT.</strong>
              </p>
              <p>
                <strong>Informal Dispute Resolution:</strong> Before filing a claim or initiating formal arbitration, you and NowScripts agree to make a good-faith effort to resolve any dispute, controversy, or claim arising out of or relating to these Terms informally. You must send a written notice of dispute containing your name, email address, and a detailed description of the claim to <a href="mailto:legal@nowscripts.com" className="text-[#0A66C2] hover:underline">legal@nowscripts.com</a>. The parties will negotiate informally for at least thirty (30) business days following receipt of the notice.
              </p>
              <p>
                <strong>Binding Arbitration:</strong> If the dispute cannot be resolved through informal negotiations within thirty (30) days, the dispute shall be resolved through final and binding arbitration administered in accordance with applicable commercial arbitration rules. Arbitration shall be conducted on an individual basis before a single neutral arbitrator.
              </p>
              <p>
                <strong>Class Action Waiver:</strong> YOU AND NOWSCRIPTS AGREE THAT EACH PARTY MAY BRING CLAIMS AGAINST THE OTHER ONLY IN AN INDIVIDUAL CAPACITY, AND NOT AS A PLAINTIFF OR CLASS MEMBER IN ANY PURPORTED CLASS, COLLECTIVE, CONSOLIDATED, OR REPRESENTATIVE PROCEEDING. The arbitrator may not consolidate more than one person's claims or preside over any form of representative or class proceeding.
              </p>
              <p>
                <strong>Governing Law:</strong> These Terms and any dispute arising out of or related to these Terms or the Services shall be governed by and construed in accordance with the substantive laws of Telangana, India, without regard to its conflict of law principles.
              </p>
            </div>
          </section>

          {/* Section 11 */}
          <section id="miscellaneous" className="scroll-mt-20">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              11. Miscellaneous
            </h2>
            <div className="space-y-3.5">
              <p>
                <strong>Entire Agreement:</strong> These Terms, together with our Privacy Policy and any official guidelines posted on our platform, constitute the complete and exclusive agreement between you and NowScripts regarding your use of the Services, superseding all prior oral or written agreements.
              </p>
              <p>
                <strong>Severability:</strong> If any provision of these Terms is found to be unlawful, void, or unenforceable by an arbitrator or court of competent jurisdiction, that provision shall be enforced to the maximum extent permissible, and the remaining provisions shall continue in full force and effect.
              </p>
              <p>
                <strong>No Waiver:</strong> The failure of NowScripts to exercise or enforce any right or provision of these Terms shall not operate as a waiver of such right or provision.
              </p>
              <p>
                <strong>Assignment:</strong> You may not assign or transfer your rights or obligations under these Terms without our prior written consent. NowScripts may assign or transfer our rights and obligations under these Terms without restriction.
              </p>
              <p>
                <strong>Contact Us:</strong> If you have questions, inquiries, or feedback regarding these Terms and Conditions, please contact our legal team at:
              </p>
              <div className="bg-[#FAFAFA] border border-gray-200 rounded-xl p-5 mt-4 space-y-1.5 text-gray-800">
                <p className="font-bold text-gray-900">NowScripts Legal & Compliance</p>
                <p>Email: <a href="mailto:legal@nowscripts.com" className="text-[#0A66C2] hover:underline">legal@nowscripts.com</a> / <a href="mailto:kanamram@gmail.com" className="text-[#0A66C2] hover:underline">kanamram@gmail.com</a></p>
                <p>Address: Flat No. 101, Sri Sai Krishna Residency, H. No. 1-2-234/13, Arvind Nagar Colony, Domalguda, Himayatnagar, Hyderabad, Telangana, 500029, India</p>
              </div>
            </div>
          </section>

        </div>

      </main>

      {/* Footer */}
      <DarkFooterSimple />
    </div>
  );
}
