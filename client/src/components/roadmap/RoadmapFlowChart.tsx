import { memo, useMemo } from 'react';
import type { RoadmapNode, NodeType } from '../../types/roadmap';

// ─── Visual config per node type ─────────────────────────────────────────────
const CFG: Record<
  NodeType,
  {
    circleBorder: string;
    circleIconBg: string;
    dotColor: string;
    stemColor: string;
    emoji: string;
    typeLabel: string;
    typeLabelColor: string;
    circleSize: number;
  }
> = {
  free: {
    circleBorder: 'border-teal-400',
    circleIconBg: 'bg-teal-500/10',
    dotColor: 'bg-teal-400',
    stemColor: 'bg-teal-700',
    emoji: '📄',
    typeLabel: 'On-Demand • Free',
    typeLabelColor: 'text-teal-400',
    circleSize: 72,
  },
  paid: {
    circleBorder: 'border-indigo-500',
    circleIconBg: 'bg-indigo-500/10',
    dotColor: 'bg-indigo-500',
    stemColor: 'bg-indigo-700',
    emoji: '👨‍🏫',
    typeLabel: 'Instructor-Led (ILT)',
    typeLabelColor: 'text-indigo-400',
    circleSize: 72,
  },
  certification: {
    circleBorder: 'border-emerald-500',
    circleIconBg: 'bg-emerald-500/10',
    dotColor: 'bg-emerald-500',
    stemColor: 'bg-emerald-700',
    emoji: '🏆',
    typeLabel: 'Certification Milestone',
    typeLabelColor: 'text-emerald-400',
    circleSize: 80,
  },
  delta: {
    circleBorder: 'border-amber-400',
    circleIconBg: 'bg-amber-500/10',
    dotColor: 'bg-amber-400',
    stemColor: 'bg-amber-700',
    emoji: '🔄',
    typeLabel: 'Ongoing Delta Testing',
    typeLabelColor: 'text-amber-400',
    circleSize: 64,
  },
  accreditation: {
    circleBorder: 'border-teal-600',
    circleIconBg: 'bg-teal-500/10',
    dotColor: 'bg-teal-600',
    stemColor: 'bg-teal-800',
    emoji: '🛡️',
    typeLabel: 'Delivery Accreditation',
    typeLabelColor: 'text-teal-400',
    circleSize: 64,
  },
  branchHeader: {
    circleBorder: '',
    circleIconBg: '',
    dotColor: '',
    stemColor: '',
    emoji: '',
    typeLabel: '',
    typeLabelColor: '',
    circleSize: 0,
  },
};

// ─── Alternating stem heights for visual rhythm (matches image 1) ─────────────
const STEM_HEIGHTS = [80, 140, 95, 165, 70, 130, 100, 155, 85, 120];
const getStemH = (i: number) => STEM_HEIGHTS[i % STEM_HEIGHTS.length];

// ─── Layout constants ─────────────────────────────────────────────────────────
const BASELINE_Y = 250;      // px from container top to baseline
const NODE_W = 200;          // px — each node column width
const LABEL_OFFSET_X = 12;   // px — label starts this far right of stem center
const CONTAINER_H = 420;     // total container height (baseline + label space)
const PAD_X = 48;            // left/right padding

// ─── Mobile detection hook ────────────────────────────────────────────────────
import { useEffect, useState } from 'react';

function useIsMobile() {
  const [is, setIs] = useState(() => window.innerWidth < 768);
  useEffect(() => {
    const h = () => setIs(window.innerWidth < 768);
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);
  return is;
}

// ─── Layout builder ───────────────────────────────────────────────────────────
interface LayoutPlan {
  mode: 'linear' | 'branching';
  linearNodes: RoadmapNode[];          // for linear paths or pre-fork nodes
  leftLabel: string;
  rightLabel: string;
  leftBranch: RoadmapNode[];
  rightBranch: RoadmapNode[];
}

function buildLayout(nodes: RoadmapNode[]): LayoutPlan {
  const hasBranch = nodes.some(n => n.type === 'branchHeader');

  if (!hasBranch) {
    return {
      mode: 'linear',
      linearNodes: [...nodes].sort((a, b) => a.y - b.y),
      leftLabel: '',
      rightLabel: '',
      leftBranch: [],
      rightBranch: [],
    };
  }

  // Find fork node (has ≥2 children)
  const forkNode = nodes.find(n => n.children.length >= 2);
  const forkY = forkNode?.y ?? 0;

  // Pre-fork shared nodes
  const linearNodes = nodes.filter(n => n.y <= forkY).sort((a, b) => a.y - b.y);

  // Branch headers (sorted by x: left first)
  const headers = nodes
    .filter(n => n.type === 'branchHeader')
    .sort((a, b) => a.x - b.x);

  const leftHeaderId = headers[0]?.id;
  const rightHeaderId = headers[1]?.id;
  const leftLabel = headers[0]?.label ?? 'Track A';
  const rightLabel = headers[1]?.label ?? 'Track B';

  // Collect branch subtrees (BFS)
  function collectBranch(startId: string): RoadmapNode[] {
    const visited = new Set<string>();
    const result: RoadmapNode[] = [];
    const queue = [startId];
    while (queue.length) {
      const id = queue.shift()!;
      if (visited.has(id)) continue;
      visited.add(id);
      const node = nodes.find(n => n.id === id);
      if (node && node.type !== 'branchHeader') {
        result.push(node);
      }
      if (node) queue.push(...node.children);
    }
    return result.sort((a, b) => a.y - b.y);
  }

  return {
    mode: 'branching',
    linearNodes,
    leftLabel,
    rightLabel,
    leftBranch: leftHeaderId ? collectBranch(leftHeaderId) : [],
    rightBranch: rightHeaderId ? collectBranch(rightHeaderId) : [],
  };
}

// ─── Single horizontal timeline row ──────────────────────────────────────────
const HorizontalRow = memo(function HorizontalRow({
  nodes,
  startIndex = 0,
}: {
  nodes: RoadmapNode[];
  startIndex?: number;
}) {
  if (nodes.length === 0) return null;

  const totalWidth = PAD_X * 2 + nodes.length * NODE_W;

  return (
    <div className="w-full overflow-x-auto select-none">
      <div
        className="relative"
        style={{ width: Math.max(totalWidth, 560), height: CONTAINER_H }}
      >
        {/* ── Baseline ── */}
        <div
          className="absolute left-0 right-0"
          style={{
            top: BASELINE_Y,
            height: 0,
            borderTop: '2.5px dashed #374151', // text-gray-700
          }}
        />

        {/* ── Step counter bar ── */}
        {nodes.map((_, i) => {
          const cx = PAD_X + i * NODE_W + NODE_W / 2;
          return (
            <div
              key={`step-${i}`}
              className="absolute text-[10px] font-bold text-gray-500 text-center"
              style={{ left: cx - 10, top: BASELINE_Y + 20, width: 20 }}
            >
              {startIndex + i + 1}
            </div>
          );
        })}

        {/* ── Nodes ── */}
        {nodes.map((node, i) => {
          const cfg = CFG[node.type];
          const stemH = getStemH(startIndex + i);
          const cs = cfg.circleSize;
          const cx = PAD_X + i * NODE_W + NODE_W / 2;
          const circleTop = BASELINE_Y - stemH - cs;

          return (
            <div key={node.id}>
              {/* ── Paid ILT duration badge ── */}
              {node.type === 'paid' && node.duration && (
                <div
                  className="absolute flex items-center justify-center"
                  style={{
                    left: cx + cs / 2 - 2,
                    top: circleTop - 4,
                    zIndex: 20,
                  }}
                >
                  <span className="text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-md shadow-sm whitespace-nowrap backdrop-blur-sm">
                    {node.duration} ILT
                  </span>
                </div>
              )}

              {/* ── Circle ── */}
              <div
                className={`absolute rounded-full border-4 ${cfg.circleBorder} ${cfg.circleIconBg} flex items-center justify-center shadow-lg bg-[#1e1e1e]`}
                style={{
                  width: cs,
                  height: cs,
                  left: cx - cs / 2,
                  top: circleTop,
                  zIndex: 10,
                }}
              >
                <span
                  style={{ fontSize: cs * 0.38 }}
                  role="img"
                  aria-label={cfg.typeLabel}
                >
                  {cfg.emoji}
                </span>
              </div>

              {/* ── Vertical stem ── */}
              <div
                className={`absolute ${cfg.stemColor} rounded-full`}
                style={{
                  width: 3,
                  height: stemH,
                  left: cx - 1.5,
                  top: circleTop + cs,
                  zIndex: 5,
                }}
              />

              {/* ── Baseline dot ── */}
              <div
                className={`absolute ${cfg.dotColor} rounded-full border-2 border-[#242424] shadow-md`}
                style={{
                  width: 14,
                  height: 14,
                  left: cx - 7,
                  top: BASELINE_Y - 7,
                  zIndex: 15,
                }}
              />

              {/* ── Label card ── */}
              <div
                className="absolute"
                style={{
                  left: cx + cs / 2 + LABEL_OFFSET_X,
                  top: circleTop + cs * 0.15,
                  width: NODE_W - cs / 2 - LABEL_OFFSET_X - 8,
                  zIndex: 10,
                }}
              >
                <p className="text-[13px] font-bold text-gray-200 leading-snug line-clamp-3">
                  {node.label}
                </p>
                <p className={`text-[11px] font-semibold mt-1 ${cfg.typeLabelColor}`}>
                  {cfg.typeLabel}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});

// ─── Mobile fallback: simple vertical list ────────────────────────────────────
function MobileList({ nodes }: { nodes: RoadmapNode[] }) {
  const ordered = [...nodes].sort((a, b) => a.y - b.y || a.x - b.x);

  return (
    <div className="relative pl-8">
      {/* Vertical spine */}
      <div className="absolute left-3.5 top-0 bottom-0 w-px bg-gradient-to-b from-gray-700 to-transparent" />

      <div className="space-y-6">
        {ordered.map((node, i) => {
          if (node.type === 'branchHeader') {
            return (
              <div key={node.id} className="flex items-center gap-3 -ml-8 py-2">
                <div className="flex-1 h-px bg-gray-800" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 bg-[#2a2a2a] border border-dashed border-gray-700 px-4 py-1.5 rounded-full whitespace-nowrap">
                  {node.label}
                </span>
                <div className="flex-1 h-px bg-gray-800" />
              </div>
            );
          }

          const cfg = CFG[node.type];
          return (
            <div key={node.id} className="flex items-start gap-4">
              {/* Dot on spine */}
              <div
                className={`flex-shrink-0 rounded-full border-4 ${cfg.circleBorder} bg-[#1e1e1e] flex items-center justify-center shadow-lg`}
                style={{ width: 36, height: 36, marginLeft: -8 + (36 - 14) / -2 }}
              >
                <span style={{ fontSize: 14 }}>{cfg.emoji}</span>
              </div>

              {/* Content */}
              <div className="pt-1 min-w-0 bg-[#242424] px-4 py-3 rounded-xl border border-gray-800 shadow-sm flex-1">
                <p className="text-[15px] font-bold text-gray-200 leading-snug">{node.label}</p>
                <p className={`text-[11px] mt-1 font-semibold ${cfg.typeLabelColor}`}>{cfg.typeLabel}</p>
                {node.type === 'paid' && node.duration && (
                  <span className="inline-block mt-2 text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-md">
                    {node.duration} ILT
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Legend ──────────────────────────────────────────────────────────────────
export function RoadmapLegend() {
  const items: { emoji: string; label: string; color: string }[] = [
    { emoji: '📄', label: 'On-Demand (Free)', color: 'border-teal-400' },
    { emoji: '👨‍🏫', label: 'Instructor-Led (ILT)', color: 'border-indigo-500' },
    { emoji: '🏆', label: 'Certification', color: 'border-emerald-500' },
    { emoji: '🛡️', label: 'Accreditation', color: 'border-teal-600' },
    { emoji: '🔄', label: 'Delta / Maintenance', color: 'border-amber-400' },
  ];

  return (
    <div className="flex flex-wrap gap-5 items-center">
      {items.map(({ emoji, label, color }) => (
        <div key={label} className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-full border-2 ${color} bg-[#1e1e1e] flex items-center justify-center flex-shrink-0 shadow-inner`}
          >
            <span style={{ fontSize: 13 }}>{emoji}</span>
          </div>
          <span className="text-[13px] font-semibold text-gray-300">{label}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Main export ─────────────────────────────────────────────────────────────
interface RoadmapFlowChartProps {
  nodes: RoadmapNode[];
}

export function RoadmapFlowChart({ nodes }: RoadmapFlowChartProps) {
  const isMobile = useIsMobile();
  const layout = useMemo(() => buildLayout(nodes), [nodes]);

  if (isMobile) {
    return <MobileList nodes={nodes} />;
  }

  if (layout.mode === 'linear') {
    return (
      <div className="rounded-2xl overflow-hidden border border-gray-800 bg-[#242424] shadow-md">
        <HorizontalRow nodes={layout.linearNodes} startIndex={0} />
      </div>
    );
  }

  // ─── Branching layout ───
  return (
    <div className="space-y-8">
      {/* Shared pre-fork nodes */}
      {layout.linearNodes.length > 0 && (
        <div className="rounded-2xl overflow-hidden border border-gray-800 bg-[#242424] shadow-md">
          <div className="px-6 pt-5 pb-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500">
              Shared Foundation
            </span>
          </div>
          <HorizontalRow nodes={layout.linearNodes} startIndex={0} />
        </div>
      )}

      {/* Fork indicator */}
      <div className="flex items-center gap-4 py-2">
        <div className="flex-1 h-px bg-gray-800" />
        <div className="flex items-center gap-2.5 px-5 py-2 bg-[#2a2a2a] border border-gray-700 rounded-full shadow-lg">
          <span className="text-sm">🔀</span>
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
            Choose Your Track
          </span>
        </div>
        <div className="flex-1 h-px bg-gray-800" />
      </div>

      {/* Two branch tracks */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left branch */}
        <div className="rounded-2xl overflow-hidden border border-gray-800 bg-[#242424] shadow-md">
          <div className="px-6 pt-5 pb-2 flex items-center gap-3">
            <div className="w-1.5 h-5 bg-teal-500 rounded-full" />
            <span className="text-[11px] font-bold text-teal-400 uppercase tracking-widest">
              {layout.leftLabel}
            </span>
          </div>
          <HorizontalRow
            nodes={layout.leftBranch}
            startIndex={layout.linearNodes.length}
          />
        </div>

        {/* Right branch */}
        <div className="rounded-2xl overflow-hidden border border-gray-800 bg-[#242424] shadow-md">
          <div className="px-6 pt-5 pb-2 flex items-center gap-3">
            <div className="w-1.5 h-5 bg-indigo-500 rounded-full" />
            <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-widest">
              {layout.rightLabel}
            </span>
          </div>
          <HorizontalRow
            nodes={layout.rightBranch}
            startIndex={layout.linearNodes.length}
          />
        </div>
      </div>
    </div>
  );
}
