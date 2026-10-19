import cabBookingMd from '../content/projects/cab-booking-automation.md?raw';
import employeeOnboardingMd from '../content/projects/employee-onboarding-automation.md?raw';
export type ProjectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface ProjectAuthor {
  name: string;
  avatarUrl: string;
  badge: string;
}

export interface ProjectStats {
  likes: number;
  views: string;
}

export interface Project {
  id: string;
  title: string;
  shortDescription: string;
  background: string;
  objective: string;
  elements: string[];
  module: string;
  industry: string;
  difficulty: ProjectDifficulty;
  thumbnailUrl: string;
  heroUrl: string;
  estimatedTime: string;
  author: ProjectAuthor;
  stats: ProjectStats;
  markdownContent?: string;
}

export const projectsData: Project[] = [
  {
    id: "employee-onboarding-automation",
    title: "Employee Onboarding Automation",
    shortDescription: "A step-by-step ServiceNow project to automate employee onboarding, from HR request submission through task assignment, approvals, and completion.",
    background: "Employee onboarding often involves several teams, including HR, IT, the hiring manager, and facilities. When each team manages its work separately, requests can be missed, tasks may be delayed, and HR lacks a single view of onboarding progress.",
    objective: "Build a complete ServiceNow workflow to coordinate onboarding tasks, approvals, notifications, and completion tracking using Service Catalog and Flow Designer.",
    elements: [
      "Service Catalog: Employee onboarding request form with variables and validation",
      "Flow Designer: End-to-end automation with approval handling and error management",
      "Cross-Team Tasks: Automatic creation and routing of HR, IT, and Facilities tasks",
      "Status and Completion: Automated notifications, SLA monitoring, and lifecycle tracking"
    ],
    module: "HR Service Delivery / ITSM / Flow Designer",
    industry: "Enterprise HR and IT Operations",
    difficulty: "Intermediate",
    thumbnailUrl: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=800",
    heroUrl: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=1200",
    estimatedTime: "10 Hours",
    author: {
      name: "NowScripts Community",
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Onboarding",
      badge: "VERIFIED"
    },
    stats: {
      likes: 312,
      views: "6.8k"
    },
    markdownContent: employeeOnboardingMd
  },
  {
    id: "cab-booking-automation",
    title: "CAB Booking Automation",
    shortDescription: "A ServiceNow Change Management project for requesting, reviewing, scheduling, and tracking Change Advisory Board (CAB) meeting slots.",
    background: "CAB scheduling is often managed through emails, spreadsheets, or manual coordination. This leads to duplicate bookings, conflicting meeting times, missing agenda details, and uncertainty about whether a change has been properly scheduled for CAB assessment.",
    objective: "Create an automated workflow using Flow Designer and custom booking rules to check slot availability, prevent overlapping CAB bookings, obtain coordinator approvals, and notify stakeholders.",
    elements: [
      "Change Request Integration: Direct linkage to target change records requiring CAB review",
      "Availability Engine: Overlap logic preventing double-booking of time slots and resources",
      "Coordinator Review: Automated approval routing to designated CAB coordinators",
      "Lifecycle Tracking: Automated confirmation, rescheduling, cancellation, and meeting reminders"
    ],
    module: "Change Management / Flow Designer / ITSM",
    industry: "Enterprise IT Service Management",
    difficulty: "Intermediate",
    thumbnailUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800",
    heroUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1200",
    estimatedTime: "8 Hours",
    author: {
      name: "NowScripts Community",
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=CAB",
      badge: "VERIFIED"
    },
    stats: {
      likes: 278,
      views: "5.4k"
    },
    markdownContent: cabBookingMd
  },
  {
    id: "major-incident-command-center",
    title: "Major Incident Management & Command Center",
    shortDescription: "End-to-end P1/P2 major incident workflow: automated bridge generation, stakeholder communications, on-call paging, and post-incident review (PIR).",
    background: "During critical production outages, incident teams struggle with fragmented communication, delay in assembling technical responders, and manual executive status updates.",
    objective: "Implement automated Major Incident workbench triggers, on-call roster paging, Microsoft Teams bridge launching, and automated PIR generation.",
    elements: [
      "Major Incident Candidate: Automated threshold scoring and manager escalation",
      "Bridge Integration: Instant conference bridge launch and technical resolver paging",
      "Stakeholder Communication: C-level notification templates with real-time incident status",
      "Post-Incident Review: Automated timeline assembly and root-cause action item tracking"
    ],
    module: "IT Service Management",
    industry: "Financial Services & Enterprise IT",
    difficulty: "Advanced",
    thumbnailUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800",
    heroUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200",
    estimatedTime: "12 Hours",
    author: {
      name: "NowScripts Community",
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=MajorIncident",
      badge: "VERIFIED"
    },
    stats: {
      likes: 418,
      views: "9.2k"
    }
  },
  {
    id: "itom-service-mapping",
    title: "ITOM Cloud Discovery & Service Mapping",
    shortDescription: "Agentless multi-cloud Discovery across AWS/Azure, Identification and Reconciliation Engine (IRE) rules, and automated top-down service mapping.",
    background: "Hybrid cloud sprawl leaves IT leadership blind to which cloud resources support critical customer-facing revenue applications.",
    objective: "Deploy MID Servers, configure AWS/Azure cloud schedules, enforce IRE reconciliation rules, and map multi-tier applications from URL down to database CIs.",
    elements: [
      "MID Server Clustering: High-availability load-balanced MID Server deployment",
      "Cloud Discovery: Agentless discovery of AWS EC2, VPCs, RDS, and Azure VMs",
      "IRE Framework: Deduplication and identification rules preventing duplicate CIs",
      "Service Mapping: Top-down pattern discovery from HTTP entry point to infrastructure"
    ],
    module: "ITOM / Discovery",
    industry: "Multi-Cloud Infrastructure Operations",
    difficulty: "Advanced",
    thumbnailUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800",
    heroUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200",
    estimatedTime: "14 Hours",
    author: {
      name: "NowScripts Community",
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=ITOM",
      badge: "VERIFIED"
    },
    stats: {
      likes: 385,
      views: "8.1k"
    }
  },
  {
    id: "secops-vulnerability-response",
    title: "SecOps Vulnerability Response Automation",
    shortDescription: "Automated ingestion of Qualys/Tenable vulnerability data, risk scoring against CMDB business services, and change task orchestration.",
    background: "Security teams detect thousands of CVEs monthly but struggle to prioritize which patches matter most to business-critical infrastructure.",
    objective: "Orchestrate automated vulnerability ingestion, calculate risk calculators based on CI criticality, and dispatch Remediation Tasks automatically.",
    elements: [
      "Vulnerability Ingestion: REST integration with scanners (Qualys/Tenable/Rapid7)",
      "CI Matching & Risk: Mapping scan IP/DNS to CMDB CIs to calculate business exposure",
      "Remediation Tasks: Auto-grouping vulnerabilities into assignment group remediation tasks",
      "Change Management: Linking patch approvals with CAB pre-approved change templates"
    ],
    module: "Security Operations (SecOps)",
    industry: "Cybersecurity & Enterprise Governance",
    difficulty: "Intermediate",
    thumbnailUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=800",
    heroUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1200",
    estimatedTime: "10 Hours",
    author: {
      name: "NowScripts Community",
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=SecOps",
      badge: "VERIFIED"
    },
    stats: {
      likes: 295,
      views: "6.3k"
    }
  },
  {
    id: "next-experience-portal",
    title: "Enterprise Next Experience Service Portal",
    shortDescription: "Building a modern, responsive employee service portal with dynamic catalog items, approval widgets, knowledge search, and AI chat.",
    background: "Legacy intranet portals confuse employees, causing high call center volumes for basic password resets and equipment requests.",
    objective: "Design and implement a unified Next Experience portal delivering seamless employee self-service and automated request fulfillment.",
    elements: [
      "Widget Architecture: Angular & React components inside Service Portal designer",
      "Dynamic Forms: Variable sets, catalog UI policies, and client script validation",
      "Approval Hub: Mobile-responsive one-click approval workflows for managers",
      "Search & AI Chat: Unified AI search indexing knowledge articles and catalog items"
    ],
    module: "Service Portal",
    industry: "Global Enterprise Workforce",
    difficulty: "Beginner",
    thumbnailUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=800",
    heroUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200",
    estimatedTime: "8 Hours",
    author: {
      name: "NowScripts Community",
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Portal",
      badge: "VERIFIED"
    },
    stats: {
      likes: 340,
      views: "7.7k"
    }
  }
];

export const projectTags = [
  "All",
  "App Engine Studio",
  "CSM",
  "Flow Designer",
  "Government Digital Services",
  "HR Service Delivery (HRSD)",
  "HRSD & Employee Experience",
  "IT Service Management",
  "ITAM/CMDB + App Engine Studio",
  "Integrated Risk Management (IRM)",
  "Legal Service Delivery",
  "Security Operations (SecOps)",
  "Service Portal",
];
