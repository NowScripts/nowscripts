import React from 'react';
import Markdown from 'markdown-to-jsx';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Clock, BookOpen, Settings, Target, Calendar, User, MessageSquare, Edit2, MoreVertical, ExternalLink, ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import type { LessonData } from '../../utils/markdownParser';

import { getModuleTheme } from '../../utils/themeUtils';

import { H1, H2, H3 } from './HeadingRenderer';
import { UL, OL, LI } from './Lists';
import { Table, TableHead, TableRow, TableHeader, TableCell } from './TableRenderer';
import { CodeBlock } from './CodeBlock';
import { Callout } from './Callout';
import { ExpandableImage } from './ExpandableImage';
import { FieldInfoCard, SUPPORTED_FIELD_LABELS } from './FieldInfoCard';

import './MarkdownStyles.css';

interface MarkdownRendererProps {
  content: string;
  lessonData?: LessonData;
  className?: string;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, lessonData, className, onPrev, onNext, hasPrev, hasNext }) => {
  
  const theme = lessonData ? getModuleTheme(lessonData.category) : null;

  // Format date helper if needed
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className={`w-full max-w-[1100px] mx-auto pb-16 ${className || ''}`}>
      
      {/* MongoDB-style Clean Header */}
      {lessonData && theme && (
        <div className="mb-8">
          <div className="flex items-center gap-1.5 mb-2 flex-wrap">
            <h1 className="text-[20px] font-bold text-[#050505] font-sans m-0">
              {lessonData.title}
            </h1>
            <span className="text-now-primary font-medium text-[18px]">/ Learn</span>
          </div>

          {/* E-E-A-T Editorial & Trust Metadata Bar */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-2.5 text-xs text-slate-500 font-medium">
            {lessonData.category && (
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                {lessonData.category}
              </span>
            )}
            {lessonData.difficulty && (
              <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 font-semibold border border-sky-200">
                {lessonData.difficulty}
              </span>
            )}
            {lessonData.readingTime && (
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {lessonData.readingTime}
              </span>
            )}
            <span className="flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified: Washington DC / Xanadu
            </span>
            <span className="flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" />
              {lessonData.author || "NowScripts Technical Team"}
            </span>
            {lessonData.lastUpdated && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Updated {formatDate(lessonData.lastUpdated)}
              </span>
            )}
          </div>
          
          <div className="w-full h-[3px] bg-gray-200 mt-4 relative mb-6">
            <div className="absolute top-0 left-0 h-full bg-now-primary w-1/4"></div>
          </div>

          {/* Navigation Controls (Top) */}
          <div className="flex items-center justify-between font-sans mt-2" style={{ fontFamily: '"Euclid Circular A", "Helvetica Neue", Helvetica, Arial, sans-serif' }}>
            <button 
              onClick={onPrev}
              disabled={!hasPrev}
              className="flex items-center gap-2 text-[15px] font-normal text-[#001E2B] hover:text-now-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <div className="w-8 h-8 sm:w-7 sm:h-7 rounded-full bg-now-primary text-white flex items-center justify-center shrink-0">
                <ChevronLeft className="w-4 h-4 text-white" />
              </div>
              <span className="hidden sm:inline">Previous</span>
            </button>
            <button 
              onClick={onNext}
              disabled={!hasNext}
              className="flex items-center gap-2 text-[15px] font-normal text-[#001E2B] hover:text-now-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <span className="hidden sm:inline">Next</span>
              <div className="w-8 h-8 sm:w-7 sm:h-7 rounded-full bg-now-primary text-white flex items-center justify-center shrink-0">
                <ChevronRight className="w-4 h-4 text-white" />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Markdown Content - no border/background */}
      <div className="markdown-body font-sans text-gray-800 text-[16px] leading-relaxed">
        <Markdown
        options={{
          forceBlock: true,
          wrapper: React.Fragment,
          overrides: {
            h1: { component: H1 },
            h2: { component: H2 },
            h3: { component: H3 },
            p: { 
              component: ({ children, ...props }: any) => {
                const childrenArray = React.Children.toArray(children);
                const fields: any[] = [];
                let isFieldInfoCard = false;
                let currentField: any = null;
                let isValid = true;
                let currentValues: React.ReactNode[] = [];

                const extractText = (node: any): string => {
                  if (typeof node === 'string') return node;
                  if (Array.isArray(node)) return node.map(extractText).join('');
                  if (React.isValidElement(node) && (node.props as any).children) {
                    return extractText((node.props as any).children);
                  }
                  return '';
                };

                const finishCurrentField = () => {
                  if (currentField) {
                    // Clean up trailing/leading newlines from string values
                    const cleanedValues = currentValues.map((v, i) => {
                      if (typeof v === 'string') {
                        let str = v;
                        if (i === 0) str = str.replace(/^\s+/, '');
                        if (i === currentValues.length - 1) str = str.replace(/\s+$/, '');
                        return str;
                      }
                      return v;
                    }).filter(v => v !== '');

                    currentField.value = cleanedValues.length === 1 && typeof cleanedValues[0] === 'string'
                      ? cleanedValues[0]
                      : cleanedValues;
                    fields.push(currentField);
                    currentField = null;
                    currentValues = [];
                  }
                };

                for (let i = 0; i < childrenArray.length; i++) {
                  const child = childrenArray[i];

                  // Ignore standalone <br/> tags when accumulating or checking validity
                  if (React.isValidElement(child) && child.type === 'br') {
                    if (currentField) {
                      // We could add a space or a br, but typically we can just ignore it 
                      // or push it. Let's push it so multi-line values work.
                      currentValues.push(child);
                    }
                    continue;
                  }

                  if (React.isValidElement(child) && child.type === 'strong') {
                    const strongText = extractText(child).trim();
                    let isLabel = false;
                    for (const label of SUPPORTED_FIELD_LABELS) {
                      if (strongText === `${label}:` || strongText === label) {
                        finishCurrentField();
                        currentField = { label };
                        isLabel = true;
                        isFieldInfoCard = true;
                        break;
                      }
                    }
                    if (isLabel) continue;
                  }

                  if (currentField) {
                    currentValues.push(child);
                  } else {
                    if (typeof child === 'string' && child.trim() === '') {
                      continue;
                    }
                    isValid = false;
                    break;
                  }
                }

                finishCurrentField();

                if (isFieldInfoCard && isValid && fields.length > 0) {
                  return <FieldInfoCard fields={fields} />;
                }

                return (
                  <p className="leading-[1.8] mb-5 text-[#1e293b]" {...props}>
                    {children}
                  </p>
                );
              } 
            },
            ul: { component: UL },
            ol: { component: OL },
            li: { component: LI },
            blockquote: { 
              component: (props: any) => <Callout theme={theme} {...props} /> 
            },
            pre: {
              component: ({ children, ...props }: any) => {
                const childArray = React.Children.toArray(children);
                const codeChild = childArray.find((c: any) => React.isValidElement(c) && (c.type === 'code' || (c.props as any)?.className));
                if (codeChild && React.isValidElement(codeChild)) {
                  return <CodeBlock className={(codeChild.props as any).className} {...(codeChild.props as any)} />;
                }
                return <pre {...props}>{children}</pre>;
              }
            },
            table: { component: Table },
            thead: { component: TableHead },
            tr: { component: TableRow },
            th: { component: TableHeader },
            td: { component: TableCell },
            img: { component: ExpandableImage },
            a: {
              component: ({ children, ...props }: any) => (
                <a 
                  style={{ color: '#2563eb', textDecoration: 'underline', textUnderlineOffset: '4px', fontWeight: 500, display: 'inline' }}
                  target="_blank" 
                  rel="noopener noreferrer" 
                  {...props}
                >
                  {children}
                  <ExternalLink style={{ width: '14px', height: '14px', display: 'inline', marginBottom: '2px', marginLeft: '4px' }} />
                </a>
              )
            }
          }
        }}
      >
        {content}
      </Markdown>
      </div>

      {/* Editorial Transparency & Correction Reporting Guarantee */}
      <div className="mt-12 p-5 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
        <div>
          <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm mb-0.5 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            NowScripts Editorial &amp; Technical Accuracy Guarantee
          </p>
          <p className="text-slate-500 dark:text-slate-400">
            Every technical lesson is verified against active ServiceNow instances. Notice an outdated API or behavioral change?
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://github.com/NowScripts"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-slate-400 text-slate-800 dark:text-slate-200 font-semibold rounded-md transition-colors shadow-2xs"
          >
            Report Correction
          </a>
          <a
            href="/about#editorial-policy"
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-semibold rounded-md transition-colors shadow-2xs"
          >
            Editorial Policy
          </a>
        </div>
      </div>

    </div>
  );
};
