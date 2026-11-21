import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { SEO } from '../../components/SEO';
import { DarkFooterSimple } from '../../components/landing/dark/DarkFooterSimple';
import { createBreadcrumbSchema, createBlogPostingSchema } from '../../utils/schemaHelper';

export default function LawFirmsOndaroPost() {
  const [subscribed, setSubscribed] = useState(false);

  const postUrl = "https://www.nowscripts.in/blogs/why-law-firms-choose-servicenow-partner";
  const postDescription = "Discover why top global and mid-sized law firms choose NowScripts to modernize practice management, workplace delivery, IT asset management, and governed AI on ServiceNow.";

  const breadcrumbSchema = createBreadcrumbSchema([
    { name: "Home", url: "https://www.nowscripts.in/" },
    { name: "Blog", url: "https://www.nowscripts.in/blogs" },
    { name: "Why Law Firms Choose NowScripts", url: postUrl }
  ]);

  const blogPostingSchema = createBlogPostingSchema({
    headline: "Why Law Firms Choose NowScripts as Their ServiceNow Partner",
    description: postDescription,
    url: postUrl,
    imageUrl: "https://www.nowscripts.in/images/ondaro/hero_artboard.webp",
    datePublished: "2026-11-14T08:00:00+00:00",
    dateModified: "2026-11-19T06:00:00+00:00",
    authorName: "NowScripts Legal Enterprise Practice"
  });

  return (
    <div className="bg-white min-h-screen text-[#010B19] font-sans antialiased selection:bg-sky-200 selection:text-slate-900 dark:selection:bg-sky-400 dark:selection:text-slate-950">
      <SEO 
        title="Why Law Firms Choose NowScripts as Their ServiceNow Partner | NowScripts Blog"
        description={postDescription}
        canonicalUrl={postUrl}
        ogImage="https://www.nowscripts.in/images/ondaro/hero_artboard.webp"
        type="article"
        schema={[breadcrumbSchema, blogPostingSchema]}
      />

      {/* =========================================================================
          TOP HERO SECTION (Mint Green Background: #D7F5DD)
          ========================================================================= */}
      <section className="bg-[#D7F5DD] pt-8 sm:pt-12 pb-12 sm:pb-16 border-b border-[#C2EAC9]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Back Navigation Link */}
          <div className="mb-6">
            <Link 
              to="/blogs" 
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#010B19]/80 hover:text-[#010B19] transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to all articles</span>
            </Link>
          </div>

          {/* Category Pill Badges */}
          <div className="flex items-center gap-2 mb-4">
            <span className="bg-[#010B19] text-white text-[12px] font-medium px-3.5 py-1 rounded-full">
              Strategy
            </span>
            <span className="bg-[#010B19] text-white text-[12px] font-medium px-3.5 py-1 rounded-full">
              Blog
            </span>
            <span className="bg-[#010B19] text-white text-[12px] font-medium px-3.5 py-1 rounded-full">
              AI
            </span>
          </div>

          {/* Date */}
          <p className="text-[15px] sm:text-[16px] text-[#010B19] font-normal mb-3">
            Nov 4, 2026
          </p>

          {/* Article Title (H1) */}
          <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-medium text-[#010B19] tracking-tight leading-[1.15] max-w-4xl">
            Why Law Firms Choose NowScripts as Their ServiceNow Partner
          </h1>

        </div>
      </section>

      {/* =========================================================================
          MAIN ARTICLE + SIDEBAR LAYOUT (Two Columns)
          ========================================================================= */}
      <main className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* ─────────────────────────────────────────────────────────────────────
              LEFT COLUMN: MAIN ARTICLE (Width: max 818px)
              ───────────────────────────────────────────────────────────────────── */}
          <article className="lg:col-span-8 max-w-[818px] text-[16px] text-[#010B19] leading-[1.6] font-normal">
            
            {/* Featured Image */}
            <div className="w-full aspect-[16/9] rounded-[10px] overflow-hidden mb-8 bg-[#FAFAF9] border border-gray-100 shadow-xs">
              <img 
                src="/images/ondaro/hero_artboard.webp" 
                alt="Why Law Firms Choose NowScripts as Their ServiceNow Partner" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://ondarowave.com/hs-fs/hubfs/Artboard%201.webp?width=802&height=451&name=Artboard%201.webp';
                }}
              />
            </div>

            {/* Opening Paragraphs */}
            <p className="mb-5 text-[#010B19]">
              In a law firm, every minute an attorney spends waiting on a laptop fix, looking for the right request form, or chasing a meeting room is a minute that isn't going to clients.
            </p>

            <p className="mb-5 text-[#010B19]">
              That puts IT, HR, and operations teams at law firms under a specific kind of pressure. Service has to be fast, reliable, and seemless and has to work across offices, time zones, and practice groups.
            </p>

            <p className="mb-8 text-[#010B19]">
              The ServiceNow platform can meet those requirements. Getting there takes a partner who understands how firms run and that's where NowScripts comes in.
            </p>

            {/* Section 1: What makes legal different */}
            <h2 className="text-[28px] sm:text-[32px] font-medium text-[#010B19] mt-12 mb-5 tracking-tight leading-[1.2]">
              What makes legal different
            </h2>

            <p className="mb-5 text-[#010B19]">
              Law firms don't run like typical enterprises, and a ServiceNow program has to account for that.
            </p>

            <ul className="list-disc pl-6 space-y-3 mb-6 text-[#010B19]">
              <li>
                <strong>Attorney time is the scarcest resource.</strong> Self-service has to be simple enough that busy lawyers will actually use it.
              </li>
              <li>
                <strong>Global footprints create fragmentation.</strong> Offices often grow up with their own tools, entry points, and workarounds.
              </li>
              <li>
                <strong>Data quality carries real weight.</strong> Clean asset and configuration data supports security, audit readiness, and confident decisions.
              </li>
              <li>
                <strong>Hybrid work changed the office.</strong> Rooms, desks, catering, and AV now need to be booked and managed as a service.
              </li>
            </ul>

            <p className="mb-10 text-[#010B19]">
              NowScripts has worked through each of these points with firms of different sizes. The results below show what that looks like in practice.
            </p>

            {/* Section 2: One firm, one partnership, many wins */}
            <h2 className="text-[28px] sm:text-[32px] font-medium text-[#010B19] mt-12 mb-5 tracking-tight leading-[1.2]">
              One firm, one partnership, many wins
            </h2>

            <p className="mb-4 text-[#010B19]">
              One top 50 global law firm, with more than 1,000 attorneys, has worked with NowScripts across much of its ServiceNow platform over the years.
            </p>

            <p className="mb-6 text-[#010B19]">
              The work started with incident and change management and eventually grew to at one point, running five workstreams at the same time.
            </p>

            {/* Results Table */}
            <div className="w-full overflow-x-auto rounded-[10px] border border-gray-200 shadow-xs mb-8">
              <table className="w-full text-left border-collapse text-[14px] leading-relaxed">
                <thead>
                  <tr className="bg-[#171A1E] text-white">
                    <th className="py-3.5 px-4 font-semibold text-white w-[25%] border-r border-gray-700">Area</th>
                    <th className="py-3.5 px-4 font-semibold text-white w-[45%] border-r border-gray-700">What changed</th>
                    <th className="py-3.5 px-4 font-semibold text-white w-[30%]">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-[#010B19]">
                  <tr className="bg-white hover:bg-gray-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-bold border-r border-gray-100">AI and Now Assist</td>
                    <td className="py-3.5 px-4 border-r border-gray-100 text-[#2D3139]">
                      Activated Now Assist, Predictive Intelligence, and Knowledge AI using NowScripts's D.E.F.I.N.E. framework, with AI governance built on the firm's existing data governance
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#010B19]">
                      <strong>75% faster</strong> resolution for escalated incidents
                    </td>
                  </tr>
                  <tr className="bg-[#F5F2EF] hover:bg-amber-50/30 transition-colors">
                    <td className="py-3.5 px-4 font-bold border-r border-gray-200">IT Asset Management</td>
                    <td className="py-3.5 px-4 border-r border-gray-200 text-[#2D3139]">
                      Brought hardware and software asset management together in ServiceNow and retired a legacy app
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#010B19]">
                      <strong>30 hours a month</strong> saved through automated data validation
                    </td>
                  </tr>
                  <tr className="bg-white hover:bg-gray-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-bold border-r border-gray-100">Asset data quality</td>
                    <td className="py-3.5 px-4 border-r border-gray-100 text-[#2D3139]">
                      Automated cleanup of hardware models
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#010B19]">
                      <strong>90% reduction</strong> in model cleanup
                    </td>
                  </tr>
                  <tr className="bg-[#F5F2EF] hover:bg-amber-50/30 transition-colors">
                    <td className="py-3.5 px-4 font-bold border-r border-gray-200">Strategic Portfolio Management</td>
                    <td className="py-3.5 px-4 border-r border-gray-200 text-[#2D3139]">
                      Defined clear roles, business ownership, a documented SDLC, and an executive steering group tied to OKRs
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#010B19]">
                      <strong>2,179 stories</strong> completed and <strong>120%</strong> of sprint point goals achieved
                    </td>
                  </tr>
                  <tr className="bg-white hover:bg-gray-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-bold border-r border-gray-100">IT Operations Management</td>
                    <td className="py-3.5 px-4 border-r border-gray-100 text-[#2D3139]">
                      Set CMDB data governance, ran remediation sprints, and implemented Discovery
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#010B19]">
                      Live in <strong>5 months</strong>, with a more complete and reliable CMDB
                    </td>
                  </tr>
                  <tr className="bg-[#F5F2EF] hover:bg-amber-50/30 transition-colors">
                    <td className="py-3.5 px-4 font-bold border-r border-gray-200">Employee Center Pro</td>
                    <td className="py-3.5 px-4 border-r border-gray-200 text-[#2D3139]">
                      Built a single employee portal with a validated taxonomy, firm branding, and scalable knowledge management
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#010B19]">
                      <strong>One front door</strong> for services and knowledge
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* =====================================================================
                AI HIGHLIGHT CALLOUT CARD (Light Cyan: #DFFAFC)
                ===================================================================== */}
            <div className="bg-[#DFFAFC] rounded-[10px] p-6 sm:p-8 my-10 border border-[#CEF1F4] shadow-xs">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Left Side: Stats and Bullets */}
                <div className="md:col-span-7">
                  <h3 className="text-[22px] sm:text-[24px] font-medium text-[#010B19] mb-3 tracking-tight">
                    AI that delivered, not AI for show
                  </h3>
                  
                  <p className="text-[15px] text-[#010B19] mb-4 leading-relaxed">
                    The AI engagement shows why the earlier foundation work mattered. The firm didn't simply turn on AI. It started from cleaner data, clear governance, and a mature service model.
                  </p>

                  <p className="text-[15px] text-[#010B19] mb-3 leading-relaxed">
                    Comparing 183-day periods before and after Now Assist went live, across more than 22,000 incidents, the firm saw:
                  </p>

                  <ul className="list-disc pl-5 space-y-2 text-[14px] sm:text-[15px] text-[#010B19] mb-4">
                    <li><strong>75%</strong> faster resolution for escalated incidents</li>
                    <li><strong>41.8%</strong> reduction in mean time to resolve for cases with a single reassignment</li>
                    <li><strong>34.9%</strong> reduction in mean time to resolve for incidents with multiple reassignments</li>
                    <li><strong>74.8%</strong> reduction in total time spent investigating and resolving multi-reassignment incidents</li>
                    <li>Tier 1 resolution rising from <strong>78.6% to 79.7%</strong>, even as incident volume grew</li>
                  </ul>

                  <p className="text-[14px] sm:text-[15px] text-[#010B19] leading-relaxed">
                    The capabilities were deployed in about three months, with measurable impact within two quarters. The firm saved millions of business minutes and absorbed more demand without new bottlenecks.
                  </p>
                </div>

                {/* Right Side: Image + Button */}
                <div className="md:col-span-5 flex flex-col items-center">
                  <div className="w-full aspect-[4/3] rounded-[10px] overflow-hidden bg-white shadow-xs mb-4 border border-[#CEF1F4]">
                    <img 
                      src="/images/ondaro/ai_case_study.webp" 
                      alt="AI Global Law Firm Transformation Story" 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://ondarowave.com/hs-fs/hubfs/pexels-sora-shimazaki-5668844.webp?height=800&name=pexels-sora-shimazaki-5668844.webp';
                      }}
                    />
                  </div>

                  <Link 
                    to="/collaborate"
                    className="inline-flex items-center gap-2 bg-[#010B19] hover:bg-black text-white text-[13px] font-semibold py-2.5 px-4 rounded-full transition-colors shadow-xs w-full justify-center text-center"
                  >
                    <span>Read more about this AI transformation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

              </div>
            </div>

            {/* Section 3: In the CEO Words */}
            <h3 className="text-[22px] sm:text-[24px] font-medium text-[#010B19] mt-8 mb-4 tracking-tight">
              In the CEO Words
            </h3>

            <div className="space-y-4 my-6 pl-4 border-l-2 border-[#010B19]">
              <p className="text-[17px] text-[#010B19] italic leading-relaxed">
                "The data's better. It's aligned in a single place. We have transparency and more visibility into how work's getting done and the processes that we need to optimize."
              </p>
              <p className="text-[17px] text-[#010B19] italic leading-relaxed">
                "[NowScripts] is a true partner. It's one of the most important partnerships we have."
              </p>
            </div>

            {/* Section 4: Proven across the legal industry */}
            <h2 className="text-[28px] sm:text-[32px] font-medium text-[#010B19] mt-12 mb-5 tracking-tight leading-[1.2]">
              Proven across the legal industry
            </h2>

            <p className="mb-6 text-[#010B19]">
              NowScripts's legal experience goes well beyond a single client. The same approach has delivered results for firms and organizations with very different needs.
            </p>

            {/* Case 1: Mid-sized U.S. law firm */}
            <h3 className="text-[20px] sm:text-[22px] font-medium text-[#010B19] mt-8 mb-3 tracking-tight">
              A mid-sized U.S. law firm modernizes the hybrid office
            </h3>

            <p className="mb-4 text-[#010B19]">
              A distinguished firm with 16 U.S. offices, specializing in IP, regulatory affairs, and litigation, had staff splitting time between home and office. Room booking, catering, AV, and desk reservations lived on separate platforms.
            </p>

            <p className="mb-4 text-[#010B19]">
              NowScripts implemented ServiceNow Workplace Service Delivery and Reservation Management, mapped floor plans for all 16 offices, and connected Outlook for two-way room booking.
            </p>

            <ul className="list-disc pl-6 space-y-2 mb-4 text-[#010B19]">
              <li><strong>5 months</strong> from project start to go-live</li>
              <li><strong>2 legacy systems</strong> fully replaced</li>
              <li><strong>One unified system</strong> for office management</li>
            </ul>

            <p className="text-[16px] text-[#010B19] italic pl-4 border-l-2 border-[#010B19] my-4 leading-relaxed">
              "[NowScripts] is the second implementation partner I worked with, and they have far exceeded my previous experience. I would recommend them to anyone implementing ServiceNow."
            </p>

            {/* Case 2: Leading law school */}
            <h3 className="text-[20px] sm:text-[22px] font-medium text-[#010B19] mt-8 mb-3 tracking-tight">
              A leading law school streamlines HR
            </h3>

            <p className="mb-4 text-[#010B19]">
              A globally recognized leader in legal education faced the resource limits common in higher education. HR requests were hard to track, case and knowledge management weren't centralized, and onboarding was cumbersome.
            </p>

            <p className="mb-4 text-[#010B19]">
              Across two phases, NowScripts delivered Employee Center Pro, Enterprise Onboarding, HR Lifecycle Events, and HR Case and Knowledge Management. The school went live in <strong>4.5 months</strong>.
            </p>

            <p className="text-[16px] text-[#010B19] italic pl-4 border-l-2 border-[#010B19] my-4 leading-relaxed">
              "We trusted them wholeheartedly and could directly see that they always had our best interest in mind."
            </p>

            {/* Case 3: Law enforcement agency */}
            <h3 className="text-[20px] sm:text-[22px] font-medium text-[#010B19] mt-8 mb-3 tracking-tight">
              A law enforcement agency takes onboarding paperless
            </h3>

            <p className="mb-4 text-[#010B19]">
              A prominent law enforcement agency had an onboarding process that took six to eight months, with background checks running on paper and spreadsheets. A previous partner had fallen short.
            </p>

            <p className="mb-4 text-[#010B19]">
              NowScripts digitized the backgrounds process with an invitation-only applicant portal, centralized investigator case management, and launched Employee Center Pro for self-service. The agency went live in <strong>4.5 months</strong> with a paperless HR process.
            </p>

            <p className="text-[16px] text-[#010B19] italic pl-4 border-l-2 border-[#010B19] my-4 leading-relaxed">
              "There was never a time when [NowScripts] didn't have the answer or found a workaround."
            </p>

            {/* In-content Meeting Image */}
            <div className="w-full aspect-[16/10] rounded-[10px] overflow-hidden my-8 bg-[#FAFAF9] border border-gray-100 shadow-xs">
              <img 
                src="/images/ondaro/team_meeting.webp" 
                alt="Law Firm ServiceNow Advisory & Delivery Team" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://ondarowave.com/hs-fs/hubfs/pexels-august-de-richelieu-4427500-1.webp?width=1200&height=800&name=pexels-august-de-richelieu-4427500-1.webp';
                }}
              />
            </div>

            {/* Section 5: What legal leaders can take from this */}
            <h2 className="text-[28px] sm:text-[32px] font-medium text-[#010B19] mt-12 mb-5 tracking-tight leading-[1.2]">
              What legal leaders can take from this
            </h2>

            <p className="mb-5 text-[#010B19]">
              Across these engagements, a few lessons hold up.
            </p>

            <ol className="list-decimal pl-6 space-y-4 mb-8 text-[#010B19]">
              <li>
                <strong>Build the foundation before chasing AI.</strong> The strongest AI results came after sustained work on data quality, governance, and service design.
              </li>
              <li>
                <strong>Design for the people who use it.</strong> Attorneys and staff adopt tools that feel simple. Taxonomy, navigation, and branding matter as much as configuration.
              </li>
              <li>
                <strong>Phase the work.</strong> Stage-by-stage releases with sign-off at each step keep momentum and reduce risk.
              </li>
              <li>
                <strong>Choose a partner for the long run.</strong> The biggest gains came from a relationship that expanded as the firm's priorities did.
              </li>
            </ol>

            {/* =====================================================================
                BOTTOM CTA BOX: "Ready to see what's possible for your law firm?"
                ===================================================================== */}
            <div className="bg-[#F5F2EF] rounded-[10px] p-6 sm:p-8 my-10 border border-[#E8E4DD] shadow-xs">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Image */}
                <div className="md:col-span-5 flex justify-center">
                  <div className="w-full max-w-[280px] aspect-square rounded-[8px] overflow-hidden bg-white shadow-xs border border-gray-200">
                    <img 
                      src="/images/ondaro/strategy_consulting.webp" 
                      alt="NowScripts Strategy & Advisory" 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://ondarowave.com/hs-fs/hubfs/Strategy-ServiceNow-2-1325565887.webp?width=500&height=499&name=Strategy-ServiceNow-2-1325565887.webp';
                      }}
                    />
                  </div>
                </div>

                {/* Copy */}
                <div className="md:col-span-7">
                  <h3 className="text-[22px] sm:text-[24px] font-medium text-[#010B19] mb-3 tracking-tight">
                    Ready to see what's possible for your law firm?
                  </h3>
                  
                  <p className="text-[15px] text-[#010B19] mb-4 leading-relaxed">
                    Whether you're consolidating systems, modernizing the employee experience, or exploring AI, NowScripts brings the legal industry experience to help you move with confidence.
                  </p>

                  <p className="text-[15px] mb-6">
                    <Link 
                      to="/collaborate" 
                      className="font-bold underline text-[#010B19] hover:opacity-80 transition-opacity"
                    >
                      [Talk to our team]
                    </Link>{' '}
                    <span className="text-[#010B19]">about where your firm wants to go next.</span>
                  </p>

                  <div className="pt-2 flex items-center gap-2 text-xl font-bold tracking-tight text-[#010B19]">
                    <span>NowScripts</span>
                  </div>
                </div>

              </div>
            </div>

          </article>

          {/* ─────────────────────────────────────────────────────────────────────
              RIGHT COLUMN: STICKY SIDEBAR (Width: max 340px)
              (Badges card removed as requested)
              ───────────────────────────────────────────────────────────────────── */}
          <aside className="lg:col-span-4 w-full max-w-[340px] sticky top-24 space-y-6">

            {/* Yellow Card ("We're with you for what comes next") */}
            <div className="bg-[#FCE45B] rounded-[10px] p-6 sm:p-7 shadow-xs border border-amber-300/60 relative overflow-hidden">
              <h3 className="text-xl sm:text-2xl font-bold text-[#010B19] leading-snug mb-4">
                We're with you for what comes next
              </h3>

              <div className="space-y-3.5 text-[14px] text-[#010B19] leading-relaxed mb-6 font-normal">
                <p>
                  You're working in a rapidly shifting environment.
                </p>
                <p>
                  Global dynamics, AI advancements, heavy competition—the only certainty is change.
                </p>
                <p>
                  We get it. And we're here to help you harness the full potential of ServiceNow to simplify transformation.
                </p>
                <p className="font-semibold text-[#010B19]">
                  Let's navigate the future together.
                </p>
              </div>

              <Link
                to="/collaborate"
                className="inline-flex items-center gap-2 bg-[#010B19] hover:bg-black text-white text-[13px] font-semibold py-2.5 px-5 rounded-full transition-all shadow-xs"
              >
                <span>Get In Touch</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Related Learning Paths Card */}
            <div className="bg-white rounded-[10px] p-6 shadow-xs border border-gray-200">
              <h4 className="text-base font-bold text-[#010B19] mb-3">
                Related Learning Paths
              </h4>
              <p className="text-xs text-gray-600 mb-4 leading-relaxed">
                Explore the official ServiceNow architecture roadmaps powering enterprise legal operations:
              </p>
              <ul className="space-y-3 text-xs">
                <li>
                  <Link 
                    to="/paths/legal-contract-operations"
                    className="font-semibold text-sky-700 hover:text-sky-900 hover:underline block"
                  >
                    Legal & Contract Operations Path &rarr;
                  </Link>
                  <span className="text-gray-500 text-[11px]">Workflow automation & matter management</span>
                </li>
                <li>
                  <Link 
                    to="/paths/now-assist-ai-agent"
                    className="font-semibold text-sky-700 hover:text-sky-900 hover:underline block"
                  >
                    Now Assist & Agentic AI Path &rarr;
                  </Link>
                  <span className="text-gray-500 text-[11px]">Generative AI for case summarization</span>
                </li>
                <li>
                  <Link 
                    to="/paths/system-administrator"
                    className="font-semibold text-sky-700 hover:text-sky-900 hover:underline block"
                  >
                    System Administrator Foundation &rarr;
                  </Link>
                  <span className="text-gray-500 text-[11px]">Baseline platform configuration</span>
                </li>
              </ul>
            </div>

          </aside>

        </div>
      </main>

      {/* =========================================================================
          SUBSCRIBE SECTION (Newsletter Footer Area)
          ========================================================================= */}
      <section className="bg-[#FAF9F6] border-t border-[#EAE6DE] py-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mx-auto text-center">
            <h3 className="text-2xl sm:text-3xl font-medium text-[#010B19] tracking-tight mb-3">
              Subscribe to NowScripts Insights
            </h3>
            <p className="text-sm sm:text-base text-gray-600 mb-6">
              Get legal enterprise case studies, executive architectural briefs, and ServiceNow benchmarks delivered to your inbox.
            </p>

            {subscribed ? (
              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-50 text-emerald-800 text-sm font-semibold border border-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Thank you for subscribing!</span>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <input 
                  type="email" 
                  placeholder="Enter your work email"
                  className="px-4 py-2.5 rounded-lg border border-gray-300 text-sm text-[#010B19] focus:outline-hidden focus:border-[#010B19] bg-white min-w-[280px]"
                />
                <button
                  type="button"
                  onClick={() => setSubscribed(true)}
                  className="bg-[#010B19] hover:bg-black text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                >
                  Subscribe
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Standard Platform Dark Footer */}
      <DarkFooterSimple />
    </div>
  );
}
