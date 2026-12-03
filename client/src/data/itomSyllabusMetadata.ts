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

// Metadata for the 10-lesson ITOM training syllabus in module itom-introduction.
export const itomSyllabusMetadata: Record<string, LessonMetadata> = {
  "itom-introduction/automation-and-orchestration": {
    "readingTime": "9 min read",
    "subtopics": [
      {
        "id": "automation-orchestration",
        "title": "Automation & Orchestration",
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
        "id": "automation-versus-orchestration",
        "title": "Automation versus orchestration",
        "content": ""
      },
      {
        "id": "flow-designer-basics",
        "title": "Flow Designer basics",
        "content": ""
      },
      {
        "id": "integrationhub-and-spokes",
        "title": "IntegrationHub and spokes",
        "content": ""
      },
      {
        "id": "running-actions-through-a-mid-server",
        "title": "Running actions through a MID Server",
        "content": ""
      },
      {
        "id": "approval-gates-and-guardrails",
        "title": "Approval gates and guardrails",
        "content": ""
      },
      {
        "id": "error-handling",
        "title": "Error handling",
        "content": ""
      },
      {
        "id": "idempotency-and-safe-design",
        "title": "Idempotency and safe design",
        "content": ""
      },
      {
        "id": "a-complete-example-disk-cleanup",
        "title": "A complete example: disk cleanup",
        "content": ""
      },
      {
        "id": "when-not-to-automate",
        "title": "When not to automate",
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
  "itom-introduction/cloud-discovery-and-operations": {
    "readingTime": "10 min read",
    "subtopics": [
      {
        "id": "cloud-discovery-operations",
        "title": "Cloud Discovery & Operations",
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
        "id": "public-private-and-hybrid-cloud",
        "title": "Public, private, and hybrid cloud",
        "content": ""
      },
      {
        "id": "why-cloud-discovery-is-different",
        "title": "Why cloud discovery is different",
        "content": ""
      },
      {
        "id": "cloud-accounts-and-credentials",
        "title": "Cloud accounts and credentials",
        "content": ""
      },
      {
        "id": "aws-discovery-at-a-high-level",
        "title": "AWS discovery at a high level",
        "content": ""
      },
      {
        "id": "azure-discovery-at-a-high-level",
        "title": "Azure discovery at a high level",
        "content": ""
      },
      {
        "id": "cloud-cis-and-relationships",
        "title": "Cloud CIs and relationships",
        "content": ""
      },
      {
        "id": "tagging-and-ownership",
        "title": "Tagging and ownership",
        "content": ""
      },
      {
        "id": "cloud-monitoring-and-operations",
        "title": "Cloud monitoring and operations",
        "content": ""
      },
      {
        "id": "common-cloud-discovery-problems",
        "title": "Common cloud discovery problems",
        "content": ""
      },
      {
        "id": "a-real-world-example",
        "title": "A real-world example",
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
  "itom-introduction/cmdb-and-csdm-foundations": {
    "readingTime": "10 min read",
    "subtopics": [
      {
        "id": "cmdb-csdm-foundations",
        "title": "CMDB & CSDM Foundations",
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
        "id": "what-is-a-configuration-item",
        "title": "What is a configuration item?",
        "content": ""
      },
      {
        "id": "ci-classes-the-filing-system",
        "title": "CI classes: the filing system",
        "content": ""
      },
      {
        "id": "relationships-turning-a-list-into-a-map",
        "title": "Relationships: turning a list into a map",
        "content": ""
      },
      {
        "id": "the-identification-and-reconciliation-engine",
        "title": "The Identification and Reconciliation Engine",
        "content": ""
      },
      {
        "id": "what-is-the-csdm",
        "title": "What is the CSDM?",
        "content": ""
      },
      {
        "id": "cmdb-data-quality",
        "title": "CMDB data quality",
        "content": ""
      },
      {
        "id": "example-the-payroll-service",
        "title": "Example: the payroll service",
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
  "itom-introduction/discovery-fundamentals": {
    "readingTime": "11 min read",
    "subtopics": [
      {
        "id": "discovery-fundamentals",
        "title": "Discovery Fundamentals",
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
        "id": "what-is-discovery",
        "title": "What is Discovery?",
        "content": ""
      },
      {
        "id": "how-a-discovery-scan-works",
        "title": "How a discovery scan works",
        "content": ""
      },
      {
        "id": "discovery-schedules",
        "title": "Discovery schedules",
        "content": ""
      },
      {
        "id": "probes-sensors-and-patterns",
        "title": "Probes, sensors, and patterns",
        "content": ""
      },
      {
        "id": "the-ecc-queue",
        "title": "The ECC queue",
        "content": ""
      },
      {
        "id": "safe-discovery-practices",
        "title": "Safe discovery practices",
        "content": ""
      },
      {
        "id": "common-discovery-problems",
        "title": "Common discovery problems",
        "content": ""
      },
      {
        "id": "a-simple-example",
        "title": "A simple example",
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
  "itom-introduction/event-management-and-aiops": {
    "readingTime": "10 min read",
    "subtopics": [
      {
        "id": "event-management-aiops",
        "title": "Event Management & AIOps",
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
        "id": "events-alerts-and-incidents",
        "title": "Events, alerts, and incidents",
        "content": ""
      },
      {
        "id": "the-event-management-pipeline",
        "title": "The event management pipeline",
        "content": ""
      },
      {
        "id": "event-fields-that-matter",
        "title": "Event fields that matter",
        "content": ""
      },
      {
        "id": "deduplication",
        "title": "Deduplication",
        "content": ""
      },
      {
        "id": "grouping-and-correlation",
        "title": "Grouping and correlation",
        "content": ""
      },
      {
        "id": "suppression-and-maintenance-windows",
        "title": "Suppression and maintenance windows",
        "content": ""
      },
      {
        "id": "alert-to-incident-automation",
        "title": "Alert-to-incident automation",
        "content": ""
      },
      {
        "id": "what-aiops-adds",
        "title": "What AIOps adds",
        "content": ""
      },
      {
        "id": "measuring-success",
        "title": "Measuring success",
        "content": ""
      },
      {
        "id": "a-real-world-example",
        "title": "A real-world example",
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
  "itom-introduction/health-and-performance-monitoring": {
    "readingTime": "11 min read",
    "subtopics": [
      {
        "id": "health-performance-monitoring",
        "title": "Health & Performance Monitoring",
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
        "id": "the-four-main-types-of-monitoring-data",
        "title": "The four main types of monitoring data",
        "content": ""
      },
      {
        "id": "thresholds",
        "title": "Thresholds",
        "content": ""
      },
      {
        "id": "good-alert-design",
        "title": "Good alert design",
        "content": ""
      },
      {
        "id": "service-health-indicators",
        "title": "Service health indicators",
        "content": ""
      },
      {
        "id": "dashboards",
        "title": "Dashboards",
        "content": ""
      },
      {
        "id": "monitoring-integrations",
        "title": "Monitoring integrations",
        "content": ""
      },
      {
        "id": "availability-calculations",
        "title": "Availability calculations",
        "content": ""
      },
      {
        "id": "alert-fatigue",
        "title": "Alert fatigue",
        "content": ""
      },
      {
        "id": "a-real-world-example",
        "title": "A real-world example",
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
  "itom-introduction/mid-servers-and-credentials": {
    "readingTime": "11 min read",
    "subtopics": [
      {
        "id": "mid-servers-credentials",
        "title": "MID Servers & Credentials",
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
        "id": "what-is-a-mid-server",
        "title": "What is a MID Server?",
        "content": ""
      },
      {
        "id": "how-the-mid-server-connects",
        "title": "How the MID Server connects",
        "content": ""
      },
      {
        "id": "the-ecc-queue-work-cycle",
        "title": "The ECC queue work cycle",
        "content": ""
      },
      {
        "id": "mid-server-capabilities",
        "title": "MID Server capabilities",
        "content": ""
      },
      {
        "id": "mid-server-clusters",
        "title": "MID Server clusters",
        "content": ""
      },
      {
        "id": "what-are-credentials",
        "title": "What are credentials?",
        "content": ""
      },
      {
        "id": "credential-types",
        "title": "Credential types",
        "content": ""
      },
      {
        "id": "credential-order-and-affinities",
        "title": "Credential order and affinities",
        "content": ""
      },
      {
        "id": "configuring-a-mid-server-the-big-steps",
        "title": "Configuring a MID Server: the big steps",
        "content": ""
      },
      {
        "id": "troubleshooting-mid-servers",
        "title": "Troubleshooting MID Servers",
        "content": ""
      },
      {
        "id": "a-troubleshooting-example",
        "title": "A troubleshooting example",
        "content": ""
      },
      {
        "id": "security-best-practices",
        "title": "Security best practices",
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
  "itom-introduction/service-health-and-troubleshooting": {
    "readingTime": "11 min read",
    "subtopics": [
      {
        "id": "service-health-troubleshooting",
        "title": "Service Health & Troubleshooting",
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
        "id": "service-health-and-business-impact",
        "title": "Service health and business impact",
        "content": ""
      },
      {
        "id": "blast-radius",
        "title": "Blast radius",
        "content": ""
      },
      {
        "id": "a-step-by-step-outage-investigation",
        "title": "A step-by-step outage investigation",
        "content": ""
      },
      {
        "id": "troubleshooting-common-itom-problems",
        "title": "Troubleshooting common ITOM problems",
        "content": ""
      },
      {
        "id": "governance-and-continuous-improvement",
        "title": "Governance and continuous improvement",
        "content": ""
      },
      {
        "id": "a-hands-on-project-checklist",
        "title": "A hands-on project checklist",
        "content": ""
      },
      {
        "id": "career-next-steps",
        "title": "Career next steps",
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
        "id": "course-summary",
        "title": "Course summary",
        "content": ""
      },
      {
        "id": "additional-resources",
        "title": "Additional resources",
        "content": ""
      }
    ]
  },
  "itom-introduction/service-mapping": {
    "readingTime": "10 min read",
    "subtopics": [
      {
        "id": "service-mapping",
        "title": "Service Mapping",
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
        "id": "what-is-service-mapping",
        "title": "What is Service Mapping?",
        "content": ""
      },
      {
        "id": "top-down-versus-horizontal-discovery",
        "title": "Top-down versus horizontal discovery",
        "content": ""
      },
      {
        "id": "the-service-model",
        "title": "The service model",
        "content": ""
      },
      {
        "id": "entry-points",
        "title": "Entry points",
        "content": ""
      },
      {
        "id": "traffic-based-discovery",
        "title": "Traffic-based discovery",
        "content": ""
      },
      {
        "id": "how-a-service-map-is-built",
        "title": "How a service map is built",
        "content": ""
      },
      {
        "id": "what-a-good-service-map-looks-like",
        "title": "What a good service map looks like",
        "content": ""
      },
      {
        "id": "how-service-maps-support-operations",
        "title": "How service maps support operations",
        "content": ""
      },
      {
        "id": "common-service-mapping-problems",
        "title": "Common service mapping problems",
        "content": ""
      },
      {
        "id": "maintaining-service-maps",
        "title": "Maintaining service maps",
        "content": ""
      },
      {
        "id": "a-real-world-example",
        "title": "A real-world example",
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
  "itom-introduction/what-is-itom": {
    "readingTime": "12 min read",
    "subtopics": [
      {
        "id": "introduction-to-itom-servicenow",
        "title": "Introduction to ITOM & ServiceNow",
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
        "id": "what-is-itom",
        "title": "What is ITOM?",
        "content": ""
      },
      {
        "id": "itsm-vs-itom",
        "title": "ITSM vs ITOM",
        "content": ""
      },
      {
        "id": "the-five-main-itom-capabilities",
        "title": "The five main ITOM capabilities",
        "content": ""
      },
      {
        "id": "why-the-cmdb-is-the-foundation",
        "title": "Why the CMDB is the foundation",
        "content": ""
      },
      {
        "id": "how-a-signal-becomes-an-action",
        "title": "How a signal becomes an action",
        "content": ""
      },
      {
        "id": "the-servicenow-tables-you-will-hear-about",
        "title": "The ServiceNow tables you will hear about",
        "content": ""
      },
      {
        "id": "a-real-world-example",
        "title": "A real-world example",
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
