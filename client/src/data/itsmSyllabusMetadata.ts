import type { Subtopic } from "../utils/markdownParser";

type LessonMetadata = {
  readingTime: string;
  subtopics: Subtopic[];
  videoUrl?: string;
  lastUpdated?: string;
  author?: string;
  description?: string;
  difficulty?: "Beginner" | "Intermediate" | "Advanced" | "Expert";
};

// Metadata for the 10-lesson ITSM training syllabus in module itsm-introduction.
export const itsmSyllabusMetadata: Record<string, LessonMetadata> = {
  "itsm-introduction/automation-and-notifications": {
    "readingTime": "9 min read",
    "subtopics": [
      {
        "id": "automation-notifications",
        "title": "Automation & Notifications",
        "content": ""
      },
      {
        "id": "introduction",
        "title": "Introduction",
        "content": ""
      },
      {
        "id": "lesson-overview",
        "title": "Lesson overview",
        "content": ""
      },
      {
        "id": "why-automate",
        "title": "Why automate?",
        "content": ""
      },
      {
        "id": "flow-designer-basics",
        "title": "Flow Designer basics",
        "content": ""
      },
      {
        "id": "notification-concepts",
        "title": "Notification concepts",
        "content": ""
      },
      {
        "id": "a-simple-notification-rule",
        "title": "A simple notification rule",
        "content": ""
      },
      {
        "id": "scripting-concepts-for-notifications",
        "title": "Scripting concepts for notifications",
        "content": ""
      },
      {
        "id": "scheduled-jobs-and-workflows",
        "title": "Scheduled jobs and workflows",
        "content": ""
      },
      {
        "id": "avoiding-notification-noise",
        "title": "Avoiding notification noise",
        "content": ""
      },
      {
        "id": "a-complete-example",
        "title": "A complete example",
        "content": ""
      },
      {
        "id": "try-it-yourself",
        "title": "Try it yourself",
        "content": ""
      },
      {
        "id": "knowledge-check",
        "title": "Knowledge check",
        "content": ""
      },
      {
        "id": "key-takeaways",
        "title": "Key takeaways",
        "content": ""
      },
      {
        "id": "what-s-next",
        "title": "What's next",
        "content": ""
      },
      {
        "id": "additional-resources",
        "title": "Additional resources",
        "content": ""
      }
    ]
  },
  "itsm-introduction/change-and-release-management": {
    "readingTime": "9 min read",
    "subtopics": [
      {
        "id": "change-release-management",
        "title": "Change & Release Management",
        "content": ""
      },
      {
        "id": "introduction",
        "title": "Introduction",
        "content": ""
      },
      {
        "id": "lesson-overview",
        "title": "Lesson overview",
        "content": ""
      },
      {
        "id": "what-is-change-management",
        "title": "What is change management?",
        "content": ""
      },
      {
        "id": "types-of-changes",
        "title": "Types of changes",
        "content": ""
      },
      {
        "id": "risk-assessment-and-the-cab",
        "title": "Risk assessment and the CAB",
        "content": ""
      },
      {
        "id": "implementation-test-and-backout-plans",
        "title": "Implementation, test, and backout plans",
        "content": ""
      },
      {
        "id": "what-is-release-management",
        "title": "What is release management?",
        "content": ""
      },
      {
        "id": "change-versus-release",
        "title": "Change versus release",
        "content": ""
      },
      {
        "id": "a-simple-change-and-release-flow",
        "title": "A simple change and release flow",
        "content": ""
      },
      {
        "id": "a-complete-example",
        "title": "A complete example",
        "content": ""
      },
      {
        "id": "try-it-yourself",
        "title": "Try it yourself",
        "content": ""
      },
      {
        "id": "knowledge-check",
        "title": "Knowledge check",
        "content": ""
      },
      {
        "id": "key-takeaways",
        "title": "Key takeaways",
        "content": ""
      },
      {
        "id": "what-s-next",
        "title": "What's next",
        "content": ""
      },
      {
        "id": "additional-resources",
        "title": "Additional resources",
        "content": ""
      }
    ]
  },
  "itsm-introduction/cmdb-concepts": {
    "readingTime": "10 min read",
    "subtopics": [
      {
        "id": "cmdb-concepts",
        "title": "CMDB Concepts",
        "content": ""
      },
      {
        "id": "introduction",
        "title": "Introduction",
        "content": ""
      },
      {
        "id": "lesson-overview",
        "title": "Lesson overview",
        "content": ""
      },
      {
        "id": "what-is-a-cmdb",
        "title": "What is a CMDB?",
        "content": ""
      },
      {
        "id": "why-the-cmdb-matters",
        "title": "Why the CMDB matters",
        "content": ""
      },
      {
        "id": "what-is-a-configuration-item",
        "title": "What is a configuration item?",
        "content": ""
      },
      {
        "id": "ci-classes-and-relationships",
        "title": "CI classes and relationships",
        "content": ""
      },
      {
        "id": "the-logical-structure-of-the-cmdb",
        "title": "The logical structure of the CMDB",
        "content": ""
      },
      {
        "id": "how-data-gets-into-the-cmdb",
        "title": "How data gets into the CMDB",
        "content": ""
      },
      {
        "id": "accuracy-and-data-governance",
        "title": "Accuracy and data governance",
        "content": ""
      },
      {
        "id": "a-complete-example",
        "title": "A complete example",
        "content": ""
      },
      {
        "id": "try-it-yourself",
        "title": "Try it yourself",
        "content": ""
      },
      {
        "id": "knowledge-check",
        "title": "Knowledge check",
        "content": ""
      },
      {
        "id": "key-takeaways",
        "title": "Key takeaways",
        "content": ""
      },
      {
        "id": "what-s-next",
        "title": "What's next",
        "content": ""
      },
      {
        "id": "additional-resources",
        "title": "Additional resources",
        "content": ""
      }
    ]
  },
  "itsm-introduction/incident-and-problem-management": {
    "readingTime": "10 min read",
    "subtopics": [
      {
        "id": "incident-problem-management",
        "title": "Incident & Problem Management",
        "content": ""
      },
      {
        "id": "introduction",
        "title": "Introduction",
        "content": ""
      },
      {
        "id": "lesson-overview",
        "title": "Lesson overview",
        "content": ""
      },
      {
        "id": "what-is-an-incident",
        "title": "What is an incident?",
        "content": ""
      },
      {
        "id": "the-incident-lifecycle",
        "title": "The incident lifecycle",
        "content": ""
      },
      {
        "id": "impact-urgency-and-priority",
        "title": "Impact, urgency, and priority",
        "content": ""
      },
      {
        "id": "what-is-a-problem",
        "title": "What is a problem?",
        "content": ""
      },
      {
        "id": "reactive-and-proactive-problem-management",
        "title": "Reactive and proactive problem management",
        "content": ""
      },
      {
        "id": "the-problem-workflow",
        "title": "The problem workflow",
        "content": ""
      },
      {
        "id": "how-incidents-and-problems-work-together",
        "title": "How incidents and problems work together",
        "content": ""
      },
      {
        "id": "a-complete-example",
        "title": "A complete example",
        "content": ""
      },
      {
        "id": "try-it-yourself",
        "title": "Try it yourself",
        "content": ""
      },
      {
        "id": "knowledge-check",
        "title": "Knowledge check",
        "content": ""
      },
      {
        "id": "key-takeaways",
        "title": "Key takeaways",
        "content": ""
      },
      {
        "id": "what-s-next",
        "title": "What's next",
        "content": ""
      },
      {
        "id": "additional-resources",
        "title": "Additional resources",
        "content": ""
      }
    ]
  },
  "itsm-introduction/itsm-governance-and-improvement": {
    "readingTime": "10 min read",
    "subtopics": [
      {
        "id": "governance-continuous-improvement",
        "title": "Governance & Continuous Improvement",
        "content": ""
      },
      {
        "id": "introduction",
        "title": "Introduction",
        "content": ""
      },
      {
        "id": "lesson-overview",
        "title": "Lesson overview",
        "content": ""
      },
      {
        "id": "what-is-itsm-governance",
        "title": "What is ITSM governance?",
        "content": ""
      },
      {
        "id": "data-security-and-role-based-access-control",
        "title": "Data security and role-based access control",
        "content": ""
      },
      {
        "id": "process-standardization",
        "title": "Process standardization",
        "content": ""
      },
      {
        "id": "compliance-considerations",
        "title": "Compliance considerations",
        "content": ""
      },
      {
        "id": "continuous-service-improvement",
        "title": "Continuous service improvement",
        "content": ""
      },
      {
        "id": "a-simple-maturity-path",
        "title": "A simple maturity path",
        "content": ""
      },
      {
        "id": "a-complete-example",
        "title": "A complete example",
        "content": ""
      },
      {
        "id": "try-it-yourself",
        "title": "Try it yourself",
        "content": ""
      },
      {
        "id": "knowledge-check",
        "title": "Knowledge check",
        "content": ""
      },
      {
        "id": "key-takeaways",
        "title": "Key takeaways",
        "content": ""
      },
      {
        "id": "you-completed-the-course",
        "title": "You completed the course",
        "content": ""
      },
      {
        "id": "additional-resources",
        "title": "Additional resources",
        "content": ""
      }
    ]
  },
  "itsm-introduction/knowledge-management": {
    "readingTime": "9 min read",
    "subtopics": [
      {
        "id": "knowledge-management",
        "title": "Knowledge Management",
        "content": ""
      },
      {
        "id": "introduction",
        "title": "Introduction",
        "content": ""
      },
      {
        "id": "lesson-overview",
        "title": "Lesson overview",
        "content": ""
      },
      {
        "id": "why-knowledge-management-matters",
        "title": "Why knowledge management matters",
        "content": ""
      },
      {
        "id": "knowledge-base-structure",
        "title": "Knowledge base structure",
        "content": ""
      },
      {
        "id": "the-knowledge-lifecycle",
        "title": "The knowledge lifecycle",
        "content": ""
      },
      {
        "id": "knowledge-in-incident-resolution",
        "title": "Knowledge in incident resolution",
        "content": ""
      },
      {
        "id": "access-and-permissions",
        "title": "Access and permissions",
        "content": ""
      },
      {
        "id": "what-makes-a-good-article",
        "title": "What makes a good article?",
        "content": ""
      },
      {
        "id": "a-complete-example",
        "title": "A complete example",
        "content": ""
      },
      {
        "id": "try-it-yourself",
        "title": "Try it yourself",
        "content": ""
      },
      {
        "id": "knowledge-check",
        "title": "Knowledge check",
        "content": ""
      },
      {
        "id": "key-takeaways",
        "title": "Key takeaways",
        "content": ""
      },
      {
        "id": "what-s-next",
        "title": "What's next",
        "content": ""
      },
      {
        "id": "additional-resources",
        "title": "Additional resources",
        "content": ""
      }
    ]
  },
  "itsm-introduction/service-request-management": {
    "readingTime": "9 min read",
    "subtopics": [
      {
        "id": "service-request-management",
        "title": "Service Request Management",
        "content": ""
      },
      {
        "id": "introduction",
        "title": "Introduction",
        "content": ""
      },
      {
        "id": "lesson-overview",
        "title": "Lesson overview",
        "content": ""
      },
      {
        "id": "what-is-a-service-request",
        "title": "What is a service request?",
        "content": ""
      },
      {
        "id": "what-is-a-service-catalog",
        "title": "What is a service catalog?",
        "content": ""
      },
      {
        "id": "the-request-fulfillment-lifecycle",
        "title": "The request fulfillment lifecycle",
        "content": ""
      },
      {
        "id": "what-is-a-service-portal",
        "title": "What is a service portal?",
        "content": ""
      },
      {
        "id": "linking-requests-with-slas-and-approvals",
        "title": "Linking requests with SLAs and approvals",
        "content": ""
      },
      {
        "id": "a-complete-example",
        "title": "A complete example",
        "content": ""
      },
      {
        "id": "try-it-yourself",
        "title": "Try it yourself",
        "content": ""
      },
      {
        "id": "knowledge-check",
        "title": "Knowledge check",
        "content": ""
      },
      {
        "id": "key-takeaways",
        "title": "Key takeaways",
        "content": ""
      },
      {
        "id": "what-s-next",
        "title": "What's next",
        "content": ""
      },
      {
        "id": "additional-resources",
        "title": "Additional resources",
        "content": ""
      }
    ]
  },
  "itsm-introduction/servicenow-platform-fundamentals": {
    "readingTime": "9 min read",
    "subtopics": [
      {
        "id": "servicenow-platform-fundamentals",
        "title": "ServiceNow Platform Fundamentals",
        "content": ""
      },
      {
        "id": "introduction",
        "title": "Introduction",
        "content": ""
      },
      {
        "id": "lesson-overview",
        "title": "Lesson overview",
        "content": ""
      },
      {
        "id": "applications-and-modules",
        "title": "Applications and modules",
        "content": ""
      },
      {
        "id": "tables-records-and-fields",
        "title": "Tables, records, and fields",
        "content": ""
      },
      {
        "id": "forms-and-lists",
        "title": "Forms and lists",
        "content": ""
      },
      {
        "id": "data-schema-and-relationships",
        "title": "Data schema and relationships",
        "content": ""
      },
      {
        "id": "the-dictionary-and-configuration",
        "title": "The dictionary and configuration",
        "content": ""
      },
      {
        "id": "users-groups-and-roles",
        "title": "Users, groups, and roles",
        "content": ""
      },
      {
        "id": "a-simple-example-the-laptop-request",
        "title": "A simple example: the laptop request",
        "content": ""
      },
      {
        "id": "try-it-yourself",
        "title": "Try it yourself",
        "content": ""
      },
      {
        "id": "knowledge-check",
        "title": "Knowledge check",
        "content": ""
      },
      {
        "id": "key-takeaways",
        "title": "Key takeaways",
        "content": ""
      },
      {
        "id": "what-s-next",
        "title": "What's next",
        "content": ""
      },
      {
        "id": "additional-resources",
        "title": "Additional resources",
        "content": ""
      }
    ]
  },
  "itsm-introduction/sla-reporting-and-analytics": {
    "readingTime": "9 min read",
    "subtopics": [
      {
        "id": "sla-reporting-analytics",
        "title": "SLA, Reporting & Analytics",
        "content": ""
      },
      {
        "id": "introduction",
        "title": "Introduction",
        "content": ""
      },
      {
        "id": "lesson-overview",
        "title": "Lesson overview",
        "content": ""
      },
      {
        "id": "what-is-an-sla",
        "title": "What is an SLA?",
        "content": ""
      },
      {
        "id": "sla-ola-and-underpinning-contract",
        "title": "SLA, OLA, and underpinning contract",
        "content": ""
      },
      {
        "id": "start-pause-and-stop-conditions",
        "title": "Start, pause, and stop conditions",
        "content": ""
      },
      {
        "id": "business-hours-and-schedules",
        "title": "Business hours and schedules",
        "content": ""
      },
      {
        "id": "reporting-basics",
        "title": "Reporting basics",
        "content": ""
      },
      {
        "id": "dashboards-and-kpis",
        "title": "Dashboards and KPIs",
        "content": ""
      },
      {
        "id": "a-complete-example",
        "title": "A complete example",
        "content": ""
      },
      {
        "id": "try-it-yourself",
        "title": "Try it yourself",
        "content": ""
      },
      {
        "id": "knowledge-check",
        "title": "Knowledge check",
        "content": ""
      },
      {
        "id": "key-takeaways",
        "title": "Key takeaways",
        "content": ""
      },
      {
        "id": "what-s-next",
        "title": "What's next",
        "content": ""
      },
      {
        "id": "additional-resources",
        "title": "Additional resources",
        "content": ""
      }
    ]
  },
  "itsm-introduction/what-is-itsm": {
    "readingTime": "10 min read",
    "subtopics": [
      {
        "id": "introduction-to-itsm-servicenow",
        "title": "Introduction to ITSM & ServiceNow",
        "content": ""
      },
      {
        "id": "introduction",
        "title": "Introduction",
        "content": ""
      },
      {
        "id": "lesson-overview",
        "title": "Lesson overview",
        "content": ""
      },
      {
        "id": "course-roadmap",
        "title": "Course roadmap",
        "content": ""
      },
      {
        "id": "what-is-itsm",
        "title": "What is ITSM?",
        "content": ""
      },
      {
        "id": "why-services-matter-more-than-servers",
        "title": "Why services matter more than servers",
        "content": ""
      },
      {
        "id": "the-four-itil-practices-you-will-hear-every-day",
        "title": "The four ITIL practices you will hear every day",
        "content": ""
      },
      {
        "id": "what-is-servicenow",
        "title": "What is ServiceNow?",
        "content": ""
      },
      {
        "id": "the-main-parts-of-the-platform",
        "title": "The main parts of the platform",
        "content": ""
      },
      {
        "id": "your-first-look-at-the-servicenow-screen",
        "title": "Your first look at the ServiceNow screen",
        "content": ""
      },
      {
        "id": "how-one-incident-moves-through-the-platform",
        "title": "How one incident moves through the platform",
        "content": ""
      },
      {
        "id": "try-it-yourself",
        "title": "Try it yourself",
        "content": ""
      },
      {
        "id": "knowledge-check",
        "title": "Knowledge check",
        "content": ""
      },
      {
        "id": "key-takeaways",
        "title": "Key takeaways",
        "content": ""
      },
      {
        "id": "what-s-next",
        "title": "What's next",
        "content": ""
      },
      {
        "id": "additional-resources",
        "title": "Additional resources",
        "content": ""
      }
    ]
  }
};
