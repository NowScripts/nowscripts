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
    id: "itom-module-1-cmdb",
    title: "Configuration Management Database (CMDB)",
    level: "Beginner",
    description: "Master CMDB Fundamentals, CI Class Manager, and the Identification and Reconciliation Engine (IRE).",
    keyTakeaway: "Understand the core building blocks of ServiceNow ITOM.",
    color: "from-cyan-600 to-cyan-900",
    icon: "Database",
    items: [
      { type: "topic", id: "cmdb-fundamentals", title: "CMDB Fundamentals" },
      { type: "topic", id: "ci-class-manager", title: "CI Class Manager" },
      { type: "topic", id: "ire-rules", title: "Identification and Reconciliation Engine (IRE) Rules" },
      { type: "topic", id: "cmdb-health-dashboard", title: "CMDB Health Dashboard" },
      { type: "topic", id: "cmdb-query-builder", title: "CMDB Query Builder" },
      { type: "topic", id: "csdm-overall", title: "CSDM Overall – Fundamentals, Business Applications & Application Services" }
    ]
  },
  {
    id: "itom-module-2-discovery",
    title: "ServiceNow ITOM – Discovery",
    level: "Intermediate",
    description: "Configure MID Servers, set up Discovery, and troubleshoot with ECC Queues and Patterns.",
    keyTakeaway: "Automate CI population using ServiceNow Discovery.",
    color: "from-blue-600 to-blue-900",
    icon: "Server",
    items: [
      { type: "topic", id: "mid-server-installation", title: "MID Server Installation" },
      { type: "topic", id: "mid-server-configuration", title: "MID Server Configuration" },
      { type: "topic", id: "discovery-setup", title: "Discovery Setup" },
      { type: "topic", id: "types-of-discovery", title: "Types of Discovery" },
      { type: "topic", id: "discovery-troubleshooting", title: "Discovery Troubleshooting" },
      { type: "topic", id: "discovery-communication-ecc", title: "Discovery Communication & ECC Queue" },
      { type: "topic", id: "probes-sensors-patterns", title: "Probes, Sensors & Patterns" }
    ]
  },
  {
    id: "itom-module-3-service-mapping",
    title: "ServiceNow ITOM – Service Mapping",
    level: "Advanced",
    description: "Learn Top-Down Discovery and Map Application Services automatically.",
    keyTakeaway: "Map complex business services using manual, traffic-based, and tag-based mapping.",
    color: "from-indigo-600 to-indigo-900",
    icon: "Workflow",
    items: [
      { type: "topic", id: "service-mapping-fundamentals", title: "Service Mapping Fundamentals" },
      { type: "topic", id: "sm-mid-server-configuration", title: "MID Server Configuration" },
      { type: "topic", id: "application-service-mapping", title: "Application Service Mapping" },
      { type: "topic", id: "top-down-discovery", title: "Top-Down Discovery" },
      { type: "topic", id: "service-mapping-patterns", title: "Service Mapping Patterns" },
      { type: "topic", id: "service-mapping-types", title: "Service Mapping Types – Manual, Traffic-Based & Tag-Based Mapping" }
    ]
  },
  {
    id: "itom-module-4-event-management",
    title: "ServiceNow ITOM – Event Management",
    level: "Advanced",
    description: "Process events, configure rules, and manage alerts from external monitoring tools.",
    keyTakeaway: "Consolidate monitoring tools into actionable ServiceNow Alerts.",
    color: "from-purple-600 to-purple-900",
    icon: "Activity",
    items: [
      { type: "topic", id: "event-management-fundamentals", title: "Event Management Fundamentals" },
      { type: "topic", id: "event-sources", title: "Event Sources" },
      { type: "topic", id: "event-rules-mappings", title: "Event Rules, Field Mappings & Normalization" },
      { type: "topic", id: "alert-creation-management", title: "Alert Creation & Alert Management" },
      { type: "topic", id: "alert-correlation", title: "Alert Correlation" },
      { type: "topic", id: "monitoring-tool-integration", title: "Monitoring Tool Integration – SolarWinds & PRTG" }
    ]
  },
  {
    id: "itom-module-5-aws-cloud",
    title: "ServiceNow ITOM – AWS Cloud Discovery",
    level: "Expert",
    description: "Discover and map AWS Cloud infrastructure into your CMDB.",
    keyTakeaway: "Extend Discovery to AWS Cloud environments.",
    color: "from-orange-500 to-orange-800",
    icon: "Cloud",
    items: [
      { type: "topic", id: "aws-cloud-discovery-fundamentals", title: "AWS Cloud Discovery Fundamentals" },
      { type: "topic", id: "aws-cloud-account-credential", title: "AWS Cloud Account & Credential Configuration" },
      { type: "topic", id: "aws-mid-server-configuration", title: "MID Server Configuration for Cloud Discovery" },
      { type: "topic", id: "aws-cloud-discovery-schedule", title: "AWS Cloud Discovery Schedule & Setup" },
      { type: "topic", id: "running-aws-cloud-discovery", title: "Running AWS Cloud Discovery" }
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

export const tracks: Track[] = [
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
