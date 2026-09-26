const fs = require('fs');
const path = './client/src/data/sharedModules.ts';
let content = fs.readFileSync(path, 'utf8');

const wsdModulesStr = `
const wsdModules: Module[] = [
  {
    id: "wsd-fundamentals",
    title: "Module 1 — WSD Fundamentals",
    level: "Beginner",
    description: "Understand the core of Workplace Service Delivery and how it differs from traditional ITSM.",
    keyTakeaway: "Core concepts, architecture, and personas in WSD.",
    color: "from-blue-600 to-blue-900",
    icon: "Building",
    items: [
      { type: "topic", id: "what-is-wsd", title: "What is Workplace Service Delivery?" },
      { type: "topic", id: "facilities-management", title: "What is Facilities Management?" },
      { type: "topic", id: "wsd-vs-itsm", title: "WSD vs ITSM" },
      { type: "topic", id: "wsd-vs-facilities", title: "WSD vs Facilities Management" },
      { type: "topic", id: "workplace-experience", title: "Workplace Experience & Workplace Management" },
      { type: "topic", id: "wsd-use-cases", title: "WSD use cases" },
      { type: "topic", id: "wsd-architecture", title: "WSD architecture & key applications" },
      { type: "topic", id: "wsd-roles-personas", title: "WSD roles and personas" },
      { type: "topic", id: "core-platform-capabilities", title: "Core platform capabilities WSD relies on" }
    ]
  },
  {
    id: "wsd-core-foundation",
    title: "Module 2 — Workplace Core & Foundation Data",
    level: "Beginner",
    description: "Set up the foundational data structures that power WSD.",
    keyTakeaway: "Location hierarchies and workplace entities.",
    color: "from-slate-600 to-slate-900",
    icon: "Database",
    items: [
      { type: "topic", id: "workplace-core", title: "Workplace Core" },
      { type: "topic", id: "location-hierarchy", title: "Location hierarchy" },
      { type: "topic", id: "neighborhoods", title: "Neighborhoods" },
      { type: "topic", id: "workplace-entities", title: "Workplace entities" },
      { type: "topic", id: "users-departments-cost-centers", title: "Users, departments & cost centers" },
      { type: "topic", id: "workplace-data-model", title: "Workplace data model" },
      { type: "topic", id: "foundational-data-integrations", title: "Foundational data & integrations" }
    ]
  },
  {
    id: "wsd-case-management",
    title: "Module 3 — Workplace Case Management",
    level: "Intermediate",
    description: "Handle and automate workplace requests and issues.",
    keyTakeaway: "Case lifecycle and SLA management.",
    color: "from-amber-600 to-amber-900",
    icon: "Briefcase",
    items: [
      { type: "topic", id: "what-is-workplace-case-management", title: "What is Workplace Case Management?" },
      { type: "topic", id: "workplace-cases", title: "Workplace cases" },
      { type: "topic", id: "case-types-categories", title: "Case types & categories" },
      { type: "topic", id: "case-assignment", title: "Case assignment" },
      { type: "topic", id: "case-lifecycle", title: "Case lifecycle" },
      { type: "topic", id: "tasks-approvals", title: "Tasks & approvals" },
      { type: "topic", id: "slas", title: "SLAs" },
      { type: "topic", id: "case-automation", title: "Case automation" },
      { type: "topic", id: "workplace-case-scenarios", title: "Workplace case scenarios" }
    ]
  },
  {
    id: "wsd-reservation-management",
    title: "Module 4 — Workplace Reservation Management",
    level: "Intermediate",
    description: "Manage bookings for desks, rooms, and equipment.",
    keyTakeaway: "Real-time calendar integration and check-in workflows.",
    color: "from-emerald-600 to-emerald-900",
    icon: "Calendar",
    items: [
      { type: "topic", id: "what-is-reservation-management", title: "What is Reservation Management?" },
      { type: "topic", id: "desks-meeting-rooms", title: "Desks and Meeting rooms" },
      { type: "topic", id: "parking-equipment-services", title: "Parking spaces, Equipment & services" },
      { type: "topic", id: "availability-invitees", title: "Availability & invitee integration" },
      { type: "topic", id: "reservation-lifecycle", title: "Reservation lifecycle" },
      { type: "topic", id: "checkin-checkout", title: "Check-in / check-out" },
      { type: "topic", id: "cancellations-recurring", title: "Cancellations & Recurring reservations" },
      { type: "topic", id: "calendar-integration", title: "Calendar integration" },
      { type: "topic", id: "reservation-scenarios", title: "Reservation scenarios" }
    ]
  },
  {
    id: "wsd-visitor-management",
    title: "Module 5 — Workplace Visitor Management",
    level: "Intermediate",
    description: "Streamline visitor registration, access, and notifications.",
    keyTakeaway: "Persona-based visitor forms and badge integration.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Users",
    items: [
      { type: "topic", id: "what-is-visitor-management", title: "What is Visitor Management?" },
      { type: "topic", id: "visitor-registration", title: "Visitor registration" },
      { type: "topic", id: "hosts-co-hosts", title: "Hosts & co-hosts" },
      { type: "topic", id: "visitor-invitations", title: "Visitor invitations" },
      { type: "topic", id: "arrival-departure", title: "Arrival & departure" },
      { type: "topic", id: "visitor-notifications", title: "Visitor notifications" },
      { type: "topic", id: "access-requirements-badges", title: "Access requirements & Badge printing" },
      { type: "topic", id: "persona-based-forms", title: "Persona-based, requirement-driven forms" },
      { type: "topic", id: "visitor-scenarios", title: "Visitor scenarios" }
    ]
  },
  {
    id: "wsd-indoor-mapping",
    title: "Module 6 — Workplace Indoor & Space Mapping",
    level: "Advanced",
    description: "Configure map-based reservations and floor plan visualizations.",
    keyTakeaway: "Transform CAD floor plans into interactive ServiceNow maps.",
    color: "from-rose-600 to-rose-900",
    icon: "Map",
    items: [
      { type: "topic", id: "what-is-indoor-mapping", title: "What is Indoor Mapping?" },
      { type: "topic", id: "floor-maps", title: "Floor maps" },
      { type: "topic", id: "indoor-navigation", title: "Indoor navigation" },
      { type: "topic", id: "points-of-interest", title: "Points of interest" },
      { type: "topic", id: "available-spaces", title: "Available spaces" },
      { type: "topic", id: "map-based-reservations", title: "Map-based reservations" },
      { type: "topic", id: "space-visualization", title: "Space visualization" },
      { type: "topic", id: "mapping-integrations", title: "Mapping integrations (CAD-based)" }
    ]
  },
  {
    id: "wsd-space-management",
    title: "Module 7 — Workplace Space Management",
    level: "Advanced",
    description: "Optimize real estate utilization and capacity.",
    keyTakeaway: "Stack plans, floor plans, and space allocation.",
    color: "from-purple-600 to-purple-900",
    icon: "Maximize",
    items: [
      { type: "topic", id: "what-is-space-management", title: "What is Space Management?" },
      { type: "topic", id: "space-administration", title: "Space administration & lifecycle" },
      { type: "topic", id: "space-allocation", title: "Space allocation" },
      { type: "topic", id: "capacity-management", title: "Capacity management" },
      { type: "topic", id: "space-utilization", title: "Space utilization" },
      { type: "topic", id: "stack-floor-plans", title: "Stack plans & Floor plans" },
      { type: "topic", id: "what-if-scenarios", title: "What-if scenarios" },
      { type: "topic", id: "space-planning-optimization", title: "Space planning & optimization" }
    ]
  },
  {
    id: "wsd-maintenance-management",
    title: "Module 8 — Workplace Maintenance Management",
    level: "Intermediate",
    description: "Track planned and preventive maintenance activities.",
    keyTakeaway: "Work orders and maintenance scheduling.",
    color: "from-orange-600 to-orange-900",
    icon: "Tool",
    items: [
      { type: "topic", id: "what-is-workplace-maintenance", title: "What is Workplace Maintenance?" },
      { type: "topic", id: "maintenance-requests-tasks", title: "Maintenance requests & tasks" },
      { type: "topic", id: "preventive-maintenance", title: "Preventive maintenance" },
      { type: "topic", id: "maintenance-schedules", title: "Maintenance schedules" },
      { type: "topic", id: "workplace-assets", title: "Workplace assets" },
      { type: "topic", id: "work-orders", title: "Work orders" },
      { type: "topic", id: "maintenance-automation", title: "Maintenance automation" },
      { type: "topic", id: "maintenance-scenarios", title: "Maintenance scenarios" }
    ]
  },
  {
    id: "wsd-move-management",
    title: "Module 9 — Workplace Move Management",
    level: "Intermediate",
    description: "Coordinate individual and mass employee relocations.",
    keyTakeaway: "Handle seating conflicts and space changes efficiently.",
    color: "from-pink-600 to-pink-900",
    icon: "Truck",
    items: [
      { type: "topic", id: "what-is-move-management", title: "What is Move Management?" },
      { type: "topic", id: "employee-moves", title: "Employee moves (Individual & Mass)" },
      { type: "topic", id: "move-requests-approvals", title: "Move requests & Approvals" },
      { type: "topic", id: "seating-conflicts", title: "Seating conflicts" },
      { type: "topic", id: "space-changes", title: "Space changes" },
      { type: "topic", id: "move-lifecycle", title: "Move lifecycle" },
      { type: "topic", id: "move-scenarios", title: "Move scenarios" }
    ]
  },
  {
    id: "wsd-asset-management",
    title: "Module 10 — Workplace Asset Management",
    level: "Intermediate",
    description: "Track and allocate workplace assets.",
    keyTakeaway: "Asset lifecycles and space relationships.",
    color: "from-teal-600 to-teal-900",
    icon: "Monitor",
    items: [
      { type: "topic", id: "workplace-assets-overview", title: "Workplace assets" },
      { type: "topic", id: "asset-lifecycle", title: "Asset lifecycle" },
      { type: "topic", id: "asset-allocation", title: "Asset allocation" },
      { type: "topic", id: "asset-to-space", title: "Asset-to-space relationships" },
      { type: "topic", id: "asset-maintenance-tracking", title: "Asset maintenance & tracking" },
      { type: "topic", id: "asset-management-scenarios", title: "Asset management scenarios" }
    ]
  },
  {
    id: "wsd-lease-administration",
    title: "Module 11 — Workplace Lease Administration",
    level: "Advanced",
    description: "Manage real estate contracts, leased spaces, and services.",
    keyTakeaway: "Lease contracts and lifecycle management.",
    color: "from-cyan-600 to-cyan-900",
    icon: "FileText",
    items: [
      { type: "topic", id: "what-is-lease-administration", title: "What is Lease Administration?" },
      { type: "topic", id: "workplace-leases", title: "Workplace leases" },
      { type: "topic", id: "lease-contracts", title: "Lease contracts" },
      { type: "topic", id: "lease-spaces-assets", title: "Lease spaces & Lease assets" },
      { type: "topic", id: "lease-services", title: "Lease services" },
      { type: "topic", id: "lease-lifecycle", title: "Lease lifecycle" },
      { type: "topic", id: "lease-management-scenarios", title: "Lease management scenarios" }
    ]
  },
  {
    id: "wsd-workplace-central",
    title: "Module 12 — Workplace Central",
    level: "Advanced",
    description: "Use the unified dashboard for managers, planners, and operations.",
    keyTakeaway: "Consolidated analytics and occupancy insights.",
    color: "from-fuchsia-600 to-fuchsia-900",
    icon: "LayoutDashboard",
    items: [
      { type: "topic", id: "what-is-workplace-central", title: "What is Workplace Central?" },
      { type: "topic", id: "workplace-dashboards", title: "Workplace dashboards" },
      { type: "topic", id: "space-planning-approval", title: "Space planning & scenario approval" },
      { type: "topic", id: "workplace-operations", title: "Workplace operations" },
      { type: "topic", id: "facilities-asset-maintenance", title: "Facilities, Asset, & Maintenance visibility" },
      { type: "topic", id: "occupancy-insights", title: "Occupancy insights (badging integration)" },
      { type: "topic", id: "workplace-analytics", title: "Workplace analytics" }
    ]
  },
  {
    id: "wsd-fm-integration",
    title: "Module 13 — WSD ↔ Facilities Management Integration",
    level: "Expert",
    description: "Integrate WSD with third-party CAFM providers for hard building systems.",
    keyTakeaway: "Integrated Facilities Management (IFM) and vendor coordination.",
    color: "from-lime-600 to-lime-900",
    icon: "Settings",
    items: [
      { type: "topic", id: "facilities-management-discipline", title: "Facilities Management as a discipline" },
      { type: "topic", id: "ifm-framework", title: "Integrated Facilities Management (IFM) framework" },
      { type: "topic", id: "cafm-bidirectional-integration", title: "Bi-directional integration with CAFM providers" },
      { type: "topic", id: "building-operations-context", title: "Building operations context" },
      { type: "topic", id: "preventive-maintenance-wsd", title: "Preventive maintenance" },
      { type: "topic", id: "safety-risk-management", title: "Safety management / Safety Risk Management" },
      { type: "topic", id: "facilities-vendor-coordination", title: "Facilities vendor coordination" },
      { type: "topic", id: "facilities-work-orders", title: "Facilities work orders" },
      { type: "topic", id: "employee-experience", title: "Employee experience through single interface" }
    ]
  },
  {
    id: "wsd-integrations-automation",
    title: "Module 14 — Integrations & Automation",
    level: "Expert",
    description: "Connect WSD to external systems like Outlook, IoT, and badging.",
    keyTakeaway: "Use Flow Designer and Workplace Connectors.",
    color: "from-sky-600 to-sky-900",
    icon: "Network",
    items: [
      { type: "topic", id: "wsd-integrations", title: "WSD integrations" },
      { type: "topic", id: "outlook-google-places", title: "Microsoft Outlook, Google Calendar, Microsoft Places" },
      { type: "topic", id: "badging-systems", title: "Badging systems" },
      { type: "topic", id: "occupancy-sensors-iot", title: "Occupancy sensors & IoT data" },
      { type: "topic", id: "workplace-connectors", title: "Workplace connectors" },
      { type: "topic", id: "integrationhub-flow-designer", title: "IntegrationHub & Flow Designer" },
      { type: "topic", id: "automated-workflows", title: "Automated workplace workflows" }
    ]
  },
  {
    id: "wsd-reporting-analytics-ai",
    title: "Module 15 — Reporting, Analytics & AI",
    level: "Expert",
    description: "Leverage Platform Analytics and Otto (Now Assist) for advanced workplace intelligence.",
    keyTakeaway: "AI agents, generative AI, and predictive analytics.",
    color: "from-violet-600 to-violet-900",
    icon: "BarChart3",
    items: [
      { type: "topic", id: "workplace-dashboards-analytics", title: "Workplace dashboards" },
      { type: "topic", id: "space-reservation-analytics", title: "Space utilization & Reservation analytics" },
      { type: "topic", id: "occupancy-maintenance-analytics", title: "Occupancy & Maintenance analytics" },
      { type: "topic", id: "platform-analytics", title: "Platform Analytics" },
      { type: "topic", id: "now-assist-wsd", title: "Now Assist for WSD" },
      { type: "topic", id: "otto-unified-ai", title: "Otto — ServiceNow's unified AI experience brand" },
      { type: "topic", id: "ai-agents-workplace", title: "AI agents for workplace" },
      { type: "topic", id: "predictive-maintenance", title: "Predictive maintenance" },
      { type: "topic", id: "ai-space-optimization", title: "AI-powered space optimization" }
    ]
  },
  {
    id: "wsd-projects-interviews",
    title: "Module 16 — Real-World Projects & Interview Prep",
    level: "Expert",
    description: "Apply your knowledge to real projects and prepare for WSD implementation interviews.",
    keyTakeaway: "End-to-end implementation scenarios.",
    color: "from-rose-600 to-rose-900",
    icon: "Target",
    items: [
      { type: "project", id: "wsd-project-desk", title: "Project 1: Office Desk Reservation System" },
      { type: "project", id: "wsd-project-visitor", title: "Project 2: Visitor Management System" },
      { type: "project", id: "wsd-project-maintenance", title: "Project 3: Facility Maintenance Management" },
      { type: "project", id: "wsd-project-move", title: "Project 4: Employee Office Move Management" },
      { type: "project", id: "wsd-project-dashboard", title: "Project 5: Space Utilization Dashboard" },
      { type: "mock-interview", id: "wsd-interview-questions", title: "WSD interview questions" },
      { type: "mock-interview", id: "wsd-scenario-questions", title: "Scenario-based questions" },
      { type: "mock-interview", id: "wsd-implementation-scenarios", title: "Implementation scenarios" },
      { type: "mock-interview", id: "wsd-troubleshooting", title: "Troubleshooting" },
      { type: "mock-interview", id: "wsd-admin-config", title: "Admin/configuration scenarios" },
      { type: "mock-interview", id: "wsd-developer", title: "Developer scenarios" },
      { type: "mock-interview", id: "wsd-project-interviews", title: "WSD project interview questions" }
    ]
  }
];
`;

content = content.replace('export const tracks: Track[] = [', wsdModulesStr + '\nexport const tracks: Track[] = [\n  {\n    id: "wsd-track",\n    slug: "workplace-service-delivery",\n    title: "Workplace Service Delivery (WSD)",\n    modules: wsdModules\n  },');

fs.writeFileSync(path, content, 'utf8');
console.log('Successfully injected WSD into sharedModules.ts');
