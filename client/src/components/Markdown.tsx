import { lazy, Suspense } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Syntax from './Syntax';

// Mermaid is large; only download it when a diagram actually needs rendering.
const MermaidBlock = lazy(() => import('./markdown/MermaidBlock').then(m => ({ default: m.MermaidBlock })));

type MarkdownProps = { children: string };

export default function Markdown({ children }: MarkdownProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        code(props: any) {
          const { children, className, node, inline, ...rest } = props;
          const match = /(?:language-|lang-)(\w+)/.exec(className || '');
          const lang = match ? match[1].toLowerCase() : '';
          const rawCode = String(children || '').trim();

          if (!inline) {
            const isMermaid =
              lang === 'mermaid' ||
              Boolean(className?.includes('mermaid')) ||
              rawCode.startsWith('stateDiagram-v2') ||
              rawCode.startsWith('stateDiagram') ||
              rawCode.startsWith('sequenceDiagram') ||
              rawCode.startsWith('classDiagram') ||
              rawCode.startsWith('erDiagram') ||
              rawCode.startsWith('gantt') ||
              rawCode.startsWith('pie') ||
              rawCode.startsWith('gitGraph') ||
              /^graph\s+(TD|TB|BT|RL|LR)/m.test(rawCode) ||
              /^flowchart\s+(TD|TB|BT|RL|LR)/m.test(rawCode);

            if (isMermaid) {
              return (
                <Suspense
                  fallback={
                    <pre style={{ padding: '1rem', background: '#0d1117', color: '#c9d1d9', borderRadius: '8px', overflowX: 'auto' }}>
                      <code>{rawCode}</code>
                    </pre>
                  }
                >
                  <MermaidBlock chart={rawCode} />
                </Suspense>
              );
            }

            return (
              <Syntax language={match ? match[1] : "text"}>
                {String(children).replace(/\n$/, '')}
              </Syntax>
            );
          }
          return (
            <code 
              className={className} 
              style={{ 
                backgroundColor: 'rgba(255, 65, 108, 0.1)', 
                color: '#ff416c', 
                padding: '0.2em 0.4em', 
                borderRadius: '3px', 
                fontFamily: "'Fira Code', 'Consolas', monospace",
                fontSize: "0.9em"
              }} 
              {...rest}
            >
              {children}
            </code>
          );
        },
        table({ children }) {
          return (
            <div style={{ overflowX: 'auto', margin: '1rem 0' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
              }}>
                {children}
              </table>
            </div>
          );
        },
        th({ children }) {
          return <th style={{ border: '1px solid #444', padding: '8px 12px', backgroundColor: '#1e1e1e', textAlign: 'left' }}>{children}</th>;
        },
        td({ children }) {
          return <td style={{ border: '1px solid #444', padding: '8px 12px' }}>{children}</td>;
        },
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
