import { itsmModules } from "./itsmModules";
import { itomModules } from "./itomModules";

export type TrackItemType = 'topic' | 'project' | 'mock-interview' | 'milestone' | 'pdf';

export interface TrackItem {
  type: TrackItemType;
  id: string;
  title: string;
  description?: string;
  pdfUrl?: string;
};

export type Module = {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  description: string;
  keyTakeaway: string;
  color: string;
  icon: string;
  items: TrackItem[];
};

export type Track = {
  id: string;
  slug: string;
  title: string;
  modules: Module[];
};

const csaModules: Module[] = [
  {
    id: "itsm-foundation",
    title: "Start with ITSM & ITIL",
    level: "Beginner",
    description: "Understand why IT service management exists.",
    keyTakeaway: "ITSM vs ITIL",
    color: "from-emerald-600 to-emerald-900",
    icon: "BookOpen",
    items: [
      { type: "topic", id: "what-is-itsm", title: "What is ITSM" },
      { type: "topic", id: "why-companies-use-itsm", title: "Why companies use ITSM" },
      { type: "topic", id: "what-is-itil", title: "What is ITIL" },
      { type: "topic", id: "itsm-vs-itil", title: "ITSM vs ITIL" }
    ]
  },
  {
    id: "incident-management-basics",
    title: "Incident Management",
    level: "Beginner",
    description: "Learn what happens when something breaks.",
    keyTakeaway: "Incident Lifecycle & Escalation",
    color: "from-emerald-600 to-emerald-900",
    icon: "AlertCircle",
    items: [
      { type: "topic", id: "what-is-incident", title: "What is Incident" },
      { type: "topic", id: "incident-management", title: "Incident Management" },
      { type: "topic", id: "incident-lifecycle", title: "Incident Lifecycle" },
      { type: "topic", id: "incident-priority", title: "Incident Priority" },
      { type: "topic", id: "escalation", title: "Escalation" },
      { type: "topic", id: "functional-vs-hierarchical-escalation", title: "Functional vs Hierarchical Escalation" }
    ]
  },
  {
    id: "major-incident-management",
    title: "Major Incident Management",
    level: "Beginner",
    description: "Learn critical incidents.",
    keyTakeaway: "Normal vs Major Incident",
    color: "from-emerald-600 to-emerald-900",
    icon: "AlertTriangle",
    items: [
      { type: "topic", id: "major-incident", title: "Major Incident" },
      { type: "topic", id: "major-incident-management", title: "Major Incident Management" }
    ]
  },
  {
    id: "service-request-catalog",
    title: "Service Request & Catalog",
    level: "Beginner",
    description: "The difference between something broken and someone asking for something.",
    keyTakeaway: "Incident vs Service Request",
    color: "from-emerald-600 to-emerald-900",
    icon: "FileText",
    items: [
      { type: "topic", id: "service-request", title: "Service Request" },
      { type: "topic", id: "service-catalog", title: "Service Catalog" },
      { type: "topic", id: "service-catalog-vs-service-request", title: "Service Catalog vs Service Request" },
      { type: "topic", id: "incident-vs-service-request", title: "Incident vs Service Request" }
    ]
  },
  {
    id: "problem-management",
    title: "Problem Management",
    level: "Beginner",
    description: "After resolving incidents, ask: Why did this happen?",
    keyTakeaway: "RCA, Known Error & KEDB",
    color: "from-emerald-600 to-emerald-900",
    icon: "Search",
    items: [
      { type: "topic", id: "what-is-problem", title: "What is Problem" },
      { type: "topic", id: "problem-management-process", title: "Problem Management Process" },
      { type: "topic", id: "rca", title: "RCA" },
      { type: "topic", id: "known-error", title: "Known Error" },
      { type: "topic", id: "kedb", title: "KEDB" }
    ]
  },
  {
    id: "change-management-basics",
    title: "Change Management",
    level: "Beginner",
    description: "You may need to change something to fix it.",
    keyTakeaway: "Change Lifecycle & CAB",
    color: "from-emerald-600 to-emerald-900",
    icon: "RefreshCw",
    items: [
      { type: "topic", id: "what-is-change", title: "What is Change" },
      { type: "topic", id: "change-management", title: "Change Management" },
      { type: "topic", id: "change-request", title: "Change Request" },
      { type: "topic", id: "types-of-changes", title: "Types of Changes" },
      { type: "topic", id: "change-lifecycle", title: "Change Lifecycle" },
      { type: "topic", id: "cab", title: "CAB" },
      { type: "topic", id: "role-of-cab", title: "Role of CAB" }
    ]
  },
  {
    id: "configuration-management",
    title: "Configuration Management",
    level: "Beginner",
    description: "Why configuration data is important.",
    keyTakeaway: "CI vs CMDB",
    color: "from-emerald-600 to-emerald-900",
    icon: "Database",
    items: [
      { type: "topic", id: "configuration-management", title: "Configuration Management" },
      { type: "topic", id: "ci", title: "CI" },
      { type: "topic", id: "cmdb", title: "CMDB" },
      { type: "topic", id: "ci-vs-cmdb", title: "CI vs CMDB" }
    ]
  },
  {
    id: "asset-management-basics",
    title: "Asset Management",
    level: "Beginner",
    description: "Financial vs Operational perspective.",
    keyTakeaway: "Asset vs CI",
    color: "from-emerald-600 to-emerald-900",
    icon: "DollarSign",
    items: [
      { type: "topic", id: "asset-management", title: "Asset Management" },
      { type: "topic", id: "asset-vs-ci", title: "Asset vs CI" }
    ]
  },
  {
    id: "service-level-management",
    title: "Service Level Management & SLA",
    level: "Beginner",
    description: "Agreements and measurements.",
    keyTakeaway: "SLA vs OLA vs UC",
    color: "from-emerald-600 to-emerald-900",
    icon: "Clock",
    items: [
      { type: "topic", id: "service-level-management", title: "Service Level Management" },
      { type: "topic", id: "sla", title: "SLA" },
      { type: "topic", id: "how-sla-is-measured", title: "How SLA is measured" },
      { type: "topic", id: "sla-vs-ola-vs-uc", title: "SLA vs OLA vs UC" }
    ]
  },
  {
    id: "itsm-implementation",
    title: "ITSM Implementation",
    level: "Intermediate",
    description: "Applying ITSM concepts in a real platform (ServiceNow) — hands-on implementation.",
    keyTakeaway: "Real-world platform configuration and data modeling",
    color: "from-emerald-600 to-emerald-900",
    icon: "Settings",
    items: [
      { type: "topic", id: "foundation-data", title: "Core Setup & Foundation Data" },
      { type: "topic", id: "users-groups-roles", title: "Users, Groups, and Roles" },
      { type: "topic", id: "incident-problem-config", title: "Incident & Problem Configuration" },
      { type: "topic", id: "priority-matrix", title: "Priority Data Lookups & Matrix" },
      { type: "topic", id: "change-request-config", title: "Change & Request Configuration" },
      { type: "topic", id: "service-catalog-items", title: "Service Catalog Items & Flows" },
      { type: "topic", id: "sla-config", title: "SLA Definitions & Workflows" }
    ]
  }
];

const hrsdModules: Module[] = [
  {
    id: "hrsd-fundamentals",
    title: "Module 1: HRSD Fundamentals",
    level: "Beginner",
    description: "Introduction and architecture of HR Service Delivery in ServiceNow.",
    keyTakeaway: "Understand HR services, employee experience, and HRSD platform architecture.",
    color: "from-pink-600 to-pink-900",
    icon: "Heart",
    items: [
      { type: "topic", id: "what-is-hrsd", title: "What is HR Service Delivery?" },
      { type: "topic", id: "hrsd-vs-itsm", title: "HRSD vs ITSM" },
      { type: "topic", id: "hrsd-applications-and-capabilities", title: "HRSD Applications and Capabilities" },
      { type: "topic", id: "hr-services-and-employee-experience", title: "HR Services and Employee Experience" },
      { type: "topic", id: "hrsd-architecture-overview", title: "HRSD Architecture Overview" },
      { type: "topic", id: "hr-roles-and-responsibilities", title: "HR Roles and Responsibilities" },
      { type: "topic", id: "hrsd-implementation-lifecycle", title: "HRSD Implementation Lifecycle" }
    ]
  },
  {
    id: "hr-service-catalog",
    title: "Module 2: HR Service Catalog",
    level: "Beginner",
    description: "Employee HR services, categories, fulfillment, and request lifecycles.",
    keyTakeaway: "Configure HR service categories, user criteria eligibility, and service fulfillment.",
    color: "from-rose-600 to-rose-900",
    icon: "Layers",
    items: [
      { type: "topic", id: "hr-services-and-service-definitions", title: "HR Services and Service Definitions" },
      { type: "topic", id: "hr-service-catalog-configuration", title: "HR Service Catalog Configuration" },
      { type: "topic", id: "hr-service-categories", title: "HR Service Categories" },
      { type: "topic", id: "hr-service-eligibility-and-availability", title: "HR Service Eligibility and Availability" },
      { type: "topic", id: "hr-service-fulfillment", title: "HR Service Fulfillment" },
      { type: "topic", id: "employee-hr-request-lifecycle", title: "Employee HR Request Lifecycle" },
      { type: "topic", id: "hr-service-testing-and-maintenance", title: "HR Service Testing and Maintenance" }
    ]
  },
  {
    id: "hr-case-management",
    title: "Module 3: HR Case Management",
    level: "Beginner",
    description: "Core HR case lifecycle, assignment groups, priorities, and case templates.",
    keyTakeaway: "Master HR case creation, assignment rules, SLAs, and reusable templates.",
    color: "from-purple-600 to-purple-900",
    icon: "FileText",
    items: [
      { type: "topic", id: "introduction-to-hr-cases", title: "Introduction to HR Cases" },
      { type: "topic", id: "hr-case-lifecycle-and-states", title: "HR Case Lifecycle and States" },
      { type: "topic", id: "hr-case-creation-and-assignment", title: "HR Case Creation and Assignment" },
      { type: "topic", id: "hr-assignment-groups-and-agents", title: "HR Assignment Groups and Agents" },
      { type: "topic", id: "hr-case-priority-and-escalation", title: "HR Case Priority and Escalation" },
      { type: "topic", id: "hr-case-activities-and-work-notes", title: "HR Case Activities and Work Notes" },
      { type: "topic", id: "hr-case-resolution-and-closure", title: "HR Case Resolution and Closure" },
      { type: "topic", id: "hr-case-slas", title: "HR Case SLAs" },
      { type: "topic", id: "case-templates-and-reusable-processes", title: "Case Templates and Reusable Processes" }
    ]
  },
  {
    id: "employee-center-and-self-service",
    title: "Module 4: Employee Center & Self-Service",
    level: "Beginner",
    description: "Employee experience, service discovery, request submission, and unified portal.",
    keyTakeaway: "Deliver modern employee self-service via Employee Center and curated knowledge.",
    color: "from-blue-600 to-blue-900",
    icon: "Compass",
    items: [
      { type: "topic", id: "employee-center-overview", title: "Employee Center Overview" },
      { type: "topic", id: "employee-self-service-capabilities", title: "Employee Self-Service Capabilities" },
      { type: "topic", id: "hr-service-discovery-and-search", title: "HR Service Discovery and Search" },
      { type: "topic", id: "employee-request-submission", title: "Employee Request Submission" },
      { type: "topic", id: "hr-knowledge-articles-portal", title: "HR Knowledge Articles" },
      { type: "topic", id: "employee-center-navigation-and-configuration", title: "Employee Center Navigation and Configuration" },
      { type: "topic", id: "employee-experience-improvements", title: "Employee Experience Improvements" }
    ]
  },
  {
    id: "employee-lifecycle-events",
    title: "Module 5: Employee Lifecycle Events",
    level: "Intermediate",
    description: "Onboarding, transfers, promotions, offboarding, activity sets, and cross-department tasks.",
    keyTakeaway: "Build end-to-end Enterprise Onboarding and Offboarding lifecycle event flows.",
    color: "from-teal-600 to-teal-900",
    icon: "GitBranch",
    items: [
      { type: "topic", id: "employee-lifecycle-event-fundamentals", title: "Employee Lifecycle Event Fundamentals" },
      { type: "topic", id: "new-hire-onboarding", title: "New Hire Onboarding" },
      { type: "topic", id: "employee-transfers-and-promotions", title: "Employee Transfers and Promotions" },
      { type: "topic", id: "employee-offboarding", title: "Employee Offboarding" },
      { type: "topic", id: "lifecycle-event-configuration", title: "Lifecycle Event Configuration" },
      { type: "topic", id: "hr-tasks-and-activity-sets", title: "HR Tasks and Activity Sets" },
      { type: "topic", id: "cross-department-task-coordination", title: "Cross-Department Task Coordination" },
      { type: "topic", id: "lifecycle-event-troubleshooting", title: "Lifecycle Event Troubleshooting" }
    ]
  },
  {
    id: "hr-data-security-and-coes",
    title: "Module 6: HR Data Security & COEs",
    level: "Intermediate",
    description: "Confidentiality, Centers of Excellence (COEs), HR Criteria, and strict data protection.",
    keyTakeaway: "Isolate sensitive HR employee data, configure COE routing, and restrict access.",
    color: "from-red-600 to-red-900",
    icon: "Shield",
    items: [
      { type: "topic", id: "hr-data-security-fundamentals", title: "HR Data Security Fundamentals" },
      { type: "topic", id: "hr-criteria-and-access-restrictions", title: "HR Criteria and Access Restrictions" },
      { type: "topic", id: "hr-roles-and-permissions", title: "HR Roles and Permissions" },
      { type: "topic", id: "hr-service-delivery-security", title: "HR Service Delivery Security" },
      { type: "topic", id: "hr-case-visibility-and-access", title: "HR Case Visibility and Access" },
      { type: "topic", id: "hr-tables-and-data-protection", title: "HR Tables and Data Protection" },
      { type: "topic", id: "hr-services-and-centers-of-excellence-coes", title: "HR Services and Centers of Excellence (COEs)" },
      { type: "topic", id: "coe-configuration-and-routing", title: "COE Configuration and Routing" }
    ]
  },
  {
    id: "hr-knowledge-management",
    title: "Module 7: HR Knowledge Management",
    level: "Beginner",
    description: "Policies, employee guidance, approval publishing, and knowledge-based case deflection.",
    keyTakeaway: "Publish confidential and public HR policies with role-governed access permissions.",
    color: "from-amber-600 to-amber-900",
    icon: "BookOpen",
    items: [
      { type: "topic", id: "hr-knowledge-bases-and-categories", title: "HR Knowledge Bases and Categories" },
      { type: "topic", id: "hr-knowledge-article-creation", title: "HR Knowledge Article Creation" },
      { type: "topic", id: "article-approval-and-publishing", title: "Article Approval and Publishing" },
      { type: "topic", id: "hr-knowledge-access-permissions", title: "HR Knowledge Access Permissions" },
      { type: "topic", id: "knowledge-search-and-feedback", title: "Knowledge Search and Feedback" },
      { type: "topic", id: "knowledge-based-case-resolution", title: "Knowledge-Based Case Resolution" },
      { type: "topic", id: "article-lifecycle-and-maintenance", title: "Article Lifecycle and Maintenance" }
    ]
  },
  {
    id: "hrsd-automation",
    title: "Module 8: HRSD Automation",
    level: "Advanced",
    description: "Flow Designer, automated assignment, approvals, subflows, and error handling.",
    keyTakeaway: "Automate repetitive HR workflows, approvals, notifications, and task generation.",
    color: "from-violet-600 to-violet-900",
    icon: "Zap",
    items: [
      { type: "topic", id: "flow-designer-fundamentals-hr", title: "Flow Designer Fundamentals" },
      { type: "topic", id: "hr-case-assignment-automation", title: "HR Case Assignment Automation" },
      { type: "topic", id: "hr-approvals-and-notifications", title: "HR Approvals and Notifications" },
      { type: "topic", id: "hr-task-creation-and-assignment", title: "HR Task Creation and Assignment" },
      { type: "topic", id: "lifecycle-event-automation", title: "Lifecycle Event Automation" },
      { type: "topic", id: "reusable-subflows-and-actions", title: "Reusable Subflows and Actions" },
      { type: "topic", id: "error-handling-and-troubleshooting-hr", title: "Error Handling and Troubleshooting" },
      { type: "topic", id: "hr-process-automation-best-practices", title: "HR Process Automation Best Practices" }
    ]
  },
  {
    id: "hrsd-reporting-and-slas",
    title: "Module 9: HRSD Reporting & SLAs",
    level: "Intermediate",
    description: "Service performance, dashboards, case backlog, SLAs, and agent workload analytics.",
    keyTakeaway: "Design executive HR dashboards, track resolution SLAs, and optimize team workloads.",
    color: "from-emerald-600 to-emerald-900",
    icon: "BarChart2",
    items: [
      { type: "topic", id: "hr-case-reports-and-dashboards", title: "HR Case Reports and Dashboards" },
      { type: "topic", id: "hr-case-volume-and-backlog", title: "HR Case Volume and Backlog" },
      { type: "topic", id: "hr-sla-definitions-and-tracking", title: "HR SLA Definitions and Tracking" },
      { type: "topic", id: "response-and-resolution-metrics", title: "Response and Resolution Metrics" },
      { type: "topic", id: "hr-agent-workload-analysis", title: "HR Agent Workload Analysis" },
      { type: "topic", id: "employee-service-performance-indicators", title: "Employee Service Performance Indicators" },
      { type: "topic", id: "reporting-best-practices-hr", title: "Reporting Best Practices" }
    ]
  },
  {
    id: "hrsd-integrations",
    title: "Module 10: HRSD Integrations",
    level: "Advanced",
    description: "Connecting HRIS (Workday, SuccessFactors), Transform Maps, REST APIs, and auth security.",
    keyTakeaway: "Synchronize employee profiles, departments, and payroll records securely from HRIS systems.",
    color: "from-cyan-600 to-cyan-900",
    icon: "Link",
    items: [
      { type: "topic", id: "hr-system-integration-fundamentals", title: "HR System Integration Fundamentals" },
      { type: "topic", id: "employee-profile-data-synchronization", title: "Employee Profile Data Synchronization" },
      { type: "topic", id: "import-sets-and-transform-maps-hr", title: "Import Sets and Transform Maps" },
      { type: "topic", id: "rest-api-integration-concepts-hr", title: "REST API Integration Concepts" },
      { type: "topic", id: "hr-data-integration-with-external-systems", title: "HR Data Integration with External Systems" },
      { type: "topic", id: "integration-security-and-authentication", title: "Integration Security and Authentication" },
      { type: "topic", id: "integration-error-handling-and-monitoring", title: "Integration Error Handling and Monitoring" }
    ]
  },
  {
    id: "advanced-hrsd-and-ai",
    title: "Module 11: Advanced HRSD & AI",
    level: "Advanced",
    description: "Virtual Agent, conversational self-service, Now Assist for HRSD, and sensitive PII governance.",
    keyTakeaway: "Deploy GenAI case summarization, Virtual Agent conversational support, and strict PII safeguards.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Sparkles",
    items: [
      { type: "topic", id: "advanced-hr-service-configuration", title: "Advanced HR Service Configuration" },
      { type: "topic", id: "virtual-agent-for-employee-support", title: "Virtual Agent for Employee Support" },
      { type: "topic", id: "employee-support-conversational-experiences", title: "Employee Support Conversational Experiences" },
      { type: "topic", id: "ai-assisted-hr-case-summarization", title: "AI-Assisted HR Case Summarization" },
      { type: "topic", id: "hr-knowledge-search-and-ai-assistance", title: "HR Knowledge Search and AI Assistance" },
      { type: "topic", id: "now-assist-for-hrsd-overview", title: "Now Assist for HRSD Overview" },
      { type: "topic", id: "responsible-handling-of-sensitive-employee-data", title: "Responsible Handling of Sensitive Employee Data" }
    ]
  },
  {
    id: "real-world-hrsd-projects",
    title: "Module 12: Real-World HRSD Projects",
    level: "Advanced",
    description: "Hands-on implementation projects across case management, onboarding, security, and dashboards.",
    keyTakeaway: "Deliver portfolio-ready enterprise HRSD implementations with realistic workflows and security.",
    color: "from-green-600 to-green-900",
    icon: "CheckCircle",
    items: [
      { type: "project", id: "employee-hr-case-management-solution", title: "Project 1: Employee HR Case Management Solution" },
      { type: "project", id: "hr-service-catalog-implementation", title: "Project 2: HR Service Catalog Implementation" },
      { type: "project", id: "automated-onboarding-workflow", title: "Project 3: Automated Onboarding Workflow" },
      { type: "project", id: "employee-transfer-and-offboarding-automation", title: "Project 4: Employee Transfer and Offboarding Automation" },
      { type: "project", id: "hr-case-security-and-coe-routing", title: "Project 5: HR Case Security and COE Routing" },
      { type: "project", id: "hr-knowledge-base-implementation", title: "Project 6: HR Knowledge Base Implementation" },
      { type: "project", id: "hr-reporting-and-sla-dashboard", title: "Project 7: HR Reporting and SLA Dashboard" },
      { type: "project", id: "employee-profile-integration", title: "Project 8: Employee Profile Integration" },
      { type: "project", id: "end-to-end-hrsd-implementation", title: "Project 9: End-to-End HRSD Implementation" }
    ]
  }
];


const sdkModules: Module[] = [
  {
    id: "getting-started",
    title: "Getting Started with SDK",
    level: "Beginner",
    description: "Learn about the new code-first tooling ecosystem, ServiceNow Studio vs SDK, and environment setup.",
    keyTakeaway: "Set up the ServiceNow SDK and Claude Code environment successfully.",
    color: "from-purple-600 to-purple-900",
    icon: "Rocket",
    items: [
      { type: "topic", id: "tooling-ecosystem", title: "The New Tooling Ecosystem" },
      { type: "topic", id: "environment-setup", title: "Development Environment Setup" },
      { type: "topic", id: "project-creation", title: "Project Creation and Credentials" }
    ]
  },
  {
    id: "core-workflow",
    title: "Core Workflow & Context",
    level: "Intermediate",
    description: "Understand the Fluent metadata language, providing context to AI agents, and debugging issues.",
    keyTakeaway: "Master prompting patterns and write Fluent code efficiently.",
    color: "from-blue-600 to-blue-900",
    icon: "BrainCircuit",
    items: [
      { type: "topic", id: "project-structure", title: "Project Structure & Fluent" },
      { type: "topic", id: "providing-context", title: "Providing Context to AI (PRD/GDD)" },
      { type: "topic", id: "prompting-patterns", title: "Prompting Patterns & Execution" },
      { type: "topic", id: "debugging-runtime", title: "Debugging Runtime Issues" }
    ]
  },
  {
    id: "version-control",
    title: "Version Control & Deployment",
    level: "Advanced",
    description: "Use GitHub natively with ServiceNow, handle Pull Requests, rollback code, and manage deployments.",
    keyTakeaway: "Implement robust CI/CD practices with the ServiceNow SDK.",
    color: "from-emerald-600 to-emerald-900",
    icon: "GitBranch",
    items: [
      { type: "topic", id: "git-workflow", title: "Git Workflow & Branching" },
      { type: "topic", id: "pull-requests", title: "Pull Requests & Rollbacks" },
      { type: "topic", id: "building-deploying", title: "Building and Deploying" }
    ]
  },
  {
    id: "custom-tooling",
    title: "Custom Tooling & Orchestration",
    level: "Expert",
    description: "Move beyond simple vibe coding to creating autonomous pipelines with custom workflow commands.",
    keyTakeaway: "Orchestrate AI agents for complex, parallel ServiceNow development tasks.",
    color: "from-rose-600 to-rose-900",
    icon: "Workflow",
    items: [
      { type: "topic", id: "vibe-coding", title: "Vibe Coding vs. Orchestration" },
      { type: "topic", id: "workflow-commands", title: "Workflow Commands (Skills)" },
      { type: "topic", id: "automated-pipeline", title: "Automated Pipeline Example" }
    ]
  },
  {
    id: "leveling-up",
    title: "Leveling Up",
    level: "Expert",
    description: "Apply SDK concepts to brownfield development and use agents for automated stakeholder communication.",
    keyTakeaway: "Scale AI development across large, legacy applications.",
    color: "from-amber-600 to-amber-900",
    icon: "TrendingUp",
    items: [
      { type: "topic", id: "brownfield-development", title: "Brownfield Development" },
      { type: "topic", id: "automated-communication", title: "Automated Communication" },
    ]
  }
];

const javascriptModules: Module[] = [
  {
    id: "js-platform-foundations",
    title: "JavaScript on the Now Platform",
    level: "Beginner",
    description: "Learn how JavaScript runs in ServiceNow, which language features are supported, how data and JSON are handled, and how to debug scripts.",
    keyTakeaway: "Write correct scripts for the right side of the platform and debug them with the platform's own tools.",
    color: "from-yellow-500 to-yellow-700",
    icon: "Rocket",
    items: [
      { type: "topic", id: "js-runtime-architecture", title: "Client vs. Server JavaScript" },
      { type: "topic", id: "js-language-foundations", title: "Language Foundations & JavaScript Modes" },
      { type: "topic", id: "js-data-structures-json", title: "Objects, Arrays, and JSON" },
      { type: "topic", id: "js-debugging-tools", title: "Testing and Debugging Scripts" },
      { type: "project", id: "lab-js-platform-foundations", title: "Lab: Platform Scripting Diagnostic" }
    ]
  },
  {
    id: "js-client-scripting",
    title: "Client-Side Scripting",
    level: "Intermediate",
    description: "Build form behavior with client scripts, the GlideForm API, and GlideAjax, and learn where client-side logic stops being safe.",
    keyTakeaway: "Create responsive forms with g_form and GlideAjax while keeping validation and security on the server.",
    color: "from-amber-500 to-orange-700",
    icon: "MousePointerClick",
    items: [
      { type: "topic", id: "js-client-script-types", title: "Client Script Types and Lifecycle" },
      { type: "topic", id: "js-glideform-api", title: "The GlideForm (g_form) API" },
      { type: "topic", id: "js-glideajax", title: "GlideAjax and Client-Callable Script Includes" },
      { type: "topic", id: "js-client-performance-security", title: "Client-Side Performance and Security" },
      { type: "project", id: "lab-js-client-scripting", title: "Lab: Incident Form Assistant" }
    ]
  },
  {
    id: "js-server-data",
    title: "Server-Side Data Access",
    level: "Intermediate",
    description: "Query and change records with GlideRecord, aggregate data with GlideAggregate and GlideQuery, and keep database work efficient.",
    keyTakeaway: "Read and write platform data with the right API, bounded queries, and predictable performance.",
    color: "from-orange-500 to-red-700",
    icon: "Database",
    items: [
      { type: "topic", id: "js-gliderecord-queries", title: "Querying Tables with GlideRecord" },
      { type: "topic", id: "js-gliderecord-crud", title: "Creating, Updating, and Deleting Records" },
      { type: "topic", id: "js-aggregate-glidequery", title: "Aggregates with GlideAggregate and GlideQuery" },
      { type: "topic", id: "js-query-performance", title: "Query Performance and Safe Data Access" },
      { type: "project", id: "lab-js-server-data", title: "Lab: Incident Reporting Service" }
    ]
  },
  {
    id: "js-server-scripting",
    title: "Server-Side Scripting",
    level: "Intermediate",
    description: "Use Business Rules, Script Includes, GlideSystem, GlideDateTime, Scheduled Jobs, and events to build server-side automation.",
    keyTakeaway: "Place server logic in the right artifact and reuse it through well-designed Script Includes.",
    color: "from-rose-500 to-pink-700",
    icon: "Server",
    items: [
      { type: "topic", id: "js-business-rules", title: "Business Rules: Before, After, Async, and Display" },
      { type: "topic", id: "js-script-includes", title: "Script Includes and Reusable Server Logic" },
      { type: "topic", id: "js-glidesystem-glidedatetime", title: "GlideSystem and GlideDateTime" },
      { type: "topic", id: "js-scheduled-jobs-events", title: "Scheduled Jobs, Events, and Script Actions" },
      { type: "project", id: "lab-js-server-scripting", title: "Lab: Incident Escalation Automation" }
    ]
  },
  {
    id: "js-integration",
    title: "Integrations and REST APIs",
    level: "Advanced",
    description: "Expose scripted REST APIs, design predictable contracts, call external services with RESTMessageV2, and secure both directions.",
    keyTakeaway: "Build integrations that validate input, handle failure, protect credentials, and respect scope.",
    color: "from-sky-500 to-blue-700",
    icon: "Cloud",
    items: [
      { type: "topic", id: "js-scripted-rest-services", title: "Building Scripted REST APIs" },
      { type: "topic", id: "js-rest-design", title: "Designing REST APIs That Clients Can Use" },
      { type: "topic", id: "js-outbound-restmessagev2", title: "Calling External APIs with RESTMessageV2" },
      { type: "topic", id: "js-integration-security", title: "Integration Security and Scope" },
      { type: "project", id: "lab-js-integration", title: "Lab: Incident Integration API" }
    ]
  },
  {
    id: "js-security-performance",
    title: "Security and Performance",
    level: "Advanced",
    description: "Understand ACL evaluation, application scope, secure coding, and the performance patterns that keep scripts inside the transaction budget.",
    keyTakeaway: "Enforce access on the server, validate untrusted input, and measure performance with realistic data.",
    color: "from-emerald-500 to-teal-700",
    icon: "ShieldCheck",
    items: [
      { type: "topic", id: "js-acl-evaluation", title: "How ACLs Are Evaluated" },
      { type: "topic", id: "js-application-scope", title: "Application Scope and Cross-Scope Access" },
      { type: "topic", id: "js-performance-patterns", title: "Performance Patterns for Server and Client Scripts" },
      { type: "topic", id: "js-secure-scripting", title: "Secure Scripting Practices" },
      { type: "project", id: "lab-js-security-performance", title: "Lab: Security and Performance Review" }
    ]
  }
];

const aesModules: Module[] = [
  {
    id: "aes-intro",
    title: "App Engine Studio (AES)",
    level: "Intermediate",
    description: "Build custom applications rapidly using App Engine Studio.",
    keyTakeaway: "Learn low-code app development in ServiceNow.",
    color: "from-blue-500 to-blue-700",
    icon: "Layout",
    items: [
      { type: "topic", id: "introduction", title: "Getting Started with AES" }
    ]
  }
];

const vaModules: Module[] = [
  {
    id: "va-intro",
    title: "Virtual Agent (VA)",
    level: "Intermediate",
    description: "Design conversational interfaces to automate support.",
    keyTakeaway: "Create powerful chatbot flows to deflect common incidents.",
    color: "from-purple-500 to-purple-700",
    icon: "Mic",
    items: [
      { type: "topic", id: "setup-virtual-agent", title: "Setup Basics" },
      { type: "topic", id: "setup-virtual-agent-branding", title: "Branding & Greetings" },
      { type: "topic", id: "setup-virtual-agent-topic", title: "Creating & Testing Topics" },
      { type: "topic", id: "virtual-agent-setup-flows", title: "Flows & KnowledgeBase" },
      { type: "topic", id: "create-incident-topic", title: "Incident Topic Block" },
      { type: "topic", id: "nlu-intent-utterances", title: "NLU & Intents" }
    ]
  }
];

const aiModules: Module[] = [
  {
    id: "ai-essentials",
    title: "AI Essentials",
    level: "Beginner",
    description: "Learn the foundational concepts of Artificial Intelligence, Machine Learning, and Large Language Models.",
    keyTakeaway: "Master core AI terminology and architectures.",
    color: "from-pink-600 to-pink-900",
    icon: "BrainCircuit",
    items: [
      { type: "topic", id: "what-is-ai", title: "What is AI?" },
      { type: "topic", id: "machine-learning", title: "Machine Learning" },
      { type: "topic", id: "generative-ai", title: "Generative AI" },
      { type: "topic", id: "llm-fundamentals", title: "LLM Fundamentals" },
      { type: "topic", id: "prompt-engineering", title: "Prompt Engineering" },
      { type: "topic", id: "rag", title: "RAG" },
      { type: "topic", id: "ai-agents-intro", title: "AI Agents" }
    ]
  },
  {
    id: "servicenow-ai-platform",
    title: "ServiceNow AI Platform",
    level: "Beginner",
    description: "Discover how ServiceNow integrates AI across its platform.",
    keyTakeaway: "Understand the ServiceNow AI ecosystem.",
    color: "from-purple-600 to-purple-900",
    icon: "Monitor",
    items: [
      { type: "topic", id: "sn-ai-platform", title: "ServiceNow AI Platform" },
      { type: "topic", id: "now-assist-intro", title: "Now Assist" },
      { type: "topic", id: "ai-skills-intro", title: "AI Skills" },
      { type: "topic", id: "sn-ai-agents", title: "AI Agents" },
      { type: "topic", id: "agentic-workflows-intro", title: "Agentic Workflows" }
    ]
  },
  {
    id: "now-assist",
    title: "Now Assist",
    level: "Intermediate",
    description: "Deep dive into Now Assist capabilities and configurations.",
    keyTakeaway: "Configure and leverage Now Assist for daily operations.",
    color: "from-blue-600 to-blue-900",
    icon: "Bot",
    items: [
      { type: "topic", id: "now-assist-fundamentals", title: "Now Assist Fundamentals" },
      { type: "topic", id: "now-assist-itsm", title: "Now Assist for ITSM" },
      { type: "topic", id: "ai-search", title: "AI Search" },
      { type: "topic", id: "now-assist-center", title: "Now Assist Center" }
    ]
  },
  {
    id: "generative-ai-deep-dive",
    title: "Generative AI",
    level: "Intermediate",
    description: "Understand how Generative AI models operate and how to ground them.",
    keyTakeaway: "Master prompt engineering and grounding techniques.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Sparkles",
    items: [
      { type: "topic", id: "llms-deep-dive", title: "LLMs" },
      { type: "topic", id: "prompting-techniques", title: "Prompting" },
      { type: "topic", id: "grounding", title: "Grounding" },
      { type: "topic", id: "summarization", title: "Summarization" },
      { type: "topic", id: "gen-ai-skills", title: "AI Skills" }
    ]
  },
  {
    id: "gen-ai-controller",
    title: "Generative AI Controller",
    level: "Intermediate",
    description: "Integrate and manage external LLMs using the Generative AI Controller.",
    keyTakeaway: "Connect external AI models to ServiceNow workflows.",
    color: "from-cyan-600 to-cyan-900",
    icon: "Settings",
    items: [
      { type: "topic", id: "external-llms", title: "External LLMs" },
      { type: "topic", id: "openai-integration", title: "OpenAI" },
      { type: "topic", id: "azure-openai", title: "Azure OpenAI" },
      { type: "topic", id: "google-ai", title: "Google AI" },
      { type: "topic", id: "aws-bedrock", title: "Bedrock" },
      { type: "topic", id: "genai-workflows", title: "GenAI + Workflows" }
    ]
  },
  {
    id: "ai-agents-deep-dive",
    title: "AI Agents",
    level: "Advanced",
    description: "Explore the architecture and capabilities of autonomous AI Agents.",
    keyTakeaway: "Understand the components that make an AI Agent autonomous.",
    color: "from-teal-600 to-teal-900",
    icon: "Cpu",
    items: [
      { type: "topic", id: "ai-agent-fundamentals", title: "AI Agent Fundamentals" },
      { type: "topic", id: "agent-architecture", title: "Agent Architecture" },
      { type: "topic", id: "agent-tools", title: "Tools" },
      { type: "topic", id: "agent-skills", title: "Skills" },
      { type: "topic", id: "agent-knowledge", title: "Knowledge" },
      { type: "topic", id: "agent-security", title: "Security" }
    ]
  },
  {
    id: "ai-agent-studio",
    title: "AI Agent Studio",
    level: "Advanced",
    description: "Build, configure, and test custom AI Agents using Agent Studio.",
    keyTakeaway: "Create production-ready AI Agents.",
    color: "from-emerald-600 to-emerald-900",
    icon: "Wrench",
    items: [
      { type: "topic", id: "create-agent", title: "Create Agent" },
      { type: "topic", id: "configure-agent", title: "Configure Agent" },
      { type: "topic", id: "add-tools", title: "Add Tools" },
      { type: "topic", id: "test-agent", title: "Test Agent" },
      { type: "topic", id: "debug-agent", title: "Debug Agent" }
    ]
  },
  {
    id: "agentic-workflows",
    title: "Agentic Workflows",
    level: "Expert",
    description: "Design multi-agent systems and complex agentic workflows.",
    keyTakeaway: "Orchestrate multiple agents to solve complex business problems.",
    color: "from-amber-600 to-amber-900",
    icon: "Workflow",
    items: [
      { type: "topic", id: "agentic-workflow-fundamentals", title: "Fundamentals" },
      { type: "topic", id: "build-workflow", title: "Build Workflow" },
      { type: "topic", id: "multi-agent-orchestration", title: "Multi-Agent" },
      { type: "topic", id: "human-in-the-loop", title: "Human Approval" },
      { type: "topic", id: "workflow-monitoring", title: "Monitoring" }
    ]
  },
  {
    id: "ai-for-developers",
    title: "AI for Developers",
    level: "Advanced",
    description: "Leverage AI to accelerate ServiceNow development and testing.",
    keyTakeaway: "Write code and generate flows faster using AI.",
    color: "from-orange-600 to-orange-900",
    icon: "Code",
    items: [
      { type: "topic", id: "ai-code-generation", title: "AI Code Generation" },
      { type: "topic", id: "ai-flow-generation", title: "AI Flow Generation" },
      { type: "topic", id: "ai-ui-generation", title: "AI UI Generation" },
      { type: "topic", id: "ai-testing", title: "AI Testing" }
    ]
  },
  {
    id: "ai-and-itsm",
    title: "AI + ITSM",
    level: "Advanced",
    description: "Apply AI specifically to IT Service Management processes.",
    keyTakeaway: "Automate incident, problem, and change management with AI.",
    color: "from-red-600 to-red-900",
    icon: "Briefcase",
    items: [
      { type: "topic", id: "ai-incident-management", title: "AI Incident Management" },
      { type: "topic", id: "ai-problem-management", title: "AI Problem Management" },
      { type: "topic", id: "ai-change-management", title: "AI Change Management" },
      { type: "topic", id: "ai-knowledge-management", title: "AI Knowledge" }
    ]
  },
  {
    id: "ai-integrations",
    title: "AI Integrations",
    level: "Expert",
    description: "Integrate external AI services using REST and IntegrationHub.",
    keyTakeaway: "Build custom AI integrations securely.",
    color: "from-rose-600 to-rose-900",
    icon: "Link",
    items: [
      { type: "topic", id: "rest-ai", title: "REST + AI" },
      { type: "topic", id: "integrationhub-ai", title: "IntegrationHub + AI" },
      { type: "topic", id: "external-llm-apis", title: "External LLM APIs" },
      { type: "topic", id: "ai-integration-security", title: "AI Security" }
    ]
  },
  {
    id: "enterprise-ai-governance",
    title: "Enterprise AI Governance",
    level: "Intermediate",
    description: "Establish policies for responsible and secure AI usage.",
    keyTakeaway: "Manage AI risk and ensure compliance.",
    color: "from-slate-600 to-slate-900",
    icon: "ShieldCheck",
    items: [
      { type: "topic", id: "responsible-ai", title: "Responsible AI" },
      { type: "topic", id: "enterprise-ai-security", title: "AI Security" },
      { type: "topic", id: "ai-privacy", title: "Privacy" },
      { type: "topic", id: "ai-governance", title: "Governance" },
      { type: "topic", id: "ai-risk-management", title: "Risk Management" }
    ]
  },
  {
    id: "ai-real-world-projects",
    title: "Real-World Projects",
    level: "Expert",
    description: "Apply your knowledge to build end-to-end AI solutions.",
    keyTakeaway: "Build production-ready AI applications.",
    color: "from-yellow-600 to-yellow-900",
    icon: "FolderGit2",
    items: [
      { type: "project", id: "project-ai-incident-agent", title: "AI Incident Agent", description: "Build an autonomous agent to resolve incoming incidents." },
      { type: "project", id: "project-it-support-agent", title: "IT Support Agent", description: "Create a conversational support agent with tool access." },
      { type: "project", id: "project-knowledge-agent", title: "Knowledge Agent", description: "Develop an agent that automatically drafts knowledge articles from resolved tickets." },
      { type: "project", id: "project-multi-agent-itsm", title: "Multi-Agent ITSM", description: "Orchestrate multiple agents to handle an end-to-end IT service request." }
    ]
  },
  {
    id: "ai-interview-prep",
    title: "AI Interview",
    level: "Expert",
    description: "Prepare for AI-specific ServiceNow roles and interviews.",
    keyTakeaway: "Ace your next ServiceNow AI job interview.",
    color: "from-fuchsia-600 to-fuchsia-900",
    icon: "Users",
    items: [
      { type: "topic", id: "ai-interview-fundamentals", title: "Fundamentals" },
      { type: "topic", id: "ai-scenario-questions", title: "Scenario Questions" },
      { type: "topic", id: "ai-architecture-questions", title: "Architecture" },
      { type: "mock-interview", id: "ai-mock-interview", title: "Mock Interview", description: "Practice a live technical interview focusing on AI Agents and Generative AI." }
    ]
  }
];

const uiBuilderModules: Module[] = [
  {
    id: "uib-intro",
    title: "Introduction to UI Builder",
    level: "Beginner",
    description: "Learn what UI Builder is and how it compares to Service Portal and App Engine Studio.",
    keyTakeaway: "Understand UI Builder use cases.",
    color: "from-teal-500 to-teal-700",
    icon: "Layout",
    items: [
      { type: "topic", id: "what-is-ui-builder", title: "What is UI Builder" },
      { type: "topic", id: "uib-vs-sp-vs-aes", title: "UI Builder vs Service Portal vs App Engine Studio" }
    ]
  },
  {
    id: "uib-core-concepts",
    title: "Core Concepts",
    level: "Beginner",
    description: "Understand the fundamental building blocks of UI Builder.",
    keyTakeaway: "Master Pages, Components, and Data Brokers.",
    color: "from-cyan-500 to-cyan-700",
    icon: "Box",
    items: [
      { type: "topic", id: "pages-components-data", title: "Pages, Components, and Data" },
      { type: "topic", id: "component-config-panel", title: "Component Configuration Panel" },
      { type: "topic", id: "data-brokers", title: "Data Brokers (fetching/binding data)" }
    ]
  },
  {
    id: "uib-building-pages",
    title: "Building Pages",
    level: "Intermediate",
    description: "Get hands-on with creating and organizing pages in UI Builder.",
    keyTakeaway: "Create robust pages with mobile variants.",
    color: "from-blue-500 to-blue-700",
    icon: "Layout",
    items: [
      { type: "topic", id: "creating-page", title: "Creating a Page" },
      { type: "topic", id: "adding-arranging-components", title: "Adding & Arranging Components" },
      { type: "topic", id: "page-variants", title: "Page Variants (Desktop/Mobile)" }
    ]
  },
  {
    id: "uib-data-logic",
    title: "Data & Logic",
    level: "Advanced",
    description: "Implement dynamic behavior using data resources and client-side scripting.",
    keyTakeaway: "Bind data and create interactive UI behaviors.",
    color: "from-indigo-500 to-indigo-700",
    icon: "Code",
    items: [
      { type: "topic", id: "client-scripting-uib", title: "Client-side Scripting in UI Builder" },
      { type: "topic", id: "events-actions", title: "Events and Actions" },
      { type: "topic", id: "data-resources", title: "Data Resources (REST/Table)" }
    ]
  },
  {
    id: "uib-experiences",
    title: "Experiences",
    level: "Intermediate",
    description: "Explore built-in and custom workspace experiences.",
    keyTakeaway: "Understand how UI Builder powers Employee Center and custom portals.",
    color: "from-violet-500 to-violet-700",
    icon: "Layout",
    items: [
      { type: "topic", id: "employee-center", title: "Employee Center" },
      { type: "topic", id: "custom-portals-workspaces", title: "Custom Portals/Workspaces built with UI Builder" }
    ]
  },
  {
    id: "uib-advanced",
    title: "Advanced Topics",
    level: "Expert",
    description: "Dive deep into Now Experience framework customization.",
    keyTakeaway: "Build custom components and apply branding.",
    color: "from-purple-500 to-purple-700",
    icon: "Settings",
    items: [
      { type: "topic", id: "custom-components-now", title: "Custom Components (Now Experience Framework)" },
      { type: "topic", id: "reusable-fragments", title: "Reusable Fragments" },
      { type: "topic", id: "theming-branding", title: "Theming & Branding" }
    ]
  },
  {
    id: "uib-best-practices",
    title: "Best Practices",
    level: "Advanced",
    description: "Learn how to optimize your UI Builder applications.",
    keyTakeaway: "Ensure performance and accessibility compliance.",
    color: "from-emerald-500 to-emerald-700",
    icon: "Shield",
    items: [
      { type: "topic", id: "performance-optimization", title: "Performance optimization" },
      { type: "topic", id: "accessibility-considerations", title: "Accessibility considerations" }
    ]
  }
];

const csaCertificationModules: Module[] = [
  {
    id: "csa-intro-setup",
    title: "Introduction & Setup",
    level: "Beginner",
    description: "Learn what ServiceNow is, how to get a Personal Developer Instance, and navigate the UI.",
    keyTakeaway: "Get started with the ServiceNow platform.",
    color: "from-blue-600 to-blue-900",
    icon: "Rocket",
    items: [
      { type: "topic", id: "ch1-servicenow-intro", title: "Chapter 1: ServiceNow Introduction" },
      { type: "topic", id: "ch2-creating-pdi", title: "Chapter 2: Creating PDI (Personal Developer Instance)" },
      { type: "topic", id: "ch3-user-interface", title: "Chapter 3: User Interface" },
      { type: "project", id: "lab-intro-setup", title: "Lab: Real-World Scenarios", description: "Practice navigation, impersonation, global search, saved filters, and list settings." }
    ]
  },
  {
    id: "csa-forms-lists",
    title: "Forms & Lists",
    level: "Beginner",
    description: "Master the design and layout of forms, formatters, and list views.",
    keyTakeaway: "Configure how data is displayed and interacted with.",
    color: "from-teal-600 to-teal-900",
    icon: "Layout",
    items: [
      { type: "topic", id: "ch4-form-design", title: "Chapter 4: Form Design, Form Layout, Form Builder" },
      { type: "topic", id: "ch5-formatters", title: "Chapter 5: Formatters" },
      { type: "topic", id: "ch6-list-view", title: "Chapter 6: List View" },
      { type: "project", id: "lab-forms-lists", title: "Lab: Real-World Scenarios", description: "Practice list personalization, form layouts, sections, formatters, grouping, and advanced filters." }
    ]
  },
  {
    id: "csa-database-architecture",
    title: "Database & Architecture",
    level: "Intermediate",
    description: "Understand the underlying tables and how to extend functionality with plugins.",
    keyTakeaway: "Manage plugins and database tables.",
    color: "from-purple-600 to-purple-900",
    icon: "Database",
    items: [
      { type: "topic", id: "ch7-plugins", title: "Chapter 7: Plugins" },
      { type: "topic", id: "ch8-tables", title: "Chapter 8: Tables" },
      { type: "project", id: "lab-database-architecture", title: "Lab: Real-World Scenarios", description: "Practice custom tables, fields, references, choices, schema maps, and dictionary rules." }
    ]
  },
  {
    id: "csa-admin-policies",
    title: "Administration & Policies",
    level: "Intermediate",
    description: "Manage users and enforce data integrity and UI behavior through policies.",
    keyTakeaway: "Control user access and enforce field-level policies.",
    color: "from-emerald-600 to-emerald-900",
    icon: "Users",
    items: [
      { type: "topic", id: "ch9-user-admin", title: "Chapter 9: User Administration" },
      { type: "topic", id: "ch10-ui-policies", title: "Chapter 10: UI Policies" },
      { type: "topic", id: "ch11-data-policies", title: "Chapter 11: Data Policies" },
      { type: "project", id: "lab-admin-policies", title: "Lab: Real-World Scenarios", description: "Practice groups, roles, users, UI Policies, and Data Policies." }
    ]
  },
  {
    id: "csa-task-mgmt",
    title: "Task Management",
    level: "Intermediate",
    description: "Handle assignment rules, related lists, and service level management.",
    keyTakeaway: "Automate task routing and track service levels.",
    color: "from-amber-600 to-amber-900",
    icon: "CheckSquare",
    items: [
      { type: "topic", id: "ch12-assignment-rules", title: "Chapter 12: Assignment Rules" },
      { type: "topic", id: "ch13-metrics", title: "Chapter 13: Metrics" },
      { type: "topic", id: "ch14-related-lists", title: "Chapter 14: Related Lists" },
      { type: "topic", id: "ch15-slm-sla", title: "Chapter 15: SLM and SLA" },
      { type: "project", id: "lab-task-mgmt", title: "Lab: Real-World Scenarios", description: "Practice assignment rules, related lists, metrics, schedules, and SLAs." }
    ]
  },
  {
    id: "csa-service-catalog-automation",
    title: "Service Catalog & Automation",
    level: "Advanced",
    description: "Build catalog items and automate business processes with Workflows and Flow Designer.",
    keyTakeaway: "Automate service requests and repetitive tasks.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Workflow",
    items: [
      { type: "topic", id: "ch16-service-catalog", title: "Chapter 16: Service Catalog" },
      { type: "topic", id: "ch17-workflow", title: "Chapter 17: Workflow and Workflow Editor" },
      { type: "topic", id: "ch18-flow-designer", title: "Chapter 18: Flow Designer and Flows" },
      { type: "project", id: "lab-service-catalog-automation", title: "Lab: Real-World Scenarios", description: "Practice catalog items, variables, variable sets, flows, approvals, and end-to-end testing." }
    ]
  },
  {
    id: "csa-communications-security",
    title: "Communications & Security",
    level: "Advanced",
    description: "Configure email notifications, inbound actions, and secure records using ACLs.",
    keyTakeaway: "Secure the platform and automate email communication.",
    color: "from-rose-600 to-rose-900",
    icon: "Shield",
    items: [
      { type: "topic", id: "ch19-email-notifications", title: "Chapter 19: Email Notifications" },
      { type: "topic", id: "ch20-inbound-email", title: "Chapter 20: Inbound Email Actions" },
      { type: "topic", id: "ch21-access-control-list", title: "Chapter 21: Access Control List" },
      { type: "project", id: "lab-communications-security", title: "Lab: Real-World Scenarios", description: "Practice notifications, inbound email, role elevation, ACLs, and security debugging." }
    ]
  },
  {
    id: "csa-data-analytics",
    title: "Data Management & Analytics",
    level: "Advanced",
    description: "Import data, migrate configurations with update sets, and build reports.",
    keyTakeaway: "Manage platform data and visualize metrics.",
    color: "from-cyan-600 to-cyan-900",
    icon: "BarChart",
    items: [
      { type: "topic", id: "ch22-import-sets", title: "Chapter 22: Import Sets" },
      { type: "topic", id: "ch23-update-sets", title: "Chapter 23: Update Sets" },
      { type: "topic", id: "ch24-reports-dash-boards", title: "Chapter 24: Reports & Dash Boards" },
      { type: "project", id: "lab-data-analytics", title: "Lab: Real-World Scenarios", description: "Practice update sets, reports, dashboards, and scheduled delivery." }
    ]
  }
];

const cadCertificationModules: Module[] = [
  {
    id: "cad-glide-apis-1",
    title: "Glide APIs - Part 1",
    level: "Beginner",
    description: "Learn the core Glide APIs including GlideRecord, GlideForm, GlideUser, GlideSystem, and GlideSession.",
    keyTakeaway: "Master the fundamental ServiceNow APIs.",
    color: "from-blue-600 to-blue-900",
    icon: "Code",
    items: [
      { type: "topic", id: "topic-1-glide-api-gliderecord", title: "Glide API and Glide Record" },
      { type: "topic", id: "topic-2-glide-form", title: "Glide Form" },
      { type: "topic", id: "topic-3-glide-user", title: "Glide User" },
      { type: "topic", id: "topic-4-glide-system", title: "Glide System" },
      { type: "topic", id: "topic-5-glide-session", title: "Glide Session" },
      { type: "project", id: "lab-cad-glide-apis-1", title: "Lab: Real-World Scenarios", description: "Practice writing robust GlideRecord queries and managing user sessions." }
    ]
  },
  {
    id: "cad-glide-apis-2",
    title: "Glide APIs - Part 2",
    level: "Intermediate",
    description: "Deep dive into Date, Time, and Aggregation APIs.",
    keyTakeaway: "Handle dates, times, and complex data aggregations.",
    color: "from-teal-600 to-teal-900",
    icon: "Database",
    items: [
      { type: "topic", id: "topic-6-glide-date", title: "Glide Date" },
      { type: "topic", id: "topic-7-glide-date-time", title: "Glide Date and Time" },
      { type: "topic", id: "topic-8-glide-aggregation", title: "Glide Aggregation" },
      { type: "project", id: "lab-cad-glide-apis-2", title: "Lab: Real-World Scenarios", description: "Practice complex aggregations and calculating SLA timelines." }
    ]
  },
  {
    id: "cad-client-scripts-ui",
    title: "Client Scripts & UI Actions",
    level: "Intermediate",
    description: "Implement client-side logic, UI Actions, and Scheduled Jobs.",
    keyTakeaway: "Control user interface behavior and schedule background tasks.",
    color: "from-purple-600 to-purple-900",
    icon: "Layout",
    items: [
      { type: "topic", id: "topic-9-client-scripts", title: "Client Scripts" },
      { type: "topic", id: "topic-10-ui-actions", title: "UI Actions" },
      { type: "topic", id: "topic-11-scheduled-jobs", title: "Scheduled Jobs" },
      { type: "project", id: "lab-cad-client-scripts-ui", title: "Lab: Real-World Scenarios", description: "Practice building rich interactive UI components and client validations." }
    ]
  },
  {
    id: "cad-business-rules-1",
    title: "Business Rules - Core",
    level: "Intermediate",
    description: "Understand the fundamentals of Business Rules, including Before and After rules.",
    keyTakeaway: "Execute server-side logic based on database operations.",
    color: "from-emerald-600 to-emerald-900",
    icon: "Settings",
    items: [
      { type: "topic", id: "topic-12-business-rules", title: "Business Rules" },
      { type: "topic", id: "topic-13-before-business-rules", title: "Before Business Rules" },
      { type: "topic", id: "topic-14-after-business-rules", title: "After Business Rules" },
      { type: "project", id: "lab-cad-business-rules-1", title: "Lab: Real-World Scenarios", description: "Practice intercepting database operations and enforcing strict backend logic." }
    ]
  },
  {
    id: "cad-business-rules-2",
    title: "Business Rules - Advanced",
    level: "Advanced",
    description: "Master Async and Display Business Rules, and learn to transfer data from server to client.",
    keyTakeaway: "Optimize performance with async logic and display rules.",
    color: "from-amber-600 to-amber-900",
    icon: "Workflow",
    items: [
      { type: "topic", id: "topic-15-async-business-rules", title: "Async Business Rules" },
      { type: "topic", id: "topic-16-display-business-rules", title: "Display Business Rules" },
      { type: "topic", id: "topic-17-data-transferring", title: "Data Transferring Server to Client" },
      { type: "project", id: "lab-cad-business-rules-2", title: "Lab: Real-World Scenarios", description: "Practice writing complex async automations and scratchpad injections." }
    ]
  },
  {
    id: "cad-script-include-ajax",
    title: "Script Includes & GlideAjax",
    level: "Advanced",
    description: "Build reusable server-side code with Script Includes and call them asynchronously using GlideAjax.",
    keyTakeaway: "Create modular code and improve client-server communication.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Server",
    items: [
      { type: "topic", id: "topic-18-script-include", title: "Script Include" },
      { type: "topic", id: "topic-19-glide-ajax", title: "Glide Ajax" },
      { type: "topic", id: "topic-20-interview-questions-br", title: "Interview Questions on BR" },
      { type: "project", id: "lab-cad-script-include-ajax", title: "Lab: Real-World Scenarios", description: "Practice designing enterprise-grade Script Includes and fast AJAX calls." }
    ]
  },
  {
    id: "cad-flow-designer-knowledge",
    title: "Flow Designer & Knowledge",
    level: "Advanced",
    description: "Automate processes using Flow Designer and manage articles with Knowledge Management.",
    keyTakeaway: "Design flows without code and structure organizational knowledge.",
    color: "from-rose-600 to-rose-900",
    icon: "BookOpen",
    items: [
      { type: "topic", id: "topic-21-flow-designer", title: "Flow Designer" },
      { type: "topic", id: "topic-22-interview-questions-flow", title: "Interview Questions on Flow Designer" },
      { type: "topic", id: "topic-23-knowledge-management", title: "Knowledge Management" },
      { type: "project", id: "lab-cad-flow-designer-knowledge", title: "Lab: Real-World Scenarios", description: "Practice building complex Flows with multiple branches and loops." }
    ]
  }
];

const csFundamentalsModules: Module[] = [
  {
    id: "cs-basics",
    title: "Computer Science Basics",
    level: "Beginner",
    description: "Learn the core concepts of computing, hardware, and software logic.",
    keyTakeaway: "Understand how computers process and store information.",
    color: "from-slate-600 to-slate-900",
    icon: "Cpu",
    items: [
      { type: "topic", id: "computer-science-basics", title: "Computer Science Basics" }
    ]
  },
  {
    id: "oop",
    title: "Object-Oriented Programming",
    level: "Beginner",
    description: "Master the four pillars of OOP: Encapsulation, Abstraction, Inheritance, and Polymorphism.",
    keyTakeaway: "Design scalable applications using object-oriented principles.",
    color: "from-blue-600 to-blue-900",
    icon: "Box",
    items: [
      { type: "topic", id: "java-oops-notes", title: "Java OOPs Notes" }
    ]
  },
  {
    id: "dsa",
    title: "Data Structures & Algorithms",
    level: "Intermediate",
    description: "Learn how to organize data efficiently and write optimized algorithms.",
    keyTakeaway: "Solve complex problems with optimal time and space complexity.",
    color: "from-emerald-600 to-emerald-900",
    icon: "Database",
    items: [
      { type: "topic", id: "introduction-to-dsa", title: "Introduction to DSA" },
      { type: "topic", id: "arrays-and-strings", title: "Arrays & Strings" },
      { type: "topic", id: "linked-lists-trees-graphs", title: "Linked Lists, Trees & Graphs" },
      { type: "topic", id: "sorting-and-searching", title: "Sorting & Searching" }
    ]
  },
  {
    id: "operating-systems",
    title: "Operating Systems",
    level: "Intermediate",
    description: "Understand process management, memory allocation, and OS architectures.",
    keyTakeaway: "Learn how an OS bridges the gap between hardware and software.",
    color: "from-purple-600 to-purple-900",
    icon: "Monitor",
    items: [
      { type: "topic", id: "os-basics", title: "OS Basics" },
      { type: "topic", id: "process-and-memory-management", title: "Process & Memory Management" },
      { type: "topic", id: "linux-fundamentals", title: "Linux Fundamentals" }
    ]
  },
  {
    id: "computer-networks",
    title: "Computer Networks",
    level: "Intermediate",
    description: "Learn the OSI model, TCP/IP, and how data moves across the internet.",
    keyTakeaway: "Understand network topologies, protocols, and security basics.",
    color: "from-cyan-600 to-cyan-900",
    icon: "Server",
    items: [
      { type: "topic", id: "complete-notes", title: "Complete Notes" }
    ]
  },
  {
    id: "dbms",
    title: "DBMS",
    level: "Intermediate",
    description: "Master database management systems, ACID properties, and relational design.",
    keyTakeaway: "Design robust, normalized database schemas.",
    color: "from-orange-600 to-orange-900",
    icon: "Database",
    items: [
      { type: "topic", id: "dbms-fundamentals", title: "DBMS Fundamentals" },
      { type: "topic", id: "acid-properties", title: "ACID Properties" },
      { type: "topic", id: "normalization", title: "Normalization" }
    ]
  },
  {
    id: "sql",
    title: "SQL",
    level: "Beginner",
    description: "Learn Structured Query Language to interact with relational databases.",
    keyTakeaway: "Write queries to retrieve, insert, and analyze data.",
    color: "from-yellow-600 to-yellow-900",
    icon: "Code",
    items: [
      { type: "topic", id: "sql-interview-notes", title: "SQL Interview Notes" }
    ]
  },
  {
    id: "software-engineering",
    title: "Software Engineering",
    level: "Beginner",
    description: "Explore the SDLC, Agile methodologies, and software design patterns.",
    keyTakeaway: "Understand the lifecycle of modern software development.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Briefcase",
    items: [
      { type: "topic", id: "sdlc", title: "SDLC (Software Development Life Cycle)" },
      { type: "topic", id: "agile-and-scrum", title: "Agile & Scrum" },
      { type: "topic", id: "design-patterns", title: "Design Patterns" }
    ]
  },
  {
    id: "web-api-fundamentals",
    title: "Web & API Fundamentals",
    level: "Intermediate",
    description: "Learn how the web works, HTTP methods, and RESTful APIs.",
    keyTakeaway: "Build scalable web services using REST APIs.",
    color: "from-rose-600 to-rose-900",
    icon: "Globe",
    items: [
      { type: "topic", id: "how-the-web-works", title: "How the Web Works" },
      { type: "topic", id: "http-and-rest", title: "HTTP & REST" },
      { type: "topic", id: "api-integration", title: "API Integration" }
    ]
  },
  {
    id: "git-github",
    title: "Git & GitHub",
    level: "Beginner",
    description: "Master version control, branching strategies, and collaborative coding.",
    keyTakeaway: "Manage code securely and collaborate using Git.",
    color: "from-gray-600 to-gray-900",
    icon: "GitBranch",
    items: [
      { type: "topic", id: "git-basics", title: "Git Basics" },
      { type: "topic", id: "branching-and-merging", title: "Branching & Merging" },
      { type: "topic", id: "github-collaboration", title: "GitHub Collaboration" }
    ]
  }
];


// itsmModules imported at top




const wsdModules: Module[] = [
  {
    id: "wsd-fundamentals",
    title: "Module 1: WSD Fundamentals",
    level: "Beginner",
    description: "Introduction, architecture, business objectives, and comparison to ITSM and HRSD.",
    keyTakeaway: "Understand workplace service management concepts and scoped WSD architecture.",
    color: "from-blue-600 to-blue-900",
    icon: "Building",
    items: [
      { type: "topic", id: "what-is-wsd", title: "What is Workplace Service Delivery?" },
      { type: "topic", id: "wsd-business-objectives-and-benefits", title: "WSD Business Objectives and Benefits" },
      { type: "topic", id: "wsd-vs-itsm-vs-hrsd", title: "WSD vs ITSM vs HRSD" },
      { type: "topic", id: "workplace-service-management-concepts", title: "Workplace Service Management Concepts" },
      { type: "topic", id: "wsd-applications-and-capabilities", title: "WSD Applications and Capabilities" },
      { type: "topic", id: "roles-and-responsibilities-wsd", title: "Roles and Responsibilities" },
      { type: "topic", id: "wsd-implementation-lifecycle", title: "WSD Implementation Lifecycle" }
    ]
  },
  {
    id: "workplace-service-management",
    title: "Module 2: Workplace Service Management",
    level: "Beginner",
    description: "Employee workplace requests, service definitions, catalog, and request lifecycle.",
    keyTakeaway: "Configure workplace service catalogs, assignment rules, and fulfillment workflows.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Layers",
    items: [
      { type: "topic", id: "workplace-service-catalog-fundamentals", title: "Workplace Service Catalog Fundamentals" },
      { type: "topic", id: "workplace-service-definitions", title: "Workplace Service Definitions" },
      { type: "topic", id: "workplace-request-lifecycle", title: "Workplace Request Lifecycle" },
      { type: "topic", id: "request-assignment-and-fulfillment-wsd", title: "Request Assignment and Fulfillment" },
      { type: "topic", id: "service-categories-and-eligibility", title: "Service Categories and Eligibility" },
      { type: "topic", id: "request-status-and-notifications", title: "Request Status and Notifications" },
      { type: "topic", id: "workplace-service-reporting", title: "Workplace Service Reporting" }
    ]
  },
  {
    id: "facilities-and-maintenance-management",
    title: "Module 3: Facilities and Maintenance Management",
    level: "Intermediate",
    description: "Workplace operations, work orders, facilities maintenance, and vendor coordination.",
    keyTakeaway: "Manage facilities maintenance tasks, work order dispatch, and vendor schedules.",
    color: "from-amber-600 to-amber-900",
    icon: "Wrench",
    items: [
      { type: "topic", id: "facilities-service-management-concepts", title: "Facilities Service Management Concepts" },
      { type: "topic", id: "maintenance-requests-wsd", title: "Maintenance Requests" },
      { type: "topic", id: "work-orders-and-task-assignments", title: "Work Orders and Task Assignments" },
      { type: "topic", id: "facilities-issue-prioritization", title: "Facilities Issue Prioritization" },
      { type: "topic", id: "maintenance-scheduling-wsd", title: "Maintenance Scheduling" },
      { type: "topic", id: "vendor-and-facilities-coordination", title: "Vendor and Facilities Coordination" },
      { type: "topic", id: "maintenance-tracking-and-reporting", title: "Maintenance Tracking and Reporting" }
    ]
  },
  {
    id: "workplace-space-management",
    title: "Module 4: Workplace Space Management",
    level: "Intermediate",
    description: "Buildings, floors, rooms, workspace and desk allocation, and meeting spaces.",
    keyTakeaway: "Model physical spaces, allocate workstations, and monitor space utilization.",
    color: "from-teal-600 to-teal-900",
    icon: "Layout",
    items: [
      { type: "topic", id: "workplace-space-management-fundamentals", title: "Workplace Space Management Fundamentals" },
      { type: "topic", id: "buildings-floors-and-rooms", title: "Buildings, Floors and Rooms" },
      { type: "topic", id: "workspace-and-desk-allocation", title: "Workspace and Desk Allocation" },
      { type: "topic", id: "space-utilization-wsd", title: "Space Utilization" },
      { type: "topic", id: "office-seating-and-assignment-processes", title: "Office Seating and Assignment Processes" },
      { type: "topic", id: "meeting-room-and-shared-space-management", title: "Meeting Room and Shared-Space Management" },
      { type: "topic", id: "workplace-space-reporting", title: "Workplace Space Reporting" }
    ]
  },
  {
    id: "workplace-moves-and-changes",
    title: "Module 5: Workplace Moves and Changes",
    level: "Intermediate",
    description: "Employee and office relocation, desk transfers, and department mass moves.",
    keyTakeaway: "Coordinate single and bulk moves, task dependencies, and relocation approvals.",
    color: "from-cyan-600 to-cyan-900",
    icon: "Truck",
    items: [
      { type: "topic", id: "employee-move-management", title: "Employee Move Management" },
      { type: "topic", id: "desk-and-workspace-relocation", title: "Desk and Workspace Relocation" },
      { type: "topic", id: "department-and-team-moves", title: "Department and Team Moves" },
      { type: "topic", id: "move-request-intake", title: "Move Request Intake" },
      { type: "topic", id: "move-tasks-and-dependencies", title: "Move Tasks and Dependencies" },
      { type: "topic", id: "relocation-approvals-and-coordination", title: "Relocation Approvals and Coordination" },
      { type: "topic", id: "move-completion-and-reporting", title: "Move Completion and Reporting" }
    ]
  },
  {
    id: "visitor-and-workplace-access-processes",
    title: "Module 6: Visitor and Workplace Access Processes",
    level: "Beginner",
    description: "Visitor registration, approvals, reception check-in, badges, and security.",
    keyTakeaway: "Implement visitor pre-registration, reception kiosk check-in, and badge compliance.",
    color: "from-purple-600 to-purple-900",
    icon: "UserCheck",
    items: [
      { type: "topic", id: "visitor-management-concepts", title: "Visitor Management Concepts" },
      { type: "topic", id: "visitor-registration-workflows", title: "Visitor Registration Workflows" },
      { type: "topic", id: "visitor-approval-processes", title: "Visitor Approval Processes" },
      { type: "topic", id: "reception-and-host-coordination", title: "Reception and Host Coordination" },
      { type: "topic", id: "workplace-access-request-handling", title: "Workplace Access Request Handling" },
      { type: "topic", id: "visitor-notifications-and-records", title: "Visitor Notifications and Records" },
      { type: "topic", id: "security-and-privacy-considerations", title: "Security and Privacy Considerations" }
    ]
  },
  {
    id: "employee-center-and-self-service-wsd",
    title: "Module 7: Employee Center and Self-Service",
    level: "Beginner",
    description: "Employee Center experience, service discovery, request tracking, and knowledge.",
    keyTakeaway: "Empower staff to book desks, submit maintenance requests, and track status seamlessly.",
    color: "from-sky-600 to-sky-900",
    icon: "Compass",
    items: [
      { type: "topic", id: "employee-center-overview-wsd", title: "Employee Center Overview" },
      { type: "topic", id: "workplace-service-discovery-ec", title: "Workplace Service Discovery" },
      { type: "topic", id: "workplace-request-forms", title: "Workplace Request Forms" },
      { type: "topic", id: "request-tracking-wsd", title: "Request Tracking" },
      { type: "topic", id: "workplace-knowledge-articles", title: "Workplace Knowledge Articles" },
      { type: "topic", id: "employee-notifications-wsd", title: "Employee Notifications" },
      { type: "topic", id: "self-service-experience-improvements", title: "Self-Service Experience Improvements" }
    ]
  },
  {
    id: "wsd-workflow-automation",
    title: "Module 8: WSD Workflow Automation",
    level: "Advanced",
    description: "Flow Designer basics, automated assignment, task generation, and subflows.",
    keyTakeaway: "Automate facilities task creation, managerial approvals, and work order escalations.",
    color: "from-violet-600 to-violet-900",
    icon: "Zap",
    items: [
      { type: "topic", id: "workflow-automation-fundamentals-wsd", title: "Workflow Automation Fundamentals" },
      { type: "topic", id: "flow-designer-basics-wsd", title: "Flow Designer Basics" },
      { type: "topic", id: "workplace-request-assignment-automation", title: "Workplace Request Assignment" },
      { type: "topic", id: "approval-automation-wsd", title: "Approval Automation" },
      { type: "topic", id: "work-order-task-generation", title: "Work Order Task Generation" },
      { type: "topic", id: "email-notifications-and-escalations-wsd", title: "Email Notifications and Escalations" },
      { type: "topic", id: "subflows-and-reusable-actions-wsd", title: "Subflows and Reusable Actions" },
      { type: "topic", id: "workflow-troubleshooting-wsd", title: "Workflow Troubleshooting" }
    ]
  },
  {
    id: "workplace-assets-and-resources",
    title: "Module 9: Workplace Assets and Resources",
    level: "Intermediate",
    description: "Furniture, AV gear, equipment tracking, resource allocation, and availability.",
    keyTakeaway: "Coordinate workplace furniture, movable tech equipment, and resource availability.",
    color: "from-orange-600 to-orange-900",
    icon: "Box",
    items: [
      { type: "topic", id: "workplace-resource-management", title: "Workplace Resource Management" },
      { type: "topic", id: "furniture-and-equipment-tracking", title: "Furniture and Equipment Tracking" },
      { type: "topic", id: "asset-allocation-and-reassignment", title: "Asset Allocation and Reassignment" },
      { type: "topic", id: "workplace-resource-requests", title: "Workplace Resource Requests" },
      { type: "topic", id: "resource-availability-wsd", title: "Resource Availability" },
      { type: "topic", id: "asset-and-location-relationships", title: "Asset and Location Relationships" },
      { type: "topic", id: "resource-utilization-reporting", title: "Resource Utilization Reporting" }
    ]
  },
  {
    id: "wsd-reporting-and-analytics",
    title: "Module 10: WSD Reporting and Analytics",
    level: "Intermediate",
    description: "Service volumes, fulfillment time, SLA metrics, space utilization, and dashboards.",
    keyTakeaway: "Build operational and executive dashboards tracking occupancy, requests, and SLAs.",
    color: "from-emerald-600 to-emerald-900",
    icon: "BarChart2",
    items: [
      { type: "topic", id: "workplace-service-reports", title: "Workplace Service Reports" },
      { type: "topic", id: "request-volumes-and-backlogs-wsd", title: "Request Volumes and Backlogs" },
      { type: "topic", id: "fulfillment-time-and-sla-concepts", title: "Fulfillment Time and SLA Concepts" },
      { type: "topic", id: "facilities-maintenance-metrics", title: "Facilities Maintenance Metrics" },
      { type: "topic", id: "space-utilization-metrics", title: "Space Utilization Metrics" },
      { type: "topic", id: "workplace-performance-dashboards", title: "Workplace Performance Dashboards" },
      { type: "topic", id: "reporting-and-continuous-improvement-wsd", title: "Reporting and Continuous Improvement" }
    ]
  },
  {
    id: "wsd-integrations-and-advanced-configuration",
    title: "Module 11: WSD Integrations and Advanced Configuration",
    level: "Advanced",
    description: "REST APIs, data imports, location sync, IntegrationHub, and security.",
    keyTakeaway: "Integrate badge systems, CAD floorplans, IoT sensors, and calendar tools securely.",
    color: "from-rose-600 to-rose-900",
    icon: "Link",
    items: [
      { type: "topic", id: "integration-fundamentals-wsd", title: "Integration Fundamentals" },
      { type: "topic", id: "rest-api-concepts-wsd", title: "REST API Concepts" },
      { type: "topic", id: "workplace-data-imports", title: "Workplace Data Imports" },
      { type: "topic", id: "location-and-resource-data-synchronization", title: "Location and Resource Data Synchronization" },
      { type: "topic", id: "flow-designer-and-integrationhub-wsd", title: "Flow Designer and IntegrationHub" },
      { type: "topic", id: "access-controls-and-data-security-wsd", title: "Access Controls and Data Security" },
      { type: "topic", id: "integration-monitoring-and-troubleshooting-wsd", title: "Integration Monitoring and Troubleshooting" }
    ]
  },
  {
    id: "real-world-wsd-projects",
    title: "Module 12: Real-World WSD Projects",
    level: "Advanced",
    description: "Hands-on projects covering facilities, maintenance, moves, desk allocations, and dashboards.",
    keyTakeaway: "Deliver portfolio-ready enterprise Workplace Service Delivery solutions.",
    color: "from-green-600 to-green-900",
    icon: "CheckCircle",
    items: [
      { type: "project", id: "workplace-facilities-request-solution", title: "Project 1: Workplace Facilities Request Solution" },
      { type: "project", id: "office-maintenance-request-workflow", title: "Project 2: Office Maintenance Request Workflow" },
      { type: "project", id: "employee-desk-allocation-process", title: "Project 3: Employee Desk Allocation Process" },
      { type: "project", id: "employee-relocation-workflow", title: "Project 4: Employee Relocation Workflow" },
      { type: "project", id: "workplace-equipment-request-automation", title: "Project 5: Workplace Equipment Request Automation" },
      { type: "project", id: "workplace-service-dashboard-project", title: "Project 6: Workplace Service Dashboard" },
      { type: "project", id: "end-to-end-workplace-service-solution", title: "Project 7: End-to-End Workplace Service Solution" }
    ]
  }
];

export const tracks: Track[] = [
  {
    id: "csa-certification-track",
    slug: "csa-certification",
    title: "ServiceNow Fundamentals",
    modules: csaCertificationModules
  },
  {
    id: "cad-certification-track",
    slug: "cad-certification",
    title: "ServiceNow Development",
    modules: cadCertificationModules
  },
  {
    id: "itsm-track",
    slug: "itsm",
    title: "IT Service Management (ITSM)",
    modules: itsmModules
  },
  {
    id: "itom-track",
    slug: "itom",
    title: "IT Operations Management",
    modules: itomModules
  },
  {
    id: "hrsd-track",
    slug: "hrsd",
    title: "Human Resources Service Delivery (HRSD)",
    modules: hrsdModules
  },
  {
    id: "wsd-track",
    slug: "workplace-service-delivery",
    title: "Workplace Service Delivery (WSD)",
    modules: wsdModules
  },
  {
    id: "javascript-track",
    slug: "javascript",
    title: "Javascript for ServiceNow",
    modules: javascriptModules
  },
  {
    id: "ai-track",
    slug: "servicenow-ai",
    title: "ServiceNow AI",
    modules: aiModules
  },
  {
    id: "sdk-track",
    slug: "sdk",
    title: "ServiceNow SDK Developer",
    modules: sdkModules
  },
  {
    id: "cs-fundamentals-track",
    slug: "cs-fundamentals",
    title: "CS Fundamentals",
    modules: csFundamentalsModules
  }
];

export const sharedModules = csaModules;
