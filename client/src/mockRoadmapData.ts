// Re-export from the new canonical data source.
// This file is kept for backward compatibility with any imports that
// reference `mockRoadmaps` or `mockRoadmapData`.
export { roadmaps as mockRoadmaps } from './data/roadmapsData';
export type { Roadmap, RoadmapNode, NodeType } from './types/roadmap';
