import React from 'react';
import Markdown from 'markdown-to-jsx';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Clock, BookOpen, Settings, Target, Calendar, User, MessageSquare, Edit2, MoreVertical, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { LessonData } from '../../utils/markdownParser';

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
                // If the pre contains a code block, CodeBlock component handles the extraction
                // markdown-to-jsx passes the <code> as children.
                const codeChild = React.Children.toArray(children)[0];
                if (React.isValidElement(codeChild) && codeChild.type === 'code') {
                  return <CodeBlock className={codeChild.props.className} {...codeChild.props} />;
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

      {/* Navigation Controls (Bottom) */}
      {lessonData && theme && (
        <div className="flex items-center justify-between font-sans mt-16 pt-8 border-t border-now-primary/20" style={{ fontFamily: '"Euclid Circular A", "Helvetica Neue", Helvetica, Arial, sans-serif' }}>
          <button 
            onClick={onPrev}
            disabled={!hasPrev}
            className="flex items-center gap-2 text-[15px] font-normal text-[#001E2B] hover:text-now-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-now-primary text-white flex items-center justify-center shrink-0">
              <ChevronLeft className="w-4 h-4 text-white" />
            </div>
            Previous
          </button>
          <button 
            onClick={onNext}
            disabled={!hasNext}
            className="flex items-center gap-2 text-[15px] font-normal text-[#001E2B] hover:text-now-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next
            <div className="w-8 h-8 rounded-full bg-now-primary text-white flex items-center justify-center shrink-0">
              <ChevronRight className="w-4 h-4 text-white" />
            </div>
          </button>
        </div>
      )}
    </div>
  );
};
