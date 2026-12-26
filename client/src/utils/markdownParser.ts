import { tracks, TrackItemType } from "../data/sharedModules";
import { generateSlug } from './slugify';
import { itsmSyllabusMetadata } from '../data/itsmSyllabusMetadata';
import { itomSyllabusMetadata } from '../data/itomSyllabusMetadata';
import lessonMetadataIndex from '../data/lessonMetadataIndex.json';

export { generateSlug };

// Types for parsed markdown data
export type Subtopic = {
  id: string;      // The auto-generated hash id for the subtopic heading
  title: string;   // The heading title
  content: string; // The markdown content below the heading (optional, as we render the whole file)
};

export type LessonData = {
  type: TrackItemType;
  id: string;      // Based on slug
  slug: string;    // filename without .md
  categorySlug: string; // folder name
  title: string;
  category: string;
  duration: string; // Used for readingTime now
  readingTime: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  order: number;
  tags: string[];
  description?: string;
  lastUpdated?: string;
  author?: string;
  videoUrl?: string;
  pdfUrl?: string;
  subtopics: Subtopic[];
  rawMarkdown: string; // Empty in metadata index, populated on-demand
};

export type CourseSection = {
  sectionTitle: string;
  lessons: LessonData[];
};

export type TrackData = {
  trackId: string;
  slug: string;
  title: string;
  sections: CourseSection[];
};

export function extractSubtopics(rawMarkdown: string): Subtopic[] {
  const subtopics: Subtopic[] = [];
  const headingRegex = /^#{1,3}\s+(.+)$/gm;
  let headingMatch;

  while ((headingMatch = headingRegex.exec(rawMarkdown)) !== null) {
    const rawTitle = headingMatch[1].trim();
    const cleanTitle = rawTitle.replace(/(\*\*|__|[*_`~])/g, '');
    subtopics.push({
      id: generateSlug(cleanTitle),
      title: cleanTitle,
      content: ""
    });
  }
  return subtopics;
}

// ─── On-Demand Lazy Markdown Loaders ─────────────────────────────────────────
const lessonLoaders = import.meta.glob('../content/learn/**/*.md', { as: 'raw' });

export async function loadLessonMarkdown(categorySlug: string, itemSlug: string): Promise<string> {
  const expectedPath = `../content/learn/${categorySlug}/${itemSlug}.md`;
  let loader = lessonLoaders[expectedPath];
  if (!loader) {
    const foundKey = Object.keys(lessonLoaders).find(k =>
      k.toLowerCase() === expectedPath.toLowerCase() ||
      k.toLowerCase().endsWith(`/${itemSlug}.md`.toLowerCase())
    );
    if (foundKey) loader = lessonLoaders[foundKey];
  }
  if (loader) {
    try {
      const res = await loader();
      const raw = typeof res === 'string' ? res : (res as any).default;
      return raw.replace(/^---[\s\S]+?---\n/, '');
    } catch (err) {
      console.error(`Error loading markdown for ${categorySlug}/${itemSlug}:`, err);
    }
  }
  return `# Lesson Content\n\nThe lesson you're looking for is currently being updated. Please select another module from the sidebar.`;
}

/**
 * Builds the course tree from tracks metadata and precomputed index
 */
type LessonMetadataEntry = {
  readingTime?: string;
  difficulty?: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  description?: string;
  author?: string;
  lastUpdated?: string;
  videoUrl?: string;
  subtopicTitles?: string[];
};

export function getCourseData(type: 'learn' | 'interview' = 'learn'): TrackData[] | CourseSection[] {
  if (type === 'learn') {
    const allTracksData: TrackData[] = [];
    const metaMap = lessonMetadataIndex as Record<string, LessonMetadataEntry>;

    tracks.forEach(track => {
      const courseSections: CourseSection[] = [];

      track.modules.forEach(mod => {
        const lessons: LessonData[] = [];

        mod.items.forEach((item, index) => {
          let readingTime = "5 min read";
          let subtopics: Subtopic[] = [];
          let parsedVideoUrl: string | undefined;
          let parsedLastUpdated: string | undefined;
          let parsedAuthor: string | undefined;
          let parsedDesc: string | undefined = item.description;
          let parsedDiff: "Beginner" | "Intermediate" | "Advanced" | "Expert" = mod.level;

          if (item.type === 'topic' || item.type === 'project') {
            const key = `${mod.id}/${item.id}`.toLowerCase();
            const meta = itsmSyllabusMetadata[key] || itomSyllabusMetadata[key] || metaMap[key];
            if (meta) {
              const metaRecord = meta as LessonMetadataEntry & { subtopics?: Subtopic[] };
              readingTime = meta.readingTime || "5 min read";
              subtopics = metaRecord.subtopicTitles
                ? metaRecord.subtopicTitles.map(title => ({
                    id: generateSlug(title),
                    title,
                    content: "",
                  }))
                : (metaRecord.subtopics || []);
              parsedVideoUrl = meta.videoUrl;
              parsedLastUpdated = meta.lastUpdated;
              parsedAuthor = meta.author;
              if (meta.description) parsedDesc = meta.description;
              if (meta.difficulty) parsedDiff = meta.difficulty;
            }
          } else {
            if ((item.type as string) === 'project') readingTime = "2 hours";
            else if (item.type === 'mock-interview') readingTime = "45 min";
            else readingTime = "1 hour";
          }

          lessons.push({
            type: item.type,
            id: item.id,
            slug: item.id,
            categorySlug: mod.id,
            title: item.title,
            category: mod.title,
            duration: readingTime,
            readingTime: readingTime,
            difficulty: parsedDiff,
            order: index,
            tags: [mod.title],
            description: parsedDesc,
            videoUrl: parsedVideoUrl,
            pdfUrl: item.pdfUrl,
            lastUpdated: parsedLastUpdated,
            author: parsedAuthor,
            subtopics,
            rawMarkdown: ""
          });
        });

        courseSections.push({
          sectionTitle: mod.title,
          lessons
        });
      });

      allTracksData.push({
        trackId: track.id,
        slug: track.slug,
        title: track.title,
        sections: courseSections
      });
    });

    return allTracksData;
  }

  return [];
}

export const allTrackData = getCourseData('learn') as TrackData[];
export const courseData = allTrackData[0]?.sections || [];
export const interviewData: CourseSection[] = [];
