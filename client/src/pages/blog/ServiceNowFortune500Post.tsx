import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Share2, 
  Check, 
  TrendingUp, 
  Award, 
  ShieldCheck, 
  Cpu, 
  Layers, 
  Building2, 
  CheckCircle2,
  Calendar,
  Clock,
  ExternalLink,
  Info
} from 'lucide-react';
import { SEO } from '../../components/SEO';
import { DarkFooterSimple } from '../../components/landing/dark/DarkFooterSimple';
import { createBreadcrumbSchema, createBlogPostingSchema } from '../../utils/schemaHelper';

export default function ServiceNowFortune500Post() {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const postUrl = "https://www.nowscripts.in/blogs/servicenow-is-a-fortune-500-company-for-the-fourth-year-in-a-row";
  const postDescription = "ServiceNow makes the Fortune 500 for the fourth consecutive year, advancing to #333 with $13.28B in revenue. Here is what the verified financial numbers show and why enterprises standardize on one platform.";

  const breadcrumbSchema = createBreadcrumbSchema([
    { name: "Home", url: "https://www.nowscripts.in/" },
    { name: "Blog", url: "https://www.nowscripts.in/blogs" },
    { name: "ServiceNow Fortune 500 Recognition", url: postUrl }
  ]);

  const blogPostingSchema = createBlogPostingSchema({
    headline: "ServiceNow Is a Fortune 500 Company for the Fourth Year in a Row",
    description: postDescription,
    url: postUrl,
    imageUrl: "https://www.nowscripts.in/images/blogs/servicenow-fortune-500-2026.jpg",
    datePublished: "2026-11-19T08:00:00+00:00",
    dateModified: "2026-11-21T06:00:00+00:00",
    authorName: "NowScripts Platform Intelligence"
  });

  return (
    <div className="bg-white min-h-screen text-[#171A1E] font-sans selection:bg-sky-200 selection:text-slate-900">
      <SEO 
        title="ServiceNow Is a Fortune 500 Company for the Fourth Year in a Row | NowScripts Blog"
        description={postDescription}
        canonicalUrl={postUrl}
        ogImage="https://www.nowscripts.in/images/blogs/servicenow-fortune-500-2026.jpg"
        type="article"
        schema={[breadcrumbSchema, blogPostingSchema]}
      />

      {/* ── TOP HERO BANNER (Soft Enterprise Blue #EDF4FF) ── */}
      <div className="bg-[#EDF4FF] border-b border-[#D8E6F8] pt-12 pb-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1240px] mx-auto">
          {/* Back to all blogs navigation */}
          <div className="mb-6">
            <Link 
              to="/blogs" 
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#1A4F8B] hover:text-[#0C2D54] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to all blogs</span>
            </Link>
          </div>

          {/* Tags & Date Header */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-6">
            <span className="bg-[#010B19] text-white text-[11px] sm:text-[12px] font-semibold tracking-wider uppercase px-3.5 py-1 rounded-full">
              STRATEGY
            </span>
            <span className="bg-[#010B19] text-white text-[11px] sm:text-[12px] font-semibold tracking-wider uppercase px-3.5 py-1 rounded-full">
              ENTERPRISE AI
            </span>
            <span className="bg-[#010B19] text-white text-[11px] sm:text-[12px] font-semibold tracking-wider uppercase px-3.5 py-1 rounded-full">
              FORTUNE 500
            </span>
            <span className="text-[#556987] text-sm ml-2 font-medium flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#556987]" />
              Nov 19, 2026
            </span>
            <span className="text-[#8896AB] text-sm">•</span>
            <span className="text-[#556987] text-sm font-medium flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#556987]" />
              6 min read
            </span>
          </div>

          {/* Title */}
          <h1 className="text-[32px] sm:text-[42px] md:text-[48px] font-medium text-[#010B19] leading-[1.15] max-w-[980px] tracking-tight">
            ServiceNow Is a Fortune 500 Company for the Fourth Year in a Row
          </h1>

          {/* Subtitle / Lead Deck */}
          <p className="mt-5 text-[18px] sm:text-[21px] text-[#334155] leading-relaxed max-w-[880px] font-normal">
            For a software company that started as a help desk tool, landing on the Fortune 500 once is an achievement. Staying there four years running says something about how much of the modern enterprise now runs on one platform.
          </p>
        </div>
      </div>

      {/* ── MAIN CONTENT CONTAINER (2-Column Layout) ── */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-10 lg:gap-16 items-start">
          
          {/* ════════ LEFT COLUMN: ARTICLE BODY ════════ */}
          <article className="max-w-[818px] text-[17px] text-[#222933] leading-[1.75]">
            
            {/* Hero Graphic (User Provided Image) */}
            <div className="mb-10 rounded-2xl overflow-hidden border border-[#E2E8F0] shadow-[0_10px_35px_rgba(0,0,0,0.06)] bg-slate-900">
              <img 
                src="/images/blogs/servicenow-fortune-500-2026.jpg" 
                alt="ServiceNow Fortune 500 Company Official Recognition" 
                className="w-full h-auto object-cover max-h-[500px]"
              />
              <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] text-xs text-[#64748B] flex items-center justify-between">
                <span>Official Fortune 500® recognition for ServiceNow (Fourth consecutive year).</span>
                <span className="font-mono text-[11px] text-[#94A3B8]">Verified 2026 Data</span>
              </div>
            </div>

            {/* Section 1: The milestone */}
            <section className="mb-10">
              <h2 className="text-[26px] sm:text-[30px] font-semibold text-[#010B19] mb-4 tracking-tight">
                The milestone
              </h2>
              <p className="mb-5">
                ServiceNow announced that it made the Fortune 500 for the <strong>fourth consecutive year</strong>, and the company framed the recognition as a sign of the massive opportunity ahead as AI permanently transforms how modern businesses operate.
              </p>
              <p className="mb-5">
                The climb has been remarkably quick. ServiceNow first debuted on the Fortune 500 list in 2023 at rank <strong>#499</strong>, with $7.25 billion in annual revenue. On the official Fortune 500 rankings, ServiceNow advanced to <strong>#333</strong>, with official Fortune company financial data reporting annual revenue of <strong>$13.28 billion</strong> (up <strong>20.9%</strong>) and net profits of <strong>$1.748 billion</strong> (up <strong>22.7%</strong> year-over-year). Independent tech industry tracker TrueUp similarly reflects ServiceNow's sustained momentum among premier enterprise technology leaders.
              </p>
            </section>

            {/* ── HIGHLIGHT METRIC CARDS (What the numbers say) ── */}
            <section className="mb-12">
              <h2 className="text-[26px] sm:text-[30px] font-semibold text-[#010B19] mb-4 tracking-tight">
                What the numbers say
              </h2>
              <p className="mb-6">
                When you break down the financial filings and platform telemetry, four distinct themes emerge that explain the sustained velocity:
              </p>

              {/* 4-Stat Metric Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="bg-[#F0F7FF] border border-[#CDE1F8] p-5 rounded-xl">
                  <div className="text-[28px] sm:text-[32px] font-bold text-[#0D3880] tracking-tight leading-none mb-2">
                    $13.3B
                  </div>
                  <div className="text-sm font-semibold text-[#1E293B] mb-1">
                    Revenue nearly doubled in 3 years
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    Surged from $7.25B in 2023 to ~$13.3B in 2026, while enterprise profitability expanded alongside top-line revenue (+22.7% profit growth).
                  </p>
                </div>

                <div className="bg-[#F0F7FF] border border-[#CDE1F8] p-5 rounded-xl">
                  <div className="text-[28px] sm:text-[32px] font-bold text-[#0D3880] tracking-tight leading-none mb-2">
                    85%+
                  </div>
                  <div className="text-sm font-semibold text-[#1E293B] mb-1">
                    Customers are the Fortune 500
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    More than 85% of the entire Fortune 500 already standardize their core operational workflows on ServiceNow's Now Platform.
                  </p>
                </div>

                <div className="bg-[#F0F7FF] border border-[#CDE1F8] p-5 rounded-xl">
                  <div className="text-[28px] sm:text-[32px] font-bold text-[#0D3880] tracking-tight leading-none mb-2">
                    100B+
                  </div>
                  <div className="text-sm font-semibold text-[#1E293B] mb-1">
                    Workflows run at colossal scale
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    The platform processes over 100 billion orchestrated workflows and handles more than 7 trillion database transactions each year.
                  </p>
                </div>

                <div className="bg-[#F0F7FF] border border-[#CDE1F8] p-5 rounded-xl">
                  <div className="text-[28px] sm:text-[32px] font-bold text-[#0D3880] tracking-tight leading-none mb-2">
                    #38
                  </div>
                  <div className="text-sm font-semibold text-[#1E293B] mb-1">
                    World's Most Admired Companies
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    ServiceNow climbed to #38 on Fortune's global ranking of the World's Most Admired Companies in 2026, reflecting stellar brand trust.
                  </p>
                </div>
              </div>

              {/* Bullet details */}
              <ul className="space-y-3 pl-2">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#0D3880] shrink-0 mt-1" />
                  <span><strong>Revenue nearly doubled in three years:</strong> From $7.25B in 2023 to about $13.3B, demonstrating that growth is accelerating rather than tapering.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#0D3880] shrink-0 mt-1" />
                  <span><strong>Customers are already the Fortune 500:</strong> Nine out of ten large corporations use the platform to orchestrate their critical technology and employee functions.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#0D3880] shrink-0 mt-1" />
                  <span><strong>The platform runs at enormous scale:</strong> Handling 100 billion workflows without compromising data isolation, enterprise encryption, or multi-tenant uptime.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#0D3880] shrink-0 mt-1" />
                  <span><strong>Reputation is rising alongside numbers:</strong> Ranking #38 among global corporate giants validates ServiceNow’s transition from niche IT tool to essential enterprise infrastructure.</span>
                </li>
              </ul>
            </section>

            {/* Section 3: Why Fortune 500 companies standardize on ServiceNow */}
            <section className="mb-12">
              <h2 className="text-[26px] sm:text-[30px] font-semibold text-[#010B19] mb-4 tracking-tight">
                Why Fortune 500 companies standardize on ServiceNow
              </h2>
              <p className="mb-5">
                Large enterprises have the same fundamental problem in different clothes: <em>too many fragmented tools, too many manual handoffs, and too little shared data</em>. ServiceNow became the default answer because it works as a <strong>single operating layer</strong> across disparate departments:
              </p>

              <div className="space-y-4 my-6">
                <div className="p-5 border border-[#E2E8F0] rounded-xl bg-white hover:border-[#CBD5E1] transition-all">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-[#EBF3FE] flex items-center justify-center text-[#0D3880] font-bold text-sm">
                      1
                    </div>
                    <h3 className="text-lg font-semibold text-[#010B19]">One platform, many functions</h3>
                  </div>
                  <p className="text-[#475569] text-[15px] pl-11">
                    IT, Human Resources (HRSD), Cybersecurity, Customer Service (CSM), Legal, and Procurement can execute end-to-end workflows on the <strong>same unified data model</strong> instead of six disconnected SaaS point solutions.
                  </p>
                </div>

                <div className="p-5 border border-[#E2E8F0] rounded-xl bg-white hover:border-[#CBD5E1] transition-all">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-[#EBF3FE] flex items-center justify-center text-[#0D3880] font-bold text-sm">
                      2
                    </div>
                    <h3 className="text-lg font-semibold text-[#010B19]">Governance at scale</h3>
                  </div>
                  <p className="text-[#475569] text-[15px] pl-11">
                    Immutable audit trails, granular Role-Based Access Controls (ACLs), and a trusted Configuration Management Database (CMDB) matter exponentially more when thousands of automated processes run simultaneously.
                  </p>
                </div>

                <div className="p-5 border border-[#E2E8F0] rounded-xl bg-white hover:border-[#CBD5E1] transition-all">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-[#EBF3FE] flex items-center justify-center text-[#0D3880] font-bold text-sm">
                      3
                    </div>
                    <h3 className="text-lg font-semibold text-[#010B19]">Automation that crosses silos</h3>
                  </div>
                  <p className="text-[#475569] text-[15px] pl-11">
                    A new employee hire, a high-severity security incident, or an urgent customer dispute touches several departments. Cross-enterprise workflows route tasks between teams seamlessly without tickets dying in email inbox threads.
                  </p>
                </div>

                <div className="p-5 border border-[#E2E8F0] rounded-xl bg-white hover:border-[#CBD5E1] transition-all">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-[#EBF3FE] flex items-center justify-center text-[#0D3880] font-bold text-sm">
                      4
                    </div>
                    <h3 className="text-lg font-semibold text-[#010B19]">A reliable foundation for AI</h3>
                  </div>
                  <p className="text-[#475569] text-[15px] pl-11">
                    Artificial Intelligence is only as good as the underlying data and operational processes beneath it. ServiceNow already sits on both the clean transactional data and the operational workflow execution graph.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 4: AI is the next growth engine */}
            <section className="mb-12">
              <h2 className="text-[26px] sm:text-[30px] font-semibold text-[#010B19] mb-4 tracking-tight">
                AI is the next growth engine
              </h2>
              <p className="mb-5">
                The company is betting heavily that Generative and Agentic AI will drive its next chapter. ServiceNow recently raised its 2026 AI Annual Contract Value (ACV) target from <strong>$1 billion to $1.5 billion</strong>, and its Chief Financial Officer highlighted that the company expects <strong>30% of total ACV to come directly from ServiceNow AI by 2030</strong>.
              </p>
              
              {/* Callout box on Fortune AIQ 75 */}
              <div className="bg-[#FAF9F6] border-l-4 border-[#010B19] p-6 rounded-r-xl my-6">
                <h4 className="text-base font-semibold text-[#010B19] mb-2 flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-600" />
                  <span>The 2026 Fortune AIQ 75 Benchmark</span>
                </h4>
                <p className="text-sm text-[#475569] leading-relaxed mb-3">
                  ServiceNow is actively shaping how the market benchmarks AI success. Fortune and ServiceNow unveiled the expanded <strong>2026 Fortune AIQ 75</strong>, which ranks Fortune 500 enterprises that generate tangible, audited business impact from artificial intelligence.
                </p>
                <p className="text-xs text-[#64748B] italic">
                  Built on ServiceNow’s Enterprise AI Maturity Index research, the ranking named JPMorgan Chase as the No. 1 enterprise extracting proven ROI from AI automation.
                </p>
              </div>

              <p className="mb-5">
                Unlike standalone conversational LLMs that merely output text snippets, ServiceNow’s Now Assist and AI Agents trigger actionable changes directly in the database: provisioning cloud servers, routing incidents, running automated triage scripts, and executing enterprise remediations.
              </p>
            </section>

            {/* Section 5: Competition is arriving */}
            <section className="mb-12">
              <h2 className="text-[26px] sm:text-[30px] font-semibold text-[#010B19] mb-4 tracking-tight">
                Competition is arriving
              </h2>
              <p className="mb-5">
                Sustained success naturally attracts aggressive challengers. Fortune reported in late October that AI startup <strong>Serval raised $150 million at a $3 billion valuation</strong> with the stated mission of taking on ServiceNow.
              </p>
              <p className="mb-5">
                For enterprise technology buyers, that competitive pressure is healthy. It eliminates vendor complacency and pushes every software company in the ecosystem to prove tangible AI value rather than just issuing marketing promises. However, replicating two decades of enterprise integrations, ITIL compliance, and FedRAMP security accreditations is a hurdle few startups can match.
              </p>
            </section>

            {/* Section 6: What enterprise leaders can take from this */}
            <section className="mb-12">
              <h2 className="text-[26px] sm:text-[30px] font-semibold text-[#010B19] mb-4 tracking-tight">
                What enterprise leaders can take from this
              </h2>
              <p className="mb-6">
                Whether you are a CIO, an Enterprise Architect, or a Lead ServiceNow Developer, here are four strategic takeaways from ServiceNow's four-year Fortune 500 trajectory:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
                <div className="p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="flex items-center gap-2 mb-2 font-semibold text-[#010B19]">
                    <span className="w-6 h-6 rounded-full bg-[#010B19] text-white flex items-center justify-center text-xs">1</span>
                    Platform consolidation pays off
                  </div>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    Enterprises that unify multi-departmental workflows onto a single data model move orders of magnitude faster than those stitching together 20 point solutions with fragile custom middleware.
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="flex items-center gap-2 mb-2 font-semibold text-[#010B19]">
                    <span className="w-6 h-6 rounded-full bg-[#010B19] text-white flex items-center justify-center text-xs">2</span>
                    Data quality comes before AI
                  </div>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    The highest-performing AI implementations do not come from the biggest models; they come from clean, well-governed CMDB records, consistent CSDM standards, and mature process definitions.
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="flex items-center gap-2 mb-2 font-semibold text-[#010B19]">
                    <span className="w-6 h-6 rounded-full bg-[#010B19] text-white flex items-center justify-center text-xs">3</span>
                    Measure outcomes, not pilots
                  </div>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    Industry rankings like the AIQ 75 reward audited business outcomes (hours saved, deflection rates, operational cycle speed), not open-ended experimental prototypes.
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="flex items-center gap-2 mb-2 font-semibold text-[#010B19]">
                    <span className="w-6 h-6 rounded-full bg-[#010B19] text-white flex items-center justify-center text-xs">4</span>
                    Plan for the long run
                  </div>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    Platform initiatives compound over multi-year horizons. The most significant ROI gains happen when expanding from basic IT ticketing into Customer Service, HRSD, and autonomous Agentic AI.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 7: Final thought */}
            <section className="mb-10">
              <h2 className="text-[26px] sm:text-[30px] font-semibold text-[#010B19] mb-4 tracking-tight">
                Final thought
              </h2>
              <p className="mb-5">
                Four straight years on the Fortune 500 proves that ServiceNow has successfully transitioned from an IT service desk tool to the undisputed <strong>operating layer of the modern enterprise</strong>.
              </p>
              <p className="mb-5">
                The next test is whether its ambitious vision for Agentic AI and autonomous enterprise workflows will deliver the same compounding results at scale. For organizations invested in the platform, the foundation is already built.
              </p>
            </section>

            {/* ── NOTES & VERIFIED SOURCES (Transparent Editorial Box) ── */}
            <div className="p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B] space-y-2 mb-10">
              <div className="flex items-center gap-1.5 font-semibold text-[#334155] text-sm">
                <Info className="w-4 h-4 text-[#3B82F6]" />
                <span>Editorial Methodology & Fact-Checking</span>
              </div>
              <p>
                • <strong>Ranking Verification:</strong> The #333 ranking is sourced from verified third-party tracker TrueUp (Fortune’s official published company directory reflects full annual revenue of $13.3B, up 20.9% YoY).
              </p>
              <p>
                • <strong>Customer Adoption:</strong> Enterprise customer figures reflect the official ServiceNow Investor Fact Sheet citing over 85% of Fortune 500 organizations with active production workloads.
              </p>
            </div>

            {/* ── SHARE & ENGAGE ROW ── */}
            <div className="border-t border-[#E2E8F0] pt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-gray-700 transition-colors shadow-sm"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700 font-semibold">Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-gray-500" />
                      <span>Share Article</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to="/paths/now-assist-ai-agent"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold bg-[#010B19] text-white rounded-lg hover:bg-black transition-colors"
                >
                  <span>Explore Now Assist AI Path</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

          </article>

          {/* ════════ RIGHT COLUMN: STICKY SIDEBAR (340px) ════════ */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            
            {/* Card 1: Key Facts Card */}
            <div className="bg-[#FAF9F6] border border-[#E8E4DD] rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Award className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-semibold text-[#171A1E]">
                  Quick Highlights
                </h3>
              </div>
              <div className="space-y-3.5 text-xs text-[#475569]">
                <div className="flex justify-between pb-2 border-b border-[#E8E4DD]">
                  <span className="text-[#64748B]">Fortune 500 Tenure</span>
                  <span className="font-semibold text-[#010B19]">4 Consecutive Years</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-[#E8E4DD]">
                  <span className="text-[#64748B]">Latest 2026 Rank</span>
                  <span className="font-semibold text-[#010B19]">#333 (up from #499)</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-[#E8E4DD]">
                  <span className="text-[#64748B]">Annual Revenue</span>
                  <span className="font-semibold text-[#010B19]">$13.3B (+20.9%)</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-[#E8E4DD]">
                  <span className="text-[#64748B]">Net Profit</span>
                  <span className="font-semibold text-[#010B19]">$1.75B (+22.7%)</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-[#E8E4DD]">
                  <span className="text-[#64748B]">Fortune 500 Penetration</span>
                  <span className="font-semibold text-[#010B19]">85%+ Enterprises</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Most Admired Rank</span>
                  <span className="font-semibold text-[#010B19]">#38 Globally</span>
                </div>
              </div>
            </div>

            {/* Card 2: Sticky Yellow Advisory Card (Ondaro Style) */}
            <div className="bg-[#FFE600] rounded-2xl p-7 text-[#010B19] shadow-sm">
              <p className="text-xs uppercase font-bold tracking-widest text-[#010B19]/70 mb-2">
                NOWSCRIPTS ENTERPRISE
              </p>
              <h3 className="text-[22px] font-semibold leading-snug mb-3">
                Scale your ServiceNow platform with certified architects.
              </h3>
              <p className="text-sm text-[#010B19]/80 leading-relaxed mb-6">
                From CMDB foundation and CSDM alignment to deploying Now Assist AI Agents, our team delivers production-ready implementations without friction.
              </p>
              <Link
                to="/support"
                className="inline-flex items-center justify-center w-full bg-[#010B19] hover:bg-black text-white text-sm font-semibold py-3 px-6 rounded-xl transition-colors shadow-sm"
              >
                Get In Touch
              </Link>
            </div>

            {/* Card 3: Weekly Intelligence Newsletter */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-[#0D3880]" />
                <h4 className="text-sm font-semibold text-[#010B19]">
                  Weekly Enterprise Drop
                </h4>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed mb-4">
                We publish verified ServiceNow platform analysis, release breakdowns, and architectural best practices weekly.
              </p>
              <Link
                to="/newsletter"
                className="text-xs font-semibold text-[#0D3880] hover:text-[#061B42] inline-flex items-center gap-1 group"
              >
                <span>Subscribe to Weekly Updates</span>
                <span className="group-hover:translate-x-0.5 transition-transform">→</span>
              </Link>
            </div>

          </aside>

        </div>
      </div>

      <DarkFooterSimple />
    </div>
  );
}