import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, ChevronDown, ChevronRight, PlayCircle, FileText, Menu, Home,
  CheckSquare, Award, Clock, Target, List, Video, BookOpen, ChevronLeft, ChevronRight as IconNext, CheckCircle, X,
  Laptop, Cloud, Settings, Code, Server, Workflow, Shield, Layout, Box, Hammer, Mic, Flag, Bot, Lock
} from "lucide-react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { MarkdownRenderer } from "../components/markdown/MarkdownRenderer";
import { allTrackData, TrackData, LessonData, Subtopic, generateSlug, loadLessonMarkdown } from "../utils/markdownParser";
import { TrackItemType } from "../data/sharedModules";
import { useAuth } from "../contexts/Auth";
import { useAuthModal } from "../contexts/AuthModalContext";
import { getModuleTheme } from "../utils/themeUtils";
import { CertificationPath } from "../components/learn/CertificationPath";
import { PracticeViewer } from "../components/learn/PracticeViewer";
import { VideoCourseSidebar } from "../components/learn/VideoCourseSidebar";
import { VideoCoursePlayer } from "../components/learn/VideoCoursePlayer";
import { getVideoCourseForTrack } from "../data/videoCourses";
import FloatingAIBotButton from "../components/FloatingAIBotButton";
import { BrandLogo } from "../components/BrandLogo";
import { SEO } from "../components/SEO";
import { createBreadcrumbSchema, createLearningResourceSchema } from "../utils/schemaHelper";
import { httpRequest } from "../interceptor/axiosInterceptor";
import { url } from "../baseUrl";

const REDIRECT_MAP: Record<string, { categorySlug: string, lessonSlug: string }> = {
  'administration/user-interface': { categorySlug: 'fundamentals', lessonSlug: 'navigation-user-interface' },
  'administration/tables-and-fields-and-columns': { categorySlug: 'fundamentals', lessonSlug: 'tables-and-records' },
  'administration/service-catalog': { categorySlug: 'fundamentals', lessonSlug: 'service-catalog' },
  'administration/user-administration': { categorySlug: 'fundamentals', lessonSlug: 'users-groups-roles' },
  'itsm-fundamentals/intro-to-itsm': { categorySlug: 'itsm-introduction', lessonSlug: 'what-is-itsm' },
  'itsm-fundamentals/what-is-itsm': { categorySlug: 'itsm-introduction', lessonSlug: 'what-is-itsm' },
  'itsm/intro-to-itsm': { categorySlug: 'itsm-introduction', lessonSlug: 'what-is-itsm' },
  'itsm/what-is-itsm': { categorySlug: 'itsm-introduction', lessonSlug: 'what-is-itsm' },
  'itsm/incident-management': { categorySlug: 'itsm-introduction', lessonSlug: 'incident-and-problem-management' },
  'itsm/problem-management': { categorySlug: 'itsm-introduction', lessonSlug: 'incident-and-problem-management' },
  'itsm/change-management': { categorySlug: 'itsm-introduction', lessonSlug: 'change-and-release-management' },
  'itsm/request-management': { categorySlug: 'itsm-introduction', lessonSlug: 'service-request-management' },
  'itsm/cmdb-basics': { categorySlug: 'itsm-introduction', lessonSlug: 'cmdb-concepts' },
  'itsm/asset-management': { categorySlug: 'itsm-introduction', lessonSlug: 'cmdb-concepts' },
  'it-basics/incident': { categorySlug: 'itsm-introduction', lessonSlug: 'incident-and-problem-management' },
  'it-basics/problem': { categorySlug: 'itsm-introduction', lessonSlug: 'incident-and-problem-management' },
  'it-basics/change': { categorySlug: 'itsm-introduction', lessonSlug: 'change-and-release-management' },
  'it-basics/service-request': { categorySlug: 'itsm-introduction', lessonSlug: 'service-request-management' },
  'it-basics/knowledge-base': { categorySlug: 'itsm-introduction', lessonSlug: 'knowledge-management' },
  'it-basics/sla': { categorySlug: 'itsm-introduction', lessonSlug: 'sla-reporting-and-analytics' },
  'administration/access-control-list': { categorySlug: 'administration', lessonSlug: 'access-control-rules' },
  'administration/email-notifications': { categorySlug: 'administration', lessonSlug: 'notifications' },
  'administration/ui-policy': { categorySlug: 'development', lessonSlug: 'ui-policies' },
  'development/script-include': { categorySlug: 'development', lessonSlug: 'script-includes' },
  'development/glide-api-s': { categorySlug: 'development', lessonSlug: 'gliderecord' },
  'administration/workflow': { categorySlug: 'workflow-automation', lessonSlug: 'workflow-editor' },
  'administration/configure-mid-server': { categorySlug: 'itom-introduction', lessonSlug: 'mid-servers-and-credentials' }
};

// Old ITSM module URLs now point to the most relevant lesson in the 10-lesson syllabus.
const RETIRED_ITSM_CATEGORY_REDIRECTS: Record<string, string> = {
  'servicenow-overview': 'servicenow-platform-fundamentals',
  'servicenow-itsm-modules': 'what-is-itsm',
  'itsm-incident-management': 'incident-and-problem-management',
  'itsm-major-incident-management': 'incident-and-problem-management',
  'itsm-problem-management': 'incident-and-problem-management',
  'itsm-change-management': 'change-and-release-management',
  'itsm-request-management': 'service-request-management',
  'itsm-service-catalog': 'service-request-management',
  'itsm-sla-management': 'sla-reporting-and-analytics',
  'itsm-knowledge-management': 'knowledge-management',
  'itsm-cmdb': 'cmdb-concepts',
  'itsm-csdm': 'cmdb-concepts',
  'itsm-flow-designer-automation': 'automation-and-notifications',
  'itsm-business-rules-scripting': 'automation-and-notifications',
  'itsm-notifications': 'automation-and-notifications',
  'itsm-security-acls': 'itsm-governance-and-improvement',
  'itsm-reporting-dashboards': 'sla-reporting-and-analytics',
  'itsm-integrations': 'automation-and-notifications',
  'itsm-testing': 'change-and-release-management',
  'itsm-deployment-release-management': 'change-and-release-management',
  'itsm-implementation-project': 'itsm-governance-and-improvement',
  'itsm-maturity-model': 'itsm-governance-and-improvement',
  'itsm-ai-powered': 'automation-and-notifications',
  'itsm-real-world-scenarios': 'incident-and-problem-management',
  'itsm-career-roadmap': 'what-is-itsm',
  'itsm-interview-preparation': 'what-is-itsm',
  'itsm-hands-on-project-checklist': 'itsm-governance-and-improvement',
  'itsm-final-summary-quick-reference': 'what-is-itsm'
};

// Old ITOM module URLs now point to the most relevant lesson in the 10-lesson syllabus.
const RETIRED_ITOM_CATEGORY_REDIRECTS: Record<string, string> = {
  'itom-fundamentals': 'what-is-itom',
  'cmdb-and-csdm': 'cmdb-and-csdm-foundations',
  'cmdb-fundamentals': 'cmdb-and-csdm-foundations',
  'cmdb-discovery': 'cmdb-and-csdm-foundations',
  'itom-discovery': 'discovery-fundamentals',
  'service-mapping': 'service-mapping',
  'event-management-and-aiops': 'event-management-and-aiops',
  'cloud-discovery-and-operations': 'cloud-discovery-and-operations',
  'health-and-performance-monitoring': 'health-and-performance-monitoring',
  'servicenow-automation-and-orchestration': 'automation-and-orchestration',
  'service-health-and-impact-analysis': 'service-health-and-troubleshooting',
  'itom-troubleshooting': 'service-health-and-troubleshooting',
  'real-world-itom-projects': 'service-health-and-troubleshooting'
};

function findItsmSyllabusLesson(lessonSlug: string) {
  const target = lessonSlug.toLowerCase();
  for (const track of allTrackData) {
    const found = track.sections
      .flatMap(section => section.lessons)
      .find(lesson => lesson.categorySlug.toLowerCase() === 'itsm-introduction' && lesson.slug.toLowerCase() === target);
    if (found) return { lesson: found, track };
  }
  return null;
}

function findItomSyllabusLesson(lessonSlug: string) {
  const target = lessonSlug.toLowerCase();
  for (const track of allTrackData) {
    const found = track.sections
      .flatMap(section => section.lessons)
      .find(lesson => lesson.categorySlug.toLowerCase() === 'itom-introduction' && lesson.slug.toLowerCase() === target);
    if (found) return { lesson: found, track };
  }
  return null;
}

const COMING_SOON_SLUG_NAMES: Record<string, string> = {
  'it-asset-management-itam': 'IT Asset Management (ITAM)',
  'wsd-fundamentals': 'Workplace Service Delivery',
  'workplace-service-delivery': 'Workplace Service Delivery',
  'js-getting-started': 'Javascript for ServiceNow',
  'javascript': 'Javascript for ServiceNow',
  'web-api-fundamentals': 'Integration',
  'employee-center-and-self-service': 'Service Portal',
  'aes-intro': 'App Engine Studio',
  'predictive-intelligence': 'Predictive Intelligence',
  'agentic-ai': 'Agentic AI',
  'servicenow-ai': 'ServiceNow AI',
};

export default function LearnDashboard() {
 const { categorySlug, lessonSlug } = useParams();
 const navigate = useNavigate();
 const { isAuthenticated } = useAuth();
 const { openModal } = useAuthModal();

  // Find initial lesson based on URL params, or default to the very first one
  const getInitialLesson = () => {
    if (categorySlug && lessonSlug) {
      const catLower = categorySlug.toLowerCase();
      const lesLower = lessonSlug.toLowerCase();

      // 1. Exact match on categorySlug and lessonSlug
      for (const track of allTrackData) {
        const found = track.sections.flatMap(c => c.lessons).find(l => 
          l.categorySlug.toLowerCase() === catLower && l.slug.toLowerCase() === lesLower
        );
        if (found) return { lesson: found, track };
      }

      // 1b. Retired ITSM module lesson URLs go to the matching lesson in the syllabus
      const retiredLessonSlug = RETIRED_ITSM_CATEGORY_REDIRECTS[catLower];
      if (retiredLessonSlug) {
        const redirected = findItsmSyllabusLesson(retiredLessonSlug);
        if (redirected) return redirected;
      }

      // 1c. Retired ITOM module lesson URLs go to the matching lesson in the syllabus
      const retiredItomLessonSlug = RETIRED_ITOM_CATEGORY_REDIRECTS[catLower];
      if (retiredItomLessonSlug) {
        const redirected = findItomSyllabusLesson(retiredItomLessonSlug);
        if (redirected) return redirected;
      }

      // 2. Track slug / trackId match + lessonSlug (e.g. /learn/csa-certification/ch1-servicenow-intro)
      for (const track of allTrackData) {
        if (track.slug.toLowerCase() === catLower || track.trackId.toLowerCase() === catLower) {
          const found = track.sections.flatMap(c => c.lessons).find(l => 
            l.slug.toLowerCase() === lesLower
          );
          if (found) return { lesson: found, track };
        }
      }

      // 3. Check REDIRECT_MAP
      const oldPath = `${catLower}/${lesLower}`;
      if (REDIRECT_MAP[oldPath]) {
        const { categorySlug: newCat, lessonSlug: newLes } = REDIRECT_MAP[oldPath];
        for (const track of allTrackData) {
          const redirected = track.sections.flatMap(c => c.lessons).find(l => 
            l.categorySlug.toLowerCase() === newCat.toLowerCase() && l.slug.toLowerCase() === newLes.toLowerCase()
          );
          if (redirected) return { lesson: redirected, track };
        }
      }

      // 4. Check if categorySlug matches any track's sections
      for (const track of allTrackData) {
        const sec = track.sections.find(s => s.lessons.some(l => l.categorySlug.toLowerCase() === catLower));
        if (sec && sec.lessons.length > 0) {
          const les = sec.lessons.find(l => l.slug.toLowerCase() === lesLower) || sec.lessons[0];
          return { lesson: les, track };
        }
      }

      // 5. Global fallback by lessonSlug across ALL tracks
      for (const track of allTrackData) {
        const found = track.sections.flatMap(c => c.lessons).find(l => 
          l.slug.toLowerCase() === lesLower
        );
        if (found) return { lesson: found, track };
      }
    }

    if (categorySlug) {
      const catLower = categorySlug.toLowerCase();

      // Retired ITSM module URLs go to the matching lesson in the syllabus
      const retiredLessonSlug = RETIRED_ITSM_CATEGORY_REDIRECTS[catLower];
      if (retiredLessonSlug) {
        const redirected = findItsmSyllabusLesson(retiredLessonSlug);
        if (redirected) return redirected;
      }

      // Retired ITOM module URLs go to the matching lesson in the syllabus
      const retiredItomLessonSlug = RETIRED_ITOM_CATEGORY_REDIRECTS[catLower];
      if (retiredItomLessonSlug) {
        const redirected = findItomSyllabusLesson(retiredItomLessonSlug);
        if (redirected) return redirected;
      }

      // Check if categorySlug matches a lessonSlug directly! (e.g. /learn/ch1-servicenow-intro)
      for (const track of allTrackData) {
        const foundLesson = track.sections.flatMap(c => c.lessons).find(l => 
          l.slug.toLowerCase() === catLower
        );
        if (foundLesson) return { lesson: foundLesson, track };
      }

      // Find track matching slug directly or containing this category
      const trackMatch = allTrackData.find(t => 
        t.slug.toLowerCase() === catLower || 
        t.trackId.toLowerCase() === catLower
      );
      if (trackMatch && trackMatch.sections[0]?.lessons[0]) {
        return { lesson: trackMatch.sections[0].lessons[0], track: trackMatch };
      }

      // Match module categorySlug
      for (const track of allTrackData) {
        const sec = track.sections.find(s => s.lessons.some(l => l.categorySlug.toLowerCase() === catLower));
        if (sec && sec.lessons.length > 0) {
          return { lesson: sec.lessons[0], track };
        }
      }
    }

    if (categorySlug) {
      const requestedLesson: LessonData = {
        type: "topic",
        id: `${categorySlug}:${lessonSlug || "course"}`,
        slug: lessonSlug || "course",
        categorySlug,
        title: "Loading course content...",
        category: categorySlug,
        duration: "5 min",
        readingTime: "5 min read",
        difficulty: "Beginner",
        order: 0,
        tags: [],
        rawMarkdown: "",
        subtopics: [],
      };
      return {
        lesson: requestedLesson,
        track: {
          trackId: categorySlug,
          slug: categorySlug,
          title: "Loading course...",
          sections: [],
        },
      };
    }

    return { lesson: allTrackData[0].sections[0].lessons[0], track: allTrackData[0] };
  };

  const initial = getInitialLesson();
  const [activeTrack, setActiveTrack] = useState<TrackData>(initial.track);
  const [activeLesson, setActiveLesson] = useState<LessonData>(initial.lesson);

  // Sync state whenever URL categorySlug or lessonSlug changes
  useEffect(() => {
    const resolved = getInitialLesson();
    const isDynamicPlaceholder = categorySlug
      && resolved.track.trackId === categorySlug
      && resolved.track.sections.length === 0;
    if (resolved && resolved.lesson && !isDynamicPlaceholder) {
      setActiveTrack(resolved.track);
      setActiveLesson(resolved.lesson);
      setExpandedSections(prev => ({
        ...prev,
        [resolved.lesson.category || resolved.track.sections[0]?.sectionTitle]: true
      }));
    }
  }, [categorySlug, lessonSlug]);

  useEffect(() => {
    if (!categorySlug || !lessonSlug) return;
    if (RETIRED_ITSM_CATEGORY_REDIRECTS[categorySlug.toLowerCase()] || RETIRED_ITOM_CATEGORY_REDIRECTS[categorySlug.toLowerCase()]) return;
    let active = true;
    const loadPublishedLesson = async () => {
      try {
        const { data } = await httpRequest.get<{ success: boolean; data: { _id: string; title?: string; slug: string; categorySlug: string; contentMarkdown: string; status: string } }>(
          `${url.replace(/\/$/, "")}/learn/content/${encodeURIComponent(categorySlug)}/${encodeURIComponent(lessonSlug)}`
        );
        if (!active || !data.success || data.data.status !== "published") return;
        const published = data.data;
        setActiveLesson(current => ({
          ...current,
          id: published._id,
          slug: published.slug,
          categorySlug: published.categorySlug,
          title: published.title || current.title,
          rawMarkdown: published.contentMarkdown,
          subtopics: [],
        }));
      } catch (error: any) {
        if (error?.response?.status !== 404) console.error("Unable to load published lesson content.", error);
      }
    };
    void loadPublishedLesson();
    return () => { active = false; };
  }, [categorySlug, lessonSlug]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarHidden, setSidebarHidden] = useState(false);
 
 // By default, expand the section of the active lesson
 const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
 [activeLesson?.category || activeTrack.sections[0]?.sectionTitle]: true
 });
 
 const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tocMenuOpen, setTocMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window === "undefined") return "tutorial";
    return new URLSearchParams(window.location.search).get("tab") === "video"
      ? "video"
      : "tutorial";
  });
  const [showTopBar, setShowTopBar] = useState(true);

  const videoCourse = getVideoCourseForTrack(activeTrack.slug);
  const [activeVideoId, setActiveVideoId] = useState<string>(() => {
    const course = getVideoCourseForTrack(initial.track.slug);
    return course?.chapters[0]?.videos[0]?.id ?? "";
  });
  const [completedVideos, setCompletedVideos] = useState<Record<string, boolean>>(() => {
    try {
      const stored = localStorage.getItem('nowscripts_completed_videos');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('nowscripts_completed_videos', JSON.stringify(completedVideos));
  }, [completedVideos]);

  useEffect(() => {
    if (!videoCourse) return;
    setActiveVideoId((current) => {
      const exists = videoCourse.chapters.some((chapter) =>
        chapter.videos.some((video) => video.id === current)
      );
      return exists ? current : videoCourse.chapters[0]?.videos[0]?.id ?? "";
    });
  }, [videoCourse?.id]);

  useEffect(() => {
    if (activeTab === 'video' && !videoCourse) {
      setActiveTab('tutorial');
    }
  }, [activeTab, videoCourse?.id]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (activeTab === "video") url.searchParams.set("tab", "video");
    else url.searchParams.delete("tab");
    window.history.replaceState(window.history.state, "", url);
  }, [activeTab]);

  const [expandedLessons, setExpandedLessons] = useState<Record<string, boolean>>({
 [activeLesson?.id]: true
 });
 
 const [completedLessons, setCompletedLessons] = useState<Record<string, boolean>>(() => {
   try {
     const stored = localStorage.getItem('nowscripts_completed_lessons');
     return stored ? JSON.parse(stored) : {};
   } catch (e) {
     return {};
   }
 });

 useEffect(() => {
   localStorage.setItem('nowscripts_completed_lessons', JSON.stringify(completedLessons));
 }, [completedLessons]);

 const [completedSubtopics, setCompletedSubtopics] = useState<Record<string, boolean>>({});
 const [activeSubtopicId, setActiveSubtopicId] = useState<string>("");
 const [readingProgress, setReadingProgress] = useState(0);

 useEffect(() => {
   if (categorySlug && (RETIRED_ITSM_CATEGORY_REDIRECTS[categorySlug.toLowerCase()] || RETIRED_ITOM_CATEGORY_REDIRECTS[categorySlug.toLowerCase()])) return;
   let active = true;
   const loadPublishedTracks = async () => {
     try {
       const response = await httpRequest.get<{
         success: boolean;
         data: Array<{
           _id: string;
           slug?: string;
           title: string;
           modules: Array<{
             _id: string;
             title: string;
             order?: number;
             lesson?: {
               _id: string;
               title?: string;
               slug?: string;
               categorySlug?: string;
               contentMarkdown?: string;
               status?: string;
             };
           }>;
         }>;
       }>(`${url.replace(/\/$/, "")}/learn/courses`);
       const customTracks = await Promise.all(response.data.data
         .filter(course => course.slug && !allTrackData.some(track => track.slug === course.slug))
         .map(async course => {
           const sections = course.modules.map(module => {
             const lesson = module.lesson;
             if (!lesson?.slug || !lesson.categorySlug || lesson.status !== "published") {
               const moduleSlug = `module-${generateSlug(module.title)}`;
               const placeholder: LessonData = {
                 type: "topic",
                 id: `${course._id}:${module._id}`,
                 slug: moduleSlug,
                 categorySlug: course.slug!,
                 title: module.title,
                 category: module.title,
                 duration: "5 min",
                 readingTime: "5 min read",
                 difficulty: "Beginner",
                 order: module.order || 0,
                 tags: [],
                 rawMarkdown: "# Content coming soon\n\nThis module is being prepared.",
                 subtopics: [],
               };
               return { sectionTitle: module.title, lessons: [placeholder] };
             }
             const lessonData: LessonData = {
               type: "topic",
               id: lesson._id,
               slug: lesson.slug,
               categorySlug: lesson.categorySlug,
               title: lesson.title || module.title,
               category: module.title,
               duration: "5 min",
               readingTime: "5 min read",
               difficulty: "Beginner",
               order: module.order || 0,
               tags: [],
               rawMarkdown: lesson.contentMarkdown || "",
               subtopics: [],
             };
             return { sectionTitle: module.title, lessons: [lessonData] };
           });
           return {
             trackId: course._id,
             slug: course.slug!,
             title: course.title,
             sections: sections.filter((section): section is { sectionTitle: string; lessons: LessonData[] } => Boolean(section)),
           };
         }));
       if (!active) return;
       const tracks = [...allTrackData, ...customTracks];
       const dynamicTrack = tracks.find(track =>
         track.slug === categorySlug || track.trackId === categorySlug ||
         track.sections.some(section => section.lessons.some(lesson => lesson.categorySlug === categorySlug && lesson.slug === lessonSlug))
       );
       if (dynamicTrack) {
         const dynamicLesson = dynamicTrack.sections.flatMap(section => section.lessons)
           .find(lesson => lesson.categorySlug === categorySlug && lesson.slug === lessonSlug)
           || dynamicTrack.sections[0]?.lessons[0];
         if (dynamicLesson) {
           setActiveTrack(dynamicTrack);
           setActiveLesson(dynamicLesson);
         }
       }
     } catch (error) {
       if (active) console.error("Unable to load published course content.", error);
     }
   };
   void loadPublishedTracks();
   return () => { active = false; };
 }, [categorySlug, lessonSlug]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isScrollingToHashRef = useRef<boolean>(false);

  // Flatten lessons for next/prev navigation
  const allLessons = activeTrack.sections.flatMap(section => section.lessons);
  const currentIndex = activeLesson 
    ? allLessons.findIndex(l => l.id === activeLesson.id || (l.slug && l.slug === activeLesson.slug)) 
    : -1;
  const navigationIndex = currentIndex >= 0
    ? currentIndex
    : activeLesson
      ? allLessons.findIndex(lesson => lesson.slug === activeLesson.slug)
      : -1;
  const previousLesson = navigationIndex > 0 ? allLessons[navigationIndex - 1] : undefined;
  const nextLesson = navigationIndex >= 0 && navigationIndex < allLessons.length - 1
    ? allLessons[navigationIndex + 1]
    : undefined;

  // Video course navigation
  const allVideos = videoCourse ? videoCourse.chapters.flatMap((chapter) => chapter.videos) : [];
  const activeVideoIndex = allVideos.findIndex((video) => video.id === activeVideoId);
  const resolvedVideoIndex = activeVideoIndex >= 0 ? activeVideoIndex : 0;
  const activeVideo = allVideos[resolvedVideoIndex];
  const activeVideoChapter = videoCourse?.chapters.find((chapter) =>
    chapter.videos.some((video) => video.id === activeVideo?.id)
  );

  const selectVideo = (videoId: string) => {
    setActiveVideoId(videoId);
    setActiveTab('video');
    if (window.innerWidth < 1024) setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToAdjacentVideo = (offset: number) => {
    const targetIndex = resolvedVideoIndex + offset;
    if (targetIndex < 0 || targetIndex >= allVideos.length) return;
    selectVideo(allVideos[targetIndex].id);
  };

  const toggleVideoCompleted = (videoId: string) => {
    if (!videoCourse) return;
    const key = `${videoCourse.id}:${videoId}`;
    setCompletedVideos((previous) => ({ ...previous, [key]: !previous[key] }));
  };

  // Sync URL when activeLesson changes
  useEffect(() => {
    if (activeLesson) {
      const newPath = `/learn/${activeLesson.categorySlug}/${activeLesson.slug}`;
      if (window.location.pathname !== newPath) {
        navigate(newPath, { replace: true });
        window.scrollTo(0, 0);
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTo(0, 0);
        }
      }
    }
  }, [activeLesson, navigate]);

  const filteredData = activeTrack.sections.map(section => {
  const filteredLessons = section.lessons.filter(l => 
  l.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
  return { ...section, lessons: filteredLessons };
  }).filter(section => section.lessons.length > 0);

 useEffect(() => {
 document.body.style.backgroundColor = '#FFFFFF';
 return () => { document.body.style.backgroundColor = ''; };
 }, []);

 useEffect(() => {
 if (!activeLesson) return;
 setExpandedLessons(prev => ({ ...prev, [activeLesson.id]: true }));
 setExpandedSections(prev => ({ ...prev, [activeLesson.category]: true }));
 
 if (activeLesson.subtopics && activeLesson.subtopics.length > 0) {
 if (!window.location.hash) {
 setActiveSubtopicId(activeLesson.subtopics[0].id);
 }
 }
 
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
 setReadingProgress(0);
 }, [activeLesson]);

  // Robust scrolling to target anchor element with retries
  const scrollToHash = (hashStr: string, smooth: boolean = true) => {
    if (!hashStr) return;
    const cleanId = hashStr.replace(/^#/, '');
    if (!cleanId) return;

    let attempts = 0;
    const maxAttempts = 30; // Poll for up to 3 seconds while markdown renders

    const checkAndScroll = () => {
      const el = document.getElementById(cleanId);
      if (el) {
        isScrollingToHashRef.current = true;
        setActiveSubtopicId(cleanId);
        el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
        setTimeout(() => {
          isScrollingToHashRef.current = false;
        }, 1200);
      } else if (attempts < maxAttempts) {
        attempts++;
        setTimeout(checkAndScroll, 100);
      }
    };

    checkAndScroll();
  };

  // Jump to hash on mount or when activeLesson changes
 useEffect(() => {
 if (!activeLesson) return;
    const hash = window.location.hash;
    if (hash) {
      scrollToHash(hash, false);
      return;
    }
 if (hash && activeLesson.subtopics && activeLesson.subtopics.some(s => s.id === hash)) {
  setTimeout(() => {
  const el = document.getElementById(hash);
  if (el) {
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  }, 100);
 }
  }, [activeLesson]);

  // Listen for hashchange events (back/forward or clicking heading links)
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash) {
        scrollToHash(window.location.hash, true);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

 // Intersection Observer
 useEffect(() => {
 if (!activeLesson) return;

  const handleScroll = () => {
    const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
    const currentScroll = window.scrollY;
    if (totalScroll > 0) {
      setReadingProgress(Math.min(100, Math.max(0, (currentScroll / totalScroll) * 100)));
    } else {
      setReadingProgress(100);
    }
  };

  window.addEventListener('scroll', handleScroll);

 const observer = new IntersectionObserver((entries) => {
    if (isScrollingToHashRef.current) return;
    const visibleEntries = entries.filter(e => e.isIntersecting);
 if (visibleEntries.length > 0) {
 visibleEntries.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
 const topMost = visibleEntries[0].target.id;
 
 setActiveSubtopicId(topMost);
 
 window.history.replaceState(null, "", `#${topMost}`);

 setCompletedSubtopics(prev => ({ ...prev, [topMost]: true }));
 }
 }, { 
 root: null, 
 rootMargin: '0px 0px -80% 0px' 
 });

 if (activeLesson.subtopics) {
 setTimeout(() => {
   activeLesson.subtopics.forEach(sub => {
     const el = document.getElementById(sub.id);
     if (el) observer.observe(el);
   });
 }, 300); // Wait for markdown to parse and render
 }

 return () => {
  window.removeEventListener('scroll', handleScroll);
  observer.disconnect();
 };
 }, [activeLesson]);

 const toggleSection = (sectionTitle: string) => {
 setExpandedSections(prev => ({
 ...prev,
 [sectionTitle]: !prev[sectionTitle]
 }));
 };

 const toggleLesson = (lessonId: string, e: React.MouseEvent) => {
 e.stopPropagation();
 setExpandedLessons(prev => ({
 ...prev,
 [lessonId]: !prev[lessonId]
 }));
 };

 const goToNextLesson = () => {
    if (navigationIndex >= 0 && navigationIndex < allLessons.length - 1) {
      const nextLesson = allLessons[navigationIndex + 1];
      if (isAuthenticated && !completedLessons[activeLesson.id]) {
        setCompletedLessons(prev => ({ ...prev, [activeLesson.id]: true }));
      }
      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname);
      }
      window.location.assign(`/learn/${nextLesson.categorySlug}/${nextLesson.slug}`);
    }
  };

  const goToPrevLesson = () => {
    if (navigationIndex > 0) {
      const prevLesson = allLessons[navigationIndex - 1];
      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname);
      }
      window.location.assign(`/learn/${prevLesson.categorySlug}/${prevLesson.slug}`);
    }
  };

  const renderBottomNav = () => (
    <div className="relative z-[60] font-sans mt-16 pt-8 border-t border-now-primary/20" style={{ fontFamily: '"Euclid Circular A", "Helvetica Neue", Helvetica, Arial, sans-serif' }}>
      {/* Contextual Technical Cross-Links */}
      <div className="mb-8 p-4 rounded-xl bg-gray-50 border border-gray-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 block">Recommended Next Step</span>
          <p className="text-sm font-medium text-gray-800 mt-0.5">
            Follow the structured role roadmap or test your knowledge with real-world interview scenarios.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={
              activeLesson?.categorySlug?.includes('script') || activeLesson?.categorySlug?.includes('develop')
                ? '/paths/developer-cad'
                : activeLesson?.categorySlug?.includes('itsm')
                ? '/paths/it-service-management'
                : '/paths/system-administrator'
            }
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-gray-400 text-gray-700 transition-colors inline-flex items-center gap-1 shadow-2xs"
          >
            <span>Role Roadmap</span>
            <ChevronRight size={14} />
          </Link>
          <Link
            to={
              activeLesson?.categorySlug?.includes('script') || activeLesson?.categorySlug?.includes('develop')
                ? '/interview-prep/cad'
                : activeLesson?.categorySlug?.includes('itsm')
                ? '/interview-prep/itsm'
                : '/interview-prep/csa'
            }
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-now-primary text-white hover:bg-now-primary/90 transition-colors inline-flex items-center gap-1 shadow-2xs"
          >
            <span>Interview Prep</span>
            <ChevronRight size={14} />
          </Link>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <a
          href={previousLesson ? `/learn/${previousLesson.categorySlug}/${previousLesson.slug}` : undefined}
          aria-disabled={!previousLesson}
          className={`group flex items-center gap-2 text-[15px] font-normal text-[#001E2B] hover:text-now-primary transition-colors ${previousLesson ? "cursor-pointer" : "pointer-events-none opacity-40"}`}
        >
          <div className="w-8 h-8 rounded-full bg-now-primary text-white flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#E0484C]">
            <ChevronLeft className="w-4 h-4 text-white" />
          </div>
          Previous
        </a>
        <a
          href={nextLesson ? `/learn/${nextLesson.categorySlug}/${nextLesson.slug}` : undefined}
          aria-disabled={!nextLesson}
          onClick={event => {
            if (!nextLesson) {
              event.preventDefault();
              return;
            }
            event.preventDefault();
            window.location.href = `/learn/${nextLesson.categorySlug}/${nextLesson.slug}`;
          }}
          className={`group flex items-center gap-2 text-[15px] font-normal text-[#001E2B] hover:text-now-primary transition-colors ${nextLesson ? "cursor-pointer" : "pointer-events-none opacity-40"}`}
        >
          Next
          <div className="w-8 h-8 rounded-full bg-now-primary text-white flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#E0484C]">
            <IconNext className="w-4 h-4 text-white" />
          </div>
        </a>
      </div>
    </div>
  );

  const scrollToSubtopic = (id: string) => {
    window.history.pushState(null, "", `#${id}`);
    scrollToHash(id, true);
  };

 if (!activeLesson) {
 return (
 <div className="flex flex-col items-center justify-center h-screen bg-gray-50 p-8 text-center">
   <SEO 
     title="Content Coming Soon | ServiceNow Learning | NowScripts"
     description="The requested ServiceNow learning module is currently being updated with latest platform content."
     noindex={true}
   />
 <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-md">
 <div className="w-16 h-16 bg-now-primary/10 text-now-primary rounded-full flex items-center justify-center mx-auto mb-6">
 <BookOpen className="w-8 h-8" />
 </div>
 <h2 className="text-2xl font-bold text-gray-900 mb-3">Content Coming Soon</h2>
 <p className="text-gray-500 mb-8 leading-relaxed">
 The lesson you're looking for doesn't exist yet or is currently being updated. Please select another module from the sidebar.
 </p>
 <button 
 onClick={() => navigate('/learn')}
 className="px-6 py-3 bg-now-primary hover:bg-now-accent text-white font-semibold rounded-full shadow-lg transition-all"
 >
 Return to Dashboard
 </button>
 </div>
 </div>
 );
 }

  const [loadedContent, setLoadedContent] = useState<string>("");
  const [loadedExerciseContent, setLoadedExerciseContent] = useState<string>("");

  const labLessonForCurrentModule = allLessons.find(l => l.type === 'project' && l.categorySlug === activeLesson.categorySlug);

  useEffect(() => {
    let active = true;
    if (activeLesson) {
      if (activeLesson.rawMarkdown) {
        setLoadedContent(activeLesson.rawMarkdown.replace(/^---[\s\S]+?---/, '').trim());
      } else {
        loadLessonMarkdown(activeLesson.categorySlug, activeLesson.slug).then((text) => {
          if (active) setLoadedContent(text.replace(/^---[\s\S]+?---/, '').trim());
        });
      }
    }
    return () => { active = false; };
  }, [activeLesson?.categorySlug, activeLesson?.slug, activeLesson?.rawMarkdown]);

  useEffect(() => {
    let active = true;
    if (labLessonForCurrentModule) {
      if (labLessonForCurrentModule.rawMarkdown) {
        setLoadedExerciseContent(labLessonForCurrentModule.rawMarkdown.replace(/^---[\s\S]+?---/, '').trim());
      } else {
        loadLessonMarkdown(labLessonForCurrentModule.categorySlug, labLessonForCurrentModule.slug).then((text) => {
          if (active) setLoadedExerciseContent(text.replace(/^---[\s\S]+?---/, '').trim());
        });
      }
    }
    return () => { active = false; };
  }, [labLessonForCurrentModule?.categorySlug, labLessonForCurrentModule?.slug, labLessonForCurrentModule?.rawMarkdown]);

  const contentToRender = loadedContent || (activeLesson.rawMarkdown ? activeLesson.rawMarkdown.replace(/^---[\s\S]+?---/, '').trim() : "");
  const exerciseContent = loadedExerciseContent || (labLessonForCurrentModule?.rawMarkdown ? labLessonForCurrentModule.rawMarkdown.replace(/^---[\s\S]+?---/, '').trim() : "");

  const brandSuffix = activeLesson.title.toLowerCase().includes('servicenow')
    ? ' | NowScripts'
    : ' | ServiceNow Tutorial | NowScripts';
  const seoTitle = `${activeLesson.title}${brandSuffix}`;
  const seoDescription = activeLesson.description 
    ? activeLesson.description 
    : `Learn ${activeLesson.title} in ServiceNow. In-depth developer tutorial covering platform configuration, code examples, best practices, and enterprise scenarios.`;
  const seoCanonical = `https://www.nowscripts.in/learn/${activeLesson.categorySlug}/${activeLesson.slug}`;

  const breadcrumbSchema = createBreadcrumbSchema([
    { name: 'Home', url: 'https://www.nowscripts.in/' },
    { name: 'Learning Catalog', url: 'https://www.nowscripts.in/learn' },
    { name: activeLesson.category || 'Module', url: `https://www.nowscripts.in/learn/${activeLesson.categorySlug}` },
    { name: activeLesson.title, url: seoCanonical }
  ]);

  const resourceSchema = createLearningResourceSchema({
    name: activeLesson.title,
    description: seoDescription,
    url: seoCanonical,
    category: activeLesson.category,
    isPartOfCourseUrl: `https://www.nowscripts.in/learn/${activeTrack.slug || activeLesson.categorySlug}`,
    isPartOfCourseName: activeTrack.title || 'ServiceNow Curriculum'
  });

  const matchedComingSoonName = categorySlug ? (
    (categorySlug.toLowerCase() === 'csa-service-catalog-automation' && lessonSlug?.toLowerCase() === 'ch18-flow-designer')
      ? 'Flow Designer'
      : COMING_SOON_SLUG_NAMES[categorySlug.toLowerCase()]
  ) : null;

  if (matchedComingSoonName) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#090909] text-gray-900 dark:text-[#F5F5F5] flex flex-col font-sans selection:bg-sky-200 dark:selection:bg-sky-400">
        <SEO 
          title={`${matchedComingSoonName} - Adding Soon | NowScripts Learn`}
          description={`We are adding content soon for ${matchedComingSoonName}. This module is currently empty and unable to open.`}
        />
        <header className="border-b border-gray-100 dark:border-[#222] px-6 py-4 flex items-center justify-between bg-white dark:bg-[#0c0c0c]">
          <Link to="/learn" className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900 dark:text-[#A3A3A3] dark:hover:text-white transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to Learning Catalog
          </Link>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 px-2.5 py-1 rounded">
            ADDING SOON &bull; UNABLE TO OPEN
          </span>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center mb-6 shadow-sm">
            <Clock className="w-8 h-8 text-amber-600 dark:text-amber-400" />
          </div>
          
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-3 tracking-tight">
            {matchedComingSoonName}
          </h1>
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/70 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300 text-xs font-semibold mb-6">
            <Lock className="w-3.5 h-3.5" />
            Module Empty &bull; We are adding soon &bull; Unable to open
          </div>

          <p className="text-gray-600 dark:text-[#A3A3A3] text-[15px] leading-relaxed mb-8">
            The curriculum, documentation, and hands-on labs for <strong>{matchedComingSoonName}</strong> are currently being authored. This module is kept empty and is unable to open until officially released.
          </p>

          <Link 
            to="/learn" 
            className="px-6 py-3 bg-gray-900 hover:bg-gray-800 dark:bg-[#F5F5F5] dark:hover:bg-[#E5E5E5] text-white dark:text-[#090909] font-bold rounded-lg text-sm transition-colors flex items-center gap-2 shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" /> Explore Available Learning Modules
          </Link>
        </main>
      </div>
    );
  }

  return (
    <>
      <SEO 
        title={seoTitle}
        description={seoDescription}
        canonicalUrl={seoCanonical}
        type="article"
        schema={[breadcrumbSchema, resourceSchema]}
      />
 {activeTab === 'practice' && (
   <style>{`
     @media (max-width: 1023px) {
       #main-navbar, #landing-navbar {
         display: none !important;
       }
     }
   `}</style>
 )}
 <div className="bg-white text-gray-900 font-sans flex flex-col w-full min-h-screen selection:bg-sky-200 dark:selection:bg-sky-400 selection:text-slate-900 dark:selection:text-slate-950 relative">

 
 <div className="fixed top-0 left-0 w-full h-1 bg-gray-200 z-[70]">
 <div 
 className="h-full bg-now-primary transition-all duration-300 ease-out" 
 style={{ width: `${readingProgress}%` }}
 />
 </div>
 
  {/* Top Navigation Bar */}
  {showTopBar && (
    <div className="bg-[#050505] text-white flex items-center justify-between px-4 py-2.5 text-sm z-30 relative shrink-0">
      <Link to="/learn" className="flex items-center gap-2 hover:text-gray-300 transition-colors font-medium">
        <ChevronLeft size={16} /> Return to Learning Path
      </Link>
      <button onClick={() => setShowTopBar(false)} className="hover:text-gray-300 transition-colors">
        <X size={18} />
      </button>
    </div>
  )}

    <div className="sticky top-0 z-20 border-b border-gray-200 bg-[#fdfcf9] flex-shrink-0 shadow-sm h-[48px] flex flex-col justify-end">
      <div className="flex w-full items-center justify-between h-full">
        
        {/* Left side: Home + Course Name */}
        <div className="flex items-center h-full relative">
          <Link to="/learn" className="h-full w-[48px] flex items-center justify-center bg-gray-50 hover:bg-gray-100 border-r border-gray-200 transition-colors shrink-0">
            <Home size={16} className="text-gray-500" />
          </Link>
        </div>
  
        {/* Middle: Tabs Container */}
        <div className="flex gap-2 lg:gap-8 flex-1 overflow-x-auto hide-scrollbar justify-center h-full items-end px-4">
          {[
            { id: "tutorial", label: "Tutorial" },
            ...(videoCourse ? [{ id: "video", label: "Video Course" }] : []),
            { id: "exercise", label: "Exercise" },
            { id: "practice", label: "Practice" }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`text-[12px] lg:text-[14px] pb-2 px-2 lg:px-4 whitespace-nowrap transition-colors border-b-[3px] font-medium shrink-0 ${
                activeTab === tab.id 
                  ? 'border-now-primary text-gray-900' 
                  : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        
        {/* Right side: Logo */}
        <div className="hidden lg:flex pr-6 shrink-0 items-center mb-1">
          <Link to="/" className="scale-[0.85] origin-right">
          <BrandLogo textColor="text-gray-900" dotColor="bg-[#FF5A5F]" />
        </Link>
      </div>
    </div>
  </div>

  <div className="flex flex-1 relative max-w-full">
 
  {activeTab === "practice" && activeTrack.slug === "csa-certification" ? (
    <PracticeViewer dataUrl="/content/interview-prep/csa/data.json" categoryId="csa" />
  ) : activeTab === "practice" && activeTrack.slug === "cad-certification" ? (
    <PracticeViewer dataUrl="/content/interview-prep/cad/data.json" categoryId="cad" />
  ) : activeTab === "tutorial" || activeTab === "video" || activeTab === "exercise" ? (
    <>
  {mobileMenuOpen && (
  <div 
  className="fixed inset-0 bg-gray-900/20 z-40 lg:hidden"
  onClick={() => setMobileMenuOpen(false)}
  />
  )}

  <div className={`fixed lg:sticky lg:top-[48px] flex-shrink-0 border-r border-gray-200 bg-white flex flex-col z-50 lg:z-10 h-[100dvh] lg:h-[calc(100vh-48px)] transition-all duration-300 ${
  sidebarHidden ? "w-0 lg:w-0 overflow-hidden border-r-0" : "w-72"
  } ${mobileMenuOpen ? "translate-x-0 w-72" : sidebarHidden ? "-translate-x-full lg:translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
  
  {activeTab === "video" && videoCourse ? (
    <VideoCourseSidebar
      course={videoCourse}
      activeVideoId={activeVideo?.id ?? ""}
      completedVideos={completedVideos}
      onSelect={selectVideo}
      onHide={() => { setSidebarHidden(true); setMobileMenuOpen(false); }}
    />
  ) : (
    <>
  {/* Sidebar Search & Hide Header */}
  <div className="flex items-center justify-between bg-[#001E2B] text-white h-[44px] shrink-0" style={{ fontFamily: 'Sohne, "Euclid Circular A", "Helvetica Neue", Helvetica, Arial, sans-serif' }}>
    <div className="flex items-center px-4 gap-2 flex-1 border-r border-white/20 h-full">
      <Search className="w-4 h-4 text-white" strokeWidth={1.5} />
      <input 
        type="text" 
        placeholder="Search" 
        className="bg-transparent border-none text-white text-[14px] w-full focus:outline-none placeholder:text-white" 
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
    </div>
    <button 
      onClick={() => { setSidebarHidden(true); setMobileMenuOpen(false); }} 
      className="px-4 h-full flex items-center gap-1.5 hover:bg-white/10 transition-colors text-[14px] font-medium shrink-0 text-white"
    >
      <X className="w-4 h-4 text-white" strokeWidth={1.5} /> Hide
    </button>
  </div>

 <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar pb-24">
 {filteredData.map((section, sIdx) => {
 const theme = getModuleTheme(section.sectionTitle);
 const isExpanded = expandedSections[section.sectionTitle];
 const completedInModule = section.lessons.filter(l => completedLessons[l.id]).length;
 const totalInModule = section.lessons.length;
 const progressPercent = totalInModule > 0 ? (completedInModule / totalInModule) * 100 : 0;

 return (
 <div key={sIdx} className={`border-b border-gray-100 ${isExpanded ? theme.lightBg : "bg-white"}`}>
 <button 
 onClick={() => toggleSection(section.sectionTitle)}
 className="w-full px-5 py-3 flex items-center justify-between hover:bg-gray-50/50 transition-colors group"
 >
 <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors text-left">{section.sectionTitle}</span>
 {isExpanded ? (
 <ChevronDown className="w-4 h-4 text-gray-500" />
 ) : (
 <ChevronRight className="w-4 h-4 text-gray-500" />
 )}
 </button>

 <AnimatePresence>
 {isExpanded && (
 <motion.div
 initial={{ height: 0, opacity: 0 }}
 animate={{ height: "auto", opacity: 1 }}
 exit={{ height: 0, opacity: 0 }}
 className="overflow-hidden bg-white"
 >
 {section.lessons.map((lesson, index) => {
 const isLessonActive = activeLesson.id === lesson.id;
 const isLessonExpanded = expandedLessons[lesson.id];
 const isCompleted = completedLessons[lesson.id];

 return (
 <div key={lesson.id} className="border-l-[3px] border-transparent transition-colors" style={isLessonActive ? { borderColor: 'var(--primary)' } : {}}>
 <div className="flex items-stretch border-b border-gray-50 last:border-b-0">
 <button
 onClick={() => setActiveLesson(lesson)}
 className={`flex-1 pl-8 pr-4 py-2 flex items-center gap-3 text-left transition-all ${
 isLessonActive 
 ? `${theme.lightBg} ${theme.text}` 
 : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
 }`}
 >
 <div className="shrink-0">
 {isCompleted ? (
 <CheckCircle className={`w-3.5 h-3.5 ${theme.text}`} />
 ) : (
 <div className={`w-3.5 h-3.5 rounded-full border-2 ${isLessonActive ? theme.border : "border-gray-300"}`} />
 )}
 </div>
 <span className={`text-[13px] leading-snug whitespace-normal ${isLessonActive ? "font-bold" : "font-medium"}`}>
 {lesson.title.replace(/\*\*/g, '')}
 </span>
 </button>
 </div>

 </div>
 );
 })}
 </motion.div>
 )}
 </AnimatePresence>
 </div>
 );
 })}
 </div>
    </>
  )}
 </div>

  {/* Reveal Sidebar Button */}
  <button 
    onClick={() => {
      if (window.innerWidth < 1024) {
        setMobileMenuOpen(true);
      } else {
        setSidebarHidden(false);
      }
    }}
    className={`fixed left-0 top-[120px] z-30 bg-now-primary text-white p-2.5 rounded-r-[4px] shadow-sm hover:bg-[#E0484C] transition-colors items-center justify-center ${
      !sidebarHidden ? 'lg:hidden' : ''
    } ${mobileMenuOpen ? 'hidden' : 'flex'}`}
    title="Show Menu"
  >
    <Menu className="w-[18px] h-[18px]" strokeWidth={2.5} />
  </button>

  <div 
  ref={scrollContainerRef}
  className="flex-1 bg-white relative w-full min-w-0"
  >
 <div className="w-full max-w-[1200px] mx-auto px-4 lg:px-8 xl:px-12 pt-2 xl:pt-4 pb-12 overflow-x-hidden">
 <AnimatePresence mode="wait">
 <motion.div 
 key={activeLesson.id}
 initial={{ opacity: 0, y: 10 }}
 animate={{ opacity: 1, y: 0 }}
 exit={{ opacity: 0, y: -10 }}
 transition={{ duration: 0.3 }}
 >

  <div id={activeLesson.id} className="mb-8">
  {activeTab === 'video' && videoCourse && activeVideo && activeVideoChapter ? (
    <VideoCoursePlayer
      course={videoCourse}
      video={activeVideo}
      chapter={activeVideoChapter}
      isCompleted={Boolean(completedVideos[`${videoCourse.id}:${activeVideo.id}`])}
      onToggleCompleted={() => toggleVideoCompleted(activeVideo.id)}
      onPrev={() => goToAdjacentVideo(-1)}
      onNext={() => goToAdjacentVideo(1)}
      hasPrev={resolvedVideoIndex > 0}
      hasNext={resolvedVideoIndex < allVideos.length - 1}
      nextVideoTitle={allVideos[resolvedVideoIndex + 1]?.title}
    />
  ) : activeTab === 'exercise' ? (
    labLessonForCurrentModule ? (
      <MarkdownRenderer 
        content={exerciseContent} 
        lessonData={labLessonForCurrentModule} 
        onPrev={goToPrevLesson}
        onNext={goToNextLesson}
        hasPrev={navigationIndex > 0}
        hasNext={navigationIndex >= 0 && navigationIndex < allLessons.length - 1}
      />
    ) : (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-2xl flex items-center justify-center mb-6 mx-auto">
          <Hammer className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Exercises Coming Soon</h2>
        <p className="text-gray-500 max-w-md mx-auto mb-8">We are adding real-world practice scenarios for this module shortly.</p>
        <div className="w-full max-w-[1100px]">
          {renderBottomNav()}
        </div>
      </div>
    )
  ) : activeLesson.type === 'topic' ? (
      <>
        {activeTab === 'tutorial' && (
          <>
            {activeLesson.videoUrl && (
              <div className="relative mx-auto mb-8 aspect-video w-full max-w-[1100px] overflow-hidden rounded-2xl border border-gray-200 bg-black shadow-lg">
                <iframe 
                  src={activeLesson.videoUrl} 
                  className="absolute inset-0 w-full h-full"
                  title={`${activeLesson.title} video`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            )}
            <MarkdownRenderer 
              content={contentToRender} 
              lessonData={activeLesson} 
              onPrev={goToPrevLesson}
              onNext={goToNextLesson}
              hasPrev={navigationIndex > 0}
              hasNext={navigationIndex >= 0 && navigationIndex < allLessons.length - 1}
            />
            {renderBottomNav()}
          </>
        )}
      </>
    ) : activeLesson.type === 'pdf' ? (
      <div>
        <div className="bg-[#323639] border border-gray-200 rounded-2xl p-0 shadow-sm w-full h-[85vh] overflow-hidden">
          <iframe 
            src={`${activeLesson.pdfUrl}#navpanes=0&view=Fit&scrollbar=0`}
            className="w-full h-full border-0"
            title={activeLesson.title}
          />
        </div>
        {renderBottomNav()}
      </div>
    ) : activeLesson.type === 'project' ? (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
        <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mb-6">
          <Hammer className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">{activeLesson.title}</h2>
        <div className="prose prose-lg max-w-none text-gray-600 mb-8">
          <p>{activeLesson.description}</p>
          <p>Click the button below to switch to the Exercise tab and begin your hands-on practice scenarios.</p>
        </div>
        <button 
          onClick={() => setActiveTab('exercise')}
          className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition-colors cursor-pointer">
          Start Project
        </button>
        {renderBottomNav()}
      </div>
    ) : activeLesson.type === 'mock-interview' ? (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
          <Mic className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">{activeLesson.title}</h2>
        <div className="prose prose-lg max-w-none text-gray-600 mb-8">
          <p>{activeLesson.description}</p>
          <p>Test your knowledge with our interactive practice mode.</p>
        </div>
        <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors cursor-pointer">
          Enter Practice Mode
        </button>
        {renderBottomNav()}
      </div>
    ) : (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm text-center">
        <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6 mx-auto">
          <Flag className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">{activeLesson.title}</h2>
        <div className="prose prose-lg max-w-none text-gray-600 mx-auto mb-8">
          <p>{activeLesson.description}</p>
          <p className="font-bold text-purple-600 uppercase tracking-widest text-sm">Coming Soon</p>
        </div>
        {renderBottomNav()}
      </div>
    )}
  </div>

 </motion.div>
 </AnimatePresence>
 </div>
 </div>

  {/* TOC Sidebar removed as requested */}
    </>
  ) : (
    <div className="w-full flex flex-col items-center justify-center py-32 text-gray-500">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Coming Soon</h2>
      <p>This section is currently under development.</p>
    </div>
  )}
  </div>

  {/* Bottom Floating Pill Navigation (Mobile) removed */}

 {/* Scroll to Top Button */}
 <button
 onClick={() => scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
 className={`fixed bottom-6 right-6 z-40 p-3 rounded-full bg-gray-900 text-white shadow-lg hover:bg-now-primary transition-all duration-300 transform ${
 readingProgress > 10 ? 'translate-y-0 opacity-100' : 'translate-y-16 opacity-0'
 }`}
 >
 <ChevronLeft className="w-5 h-5 rotate-90" />
 </button>

  {/* Floating AI Bot Button */}
  {activeTab !== 'practice' && <FloatingAIBotButton />}

  <style>{`
    .custom-scrollbar::-webkit-scrollbar {
      width: 6px;
      height: 4px;
 }
 .custom-scrollbar::-webkit-scrollbar-track {
 background: transparent;
 }
 .custom-scrollbar::-webkit-scrollbar-thumb {
 background-color: #CBD5E1;
 border-radius: 20px;
 }
 .custom-scrollbar:hover::-webkit-scrollbar-thumb {
 background-color: #94A3B8;
 }
 
 html {
 scroll-behavior: smooth;
 }
 
 .hide-scrollbar::-webkit-scrollbar {
   display: none;
 }
 .hide-scrollbar {
   -ms-overflow-style: none;
   scrollbar-width: none;
 }
  `}</style>
  </div>
  </>
  );
}
