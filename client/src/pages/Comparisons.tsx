import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Scale,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';
import {
  createBreadcrumbSchema,
  createCollectionPageSchema
} from '../utils/schemaHelper';
import {
  ALL_COMPARISONS,
  COMPARISON_CATEGORIES,
  FEATURED_COMPARISONS,
  getComparisonsByCategory
} from '../data/comparisons';

export default function Comparisons() {
  const pageUrl = 'https://www.nowscripts.in/compare';

  const breadcrumbSchema = createBreadcrumbSchema([
    { name: 'Home', url: 'https://www.nowscripts.in/' },
    { name: 'Compare', url: pageUrl }
  ]);

  const collectionSchema = createCollectionPageSchema({
    name: 'ServiceNow Comparisons & Alternatives',
    description:
      'Independent, source-linked comparisons of ServiceNow, ITSM platforms, certifications, and training options.',
    url: pageUrl,
    items: ALL_COMPARISONS.map((comparison) => ({
      name: comparison.title,
      url: `/compare/${comparison.slug}`,
      description: comparison.summary
    }))
  });

  return (
    <div className="bg-[#F8F5F0] min-h-screen text-[#171A1E] font-sans selection:bg-sky-200 selection:text-slate-900">
      <SEO
        title="ServiceNow Comparisons & Alternatives (2026) | NowScripts"
        description="Independent, source-linked comparisons of ServiceNow vs Jira Service Management, BMC Helix, Freshservice, Salesforce, and other platforms. Plus CSA vs CAD and training options."
        canonicalUrl={pageUrl}
        schema={[breadcrumbSchema, collectionSchema]}
      />

      {/* Hero */}
      <section className="relative pt-24 sm:pt-28 pb-14 sm:pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(13,56,128,0.08),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(245,158,11,0.08),transparent_40%)]" />
        <div className="relative max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-500">
              <li>
                <Link to="/" className="hover:text-[#171A1E] transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-[#171A1E]">Compare</li>
            </ol>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D8D2C8] bg-white/70 px-3 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#0D3880] mb-6">
              <ShieldCheck className="w-3.5 h-3.5" />
              Independent comparisons · No vendor sponsorship
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-medium tracking-tight leading-[1.06] text-[#171A1E]">
              ServiceNow comparisons,
              <br className="hidden sm:block" /> without the sales pitch.
            </h1>

            <p className="mt-6 text-base sm:text-lg text-gray-600 leading-relaxed max-w-2xl">
              Platform decisions are easier when the trade-offs are explicit. These guides compare
              ServiceNow and its alternatives by fit, complexity, pricing model, and career
              relevance — with sources linked and no paid placement.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs sm:text-sm font-medium text-gray-500">
              <span className="inline-flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-[#0D3880]" />
                {ALL_COMPARISONS.length} in-depth comparisons
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Sources linked at the bottom
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-600" />
                Updated December 2026
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured comparisons */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {FEATURED_COMPARISONS.map((comparison, index) => (
            <Link
              key={comparison.slug}
              to={`/compare/${comparison.slug}`}
              className={`group relative overflow-hidden rounded-2xl border p-7 sm:p-9 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_45px_rgba(0,0,0,0.10)] ${
                index === 0
                  ? 'bg-[#171A1E] border-[#171A1E] text-white'
                  : 'bg-white border-[#E8E4DD] text-[#171A1E]'
              }`}
            >
              <div
                className={`absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl ${
                  index === 0 ? 'bg-sky-400/20' : 'bg-amber-300/20'
                }`}
              />
              <div className="relative">
                <div className="flex items-center justify-between gap-4 mb-6">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                      index === 0
                        ? 'bg-white/10 text-sky-200'
                        : 'bg-[#F5F2EF] text-[#0D3880]'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Start here
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      index === 0 ? 'text-gray-400' : 'text-gray-600'
                    }`}
                  >
                    {comparison.readTime}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-serif font-medium tracking-tight leading-tight">
                  {comparison.title}
                </h2>
                <p
                  className={`mt-4 text-sm sm:text-base leading-relaxed ${
                    index === 0 ? 'text-gray-300' : 'text-gray-600'
                  }`}
                >
                  {comparison.summary}
                </p>

                <span
                  className={`mt-7 inline-flex items-center gap-2 text-sm font-semibold ${
                    index === 0 ? 'text-white' : 'text-[#0D3880]'
                  }`}
                >
                  Read the comparison
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Comparison categories */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="space-y-16 sm:space-y-20">
          {COMPARISON_CATEGORIES.map((category) => {
            const comparisons = getComparisonsByCategory(category.id);
            if (comparisons.length === 0) return null;

            return (
              <div key={category.id}>
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-7">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-serif font-medium tracking-tight">
                      {category.label}
                    </h2>
                    <p className="mt-2 text-sm sm:text-base text-gray-600 max-w-2xl">
                      {category.description}
                    </p>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                    {comparisons.length} {comparisons.length === 1 ? 'guide' : 'guides'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {comparisons.map((comparison) => (
                    <Link
                      key={comparison.slug}
                      to={`/compare/${comparison.slug}`}
                      className="group flex flex-col justify-between rounded-2xl border border-[#E8E4DD] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_35px_rgba(0,0,0,0.08)]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0D3880]">
                            {category.label}
                          </span>
                          <span className="text-[11px] font-medium text-gray-600">
                            {comparison.readTime}
                          </span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-serif font-medium leading-snug tracking-tight text-[#171A1E]">
                          {comparison.title}
                        </h3>
                        <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                          {comparison.summary}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#F0ECE6] pt-4">
                        <span className="text-[11px] font-medium text-gray-600">
                          Updated {comparison.updated}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171A1E] group-hover:text-[#0D3880] transition-colors">
                          Compare
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Methodology */}
      <section className="border-y border-[#E8E4DD] bg-white">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0D3880]">
              Methodology
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-serif font-medium tracking-tight">
              How these comparisons are written
            </h2>
            <p className="mt-4 text-sm sm:text-base text-gray-600 leading-relaxed">
              These guides are editorial research, not sponsored product pages. The goal is to help
              you ask better questions before a demo, a renewal, or a career move.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Scale,
                title: 'Fit over feature counts',
                body: 'A longer feature list does not make a platform the better choice. The comparison starts with operating model, team size, and process complexity.'
              },
              {
                icon: CheckCircle2,
                title: 'Pricing models, not sticker prices',
                body: 'Quote-based enterprise pricing and per-agent plans are not directly comparable. We explain the model and the hidden costs instead of pretending there is one number.'
              },
              {
                icon: ExternalLink,
                title: 'Sources you can check',
                body: 'Official product and pricing pages are linked at the bottom of each guide. Claims that cannot be sourced are framed as editorial judgment, not fact.'
              },
              {
                icon: Clock,
                title: 'Updated, not timeless',
                body: 'Platform packaging, AI features, and pricing change. Each guide carries an update date so you know how current the research is.'
              }
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E8E4DD] bg-[#FBF9F6] p-6"
              >
                <item.icon className="w-5 h-5 text-[#0D3880]" />
                <h3 className="mt-4 text-base font-semibold text-[#171A1E]">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-xs sm:text-sm text-gray-500 leading-relaxed max-w-3xl">
            Disclosure: NowScripts is an independent learning platform and is not affiliated with,
            sponsored by, or endorsed by ServiceNow, Atlassian, Salesforce, BMC, Freshworks, or any
            other vendor mentioned. No vendor pays for placement in these guides. Product names and
            logos are trademarks of their respective owners.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="relative overflow-hidden rounded-2xl bg-[#0D3880] px-6 py-10 sm:px-12 sm:py-14">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl" />
          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-200">
                <BookOpen className="w-3.5 h-3.5" />
                Keep learning
              </div>
              <h2 className="mt-3 text-2xl sm:text-3xl font-serif font-medium tracking-tight text-white">
                Comparing platforms is easier when you understand the work.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-blue-100 leading-relaxed">
                Build the ServiceNow fundamentals behind the sales pages. Start with a free learning
                path, then come back to the comparison with better questions.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                to="/paths"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#0D3880] transition-colors hover:bg-blue-50"
              >
                Browse learning paths
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/learn"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Explore lessons
              </Link>
            </div>
          </div>
        </div>
      </section>

      <DarkFooterSimple />
    </div>
  );
}
