import React, { useEffect, useId, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { Check, Copy, Code, Eye, RefreshCw, AlertCircle } from 'lucide-react';

interface MermaidBlockProps {
  chart: string;
  className?: string;
}

let mermaidInitialized = false;

function initMermaid() {
  if (mermaidInitialized) return;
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
}

export const MermaidBlock: React.FC<MermaidBlockProps> = ({ chart, className }) => {
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const [isRendering, setIsRendering] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const rawId = useId();
  // Ensure the ID is valid for HTML/SVG element IDs
  const uniqueId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  // Clean the chart code: decode any escaped entities and trim
  const cleanChart = React.useMemo(() => {
    let text = String(chart || '').trim();
    // Decode HTML entities if present
    text = text
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    return text;
  }, [chart]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cleanChart);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    let isMounted = true;
    initMermaid();
    setIsRendering(true);
    setError(null);

    const renderChart = async () => {
      try {
        if (!cleanChart) return;
        
        // Remove any old temp containers mermaid might leave behind
        const existingTemp = document.getElementById(`d${uniqueId}`);
        if (existingTemp) existingTemp.remove();

        const { svg } = await mermaid.render(uniqueId, cleanChart);
        if (isMounted) {
          setSvgContent(svg);
          setError(null);
          setIsRendering(false);
        }
      } catch (err: any) {
        if (isMounted) {
          console.warn('Mermaid rendering failed:', err);
          setError(err?.message || 'Failed to render diagram');
          setIsRendering(false);
        }
      } finally {
        // Clean up any stray error elements created by mermaid in document.body
        const errorEl = document.getElementById(`d${uniqueId}`);
        if (errorEl) errorEl.remove();
      }
    };

    renderChart();

    return () => {
      isMounted = false;
      const errorEl = document.getElementById(`d${uniqueId}`);
      if (errorEl) errorEl.remove();
    };
  }, [cleanChart, uniqueId]);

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
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-200/60 transition-colors font-medium"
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
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-200/60 transition-colors font-medium"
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
            Unable to render graphic preview. Showing diagram code below:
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
          className="p-6 overflow-x-auto flex justify-center items-center bg-white min-h-[160px] [&>svg]:max-w-full [&>svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svgContent }}
        />
      )}
    </div>
  );
};
