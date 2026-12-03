import type { Module } from "./sharedModules";

export const itsmModules: Module[] = [
  {
    id: "itsm-introduction",
    title: "ITSM Training Syllabus",
    level: "Beginner",
    description: "A complete, beginner-friendly 10-lesson ITSM course covering ServiceNow, core processes, data, automation, and governance.",
    keyTakeaway: "Understand what ITSM is, how ServiceNow supports it, and how the ten core ITSM practices fit together.",
    color: "from-blue-600 to-blue-900",
    icon: "BookOpen",
    items: [
      { type: "topic", id: "what-is-itsm", title: "1. Introduction to ITSM & ServiceNow", description: "Learn what ITSM is, why services matter, and how ServiceNow supports incident, problem, change, and request work." },
      { type: "topic", id: "servicenow-platform-fundamentals", title: "2. ServiceNow Platform Fundamentals", description: "Understand ServiceNow tables, records, fields, forms, relationships, the dictionary, and role-based access." },
      { type: "topic", id: "incident-and-problem-management", title: "3. Incident & Problem Management", description: "Learn how incident management restores service and problem management removes the root cause of repeat failures." },
      { type: "topic", id: "change-and-release-management", title: "4. Change & Release Management", description: "Understand standard, normal, and emergency changes, risk assessment, CAB reviews, releases, and backout plans." },
      { type: "topic", id: "service-request-management", title: "5. Service Request Management", description: "Learn how a service catalog, request fulfillment tasks, approvals, portals, and SLAs deliver planned user needs." },
      { type: "topic", id: "cmdb-concepts", title: "6. CMDB Concepts", description: "Understand configuration items, CI relationships, service maps, CMDB data sources, and the importance of accurate data." },
      { type: "topic", id: "knowledge-management", title: "7. Knowledge Management", description: "Learn how knowledge bases, article lifecycles, permissions, and self-service reduce repeat tickets." },
      { type: "topic", id: "sla-reporting-and-analytics", title: "8. SLA, Reporting & Analytics", description: "Understand SLAs, OLAs, underpinning contracts, KPIs, reports, dashboards, and performance trends." },
      { type: "topic", id: "automation-and-notifications", title: "9. Automation & Notifications", description: "Learn Flow Designer, notification rules, scheduled jobs, and simple scripting concepts that reduce manual work." },
      { type: "topic", id: "itsm-governance-and-improvement", title: "10. Governance & Continuous Improvement", description: "Understand ITSM governance, security, compliance, process standardization, and continuous improvement." }
    ]
  }
];
