import React from 'react';

interface OdinBadgeProps {
  type?: 'foundations' | 'developer' | 'ai' | 'implementer' | 'platform' | 'bridging' | string;
  size?: number;
  className?: string;
}

export function OdinBadge({ type = 'implementer', size = 88, className = '' }: OdinBadgeProps) {
  // Render clean SVG line-art medallion matching The Odin Project's copper/terracotta aesthetic on white
  const strokeColor = '#c2410c'; // Warm Terracotta / Orange-700
  const subStroke = '#ea580c';   // Terracotta Amber-600
  const ringStroke = '#fb923c';  // Orange-400

  const renderIcon = () => {
    switch (type) {
      case 'foundations':
      case 'system-administrator':
        return (
          // Open book / foundations emblem
          <g stroke={strokeColor} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            <path d="M8 7h8" />
            <path d="M8 11h6" />
          </g>
        );

      case 'developer':
      case 'developer-cad':
      case 'developer-application':
      case 'developer-citizen':
        return (
          // Code curly braces { ; }
          <g stroke={strokeColor} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M16 18l6-6-6-6" />
            <path d="M8 6l-6 6 6 6" />
            <circle cx="12" cy="12" r="1.5" fill={strokeColor} />
          </g>
        );

      case 'ai':
      case 'now-assist-ai-agent':
      case 'predictive-intelligence':
      case 'ai-control-tower':
        return (
          // Sparkle / Neural Spark / AI chip
          <g stroke={strokeColor} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
            <circle cx="12" cy="12" r="3.5" />
          </g>
        );

      case 'platform':
      case 'process-platform-owner':
        return (
          // Platform dashboard / governance crown
          <g stroke={strokeColor} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M3 9h18" />
            <path d="M9 21V9" />
          </g>
        );

      case 'bridging':
      case 'bridging-gap-csm':
        return (
          // Bridge / exchange arrows
          <g stroke={strokeColor} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M8 3L4 7l4 4" />
            <path d="M4 7h16" />
            <path d="M16 21l4-4-4-4" />
            <path d="M20 17H4" />
          </g>
        );

      default:
        return (
          // Implementer / Workflow box & gears
          <g stroke={strokeColor} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center flex-shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className="w-full h-full transform transition-transform duration-300 group-hover:scale-105"
      >
        {/* Outer Ring */}
        <circle cx="50" cy="50" r="46" fill="#fff7ed" stroke={ringStroke} strokeWidth="1.5" strokeOpacity="0.8" />
        
        {/* Inner Ring (Dashed track) */}
        <circle
          cx="50"
          cy="50"
          r="41"
          fill="none"
          stroke={subStroke}
          strokeWidth="1.2"
          strokeDasharray="3 3"
          strokeOpacity="0.7"
        />

        {/* Central Core Disc */}
        <circle cx="50" cy="50" r="32" fill="#ffedd5" stroke={subStroke} strokeWidth="1" strokeOpacity="0.6" />

        {/* Icon in Center (24x24 scale mapped to 50,50 center) */}
        <g transform="translate(36, 36) scale(1.15)">
          {renderIcon()}
        </g>
      </svg>
    </div>
  );
}
