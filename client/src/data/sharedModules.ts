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

const itomModules: Module[] = [
  {
    id: "itom-fundamentals",
    title: "Module 1: ITOM Fundamentals",
    level: "Beginner",
    description: "Introduction and architecture of ServiceNow IT Operations Management.",
    keyTakeaway: "Understand ITOM architecture, capabilities, and distinction from ITSM.",
    color: "from-cyan-600 to-cyan-900",
    icon: "Layers",
    items: [
      { type: "topic", id: "what-is-itom", title: "What is ITOM?" },
      { type: "topic", id: "itsm-vs-itom", title: "ITSM vs ITOM" },
      { type: "topic", id: "itom-applications-and-capabilities", title: "ITOM Applications and Capabilities" },
      { type: "topic", id: "it-infrastructure-fundamentals", title: "IT Infrastructure Fundamentals" },
      { type: "topic", id: "itom-architecture-in-servicenow", title: "ITOM Architecture in ServiceNow" },
      { type: "topic", id: "itom-licensing-and-product-overview", title: "ITOM Licensing and Product Overview" }
    ]
  },
  {
    id: "cmdb-and-csdm",
    title: "Module 2: CMDB and CSDM",
    level: "Beginner",
    description: "Configuration data foundation, IRE, CI classes, and Common Service Data Model.",
    keyTakeaway: "Master CI classes, relationships, IRE rules, and CSDM service frameworks.",
    color: "from-blue-600 to-blue-900",
    icon: "Database",
    items: [
      { type: "topic", id: "cmdb-fundamentals", title: "CMDB Fundamentals" },
      { type: "topic", id: "cis-and-ci-classes", title: "Configuration Items (CIs) and CI Classes" },
      { type: "topic", id: "ci-relationships-and-dependency-maps", title: "CI Relationships and Dependency Maps" },
      { type: "topic", id: "cmdb-identification-and-reconciliation", title: "CMDB Identification and Reconciliation" },
      { type: "topic", id: "cmdb-health-and-data-quality", title: "CMDB Health and Data Quality" },
      { type: "topic", id: "csdm-fundamentals", title: "Common Service Data Model (CSDM)" },
      { type: "topic", id: "business-applications-and-technical-services", title: "Business Applications and Technical Services" }
    ]
  },
  {
    id: "itom-discovery",
    title: "Module 3: Discovery",
    level: "Intermediate",
    description: "Automated infrastructure discovery, MID Server, credentials, and schedules.",
    keyTakeaway: "Install and configure MID Servers, schedules, probes, sensors, and discovery patterns.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Server",
    items: [
      { type: "topic", id: "intro-to-discovery", title: "Introduction to Discovery" },
      { type: "topic", id: "discovery-architecture-and-workflow", title: "Discovery Architecture and Workflow" },
      { type: "topic", id: "mid-server-fundamentals", title: "MID Server Fundamentals" },
      { type: "topic", id: "installing-and-configuring-a-mid-server", title: "Installing and Configuring a MID Server" },
      { type: "topic", id: "credentials-and-credential-management", title: "Credentials and Credential Management" },
      { type: "topic", id: "discovery-schedules-and-ranges", title: "Discovery Schedules and Ranges" },
      { type: "topic", id: "probes-sensors-and-patterns", title: "Probes, Sensors and Patterns" },
      { type: "topic", id: "horizontal-discovery", title: "Horizontal Discovery" },
      { type: "topic", id: "discovery-troubleshooting", title: "Discovery Troubleshooting" }
    ]
  },
  {
    id: "service-mapping",
    title: "Module 4: Service Mapping",
    level: "Intermediate",
    description: "Application dependencies, entry points, and top-down service maps.",
    keyTakeaway: "Map business applications to underpinning infrastructure using traffic-based and pattern mapping.",
    color: "from-teal-600 to-teal-900",
    icon: "Workflow",
    items: [
      { type: "topic", id: "intro-to-service-mapping", title: "Introduction to Service Mapping" },
      { type: "topic", id: "business-services-and-application-services", title: "Business Services and Application Services" },
      { type: "topic", id: "service-mapping-architecture", title: "Service Mapping Architecture" },
      { type: "topic", id: "entry-points-and-traffic-based-discovery", title: "Entry Points and Traffic-Based Discovery" },
      { type: "topic", id: "mapping-application-dependencies", title: "Mapping Application Dependencies" },
      { type: "topic", id: "service-mapping-patterns", title: "Service Mapping Patterns" },
      { type: "topic", id: "service-maps-and-dependency-visualization", title: "Service Maps and Dependency Visualization" },
      { type: "topic", id: "troubleshooting-incomplete-service-maps", title: "Troubleshooting Incomplete Service Maps" }
    ]
  },
  {
    id: "event-management-and-aiops",
    title: "Module 5: Event Management and AIOps",
    level: "Advanced",
    description: "Events, alerts, noise reduction, alert correlation, and AIOps operational intelligence.",
    keyTakeaway: "Consolidate monitoring tools, deduplicate alert noise, and automate incident generation.",
    color: "from-purple-600 to-purple-900",
    icon: "Activity",
    items: [
      { type: "topic", id: "event-management-fundamentals", title: "Event Management Fundamentals" },
      { type: "topic", id: "events-vs-alerts-vs-incidents", title: "Events vs Alerts vs Incidents" },
      { type: "topic", id: "event-collection-and-integrations", title: "Event Collection and Integrations" },
      { type: "topic", id: "event-rules-and-alert-generation", title: "Event Rules and Alert Generation" },
      { type: "topic", id: "alert-grouping-and-correlation", title: "Alert Grouping and Correlation" },
      { type: "topic", id: "noise-reduction-and-deduplication", title: "Noise Reduction and Deduplication" },
      { type: "topic", id: "alert-to-incident-automation", title: "Alert-to-Incident Automation" },
      { type: "topic", id: "aiops-and-operational-intelligence", title: "AIOps and Operational Intelligence" },
      { type: "topic", id: "root-cause-analysis-concepts", title: "Root Cause Analysis Concepts" }
    ]
  },
  {
    id: "cloud-discovery-and-operations",
    title: "Module 6: Cloud Discovery and Operations",
    level: "Advanced",
    description: "Multi-cloud discovery, AWS, Azure, cloud resources, and monitoring integrations.",
    keyTakeaway: "Discover public cloud services, manage cloud resources, and map hybrid dependencies.",
    color: "from-sky-600 to-sky-900",
    icon: "Cloud",
    items: [
      { type: "topic", id: "cloud-operations-fundamentals", title: "Cloud Operations Fundamentals" },
      { type: "topic", id: "public-private-and-hybrid-cloud", title: "Public, Private and Hybrid Cloud" },
      { type: "topic", id: "aws-discovery-concepts", title: "AWS Discovery Concepts" },
      { type: "topic", id: "microsoft-azure-discovery-concepts", title: "Microsoft Azure Discovery Concepts" },
      { type: "topic", id: "cloud-resource-identification", title: "Cloud Resource Identification" },
      { type: "topic", id: "cloud-service-relationships-in-cmdb", title: "Cloud Service Relationships in CMDB" },
      { type: "topic", id: "cloud-monitoring-integrations", title: "Cloud Monitoring Integrations" },
      { type: "topic", id: "cloud-discovery-troubleshooting", title: "Cloud Discovery Troubleshooting" }
    ]
  },
  {
    id: "health-and-performance-monitoring",
    title: "Module 7: Health and Performance Monitoring",
    level: "Intermediate",
    description: "Metrics, events, logs, performance thresholds, and operational dashboards.",
    keyTakeaway: "Monitor infrastructure health metrics, define alert thresholds, and visualize service availability.",
    color: "from-amber-600 to-amber-900",
    icon: "BarChart2",
    items: [
      { type: "topic", id: "infrastructure-monitoring-concepts", title: "Infrastructure Monitoring Concepts" },
      { type: "topic", id: "metrics-events-and-logs", title: "Metrics, Events and Logs" },
      { type: "topic", id: "service-health-indicators", title: "Service Health Indicators" },
      { type: "topic", id: "performance-thresholds-and-alerts", title: "Performance Thresholds and Alerts" },
      { type: "topic", id: "infrastructure-health-dashboards", title: "Infrastructure Health Dashboards" },
      { type: "topic", id: "monitoring-integrations", title: "Monitoring Integrations" },
      { type: "topic", id: "availability-and-service-impact", title: "Availability and Service Impact" }
    ]
  },
  {
    id: "servicenow-automation-and-orchestration",
    title: "Module 8: ServiceNow Automation and Orchestration",
    level: "Advanced",
    description: "Flow Designer, IntegrationHub, MID Server scripts, and automated remediation.",
    keyTakeaway: "Automate remediation using Flow Designer, SSH/PowerShell actions, and approval gates.",
    color: "from-violet-600 to-violet-900",
    icon: "Zap",
    items: [
      { type: "topic", id: "automation-and-orchestration-fundamentals", title: "Automation and Orchestration Fundamentals" },
      { type: "topic", id: "flow-designer-for-it-operations", title: "Flow Designer for IT Operations" },
      { type: "topic", id: "integrationhub-fundamentals", title: "IntegrationHub Fundamentals" },
      { type: "topic", id: "mid-server-based-execution", title: "MID Server-Based Execution" },
      { type: "topic", id: "powershell-and-ssh-automation-concepts", title: "PowerShell and SSH Automation Concepts" },
      { type: "topic", id: "infrastructure-remediation-workflows", title: "Infrastructure Remediation Workflows" },
      { type: "topic", id: "approval-controlled-automation", title: "Approval-Controlled Automation" },
      { type: "topic", id: "error-handling-and-execution-troubleshooting", title: "Error Handling and Execution Troubleshooting" }
    ]
  },
  {
    id: "service-health-and-impact-analysis",
    title: "Module 9: Service Health and Impact Analysis",
    level: "Intermediate",
    description: "Business impact, dependencies, service health calculation, and outage investigation.",
    keyTakeaway: "Evaluate real-time infrastructure blast radius and business outage impact.",
    color: "from-rose-600 to-rose-900",
    icon: "AlertTriangle",
    items: [
      { type: "topic", id: "service-health-fundamentals", title: "Service Health Fundamentals" },
      { type: "topic", id: "infrastructure-to-service-relationships", title: "Infrastructure-to-Service Relationships" },
      { type: "topic", id: "business-service-impact-analysis", title: "Business Service Impact Analysis" },
      { type: "topic", id: "dependency-based-impact-assessment", title: "Dependency-Based Impact Assessment" },
      { type: "topic", id: "service-outage-investigation", title: "Service Outage Investigation" },
      { type: "topic", id: "operational-dashboards-and-reporting", title: "Operational Dashboards and Reporting" }
    ]
  },
  {
    id: "itom-troubleshooting",
    title: "Module 10: ITOM Troubleshooting",
    level: "Advanced",
    description: "Diagnosing MID Servers, discovery schedules, credentials, IRE, and service maps.",
    keyTakeaway: "Resolve real-world errors in credentials, ECC queues, IRE duplicate rules, and event rules.",
    color: "from-red-600 to-red-900",
    icon: "Wrench",
    items: [
      { type: "topic", id: "mid-server-offline-and-connection-failures", title: "MID Server Offline and Connection Failures" },
      { type: "topic", id: "discovery-schedules-failing", title: "Discovery Schedules Failing" },
      { type: "topic", id: "invalid-credentials-and-authentication-errors", title: "Invalid Credentials and Authentication Errors" },
      { type: "topic", id: "duplicate-or-unidentified-cis", title: "Duplicate or Unidentified CIs" },
      { type: "topic", id: "missing-ci-relationships", title: "Missing CI Relationships" },
      { type: "topic", id: "service-mapping-failures", title: "Service Mapping Failures" },
      { type: "topic", id: "events-not-generating-alerts", title: "Events Not Generating Alerts" },
      { type: "topic", id: "alert-correlation-and-noise-issues", title: "Alert Correlation and Noise Issues" },
      { type: "topic", id: "logs-diagnostics-and-troubleshooting-methodology", title: "Logs, Diagnostics and Troubleshooting Methodology" }
    ]
  },
  {
    id: "real-world-itom-projects",
    title: "Module 11: Real-World ITOM Projects",
    level: "Advanced",
    description: "Hands-on implementation projects across discovery, CMDB, service maps, and alert remediation.",
    keyTakeaway: "Build portfolio-ready ITOM lab configurations, service maps, and automated alert remediation.",
    color: "from-emerald-600 to-emerald-900",
    icon: "CheckCircle",
    items: [
      { type: "project", id: "configure-a-mid-server-in-a-lab-environment", title: "Project 1: Configure a MID Server in a Lab Environment" },
      { type: "project", id: "discover-infrastructure-devices", title: "Project 2: Discover Infrastructure Devices" },
      { type: "project", id: "populate-and-validate-cmdb-records", title: "Project 3: Populate and Validate CMDB Records" },
      { type: "project", id: "map-an-application-and-its-dependencies", title: "Project 4: Map an Application and Its Dependencies" },
      { type: "project", id: "configure-event-to-alert-processing", title: "Project 5: Configure Event-to-Alert Processing" },
      { type: "project", id: "automate-incident-creation-from-alerts", title: "Project 6: Automate Incident Creation from Alerts" },
      { type: "project", id: "build-an-operational-health-dashboard", title: "Project 7: Build an Operational Health Dashboard" },
      { type: "project", id: "troubleshoot-a-simulated-infrastructure-outage", title: "Project 8: Troubleshoot a Simulated Infrastructure Outage" }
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
    id: "js-getting-started",
    title: "Getting Started & Syntax",
    level: "Beginner",
    description: "Learn the basics of JavaScript syntax, variables, operators, and debugging.",
    keyTakeaway: "Write and debug basic scripts in the Now Platform.",
    color: "from-yellow-500 to-yellow-700",
    icon: "Rocket",
    items: [
      { type: "topic", id: "lesson-1-getting-started", title: "Getting Started" },
      { type: "topic", id: "lesson-2-statements-and-syntax", title: "Statements and Syntax" },
      { type: "topic", id: "lesson-3-variables", title: "Variables" },
      { type: "topic", id: "lesson-4-arithmetic", title: "Simple Arithmetic Operators" },
      { type: "topic", id: "lesson-5-error-messages", title: "Common Error Messages" },
      { type: "project", id: "lab-2", title: "Arithmetic" },
      { type: "topic", id: "lesson-9-commenting", title: "Commenting" }
    ]
  },
  {
    id: "js-data-types",
    title: "Data Types & Strings",
    level: "Beginner",
    description: "Understand strings, special characters, data type conversions, and string methods.",
    keyTakeaway: "Manipulate strings and handle data type conversions.",
    color: "from-yellow-600 to-yellow-800",
    icon: "FileText",
    items: [
      { type: "topic", id: "lesson-6-strings", title: "Strings" },
      { type: "topic", id: "lesson-7-special-characters", title: "Special Characters" },
      { type: "topic", id: "lesson-8-data-type-conversions", title: "Data Type Conversions" },
      { type: "project", id: "lab-3", title: "Strings" },
      { type: "topic", id: "lesson-31-more-string-methods", title: "More String Methods" }
    ]
  },
  {
    id: "js-logic",
    title: "Logic & Flow Control",
    level: "Intermediate",
    description: "Control script flow using conditions and loops.",
    keyTakeaway: "Use if/else, switch, and loops to build logic.",
    color: "from-yellow-500 to-yellow-700",
    icon: "Workflow",
    items: [
      { type: "topic", id: "lesson-10-comparisons", title: "Comparisons" },
      { type: "topic", id: "lesson-11-if-statements", title: "The If Statement and Boolean Logic" },
      { type: "topic", id: "lesson-12-ternary", title: "The Ternary Operator" },
      { type: "topic", id: "lesson-13-switch", title: "The Switch Statement" },
      { type: "topic", id: "lesson-14-truthy-falsy", title: "Truthy/Falsy" },
      { type: "project", id: "lab-4", title: "Translation" },
      { type: "topic", id: "lesson-15-while-loop", title: "The While Loop" },
      { type: "topic", id: "lesson-16-for-loop", title: "The For Loop" },
      { type: "topic", id: "lesson-17-do-while", title: "The Do-While Loop" },
      { type: "topic", id: "lesson-18-nested-loops", title: "Nested Loops" },
      { type: "project", id: "lab-5", title: "Nested Loops" }
    ]
  },
  {
    id: "js-functions",
    title: "Functions & Scope",
    level: "Intermediate",
    description: "Write reusable functions, understand scope, and handle errors.",
    keyTakeaway: "Build modular code and catch runtime errors.",
    color: "from-yellow-600 to-yellow-800",
    icon: "Code",
    items: [
      { type: "topic", id: "lesson-19-functions", title: "Functions" },
      { type: "topic", id: "lesson-20-try-catch", title: "Try/Catch/Finally Statements" },
      { type: "topic", id: "lesson-32-recursion", title: "Recursion" }
    ]
  },
  {
    id: "js-arrays-objects",
    title: "Arrays & Objects",
    level: "Advanced",
    description: "Manage collections of data using arrays and objects.",
    keyTakeaway: "Utilize arrays, objects, and JSON in ServiceNow.",
    color: "from-yellow-500 to-yellow-700",
    icon: "Box",
    items: [
      { type: "topic", id: "lesson-21-simple-db-query", title: "Simple Database Query" },
      { type: "topic", id: "lesson-22-intro-arrays", title: "Introduction to Arrays" },
      { type: "topic", id: "lesson-23-array-foreach", title: "Array forEach" },
      { type: "topic", id: "lesson-24-common-array-methods", title: "Common Array Methods" },
      { type: "topic", id: "lesson-25-servicenow-arrayutil", title: "ServiceNow ArrayUtil" },
      { type: "project", id: "lab-6", title: "Arrays" },
      { type: "topic", id: "lesson-26-intro-objects", title: "Introduction to Objects" },
      { type: "topic", id: "lesson-27-checking-properties", title: "Checking if an Object has a Property" },
      { type: "topic", id: "lesson-28-finding-properties", title: "Finding All Properties in an Object" },
      { type: "topic", id: "lesson-29-arrays-of-objects", title: "Arrays of Objects" },
      { type: "topic", id: "lesson-30-json-stringify-parse", title: "JSON Stringify and Parse" },
      { type: "project", id: "lab-7", title: "JSON" }
    ]
  },
  {
    id: "js-advanced",
    title: "Advanced Concepts",
    level: "Expert",
    description: "Build custom classes and scripted REST APIs.",
    keyTakeaway: "Architect scalable code using OOP and APIs.",
    color: "from-yellow-600 to-yellow-800",
    icon: "Cloud",
    items: [
      { type: "topic", id: "lesson-33-classes", title: "Classes" },
      { type: "topic", id: "lesson-34-passing-objects", title: "Passing objects to functions" },
      { type: "topic", id: "lesson-35-class-inheritance", title: "Class Inheritance" },
      { type: "topic", id: "lesson-36-scripted-rest-apis", title: "Scripted REST APIs" },
      { type: "project", id: "lab-8", title: "REST APIs" }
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
      { type: "project", id: "lab-intro-setup", title: "Lab: Real-World Scenarios", description: "Practice setting up your workspace, impersonating users, and managing list limits." }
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
      { type: "project", id: "lab-forms-lists", title: "Lab: Real-World Scenarios", description: "Practice customizing list views, adding form sections, and configuring formatters." }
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
      { type: "project", id: "lab-database-architecture", title: "Lab: Real-World Scenarios", description: "Practice creating custom tables, adding fields, and extending the Task table." }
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
      { type: "project", id: "lab-admin-policies", title: "Lab: Real-World Scenarios", description: "Practice managing groups and roles, and configuring UI and Data policies." }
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
      { type: "project", id: "lab-task-mgmt", title: "Lab: Real-World Scenarios", description: "Practice configuring assignment rules, related lists, and SLAs." }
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
      { type: "project", id: "lab-service-catalog-automation", title: "Lab: Real-World Scenarios", description: "Practice building catalog items, variables, and automated flows." }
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
      { type: "project", id: "lab-communications-security", title: "Lab: Real-World Scenarios", description: "Practice configuring email notifications and ACL security rules." }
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
      { type: "project", id: "lab-data-analytics", title: "Lab: Real-World Scenarios", description: "Practice creating update sets, importing data, and building dashboards." }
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


const itsmModules: Module[] = [
  {
    id: "itsm-fundamentals",
    title: "Module 1: ITSM Fundamentals",
    level: "Beginner",
    description: "Introduction and core concepts of IT Service Management.",
    keyTakeaway: "Understand ITIL, service delivery, and ServiceNow ITSM overview.",
    color: "from-blue-600 to-blue-900",
    icon: "BookOpen",
    items: [
      { type: "topic", id: "intro-to-itsm", title: "Introduction to ITSM" },
      { type: "topic", id: "what-is-itil", title: "What is ITIL?" },
      { type: "topic", id: "itil-4-guiding-principles", title: "ITIL 4 Guiding Principles" },
      { type: "topic", id: "it-services-and-service-delivery", title: "IT Services and Service Delivery" },
      { type: "topic", id: "servicenow-itsm-overview", title: "ServiceNow ITSM Overview" },
      { type: "topic", id: "itsm-roles-and-responsibilities", title: "ITSM Roles and Responsibilities" }
    ]
  },
  {
    id: "incident-management",
    title: "Module 2: Incident Management",
    level: "Beginner",
    description: "Incident lifecycle, resolution, SLAs, and major incidents.",
    keyTakeaway: "Master incident prioritization, assignment, and escalation workflows.",
    color: "from-red-600 to-red-900",
    icon: "AlertCircle",
    items: [
      { type: "topic", id: "intro-to-incident-management", title: "Introduction to Incident Management" },
      { type: "topic", id: "incident-lifecycle-and-states", title: "Incident Lifecycle and States" },
      { type: "topic", id: "impact-urgency-and-priority", title: "Impact, Urgency and Priority" },
      { type: "topic", id: "incident-assignment-and-escalation", title: "Incident Assignment and Escalation" },
      { type: "topic", id: "major-incident-management", title: "Major Incident Management" },
      { type: "topic", id: "incident-slas", title: "Incident SLAs" },
      { type: "topic", id: "incident-resolution-and-closure", title: "Incident Resolution and Closure" },
      { type: "topic", id: "real-world-incident-scenarios", title: "Real-World Incident Scenarios" }
    ]
  },
  {
    id: "problem-management",
    title: "Module 3: Problem Management",
    level: "Intermediate",
    description: "Root cause analysis, known errors, and incident prevention.",
    keyTakeaway: "Prevent recurring issues and manage known errors effectively.",
    color: "from-amber-600 to-amber-900",
    icon: "Search",
    items: [
      { type: "topic", id: "intro-to-problem-management", title: "Introduction to Problem Management" },
      { type: "topic", id: "incident-vs-problem", title: "Incident vs. Problem" },
      { type: "topic", id: "problem-lifecycle", title: "Problem Lifecycle" },
      { type: "topic", id: "root-cause-analysis-rca", title: "Root Cause Analysis (RCA)" },
      { type: "topic", id: "known-errors-and-workarounds", title: "Known Errors and Workarounds" },
      { type: "topic", id: "problem-tasks-and-investigation", title: "Problem Tasks and Investigation" },
      { type: "topic", id: "linking-incidents-to-problems", title: "Linking Incidents to Problems" }
    ]
  },
  {
    id: "change-management",
    title: "Module 4: Change Management",
    level: "Intermediate",
    description: "Managing IT changes safely with standard, normal, and emergency models.",
    keyTakeaway: "Evaluate risk, coordinate CAB approvals, and ensure zero change conflict.",
    color: "from-teal-600 to-teal-900",
    icon: "GitPullRequest",
    items: [
      { type: "topic", id: "intro-to-change-management", title: "Introduction to Change Management" },
      { type: "topic", id: "standard-normal-and-emergency-changes", title: "Standard, Normal and Emergency Changes" },
      { type: "topic", id: "change-request-lifecycle", title: "Change Request Lifecycle" },
      { type: "topic", id: "risk-and-impact-assessment", title: "Risk and Impact Assessment" },
      { type: "topic", id: "change-approvals-and-cab", title: "Change Approvals and CAB" },
      { type: "topic", id: "implementation-and-backout-plans", title: "Implementation and Backout Plans" },
      { type: "topic", id: "change-scheduling-and-conflicts", title: "Change Scheduling and Conflicts" },
      { type: "topic", id: "change-testing-and-closure", title: "Change Testing and Closure" }
    ]
  },
  {
    id: "request-fulfillment",
    title: "Module 5: Request Fulfillment",
    level: "Beginner",
    description: "Employee requests, service catalogs, RITMs, and order guides.",
    keyTakeaway: "Configure catalog items, approvals, and multi-tier fulfillment tasks.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Layers",
    items: [
      { type: "topic", id: "intro-to-request-management", title: "Introduction to Request Management" },
      { type: "topic", id: "service-catalog-overview", title: "Service Catalog Overview" },
      { type: "topic", id: "catalog-items-and-record-producers", title: "Catalog Items and Record Producers" },
      { type: "topic", id: "request-ritm-and-catalog-tasks", title: "Request, RITM and Catalog Tasks" },
      { type: "topic", id: "approval-workflows", title: "Approval Workflows" },
      { type: "topic", id: "request-fulfillment-lifecycle", title: "Request Fulfillment Lifecycle" },
      { type: "topic", id: "order-guides-and-catalog-variables", title: "Order Guides and Catalog Variables" },
      { type: "topic", id: "real-world-catalog-scenarios", title: "Real-World Catalog Scenarios" }
    ]
  },
  {
    id: "knowledge-management",
    title: "Module 6: Knowledge Management",
    level: "Beginner",
    description: "Knowledge bases, article lifecycles, and self-service empowerment.",
    keyTakeaway: "Author, review, version, and publish searchable self-service articles.",
    color: "from-purple-600 to-purple-900",
    icon: "FileText",
    items: [
      { type: "topic", id: "intro-to-knowledge-management", title: "Introduction to Knowledge Management" },
      { type: "topic", id: "knowledge-bases-and-categories", title: "Knowledge Bases and Categories" },
      { type: "topic", id: "creating-knowledge-articles", title: "Creating Knowledge Articles" },
      { type: "topic", id: "article-approval-and-publishing", title: "Article Approval and Publishing" },
      { type: "topic", id: "article-versioning-and-retirement", title: "Article Versioning and Retirement" },
      { type: "topic", id: "knowledge-search-and-feedback", title: "Knowledge Search and Feedback" }
    ]
  },
  {
    id: "cmdb-fundamentals",
    title: "Module 7: CMDB Fundamentals",
    level: "Intermediate",
    description: "Configuration items, classes, relationships, and service mapping.",
    keyTakeaway: "Understand CI hierarchy, dependencies, and CMDB health metrics.",
    color: "from-cyan-600 to-cyan-900",
    icon: "Database",
    items: [
      { type: "topic", id: "intro-to-cmdb", title: "Introduction to CMDB" },
      { type: "topic", id: "configuration-items-cis", title: "Configuration Items (CIs)" },
      { type: "topic", id: "ci-classes-and-relationships", title: "CI Classes and Relationships" },
      { type: "topic", id: "cmdb-data-management", title: "CMDB Data Management" },
      { type: "topic", id: "configuration-management-basics", title: "Configuration Management Basics" },
      { type: "topic", id: "service-mapping-and-impact-analysis", title: "Service Mapping and Impact Analysis" },
      { type: "topic", id: "cmdb-health-fundamentals", title: "CMDB Health Fundamentals" }
    ]
  },
  {
    id: "service-level-management",
    title: "Module 8: Service Level Management",
    level: "Intermediate",
    description: "SLAs, OLAs, UCs, breach calculations, schedules, and reporting.",
    keyTakeaway: "Configure SLA definitions, pause/reset conditions, and escalations.",
    color: "from-rose-600 to-rose-900",
    icon: "Clock",
    items: [
      { type: "topic", id: "intro-to-slas-olas-and-ucs", title: "Introduction to SLAs, OLAs and UCs" },
      { type: "topic", id: "sla-definitions-and-conditions", title: "SLA Definitions and Conditions" },
      { type: "topic", id: "sla-start-pause-stop-and-reset", title: "SLA Start, Pause, Stop and Reset" },
      { type: "topic", id: "sla-schedules-and-business-hours", title: "SLA Schedules and Business Hours" },
      { type: "topic", id: "sla-breaches-and-notifications", title: "SLA Breaches and Notifications" },
      { type: "topic", id: "sla-timers-and-task-sla-records", title: "SLA Timers and Task SLA Records" },
      { type: "topic", id: "sla-reporting-and-troubleshooting", title: "SLA Reporting and Troubleshooting" }
    ]
  },
  {
    id: "reporting-and-dashboards",
    title: "Module 9: Reporting and Dashboards",
    level: "Intermediate",
    description: "Operational reports, interactive filters, dashboards, and Performance Analytics.",
    keyTakeaway: "Build real-time ITSM KPI dashboards and executive reports.",
    color: "from-emerald-600 to-emerald-900",
    icon: "BarChart2",
    items: [
      { type: "topic", id: "reports-and-report-types", title: "Reports and Report Types" },
      { type: "topic", id: "filters-conditions-and-grouping", title: "Filters, Conditions and Grouping" },
      { type: "topic", id: "interactive-filters", title: "Interactive Filters" },
      { type: "topic", id: "dashboards-and-widgets", title: "Dashboards and Widgets" },
      { type: "topic", id: "performance-analytics-overview", title: "Performance Analytics Overview" },
      { type: "topic", id: "itsm-kpis-and-operational-reports", title: "ITSM KPIs and Operational Reports" }
    ]
  },
  {
    id: "itsm-automation",
    title: "Module 10: ITSM Automation",
    level: "Advanced",
    description: "Assignment rules, notifications, Flow Designer, and automation logic.",
    keyTakeaway: "Automate incident triage, approvals, notifications, and task assignments.",
    color: "from-violet-600 to-violet-900",
    icon: "Zap",
    items: [
      { type: "topic", id: "assignment-rules", title: "Assignment Rules" },
      { type: "topic", id: "notifications-and-email-alerts", title: "Notifications and Email Alerts" },
      { type: "topic", id: "flow-designer-fundamentals", title: "Flow Designer Fundamentals" },
      { type: "topic", id: "automated-incident-assignment", title: "Automated Incident Assignment" },
      { type: "topic", id: "approval-automation", title: "Approval Automation" },
      { type: "topic", id: "sla-escalation-automation", title: "SLA Escalation Automation" },
      { type: "topic", id: "business-rules-for-itsm", title: "Business Rules for ITSM" },
      { type: "topic", id: "client-scripts-for-itsm-forms", title: "Client Scripts for ITSM Forms" }
    ]
  },
  {
    id: "asset-management",
    title: "Module 11: Asset Management",
    level: "Intermediate",
    description: "IT hardware, software asset management, asset lifecycle, and CMDB linkage.",
    keyTakeaway: "Track procurement, active lifecycle, disposal, and Asset vs CI mapping.",
    color: "from-orange-600 to-orange-900",
    icon: "Cpu",
    items: [
      { type: "topic", id: "intro-to-it-asset-management", title: "Introduction to IT Asset Management" },
      { type: "topic", id: "hardware-asset-lifecycle", title: "Hardware Asset Lifecycle" },
      { type: "topic", id: "software-asset-management-basics", title: "Software Asset Management Basics" },
      { type: "topic", id: "asset-vs-configuration-item", title: "Asset vs. Configuration Item" },
      { type: "topic", id: "asset-procurement-and-disposal", title: "Asset Procurement and Disposal" },
      { type: "topic", id: "asset-cmdb-relationships", title: "Asset-CMDB Relationships" }
    ]
  },
  {
    id: "real-time-itsm-projects",
    title: "Module 12: Real-Time ITSM Projects",
    level: "Advanced",
    description: "Hands-on enterprise project readiness and end-to-end implementations.",
    keyTakeaway: "Build enterprise-grade ITSM workflows, approvals, catalogs, and dashboards.",
    color: "from-green-600 to-green-900",
    icon: "CheckCircle",
    items: [
      { type: "project", id: "incident-management-implementation", title: "Incident Management Implementation" },
      { type: "project", id: "automated-assignment-and-escalation", title: "Automated Assignment and Escalation" },
      { type: "project", id: "sla-configuration-project", title: "SLA Configuration Project" },
      { type: "project", id: "problem-and-root-cause-analysis-project", title: "Problem and Root Cause Analysis Project" },
      { type: "project", id: "change-approval-workflow-project", title: "Change Approval Workflow Project" },
      { type: "project", id: "employee-service-catalog-project", title: "Employee Service Catalog Project" },
      { type: "project", id: "knowledge-article-automation", title: "Knowledge Article Automation" },
      { type: "project", id: "itsm-dashboard-project", title: "ITSM Dashboard Project" },
      { type: "project", id: "end-to-end-itsm-implementation", title: "End-to-End ITSM Implementation" }
    ]
  }
];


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
    id: "itsm-track",
    slug: "itsm",
    title: "IT Service Management (ITSM)",
    modules: itsmModules
  },
  {
    id: "csa-certification-track",
    slug: "csa-certification",
    title: "Certified System Administrator (CSA)",
    modules: csaCertificationModules
  },
  {
    id: "javascript-track",
    slug: "javascript",
    title: "Javascript for ServiceNow",
    modules: javascriptModules
  },
  {
    id: "cad-certification-track",
    slug: "cad-certification",
    title: "Certified Application Developer (CAD)",
    modules: cadCertificationModules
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
    id: "itom-track",
    slug: "itom",
    title: "IT Operations Management",
    modules: itomModules
  },
  {
    id: "cs-fundamentals-track",
    slug: "cs-fundamentals",
    title: "CS Fundamentals",
    modules: csFundamentalsModules
  }
];

export const sharedModules = csaModules;
