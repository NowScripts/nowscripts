import React from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ExternalLink,
  PlayCircle
} from "lucide-react";
import type { VideoChapter, VideoCourse, VideoLesson } from "../../data/videoCourses";

type VideoCoursePlayerProps = {
  course: VideoCourse;
  video: VideoLesson;
  chapter: VideoChapter;
  isCompleted: boolean;
  onToggleCompleted: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  nextVideoTitle?: string;
};

export function VideoCoursePlayer({
  course,
  video,
  chapter,
  isCompleted,
  onToggleCompleted,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  nextVideoTitle
}: VideoCoursePlayerProps) {
  const chapterNumber =
    course.chapters.findIndex((item) => item.id === chapter.id) + 1;
  const videoNumber = chapter.videos.findIndex((item) => item.id === video.id) + 1;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-4 border-b border-gray-200 pb-2.5 pl-10 lg:pl-0">
        <div className="min-w-0">
          <h1 className="truncate text-[17px] font-bold leading-tight text-gray-900 sm:text-[19px]">
            {video.title}
          </h1>
          <p className="mt-0.5 truncate text-[11px] text-gray-500">
            {course.title} · {chapter.title} · Video {videoNumber} of{" "}
            {chapter.videos.length}
          </p>
        </div>
        <a
          href={course.playlistUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-[11px] font-semibold text-gray-600 transition-colors hover:border-now-primary/40 hover:text-now-primary"
        >
          Full playlist
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-gray-200 bg-black shadow-sm">
        <div className="relative aspect-video w-full">
          <iframe
            src={`https://www.youtube.com/embed/${video.youtubeId}?rel=0`}
            className="absolute inset-0 h-full w-full"
            title={`${video.title} video`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <a
          href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-gray-600 transition-colors hover:text-gray-900"
        >
          Watch on YouTube
          <ExternalLink className="h-3.5 w-3.5" />
        </a>

        <button
          type="button"
          onClick={onToggleCompleted}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-[12px] font-semibold transition-colors sm:w-auto ${
            isCompleted
              ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              : "bg-now-primary text-white hover:bg-[#E0484C]"
          }`}
        >
          {isCompleted ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Circle className="h-4 w-4" />
          )}
          {isCompleted ? "Watched" : "Mark as watched"}
        </button>
      </div>

      <div className="mt-4 grid gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_240px] sm:p-5">
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500">
            About this chapter
          </h2>
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-gray-700">
            {chapter.description}
          </p>
        </div>
        <div className="border-t border-gray-100 pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
            This module
          </p>
          <p className="mt-1.5 text-[13px] font-semibold leading-snug text-gray-800">
            {chapter.title}
          </p>
          <p className="mt-1 text-[11px] text-gray-400">
            {chapter.videos.length} videos · Chapter {chapterNumber} of{" "}
            {course.chapters.length}
          </p>
        </div>
      </div>

      <p className="mt-2 text-[10px] leading-relaxed text-gray-400">
        Curated from the public {course.sourceName} ServiceNow series. Video
        rights remain with the original creator. Content is embedded from YouTube
        and is not hosted by NowScripts.
      </p>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
        <button
          type="button"
          onClick={onPrev}
          disabled={!hasPrev}
          className={`group inline-flex items-center gap-2 text-[13px] font-semibold transition-colors ${
            hasPrev
              ? "text-gray-700 hover:text-now-primary"
              : "cursor-not-allowed text-gray-300"
          }`}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white transition-colors group-hover:border-now-primary/30">
            <ChevronLeft className="h-4 w-4" />
          </span>
          Previous
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={!hasNext}
          className={`group inline-flex items-center gap-2 text-right text-[13px] font-semibold transition-colors ${
            hasNext
              ? "text-gray-700 hover:text-now-primary"
              : "cursor-not-allowed text-gray-300"
          }`}
        >
          {hasNext && nextVideoTitle && (
            <span className="hidden max-w-[280px] truncate text-[11px] font-medium text-gray-400 sm:inline">
              Up next: {nextVideoTitle}
            </span>
          )}
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white transition-colors group-hover:border-now-primary/30">
            <ChevronRight className="h-4 w-4" />
          </span>
          Next
        </button>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-gray-400">
        <PlayCircle className="h-3.5 w-3.5" />
        Select any video from the course sidebar to switch lessons.
      </div>
    </div>
  );
}
