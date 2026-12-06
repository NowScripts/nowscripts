import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  PlayCircle,
  Search,
  Video,
  X
} from "lucide-react";
import type { VideoCourse } from "../../data/videoCourses";
import { getCourseVideoCount } from "../../data/videoCourses";

type VideoCourseSidebarProps = {
  course: VideoCourse;
  activeVideoId: string;
  completedVideos: Record<string, boolean>;
  onSelect: (videoId: string) => void;
  onHide: () => void;
};

const MODULE_PALETTES = [
  { background: "bg-[#FEF9C3]", border: "border-[#EAB308]" },
  { background: "bg-[#EDE9FE]", border: "border-[#8B5CF6]" },
  { background: "bg-[#D1FAE5]", border: "border-[#10B981]" },
  { background: "bg-[#FFEDD5]", border: "border-[#F97316]" },
  { background: "bg-[#DBEAFE]", border: "border-[#3B82F6]" },
  { background: "bg-[#FCE7F3]", border: "border-[#EC4899]" },
  { background: "bg-[#CCFBF1]", border: "border-[#14B8A6]" },
  { background: "bg-[#FEE2E2]", border: "border-[#EF4444]" },
  { background: "bg-[#E0E7FF]", border: "border-[#6366F1]" }
];

export function VideoCourseSidebar({
  course,
  activeVideoId,
  completedVideos,
  onSelect,
  onHide
}: VideoCourseSidebarProps) {
  const [query, setQuery] = useState("");
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>(() => {
    const activeChapter = course.chapters.find((chapter) =>
      chapter.videos.some((video) => video.id === activeVideoId)
    );
    return activeChapter ? { [activeChapter.id]: true } : {};
  });

  useEffect(() => {
    const activeChapter = course.chapters.find((chapter) =>
      chapter.videos.some((video) => video.id === activeVideoId)
    );
    if (activeChapter) {
      setExpandedChapters((previous) => ({ ...previous, [activeChapter.id]: true }));
    }
  }, [activeVideoId, course.id]);

  const normalizedQuery = query.trim().toLowerCase();
  const chapters = useMemo(() => {
    return course.chapters
      .map((chapter, index) => ({
        ...chapter,
        palette: MODULE_PALETTES[index % MODULE_PALETTES.length],
        videos: normalizedQuery
          ? chapter.videos.filter((video) =>
              video.title.toLowerCase().includes(normalizedQuery)
            )
          : chapter.videos
      }))
      .filter((chapter) => chapter.videos.length > 0);
  }, [course.chapters, normalizedQuery]);

  const totalVideos = getCourseVideoCount(course);
  const completedCount = course.chapters.reduce(
    (total, chapter) =>
      total +
      chapter.videos.filter((video) =>
        completedVideos[`${course.id}:${video.id}`]
      ).length,
    0
  );
  const progressPercent = totalVideos > 0 ? Math.round((completedCount / totalVideos) * 100) : 0;

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className="shrink-0 border-b border-gray-200 px-4 pb-4 pt-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-[15px] font-bold leading-snug text-gray-900">
            {course.title}
          </h2>
          <button
            type="button"
            onClick={onHide}
            aria-label="Hide video sidebar"
            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-now-primary transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-gray-500">
          {progressPercent}% complete · {completedCount}/{totalVideos} videos
        </p>
      </div>

      <div className="shrink-0 border-b border-gray-200 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by lesson title"
            aria-label="Search videos"
            className="h-9 w-full rounded-md border border-gray-300 bg-white pl-9 pr-3 text-[12px] text-gray-800 placeholder:text-gray-400 focus:border-now-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-2 py-2">
        {chapters.length === 0 ? (
          <div className="px-4 py-8 text-center text-[12px] text-gray-500">
            No videos match “{query.trim()}”.
          </div>
        ) : (
          chapters.map((chapter) => {
            const originalChapter = course.chapters.find(
              (item) => item.id === chapter.id
            );
            const chapterTotal = originalChapter?.videos.length ?? chapter.videos.length;
            const chapterExpanded =
              normalizedQuery.length > 0 || Boolean(expandedChapters[chapter.id]);
            const chapterCompleted = (originalChapter?.videos ?? chapter.videos).filter(
              (video) => completedVideos[`${course.id}:${video.id}`]
            ).length;

            return (
              <div key={chapter.id} className="mb-2 last:mb-0">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedChapters((previous) => ({
                      ...previous,
                      [chapter.id]: !previous[chapter.id]
                    }))
                  }
                  className={`flex w-full items-center justify-between gap-3 rounded-md border-l-[3px] px-3 py-2.5 text-left transition-opacity hover:opacity-90 ${chapter.palette.background} ${chapter.palette.border}`}
                  aria-expanded={chapterExpanded}
                >
                  <p className="min-w-0 flex-1 text-[11px] font-semibold leading-snug text-gray-800">
                    {chapter.title}
                  </p>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-[11px] font-medium text-gray-600">
                      {chapterCompleted}/{chapterTotal}
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-gray-500 transition-transform ${
                        chapterExpanded ? "" : "-rotate-90"
                      }`}
                    />
                  </div>
                </button>

                {chapterExpanded && (
                  <div className="mt-1 overflow-hidden rounded-md border border-gray-200 bg-[#F8F8F8]">
                    {chapter.videos.map((video) => {
                      const isActive = video.id === activeVideoId;
                      const isCompleted = Boolean(
                        completedVideos[`${course.id}:${video.id}`]
                      );

                      return (
                        <button
                          type="button"
                          key={video.id}
                          onClick={() => onSelect(video.id)}
                          className={`flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors ${
                            isActive ? "bg-[#E5E7EB]" : "hover:bg-white"
                          }`}
                        >
                          <span className="shrink-0">
                            {isCompleted ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <PlayCircle
                                className={`h-3.5 w-3.5 ${
                                  isActive ? "text-now-primary" : "text-gray-300"
                                }`}
                              />
                            )}
                          </span>
                          <span
                            className={`min-w-0 flex-1 text-[11.5px] leading-snug ${
                              isActive
                                ? "font-semibold text-gray-900"
                                : "font-medium text-gray-600"
                            }`}
                          >
                            {video.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="shrink-0 border-t border-gray-200 bg-white p-3">
        <a
          href={course.playlistUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-[11px] font-semibold text-now-primary hover:underline"
        >
          Watch the full playlist
          <ExternalLink className="h-3 w-3" />
        </a>
        <p className="mt-1.5 text-[10px] leading-relaxed text-gray-400">
          Videos by {course.sourceName}. Rights remain with the original creator.
        </p>
      </div>
    </div>
  );
}
