import type { Module } from "./sharedModules";

export const itomModules: Module[] = [
  {
    id: "itom-introduction",
    title: "ITOM Training Syllabus",
    level: "Beginner",
    description: "A complete, beginner-friendly 10-lesson ITOM course covering CMDB, Discovery, Service Mapping, Event Management, cloud operations, and automation.",
    keyTakeaway: "Understand what ITOM is, how ServiceNow discovers and maps infrastructure, and how operations teams use that data to prevent and resolve outages.",
    color: "from-cyan-600 to-cyan-900",
    icon: "Cpu",
    items: [
      { type: "topic", id: "what-is-itom", title: "1. Introduction to ITOM & ServiceNow", description: "Learn what ITOM is, why operations teams need it, how it differs from ITSM, and where ServiceNow fits." },
      { type: "topic", id: "cmdb-and-csdm-foundations", title: "2. CMDB & CSDM Foundations", description: "Understand configuration items, CI classes, relationships, the IRE, and the Common Service Data Model." },
      { type: "topic", id: "discovery-fundamentals", title: "3. Discovery Fundamentals", description: "Learn how ServiceNow scans networks, finds devices, populates the CMDB, and schedules discovery safely." },
      { type: "topic", id: "mid-servers-and-credentials", title: "4. MID Servers & Credentials", description: "Understand how MID Servers reach private networks, how credentials work, and how to troubleshoot connection problems." },
      { type: "topic", id: "service-mapping", title: "5. Service Mapping", description: "Learn how top-down mapping turns infrastructure data into understandable application service maps." },
      { type: "topic", id: "event-management-and-aiops", title: "6. Event Management & AIOps", description: "Understand events, alerts, correlation, noise reduction, and how AIOps helps teams focus on what matters." },
      { type: "topic", id: "health-and-performance-monitoring", title: "7. Health & Performance Monitoring", description: "Learn metrics, logs, thresholds, dashboards, and how to measure the health of services and infrastructure." },
      { type: "topic", id: "cloud-discovery-and-operations", title: "8. Cloud Discovery & Operations", description: "Understand public, private, and hybrid cloud discovery, cloud CIs, and monitoring cloud resources." },
      { type: "topic", id: "automation-and-orchestration", title: "9. Automation & Orchestration", description: "Learn Flow Designer, IntegrationHub, MID Server execution, approvals, and safe automated remediation." },
      { type: "topic", id: "service-health-and-troubleshooting", title: "10. Service Health & Troubleshooting", description: "Bring it together with impact analysis, outage investigation, common ITOM problems, and a real-world project plan." }
    ]
  }
];
