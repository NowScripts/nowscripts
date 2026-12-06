import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  HelpCircle,
  Link2,
  Scale,
  ShieldCheck
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { DarkFooterSimple } from '../components/landing/dark/DarkFooterSimple';
import {
  createArticleSchema,
  createBreadcrumbSchema,
  createFaqSchema
} from '../utils/schemaHelper';
import { getCategory, getComparisonBySlug } from '../data/comparisons';

const VERDICT_STYLES = [
  {
    card: 'border-[#BFD3EE] bg-[#F3F8FF]',
    icon: 'bg-[#0D3880] text-white',
    label: 'text-[#0D3880]'
  },
  {
    card: 'border-[#F0D7A8] bg-[#FFF9ED]',
    icon: 'bg-[#B45309] text-white',
    label: 'text-[#92400E]'
  },
  {
    card: 'border-[#BFE3CC] bg-[#F2FBF5]',
    icon: 'bg-[#047857] text-white',
    label: 'text-[#065F46]'
  }
];

export default function ComparisonView() {
  const { slug } = useParams<{ slug: string }>();
  const comparison = getComparisonBySlug(slug);
  const [copied, setCopied] = useState(false);

  if (!comparison) {
    return (
      <div className="min-h-screen bg-[#F8F5F0] px-4 py-32 text-center text-[#171A1E]">
        <SEO
          title="Comparison Not Found | NowScripts"
          description="This comparison guide could not be found."
          noindex={true}
        />
        <div className="mx-auto max-w-md rounded-2xl border border-[#E8E4DD] bg-white p-8 shadow-sm">
          <Scale className="mx-auto mb-4 h-10 w-10 text-[#0D3880]" />
          <h1 className="text-2xl font-semibold">Comparison not found</h1>
          <p className="mt-3 text-sm text-gray-600">
            The guide you are looking for may have moved or not been published yet.
          </p>
          <Link
            to="/compare"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#171A1E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to comparisons
          </Link>
        </div>
      </div>
    );
  }

  const category = getCategory(comparison.categoryId);
  const pageUrl = `https://www.nowscripts.in/compare/${comparison.slug}`;

  const breadcrumbSchema = createBreadcrumbSchema([
    { name: 'Home', url: 'https://www.nowscripts.in/' },
    { name: 'Compare', url: 'https://www.nowscripts.in/compare' },
    { name: comparison.title, url: pageUrl }
  ]);

  const articleSchema = createArticleSchema({
    headline: comparison.title,
    description: comparison.description,
    url: pageUrl,
    datePublished: comparison.published,
    dateModified: comparison.updatedISO,
    authorName: 'NowScripts Editorial Team',
    about: comparison.entities
  });

  const faqSchema = createFaqSchema(comparison.faqs);

  const toc = [
    { id: 'short-answer', label: 'The short answer' },
    { id: 'comparison-table', label: 'Comparison table' },
    ...comparison.sections.map((section) => ({ id: section.id, label: section.heading })),
    { id: 'faq', label: 'Frequently asked questions' },
    { id: 'sources', label: 'Sources' }
  ];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F5F0] font-sans text-[#171A1E] selection:bg-sky-200 selection:text-slate-900">
      <SEO
        title={`${comparison.seoTitle} | NowScripts`}
        description={comparison.description}
        canonicalUrl={pageUrl}
        type="article"
        keywords={comparison.keywords.join(', ')}
        schema={[breadcrumbSchema, articleSchema, faqSchema]}
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#E8E4DD] bg-[#FFF9F3] pt-24 pb-12 sm:pt-28 sm:pb-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(13,56,128,0.07),transparent_45%)]" />
        <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-gray-500 sm:text-sm">
              <li>
                <Link to="/" className="transition-colors hover:text-[#171A1E]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link to="/compare" className="transition-colors hover:text-[#171A1E]">
                  Compare
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="max-w-[260px] truncate text-[#171A1E] sm:max-w-none">
                {comparison.title}
              </li>
            </ol>
          </nav>

          <div className="max-w-4xl">
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-[#D8D2C8] bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#0D3880]">
                {category.label}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Independent comparison
              </span>
            </div>

            <h1 className="font-serif text-3xl font-medium leading-[1.12] tracking-tight text-[#171A1E] sm:text-4xl lg:text-5xl">
              {comparison.title}
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-relaxed text-gray-600 sm:text-lg">
              {comparison.summary}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-gray-500 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                Updated {comparison.updated}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {comparison.readTime}
              </span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E2DED9] bg-white px-2.5 py-1 text-xs font-medium text-gray-600 transition-colors hover:text-[#171A1E]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                {copied ? 'Link copied' : 'Copy link'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-14">
          <article className="min-w-0">
            {comparison.intro.map((paragraph, index) => (
              <p
                key={index}
                className="mb-4 text-base leading-relaxed text-gray-700 sm:text-[17px]"
              >
                {paragraph}
              </p>
            ))}

            {/* Short answer */}
            <section id="short-answer" className="scroll-mt-24 pt-8">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0D3880] text-white">
                  <Scale className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight text-[#171A1E] sm:text-3xl">
                    The short answer
                  </h2>
                  <p className="mt-1 text-sm text-gray-600">
                    Start here if you only have two minutes.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {comparison.verdicts.map((verdict, index) => {
                  const style = VERDICT_STYLES[index % VERDICT_STYLES.length];
                  return (
                    <div
                      key={verdict.option}
                      className={`rounded-2xl border p-5 sm:p-6 ${style.card}`}
                    >
                      <div
                        className={`mb-4 flex h-8 w-8 items-center justify-center rounded-full ${style.icon}`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <h3 className={`text-sm font-bold ${style.label}`}>{verdict.option}</h3>
                      <p className="mt-2 text-sm font-semibold leading-snug text-[#171A1E]">
                        {verdict.headline}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-gray-600">{verdict.body}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Comparison table */}
            <section id="comparison-table" className="scroll-mt-24 pt-12">
              <h2 className="text-2xl font-semibold tracking-tight text-[#171A1E] sm:text-3xl">
                {comparison.table.columns[0] === 'Decision factor'
                  ? 'Side-by-side comparison'
                  : 'Quick comparison table'}
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-gray-600 sm:text-base">
                A practical view of the differences that usually matter in evaluation. Feature lists
                change; operating model fit changes more slowly.
              </p>

              <div className="mt-6 overflow-hidden rounded-2xl border border-[#E2DED9] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-[#171A1E] text-white">
                        {comparison.table.columns.map((column, index) => (
                          <th
                            key={column}
                            scope="col"
                            className={`px-4 py-3.5 text-xs font-semibold uppercase tracking-wider ${
                              index === 0 ? 'w-[20%]' : ''
                            }`}
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0ECE6]">
                      {comparison.table.rows.map((row) => (
                        <tr key={row.label} className="align-top transition-colors hover:bg-[#FBF9F6]">
                          <th
                            scope="row"
                            className="px-4 py-4 text-sm font-semibold text-[#171A1E]"
                          >
                            {row.label}
                          </th>
                          {row.values.map((value, index) => (
                            <td
                              key={`${row.label}-${index}`}
                              className="px-4 py-4 text-sm leading-relaxed text-gray-600"
                            >
                              {value}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Editorial sections */}
            {comparison.sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-24 pt-12">
                <h2 className="text-2xl font-semibold tracking-tight text-[#171A1E] sm:text-3xl">
                  {section.heading}
                </h2>
                <div className="mt-4 space-y-4">
                  {section.paragraphs.map((paragraph, index) => (
                    <p
                      key={index}
                      className="text-base leading-relaxed text-gray-700 sm:text-[17px]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-5 space-y-2.5">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-3 text-sm text-gray-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.note && (
                  <div className="mt-6 rounded-xl border border-[#F0D7A8] bg-[#FFF9ED] p-4 text-sm leading-relaxed text-[#7C4A03]">
                    <strong className="font-semibold">Editorial note:</strong> {section.note}
                  </div>
                )}
              </section>
            ))}

            {/* FAQ */}
            <section id="faq" className="scroll-mt-24 pt-12">
              <div className="mb-5 flex items-center gap-3">
                <HelpCircle className="h-6 w-6 text-[#0D3880]" />
                <h2 className="text-2xl font-semibold tracking-tight text-[#171A1E] sm:text-3xl">
                  Frequently asked questions
                </h2>
              </div>

              <div className="divide-y divide-[#E8E4DD] overflow-hidden rounded-2xl border border-[#E2DED9] bg-white">
                {comparison.faqs.map((faq) => (
                  <details key={faq.question} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-[#171A1E] transition-colors hover:bg-[#FBF9F6] sm:text-base [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <ChevronDown className="h-4 w-4 shrink-0 text-gray-400 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="px-5 pb-5 text-sm leading-relaxed text-gray-600 sm:text-[15px]">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </section>

            {/* Sources */}
            <section id="sources" className="scroll-mt-24 pt-12">
              <h2 className="text-2xl font-semibold tracking-tight text-[#171A1E] sm:text-3xl">
                Sources
              </h2>
              <p className="mt-3 text-sm text-gray-600">
                Official product and pricing pages, accessed December 2026. Pricing and packaging
                can change; verify before making a purchase decision.
              </p>
              <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {comparison.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-2 text-sm text-[#0D3880] underline decoration-[#0D3880]/30 underline-offset-4 transition-colors hover:decoration-[#0D3880]"
                    >
                      <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-8 rounded-xl border border-[#E8E4DD] bg-white p-5 text-xs leading-relaxed text-gray-500">
                <strong className="font-semibold text-gray-700">Disclosure:</strong> NowScripts is
                an independent learning platform and is not affiliated with, sponsored by, or
                endorsed by any vendor mentioned in this guide. Product names and logos are
                trademarks of their respective owners. This guide is editorial research, not
                procurement advice.
              </div>
            </section>

            {/* Related */}
            <section className="pt-12">
              <h2 className="text-2xl font-semibold tracking-tight text-[#171A1E] sm:text-3xl">
                Keep comparing
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {comparison.related.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="group rounded-2xl border border-[#E8E4DD] bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(0,0,0,0.07)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold leading-snug text-[#171A1E] group-hover:text-[#0D3880]">
                        {link.label}
                      </h3>
                      <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0D3880]" />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                      {link.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          </article>

          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-5">
              <div className="rounded-2xl border border-[#E8E4DD] bg-white p-5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">
                  On this page
                </h2>
                <nav aria-label="On this page" className="mt-4 space-y-2">
                  {toc.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="block text-sm leading-snug text-gray-600 transition-colors hover:text-[#0D3880]"
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="rounded-2xl border border-[#E8E4DD] bg-white p-5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">
                  Compare another
                </h2>
                <div className="mt-4 space-y-3">
                  {comparison.related.slice(0, 3).map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className="group flex items-start gap-2 text-sm font-medium text-[#171A1E] transition-colors hover:text-[#0D3880]"
                    >
                      <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400 transition-transform group-hover:translate-x-0.5" />
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#0D3880] p-5 text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">
                  Learn the platform
                </p>
                <p className="mt-2 text-sm leading-relaxed text-blue-100">
                  Free, structured ServiceNow paths for administrators, developers, and architects.
                </p>
                <Link
                  to="/paths"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#0D3880] transition-colors hover:bg-blue-50"
                >
                  Browse paths
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <DarkFooterSimple />
    </div>
  );
}
