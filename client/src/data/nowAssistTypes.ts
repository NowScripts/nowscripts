import React from 'react';

export interface LessonTOCItem {
  id: string;
  title: string;
}

export interface LessonContent {
  slug: string;
  aliases?: string[];
  title: string;
  subtitle: string;
  moduleTitle: string;
  moduleIndex: number;
  lessonIndex: number;
  duration: string;
  level: string;
  category: string;
  overview: string;
  toc: LessonTOCItem[];
  renderContent: () => React.ReactNode;
  assignment: {
    title: string;
    description: string;
    tasks: string[];
  };
  prevLesson?: { slug: string; title: string };
  nextLesson?: { slug: string; title: string };
}

export interface ModuleInfo {
  title: string;
  moduleIndex: number;
  isOpenDefault?: boolean;
  lessons: {
    slug: string;
    title: string;
    duration: string;
    type: 'free' | 'paid' | 'certification' | 'accreditation';
  }[];
}

export const NOW_ASSIST_MODULES: ModuleInfo[] = [
  {
    title: "Foundation & Configuration",
    moduleIndex: 1,
    isOpenDefault: true,
    lessons: [
      {
        slug: "introduction-to-generative-ai",
        title: "Introduction to Generative AI",
        duration: "25 min",
        type: "free",
      },
      {
        slug: "now-assist-essentials",
        title: "Now Assist Essentials & Admin Configuration",
        duration: "35 min",
        type: "free",
      },
      {
        slug: "introduction-to-agentic-ai",
        title: "Introduction to Agentic AI & Autonomous Workflows",
        duration: "30 min",
        type: "free",
      },
    ],
  },
  {
    title: "Implementation & Credentialing",
    moduleIndex: 2,
    isOpenDefault: false,
    lessons: [
      {
        slug: "ai-agent-essentials",
        title: "AI Agent Essentials & Tool Configuration",
        duration: "40 min",
        type: "free",
      },
      {
        slug: "ai-agent-delivery-accreditation",
        title: "AI Agent Delivery Accreditation & Exam Prep",
        duration: "45 min",
        type: "accreditation",
      },
    ],
  },
];
