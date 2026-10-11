import type { Module } from "./sharedModules";

export const itsmModules: Module[] = [
  {
    id: "itsm-introduction",
    title: "Module 1: Introduction to ITSM",
    level: "Beginner",
    description: "Connect people, processes, technology, and governance around services that create value.",
    keyTakeaway: "Understand the service-value flow (Demand -> Design -> Deliver -> Support -> Improve) and ITIL 4.",
    color: "from-blue-600 to-blue-900",
    icon: "BookOpen",
    items: [
      { type: "topic", id: "what-is-itsm", title: "What is ITSM?" },
      { type: "topic", id: "it-services-vs-infrastructure", title: "IT Services vs. Infrastructure" },
      { type: "topic", id: "itsm-vs-itil", title: "ITSM vs. ITIL" }
    ]
  },
  {
    id: "servicenow-overview",
    title: "Module 2: ServiceNow Overview",
    level: "Beginner",
    description: "The platform model for organizing data, workflows, experiences, automation, and governance.",
    keyTakeaway: "Master the mental model: tables, records, fields, forms, lists, modules, users, groups, and roles.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Layers",
    items: [
      { type: "topic", id: "servicenow-platform-model", title: "ServiceNow Platform Model" },
      { type: "topic", id: "tables-records-and-fields", title: "Tables, Records and Fields" },
      { type: "topic", id: "users-groups-and-roles", title: "Users, Groups and Roles" }
    ]
  },
  {
    id: "servicenow-itsm-modules",
    title: "Module 3: ServiceNow ITSM Modules",
    level: "Beginner",
    description: "How core ITSM capabilities work together as a unified operating model.",
    keyTakeaway: "Understand the handoffs between Incident, Problem, Change, Request, and Knowledge.",
    color: "from-sky-600 to-sky-900",
    icon: "Grid",
    items: [
      { type: "topic", id: "core-itsm-capabilities", title: "Core ITSM Capabilities" },
      { type: "topic", id: "common-itsm-connections-and-handoffs", title: "Common ITSM Connections & Handoffs" }
    ]
  },
  {
    id: "itsm-incident-management",
    title: "Module 4: Incident Management",
    level: "Beginner",
    description: "Restore normal service as quickly and safely as possible.",
    keyTakeaway: "Master the incident lifecycle: Identify -> Log -> Prioritize -> Assign -> Resolve -> Close.",
    color: "from-red-600 to-red-900",
    icon: "AlertCircle",
    items: [
      { type: "topic", id: "incident-management-overview", title: "Incident Management Overview" },
      { type: "topic", id: "impact-urgency-and-priority", title: "Impact, Urgency and Priority" },
      { type: "topic", id: "incident-sla-and-escalation", title: "Incident SLA and Escalation" },
      { type: "topic", id: "incident-resolution-and-closure", title: "Incident Resolution and Closure" }
    ]
  },
  {
    id: "itsm-major-incident-management",
    title: "Module 5: Major Incident Management",
    level: "Intermediate",
    description: "Coordinated response when business impact, urgency, and visibility are materially higher.",
    keyTakeaway: "Incident Commander, resolver war rooms, stakeholder communication, and Post-Incident Reviews (PIR).",
    color: "from-rose-600 to-rose-900",
    icon: "AlertTriangle",
    items: [
      { type: "topic", id: "major-incident-overview", title: "Major Incident Overview & Declaration" },
      { type: "topic", id: "incident-commander-and-resolver-groups", title: "Incident Commander & Resolver Groups" },
      { type: "topic", id: "post-incident-review-pir", title: "Post-Incident Review (PIR)" }
    ]
  },
  {
    id: "itsm-problem-management",
    title: "Module 6: Problem Management",
    level: "Intermediate",
    description: "Reduce service recurrence by investigating and addressing underlying root causes.",
    keyTakeaway: "Pattern -> Problem -> RCA (5 Whys / Fishbone) -> Workaround -> Fix -> Verify.",
    color: "from-amber-600 to-amber-900",
    icon: "Search",
    items: [
      { type: "topic", id: "problem-management-overview", title: "Problem Management Overview" },
      { type: "topic", id: "reactive-vs-proactive-problem-management", title: "Reactive vs. Proactive Problem Management" },
      { type: "topic", id: "root-cause-analysis-and-workarounds", title: "Root Cause Analysis (RCA) & Workarounds" },
      { type: "topic", id: "problem-to-change-remediation", title: "Problem to Change Remediation" }
    ]
  },
  {
    id: "itsm-change-management",
    title: "Module 7: Change Management",
    level: "Intermediate",
    description: "Balance speed, risk, and business value when modifying services or technology.",
    keyTakeaway: "Standard, Normal, and Emergency models, risk assessment, CAB governance, and rollback plans.",
    color: "from-teal-600 to-teal-900",
    icon: "GitPullRequest",
    items: [
      { type: "topic", id: "change-management-overview", title: "Change Management Overview" },
      { type: "topic", id: "standard-normal-and-emergency-changes", title: "Standard, Normal and Emergency Changes" },
      { type: "topic", id: "risk-impact-and-cab-governance", title: "Risk, Impact Assessment & CAB" },
      { type: "topic", id: "implementation-test-and-backout-plans", title: "Implementation, Test & Backout Plans" }
    ]
  },
  {
    id: "itsm-request-management",
    title: "Module 8: Request Management",
    level: "Beginner",
    description: "Handle standardized user needs through predictable, automated fulfillment.",
    keyTakeaway: "Request vs Incident distinction, three-tier REQ -> RITM -> SCTASK hierarchy, and approvals.",
    color: "from-emerald-600 to-emerald-900",
    icon: "ClipboardCheck",
    items: [
      { type: "topic", id: "request-management-overview", title: "Request Management Overview" },
      { type: "topic", id: "request-hierarchy-and-fulfillment-tasks", title: "Request Hierarchy & Fulfillment Tasks" },
      { type: "topic", id: "approvals-and-notifications", title: "Approvals & Requester Notifications" }
    ]
  },
  {
    id: "itsm-service-catalog",
    title: "Module 9: Service Catalog",
    level: "Intermediate",
    description: "The user-facing layer for standardized, requestable enterprise services.",
    keyTakeaway: "Catalog Items, Variables, Variable Sets, Record Producers, and multi-item Order Guides.",
    color: "from-cyan-600 to-cyan-900",
    icon: "ShoppingBag",
    items: [
      { type: "topic", id: "service-catalog-architecture", title: "Service Catalog Architecture" },
      { type: "topic", id: "catalog-items-and-variables", title: "Catalog Items, Variables & Variable Sets" },
      { type: "topic", id: "record-producers-and-order-guides", title: "Record Producers & Order Guides" }
    ]
  },
  {
    id: "itsm-sla-management",
    title: "Module 10: SLA Management",
    level: "Intermediate",
    description: "Turn service expectations and commitments into measurable, enforceable targets.",
    keyTakeaway: "SLA vs OLA vs UC, start/pause/stop conditions, schedules (8x5 vs 24x7), and breach alerts.",
    color: "from-rose-600 to-rose-900",
    icon: "Clock",
    items: [
      { type: "topic", id: "sla-management-overview", title: "SLA Management Overview" },
      { type: "topic", id: "sla-conditions-and-schedules", title: "SLA Conditions, Schedules & Calculations" },
      { type: "topic", id: "sla-breach-escalation-and-reporting", title: "SLA Breach, Escalation & Reporting" }
    ]
  },
  {
    id: "itsm-knowledge-management",
    title: "Module 11: Knowledge Management",
    level: "Beginner",
    description: "Turn solved work into reusable organizational capability and self-service deflection.",
    keyTakeaway: "Knowledge bases, User Criteria, article lifecycles, and Knowledge-Centered Service (KCS).",
    color: "from-purple-600 to-purple-900",
    icon: "FileText",
    items: [
      { type: "topic", id: "knowledge-management-overview", title: "Knowledge Management Overview" },
      { type: "topic", id: "knowledge-bases-and-workflows", title: "Knowledge Bases, User Criteria & Workflows" },
      { type: "topic", id: "knowledge-centered-service-kcs", title: "Knowledge-Centered Service (KCS)" }
    ]
  },
  {
    id: "itsm-cmdb",
    title: "Module 12: CMDB",
    level: "Intermediate",
    description: "Structured view of configuration items and relevant operational dependencies.",
    keyTakeaway: "CI class inheritance, dependency mapping (Service -> Application -> CI -> Dependency), and health.",
    color: "from-blue-600 to-blue-900",
    icon: "Database",
    items: [
      { type: "topic", id: "cmdb-architecture-and-ci-classes", title: "CMDB Architecture & CI Classes" },
      { type: "topic", id: "ci-relationships-and-dependency-mapping", title: "CI Relationships & Dependency Mapping" },
      { type: "topic", id: "cmdb-health-and-governance", title: "CMDB Health & Governance" }
    ]
  },
  {
    id: "itsm-csdm",
    title: "Module 13: CSDM",
    level: "Advanced",
    description: "The Common Service Data Model framework for organizing service-related concepts consistently.",
    keyTakeaway: "CSDM 4.0 domains, Business Services vs Technical Services, and service lifecycle governance.",
    color: "from-violet-600 to-violet-900",
    icon: "Share2",
    items: [
      { type: "topic", id: "csdm-framework-and-domains", title: "CSDM Framework & Domains" },
      { type: "topic", id: "business-vs-technical-services", title: "Business vs. Technical Services" },
      { type: "topic", id: "csdm-governance-and-implementation", title: "CSDM Governance & Implementation" }
    ]
  },
  {
    id: "itsm-flow-designer-automation",
    title: "Module 14: Flow Designer & Automation",
    level: "Intermediate",
    description: "Express workflow logic through triggers, actions, conditions, approvals, and subflows.",
    keyTakeaway: "Trigger -> Condition -> Action -> Approval -> Subflow -> Outcome, plus robust error handling.",
    color: "from-amber-600 to-amber-900",
    icon: "Zap",
    items: [
      { type: "topic", id: "flow-designer-mental-model", title: "Flow Designer Mental Model" },
      { type: "topic", id: "building-itsm-flows-and-subflows", title: "Building ITSM Flows & Subflows" },
      { type: "topic", id: "automation-discipline-and-error-handling", title: "Automation Discipline & Error Handling" }
    ]
  },
  {
    id: "itsm-business-rules-scripting",
    title: "Module 15: Business Rules & Scripting",
    level: "Advanced",
    description: "Solve business requirements with maintainable code while minimizing unnecessary customization.",
    keyTakeaway: "Business Rules (before/after/async/display), UI Policies vs Client Scripts, and Script Includes.",
    color: "from-emerald-600 to-emerald-900",
    icon: "Code",
    items: [
      { type: "topic", id: "business-rules-server-logic", title: "Business Rules & Server-Side Logic" },
      { type: "topic", id: "client-scripts-and-ui-policies", title: "Client Scripts & UI Policies" },
      { type: "topic", id: "script-includes-and-configure-vs-customize", title: "Script Includes & Configure vs. Customize" }
    ]
  },
  {
    id: "itsm-notifications",
    title: "Module 16: Notifications",
    level: "Intermediate",
    description: "Help people take action, without announcing every state transition.",
    keyTakeaway: "Notification pipeline (Event -> Rule -> Recipient -> Template -> Action) and noise reduction.",
    color: "from-sky-600 to-sky-900",
    icon: "Bell",
    items: [
      { type: "topic", id: "notification-architecture-and-triggers", title: "Notification Architecture & Triggers" },
      { type: "topic", id: "templates-and-email-scripts", title: "Templates & Email Scripts" },
      { type: "topic", id: "reducing-notification-noise", title: "Reducing Notification Noise" }
    ]
  },
  {
    id: "itsm-security-acls",
    title: "Module 17: Security & ACLs",
    level: "Advanced",
    description: "Protect data and operations while enabling people to perform their responsibilities.",
    keyTakeaway: "ACL decision flow: User -> Roles -> Table ACL -> Field ACL -> Operation -> Allow/Deny.",
    color: "from-red-600 to-red-900",
    icon: "Shield",
    items: [
      { type: "topic", id: "security-model-users-groups-roles", title: "Security Model: Users, Groups & Roles" },
      { type: "topic", id: "access-control-lists-acls", title: "Access Control Lists (ACLs)" },
      { type: "topic", id: "acl-troubleshooting-and-debugging", title: "ACL Debugging & Troubleshooting" }
    ]
  },
  {
    id: "itsm-reporting-dashboards",
    title: "Module 18: Reporting & Dashboards",
    level: "Intermediate",
    description: "Turn ITSM data into actionable decisions about service quality, workload, risk, and improvement.",
    keyTakeaway: "Role-specific dashboards, interactive filters, KPI design, and Performance Analytics trends.",
    color: "from-teal-600 to-teal-900",
    icon: "BarChart2",
    items: [
      { type: "topic", id: "operational-reporting-and-filters", title: "Operational Reporting & Filters" },
      { type: "topic", id: "itsm-kpis-and-dashboards", title: "ITSM KPIs & Dashboards" },
      { type: "topic", id: "trend-analysis-and-performance-analytics", title: "Trend Analysis & Performance Analytics" }
    ]
  },
  {
    id: "itsm-integrations",
    title: "Module 19: Integrations",
    level: "Advanced",
    description: "Connect enterprise ITSM with identity, monitoring, collaboration, and external tools.",
    keyTakeaway: "REST, Import Sets, Transform Maps, MID Servers, IntegrationHub, and error resilience.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Link",
    items: [
      { type: "topic", id: "integration-architecture-and-protocols", title: "Integration Architecture & Protocols" },
      { type: "topic", id: "import-sets-and-transform-maps", title: "Import Sets & Transform Maps" },
      { type: "topic", id: "mid-server-and-integrationhub", title: "MID Server & IntegrationHub" }
    ]
  },
  {
    id: "itsm-testing",
    title: "Module 20: Testing",
    level: "Intermediate",
    description: "Protect process integrity and service stability before changes reach production.",
    keyTakeaway: "Layered testing (Unit -> Functional -> Integration -> Regression -> UAT) and ATF automation.",
    color: "from-yellow-600 to-yellow-900",
    icon: "CheckSquare",
    items: [
      { type: "topic", id: "layered-testing-strategy", title: "Layered Testing Strategy" },
      { type: "topic", id: "automated-test-framework-atf", title: "Automated Test Framework (ATF)" },
      { type: "topic", id: "uat-and-acceptance-criteria", title: "UAT & Acceptance Criteria" }
    ]
  },
  {
    id: "itsm-deployment-release-management",
    title: "Module 21: Deployment & Release Management",
    level: "Advanced",
    description: "Controlled promotion, validation, rollback readiness, and environment governance.",
    keyTakeaway: "Release path: Develop -> Test -> UAT -> Deploy -> Validate -> Monitor, with Update Set best practices.",
    color: "from-cyan-600 to-cyan-900",
    icon: "Package",
    items: [
      { type: "topic", id: "environment-architecture-and-promotion", title: "Environment Architecture & Promotion" },
      { type: "topic", id: "update-sets-and-source-control", title: "Update Sets & Source Control" },
      { type: "topic", id: "deployment-checklist-and-post-go-live", title: "Deployment Checklist & Hypercare" }
    ]
  },
  {
    id: "itsm-implementation-project",
    title: "Module 22: End-to-End ITSM Implementation",
    level: "Advanced",
    description: "Case study: implementing ServiceNow ITSM for a 2,500-employee enterprise.",
    keyTakeaway: "Modular architecture: experience -> process -> data -> automation -> integration -> reporting -> governance.",
    color: "from-emerald-600 to-emerald-900",
    icon: "Briefcase",
    items: [
      { type: "topic", id: "implementation-case-study-2500-users", title: "Case Study: 2,500-Employee Implementation" },
      { type: "topic", id: "implementation-phases-and-architecture", title: "Implementation Phases & Architecture" },
      { type: "topic", id: "go-live-readiness-and-hypercare", title: "Go-Live Readiness & Hypercare" }
    ]
  },
  {
    id: "itsm-maturity-model",
    title: "Module 23: ITSM Maturity Model",
    level: "Intermediate",
    description: "How consistently an organization manages service work and improves outcomes over time.",
    keyTakeaway: "5-Level Maturity: Level 1 Reactive -> Level 2 Repeatable -> Level 3 Defined -> Level 4 Managed -> Level 5 Optimized/AI.",
    color: "from-purple-600 to-purple-900",
    icon: "TrendingUp",
    items: [
      { type: "topic", id: "five-level-itsm-maturity-framework", title: "5-Level ITSM Maturity Framework" },
      { type: "topic", id: "assessing-and-advancing-maturity", title: "Assessing & Advancing Maturity" }
    ]
  },
  {
    id: "itsm-ai-powered",
    title: "Module 24: AI-Powered ITSM",
    level: "Advanced",
    description: "Augment service teams by reducing repetitive work, summarizing context, and automating resolutions.",
    keyTakeaway: "AI workflow: Signal -> Understand -> Recommend -> Approve -> Act -> Learn, with Now Assist GenAI.",
    color: "from-violet-600 to-violet-900",
    icon: "Cpu",
    items: [
      { type: "topic", id: "ai-assisted-itsm-workflows", title: "AI-Assisted ITSM Workflows" },
      { type: "topic", id: "generative-ai-virtual-agent-and-automation", title: "Generative AI, Virtual Agent & Guardrails" }
    ]
  },
  {
    id: "itsm-real-world-scenarios",
    title: "Module 25: Real-World ITSM Scenarios",
    level: "Intermediate",
    description: "Deep dive scenarios mapping Problem -> Process -> ServiceNow Action -> Automation Outcome.",
    keyTakeaway: "Password resets, laptop requests, VPN outages, production DB outages, emergency changes, and alert deduplication.",
    color: "from-amber-600 to-amber-900",
    icon: "Compass",
    items: [
      { type: "topic", id: "core-operational-scenarios-part-1", title: "Operational Scenarios: Self-Service & Restorations" },
      { type: "topic", id: "core-operational-scenarios-part-2", title: "Operational Scenarios: Changes, SLAs & Alerts" }
    ]
  },
  {
    id: "itsm-career-roadmap",
    title: "Module 26: Career Roadmap",
    level: "Beginner",
    description: "Build capability progressively from ITSM fundamentals to technical architecture and enterprise leadership.",
    keyTakeaway: "Progression: Foundation -> CSA -> Administrator -> Developer -> Consultant -> Tech Lead -> Architect.",
    color: "from-blue-600 to-blue-900",
    icon: "Award",
    items: [
      { type: "topic", id: "itsm-career-progression-pathway", title: "Career Progression Pathway" },
      { type: "topic", id: "certifications-and-portfolio-building", title: "Certifications & Portfolio Building" }
    ]
  },
  {
    id: "itsm-interview-preparation",
    title: "Module 27: Interview Preparation",
    level: "Advanced",
    description: "Practice concise answers first; then explain reasoning, trade-offs, and implementation approach.",
    keyTakeaway: "Master all 40 questions from the 2026 Guide connecting platform behavior to business outcome.",
    color: "from-rose-600 to-rose-900",
    icon: "Target",
    items: [
      { type: "topic", id: "interview-questions-part-1-fundamentals", title: "Interview Questions 1–20: Fundamentals" },
      { type: "topic", id: "interview-questions-part-2-advanced-scenarios", title: "Interview Questions 21–40: Advanced & Scenarios" }
    ]
  },
  {
    id: "itsm-hands-on-project-checklist",
    title: "Module 28: Hands-On Project Checklist",
    level: "Advanced",
    description: "Turn concepts into a repeatable practice project for a fictional company.",
    keyTakeaway: "18-item end-to-end implementation checklist, test evidence, and portfolio design notes.",
    color: "from-emerald-600 to-emerald-900",
    icon: "ListChecks",
    items: [
      { type: "topic", id: "hands-on-practice-project-blueprint", title: "Hands-On Practice Project Blueprint" },
      { type: "topic", id: "portfolio-documentation-guide", title: "Portfolio Documentation & TDD Guide" }
    ]
  },
  {
    id: "itsm-final-summary-quick-reference",
    title: "Module 29: Final Summary & Cheat Sheet",
    level: "Beginner",
    description: "Foundation to Advanced summary, core practice map, quick reference rules, and pre-production checklist.",
    keyTakeaway: "High-yield cheatsheet and core practice map for interviews, projects, and implementations.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Bookmark",
    items: [
      { type: "topic", id: "foundation-to-advanced-summary", title: "Foundation to Advanced Final Summary" },
      { type: "topic", id: "itsm-cheat-sheet", title: "ITSM Quick Reference Cheat Sheet" }
    ]
  }
];
