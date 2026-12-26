import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Code, Eye, RefreshCw, AlertCircle } from 'lucide-react';

interface MermaidBlockProps {
  chart: string;
  className?: string;
}

// Global in-memory cache so diagrams only compile once per session
const svgCache = new Map<string, string>();

// Global monotonic counter for collision-free DOM IDs
let idCounter = 0;

// Global single-threaded render queue to prevent concurrent DOM sandbox collisions
let renderQueue: Promise<void> = Promise.resolve();

let mermaidInitialized = false;
let mermaidLoader: Promise<typeof import('mermaid').default> | null = null;

function loadMermaid() {
  if (!mermaidLoader) {
    mermaidLoader = import('mermaid').then((module) => module.default);
  }
  return mermaidLoader;
}

async function initMermaid() {
  const mermaid = await loadMermaid();
  if (mermaidInitialized) return mermaid;

  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'loose',
    theme: 'neutral',
    themeVariables: {
      fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontSize: '13px',
      primaryColor: '#f1f5f9',
      primaryTextColor: '#0f172a',
      primaryBorderColor: '#cbd5e1',
      lineColor: '#64748b',
      secondaryColor: '#f8fafc',
      tertiaryColor: '#ffffff',
      mainBkg: '#ffffff',
      nodeBorder: '#94a3b8',
      clusterBkg: '#f8fafc',
      clusterBorder: '#cbd5e1',
      stateLabelColor: '#0f172a',
      stateBkg: '#f1f5f9',
      transitionColor: '#475569',
      transitionLabelColor: '#334155',
    },
  });
  mermaidInitialized = true;
  return mermaid;
}

/**
 * Queue a render request sequentially to avoid Mermaid's internal DOM collisions.
 */
function queueRender(id: string, code: string): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    renderQueue = renderQueue
      .then(async () => {
        // Double check cache
        if (svgCache.has(code)) {
          resolve(svgCache.get(code)!);
          return;
        }

        // Enforce a 5-second timeout so a syntax issue never hangs the UI
        const timeoutPromise = new Promise<never>((_, rej) =>
          setTimeout(() => rej(new Error('Diagram rendering timed out')), 5000)
        );

        const renderPromise = (async () => {
          // Clean any stray element from previous runs
          const prev = document.getElementById(`d${id}`);
          if (prev) prev.remove();

          const mermaid = await initMermaid();
          const result = await mermaid.render(id, code);
          return result.svg;
        })();

        try {
          const svg = await Promise.race([renderPromise, timeoutPromise]);
          svgCache.set(code, svg);
          resolve(svg);
        } catch (err) {
          reject(err);
        } finally {
          const stray = document.getElementById(`d${id}`);
          if (stray) stray.remove();
        }
      })
      .catch((err) => {
        reject(err);
      });
  });
}

export const MermaidBlock: React.FC<MermaidBlockProps> = ({ chart, className }) => {
  // Clean the chart code: decode any escaped entities and trim
  const cleanChart = React.useMemo(() => {
    let text = String(chart || '').trim();
    text = text
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    return text;
  }, [chart]);

  // If already in cache, start with cached SVG immediately (0ms instant render)
  const cachedSvg = svgCache.get(cleanChart) || '';

  const [svgContent, setSvgContent] = useState<string>(cachedSvg);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const [isRendering, setIsRendering] = useState(!cachedSvg);

  const containerRef = useRef<HTMLDivElement>(null);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cleanChart);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    // If we already have the SVG cached, no need to re-render
    if (svgCache.has(cleanChart)) {
      setSvgContent(svgCache.get(cleanChart)!);
      setIsRendering(false);
      setError(null);
      return;
    }

    if (!cleanChart) {
      setIsRendering(false);
      return;
    }

    let isMounted = true;
    setIsRendering(true);
    setError(null);

    const renderId = `ns-mm-${++idCounter}-${Math.random().toString(36).slice(2, 7)}`;

    queueRender(renderId, cleanChart)
      .then((svg) => {
        if (isMounted) {
          setSvgContent(svg);
          setError(null);
          setIsRendering(false);
        }
      })
      .catch((err: any) => {
        if (isMounted) {
          console.warn('Mermaid rendering failed for diagram:', err);
          setError(err?.message || 'Failed to render diagram');
          setIsRendering(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [cleanChart]);

  return (
    <div className={`my-8 rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden ${className || ''}`}>
      {/* Top Header / Action Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50/80 border-b border-gray-200 text-xs">
        <div className="flex items-center gap-2 text-gray-700 font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Interactive Diagram</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowRaw(!showRaw)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-200/60 transition-colors font-medium cursor-pointer"
            title={showRaw ? "Show Diagram" : "Show Diagram Code"}
          >
            {showRaw ? (
              <>
                <Eye className="w-3.5 h-3.5 text-now-primary" />
                <span>View Diagram</span>
              </>
            ) : (
              <>
                <Code className="w-3.5 h-3.5" />
                <span>View Code</span>
              </>
            )}
          </button>

          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-200/60 transition-colors font-medium cursor-pointer"
            title="Copy Diagram Code"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {showRaw ? (
        <div className="p-4 bg-[#0d1117] text-slate-200 font-mono text-xs overflow-x-auto leading-relaxed">
          <pre>{cleanChart}</pre>
        </div>
      ) : error ? (
        <div className="p-6 bg-amber-50/60 text-amber-900">
          <div className="flex items-center gap-2 mb-2 font-semibold text-sm text-amber-800">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span>Diagram Preview (Code View)</span>
          </div>
          <p className="text-xs text-amber-700 mb-3">
            Unable to render graphic preview ({error}). Showing diagram code below:
          </p>
          <div className="p-3 bg-[#0d1117] text-slate-200 rounded-lg font-mono text-xs overflow-x-auto">
            <pre>{cleanChart}</pre>
          </div>
        </div>
      ) : isRendering ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2 text-gray-400">
          <RefreshCw className="w-5 h-5 animate-spin text-now-primary" />
          <span className="text-xs">Rendering diagram...</span>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="p-6 overflow-x-auto flex justify-center items-center bg-white min-h-[160px] [&>svg]:max-w-full [&>svg]:h-auto transition-opacity duration-300"
          dangerouslySetInnerHTML={{ __html: svgContent }}
        />
      )}
    </div>
  );
};
