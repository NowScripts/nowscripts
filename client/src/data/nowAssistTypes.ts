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

export const ADDITIONAL_COURSE_SLUG_MAP: Record<string, string> = {
  'Technology: ITSM, HAM, SAM, ITOM, CMDB Implementer (O, Micro)': 'technology-itsm-ham-sam-itom-cmdb',
  'CRM and Industry: CSM, FSM, FSO, PSDS Implementer (O, Micro)': 'crm-industry-csm-fsm-fso-psds',
  'Risk and Security: GRC/IRM, SecOps/SIR Implementer (O)': 'risk-security-grc-secops',
  'Core Business: HRSD Implementer (O, Micro)': 'core-business-hrsd',
  'Finance & Supply Chain: APO, SPO, SLO Implementer (O)': 'finance-supply-chain-apo-spo-slo',
  'Custom App Development: Build Custom AI Solutions (O)': 'custom-app-dev-ai-solutions',
  'Now Assist for Creator Implementer (O, Micro)': 'now-assist-for-creator',
  'ServiceNow AI Implementation (2D)': 'servicenow-ai-implementation-2d',
};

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
  {
    title: "Technology Workflows (ITSM, ITOM & CMDB)",
    moduleIndex: 3,
    isOpenDefault: false,
    lessons: [
      {
        slug: "technology-itsm-ham-sam-itom-cmdb",
        title: "Technology: ITSM, HAM, SAM, ITOM & CMDB Implementer",
        duration: "50 min",
        type: "certification",
      },
    ],
  },
  {
    title: "Customer & Industry Workflows (CSM, FSM, FSO, PSDS)",
    moduleIndex: 4,
    isOpenDefault: false,
    lessons: [
      {
        slug: "crm-industry-csm-fsm-fso-psds",
        title: "CRM and Industry: CSM, FSM, FSO, PSDS Implementer",
        duration: "45 min",
        type: "certification",
      },
    ],
  },
  {
    title: "Security & Risk Workflows (GRC & SecOps)",
    moduleIndex: 5,
    isOpenDefault: false,
    lessons: [
      {
        slug: "risk-security-grc-secops",
        title: "Risk and Security: GRC/IRM, SecOps/SIR Implementer",
        duration: "45 min",
        type: "certification",
      },
    ],
  },
  {
    title: "Core Business Workflows (HRSD)",
    moduleIndex: 6,
    isOpenDefault: false,
    lessons: [
      {
        slug: "core-business-hrsd",
        title: "Core Business: HRSD Implementer",
        duration: "45 min",
        type: "certification",
      },
    ],
  },
  {
    title: "Finance & Supply Chain (APO, SPO, SLO)",
    moduleIndex: 7,
    isOpenDefault: false,
    lessons: [
      {
        slug: "finance-supply-chain-apo-spo-slo",
        title: "Finance & Supply Chain: APO, SPO, SLO Implementer",
        duration: "50 min",
        type: "certification",
      },
    ],
  },
  {
    title: "Creator & Custom AI Solutions",
    moduleIndex: 8,
    isOpenDefault: false,
    lessons: [
      {
        slug: "custom-app-dev-ai-solutions",
        title: "Custom App Development: Build Custom AI Solutions",
        duration: "60 min",
        type: "certification",
      },
      {
        slug: "now-assist-for-creator",
        title: "Now Assist for Creator Implementer",
        duration: "45 min",
        type: "certification",
      },
    ],
  },
  {
    title: "Enterprise Implementation & Delivery",
    moduleIndex: 9,
    isOpenDefault: false,
    lessons: [
      {
        slug: "servicenow-ai-implementation-2d",
        title: "ServiceNow AI Implementation (2D)",
        duration: "75 min",
        type: "certification",
      },
    ],
  },
];
