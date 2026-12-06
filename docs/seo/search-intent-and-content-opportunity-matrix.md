# NowScripts Search Intent Classification & Content Opportunity Matrix

**Document Scope:** Platform Content Architecture & Search Intent Mapping  
**Date:** December 2026  
**Methodology:** Qualitative Developer Search Analysis & Intent Modeling

---

## 1. Search Intent Taxonomy

NowScripts organizes technical resources around seven distinct primary search intents corresponding to stages in the enterprise ServiceNow professional lifecycle:

| Search Intent | Query Modifiers / Triggers | Target Audience | Primary Content Format | Example NowScripts Route |
| :--- | :--- | :--- | :--- | :--- |
| **1. Practical Tutorial** | "how to", "step-by-step", "configure", "script", "tutorial" | Developers, Implementers | Hands-on walkthrough with annotated code & PDI testing | `/learn/cad-glide-apis-1/topic-1-glide-api-gliderecord` |
| **2. Reference Documentation** | "API", "methods", "parameters", "syntax", "table name" | Senior Developers, Architects | Method signatures, return types, parameter tables | `/learn/cad-script-include-ajax/topic-1-script-includes-glideajax` |
| **3. Troubleshooting & Remediation** | "error", "infinite loop", "not working", "slow", "debug" | Support Engineers, Administrators | Symptom, diagnostic commands, root cause, and verified fix | `/learn/itsm-security-acls/acl-troubleshooting-and-debugging` |
| **4. Interview Preparation** | "interview questions", "scenarios", "csa questions", "cad exam" | Job Seekers, Career Switchers | Flashcards, real candidate interview transcripts, model answers | `/interview-prep/csa`, `/interviews` |
| **5. Certification Preparation** | "csa syllabus", "cad passing score", "dumps", "blueprint" | Certification Candidates | Domain weighting, exam blueprint breakdown, practice exams | `/certifications`, `/paths/system-administrator` |
| **6. Informational & Architectural** | "what is", "architecture", "overview", "lifecycle", "csdm" | Enterprise Architects, Managers | State diagrams, architectural flowcharts, business context | `/learn/itsm-cmdb/cmdb-architecture-and-ci-classes` |
| **7. Technology Comparison** | "vs", "difference between", "business rule vs flow designer" | Technical Leads, Designers, Buyers | Comparison matrices, performance tradeoffs, decision trees | `/compare/servicenow-vs-jira-service-management` |

---

## 2. Content Opportunity Matrix (Gap Analysis)

*Note: Keyword opportunities and search demand below represent qualitative enterprise search estimations based on ServiceNow Community, Developer Forums, and release trends. No Search Console data is fabricated.*

| Content Topic Area | Existing NowScripts Content | Identified Content Gap | Primary Search Intent | Related Learning Path | Priority | Recommended Editorial Action |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **GlideRecord vs GlideRecordSecure** | Basic GlideRecord query syntax | Clear comparison of scoped ACL bypass behavior vs user-impersonated security | Comparison / Security | `/paths/developer-cad` | **P1 (High)** | Add explicit security comparison section in CAD scripting module |
| **Flow Designer Subflow Error Handling** | Overview of Flow Designer triggers | Try/Catch block execution in Subflows and dynamic retry policies | Practical Tutorial | `/paths/system-administrator` | **P1 (High)** | Document Flow Logic Error Handlers introduced in Washington DC / Xanadu |
| **CSDM 4.0 Architecture Mapping** | Foundational CMDB tables (`cmdb_ci`) | Explicit mapping of Business Applications (`cmdb_ci_appl`) to Technical Service Offerings | Architectural / Informational | `/paths/itom-data-foundations` | **P1 (High)** | Build visual CSDM 4.0 domain diagram and relationship walkthrough |
| **Now Assist Skill Configuration** | GenAI overview and AI companion routes | Hands-on step-by-step setup of Now Assist for Creator in App Engine Studio | Practical Tutorial | `/paths/now-assist-ai-agent` | **P1 (High)** | Create dedicated lesson on Prompt Engineering and Skill Activation |
| **REST API Token Authentication (OAuth 2.0)** | Basic REST Message V2 GET/POST | Inbound/Outbound OAuth 2.0 Authorization Code Grant and Client Credentials setup | Practical Tutorial | `/paths/developer-application` | **P2 (Medium)** | Expand `web-api-fundamentals` with token refresh flow diagram |
| **Catalog Client Scripts vs UI Policies** | Independent lessons on both topics | Direct side-by-side decision guide: when to use Catalog UI Policy vs Catalog Client Script | Comparison / Best Practice | `/paths/system-administrator` | **P2 (Medium)** | Publish dedicated comparison table on Service Catalog automation |
| **Major Incident Management (MIM) Workbench** | Standard Incident lifecycle states | Setting up Communication Tasks, Conference Bridges, and Executive Summaries | Practical Tutorial | `/paths/it-service-management` | **P2 (Medium)** | Detail the Major Incident Management workbench UI in Next Experience |
| **Service Operations Workspace (SOW)** | Classic UI Incident list management | Navigating and configuring SOW Landing Pages and Record Pages | Informational / Admin | `/paths/it-service-management` | **P3 (Planned)** | Document Next Experience Workspace Builder configurations |
| **Platform Comparison & Alternatives** | `/compare` hub with seven source-linked guides | Dedicated pages for ManageEngine, Ivanti, HaloITSM, pricing, and Now Assist vs Copilot once GSC shows repeat query demand | Commercial / Buyer Intent | `/compare` | **P1 (High)** | Build only pages that answer a real decision; link every page to relevant paths and comparison pages |

---

## 3. Cannibalization Mitigation & Canonical Hierarchy

Our audit identified 407 instances of potential keyword overlap between high-level generic folders (e.g. `it-basics/`) and deep-dive curriculum tracks (e.g. `itsm-incident-management/`).

### Comparison content boundary

Buyer-intent platform comparisons live in the `/compare` cluster, not inside lesson pages. Lesson pages should compare implementation techniques (for example, business rule vs Flow Designer); the comparison cluster should compare platforms, certifications, and training routes. This keeps educational content and commercial evaluation content from competing for the same queries.

See [Comparison & Buyer-Intent Content Cluster](./comparison-content-cluster.md) for the page inventory, Search Console regex filters, internal linking map, and measurement plan.

### Resolution Hierarchy:
1. **Canonical Deep-Dives:** The comprehensive modular tracks are the authoritative canonical URLs:
   - Incident Management: `/learn/itsm-incident-management/incident-lifecycle-and-states`
   - Problem Management: `/learn/itsm-problem-management/problem-management-overview`
   - Change Management: `/learn/itsm-change-management/change-management-overview`
2. **Introductory Scaffolding:** Pages in `it-basics/` serve as introductory summaries and must include explicit cross-links pointing learners to the canonical deep-dive modules:
   - Example banner: *"For full enterprise configuration, state scripts, and SLA triggers, see the complete [ITSM Incident Management Course](/learn/itsm-incident-management/incident-lifecycle-and-states)."*
