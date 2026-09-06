// ─── ServiceNow Roadmap Type Definitions ───────────────────────────────────

export type NodeType =
  | 'free'          // On-demand, no charge — rendered gray/white
  | 'paid'          // ILT course (2D or 3D) — rendered blue outline
  | 'certification' // Certification milestone — rendered green filled
  | 'delta'         // Ongoing delta/maintenance — rendered amber
  | 'accreditation' // Delivery accreditation — rendered teal
  | 'branchHeader'; // Visual column label for forked paths — no box

export type CategoryType =
  | 'Core Role-Based'
  | 'Artificial Intelligence'
  | 'Implementer Paths'
  | 'Bridging the Gap';

export type CategoryTag = 'CORE' | 'AI' | 'IMPLEMENTER' | 'BRIDGING';

export interface RoadmapNode {
  id: string;
  label: string;
  type: NodeType;
  /** Only for `paid` nodes — '2D' or '3D' ILT duration */
  duration?: '2D' | '3D';
  /** Pixel x-position for React Flow layout */
  x: number;
  /** Pixel y-position for React Flow layout */
  y: number;
  /** IDs of nodes this node connects to (directed graph) */
  children: string[];
}

export interface Roadmap {
  id: string;
  /** Used in URL: /roadmaps/:slug */
  slug: string;
  title: string;
  category: CategoryType;
  /** Short all-caps label shown in the card pill */
  categoryTag: CategoryTag;
  /** One-line description shown on the listing card */
  description: string;
  /** Approximate number of main courses in the path */
  moduleCount: number;
  /** Tailwind gradient string, e.g. "from-blue-600 to-indigo-800" */
  color: string;
  /** Lucide icon name, e.g. "Settings2" */
  iconName: string;
  /** Directed graph of course nodes for the React Flow diagram */
  nodes: RoadmapNode[];
  /** Additional recommended courses shown in the collapsible sidebar */
  additionalCourses: string[];
}
