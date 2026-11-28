# Core ITSM Capabilities Landscape

### Introduction

Think of an enterprise IT organization as a major metropolitan hospital. 

When a patient arrives in critical condition with sudden chest pain, they do not wait in the lobby to fill out insurance paperwork. They are rushed into the Emergency Room where doctors immediately stabilize them, monitor vital signs, and restore blood pressure. This is **Incident Management**: rapid, unapologetic restoration of normal operation.

Once the patient is stabilized, a team of medical specialists reviews diagnostic bloodwork, MRI scans, and medical history to answer the deeper question: *why did the heart stop in the first place, and how do we prevent it from ever happening again?* That investigative work is **Problem Management**.

If preventing future heart failure requires open-heart bypass surgery, the surgical team does not just wheel the patient into the operating theater on a whim. They review pre-operative risk factors, book the sterile operating room, coordinate anesthesiologists, and prepare backup blood supplies. That calculated, governed intervention is **Change Management**.

When hospital staff need fresh surgical scrubs, replacement defibrillator batteries, or access to the electronic medical records system, they submit an order through the supply chain. That standardized fulfillment is **Request Management**.

Underpinning the entire hospital is a centralized, digital medical chart detailing every organ, arterial connection, and patient history. In enterprise IT, that foundational anatomy is the **Configuration Management Database (CMDB)**.

In this lesson, you will explore the full operational landscape of ServiceNow IT Service Management (ITSM). You will discover how the core capabilities—Incident, Major Incident, Problem, Change, Request, Knowledge, SLA, and CMDB—interlock through the platform's unified `task` inheritance engine, transforming chaotic technical support into an orchestrated, enterprise-grade digital operating model.

---

### Lesson overview

This section contains a general overview of topics that you will learn in this lesson.

- Understand the architectural role of the parent `task` table and how Incident, Problem, Change, and Request inherit universal platform behaviors.
- Navigate the core capabilities matrix across primary database tables, key security roles, ITIL objectives, and operational metrics.
- Master the lifecycle state models for Incident Management, Major Incident Management, Problem Management, and Change Management.
- Understand the 3-tier Request Fulfillment hierarchy: Request (`sc_request`), Requested Item (`sc_req_item`), and Catalog Task (`sc_task`).
- Differentiate between Service Level Agreements (SLA), Operational Level Agreements (OLA), and Underpinning Contracts (UC).
- Configure Incident Priority calculation using ServiceNow's out-of-the-box Data Lookup Facility rather than custom scripting.
- Analyze a real-world enterprise outage scenario demonstrating end-to-end multi-module coordination.
- Identify critical architectural anti-patterns and apply industry best practices for platform maintainability.

---

### The Architectural Foundation: The Task Engine and CMDB

Every mature ServiceNow ITSM implementation rests upon two foundational architectural pillars: **The Universal Task Hierarchy** and **The Configuration Management Database (CMDB)**.

```mermaid
flowchart TD
    subgraph CMDB_Layer["CMDB & Service Graph (cmdb_ci)"]
        BS["Business Services (cmdb_ci_service_calculated)"]
        AS["Application Services (cmdb_ci_service_auto)"]
        CI["Infrastructure CIs (cmdb_ci_server, cmdb_ci_appl, cmdb_ci_database)"]
        BS --> AS
        AS --> CI
    end

    subgraph Task_Inheritance["Universal Task Engine (task)"]
        INC["Incident (incident)"]
        MIM["Major Incident (incident + mim_workbench)"]
        PRB["Problem (problem)"]
        CHG["Change Request (change_request)"]
        REQ["Request (sc_request)"]
        RITM["Requested Item (sc_req_item)"]
        SCTASK["Catalog Task (sc_task)"]
        SLA["Service Level Engine (task_sla)"]
    end

    subgraph Knowledge_Catalog["Experience & Self-Service"]
        CAT["Service Catalog (sc_cat_item)"]
        KB["Knowledge Base (kb_knowledge)"]
    end

    CMDB_Layer -->|"Impacted CI & Service Context"| Task_Inheritance
    CAT -->|"Generates Record"| REQ
    INC -.->|"Triggers Root Cause Investigation"| PRB
    PRB -.->|"Initiates Permanent Fix"| CHG
    INC -.->|"Resolves Via / Authors"| KB
    SLA -.->|"Monitors Milestones & Breaches"| Task_Inheritance
```

#### Why Task Inheritance Changes Everything
In fragmented legacy IT organizations, incident tickets were stored in one ticketing tool, change approvals were logged in an email mailbox, and hardware requests were tracked in an ERP or spreadsheet. 

ServiceNow eliminates this chaos through relational object-oriented database inheritance. Tables such as `incident`, `problem`, `change_request`, and `sc_task` directly extend the base `task` table. 

This inheritance provides several universal superpowers:
1. **Universal Operational Fields:** Fields such as `number`, `short_description`, `description`, `priority`, `state`, `assignment_group`, and `assigned_to` exist natively across all child records.
2. **Unified SLA Tracking:** The SLA engine (`task_sla`) attaches seamlessly to any record extending `task`, calculating business-hour durations and warning thresholds using identical engine logic.
3. **Consolidated Reporting:** Executives can query the parent `task` table to see every active piece of work across the entire enterprise in a single real-time dashboard.
4. **Shared Work Notes & Activity Streams:** Journal fields (`work_notes` for internal fulfillers and `comments` for customer communications) work identically across every module.

---

### Core ITSM Capabilities Matrix

The table below outlines the core capabilities comprising the ServiceNow ITSM suite:

| Capability | Primary Table | Key Roles | Primary ITIL Objective | Core Business Metric |
| :--- | :--- | :--- | :--- | :--- |
| **Incident Management** | `incident` | `itil`, `incident_manager` | Restore normal service operation as quickly as possible with minimal disruption. | Mean Time to Restore (MTTR), First Contact Resolution (FCR) |
| **Major Incident Management** | `incident` | `major_incident_manager`, `communication_manager` | Orchestrate rapid swarming, executive communication, and triage during high-impact outages. | Outage Duration, Business Disruption Cost |
| **Problem Management** | `problem` | `problem_coordinator`, `problem_manager` | Identify root causes of recurring incidents, manage workarounds, and prevent future disruptions. | Recurring Incident Reduction %, Known Error Base Health |
| **Change Management** | `change_request` | `change_manager`, `change_approver` | Enable high-velocity changes while controlling risks, regulatory compliance, and disruption. | Change Failure Rate (CFR), Emergency Change Ratio |
| **Request Fulfillment** | `sc_request`, `sc_req_item`, `sc_task` | `itil`, `approver_user` | Provide a structured, predictable mechanism for standard services, hardware, and access. | Request Fulfillment Time, Self-Service Adoption % |
| **Service Catalog** | `sc_cat_item`, `sc_category` | `catalog_admin`, `catalog_builder_editor` | Publish an intuitive e-commerce style portal for users to request services and products. | Catalog Usability, Self-Service Abandonment Rate |
| **Knowledge Management** | `kb_knowledge`, `kb_base` | `knowledge_admin`, `knowledge_author` | Capture, govern, and distribute reusable answers to users and technicians. | Knowledge Article Deflection %, Search CTR, KCS Reuse Rate |
| **Service Level Management** | `task_sla`, `contract_sla` | `sla_admin` | Monitor contractual commitments (resolution, response) and trigger early escalations. | SLA Breach Rate %, Target Compliance % |
| **CMDB & Service Graph** | `cmdb_ci`, `cmdb_rel_ci` | `cmdb_admin`, `ecmdb_admin` | Maintain an accurate, real-time single source of truth for assets, dependencies, and business services. | CI Data Quality Score, Orphan CI Count |

---

### Deep Dive: Operational Capabilities & State Models

#### 1. Incident Management (`incident`)
An **Incident** is an unplanned interruption to an IT service or reduction in the quality of an IT service. 

Key table columns include `caller_id`, `cmdb_ci`, `impact`, `urgency`, `priority`, `state`, `hold_reason`, `close_code`, and `close_notes`.

```mermaid
stateDiagram-v2
    [*] --> New: Incident Logged
    New --> InProgress: Assigned to Fulfiller
    InProgress --> OnHold: Awaiting Info / External
    OnHold --> InProgress: Info Received / Caller Responded
    InProgress --> Resolved: Solution Applied / Verified
    Resolved --> Closed: Verified / Autoclose Timer (e.g., 5 days)
    Resolved --> InProgress: Reopened by Caller
    New --> Canceled: Duplicate or Void Ticket
    Closed --> [*]
    Canceled --> [*]
```

- **State Lifecycle:** When an incident moves to `Resolved`, a timer begins (typically 3 to 5 business days). If the caller does not dispute the resolution, a scheduled job automatically moves the incident to `Closed`, locking the record from further edits.
- **Incident Swarming:** Modern ITSM teams (using Washington and Xanadu releases) practice Incident Swarming via Microsoft Teams or Slack integration. Instead of passing tickets like hot potatoes across Tier 1, Tier 2, and Tier 3 silos, cross-functional engineers swarm into a collaboration channel to triage the incident together.

#### 2. Major Incident Management (MIM)
When a critical incident strikes—such as an enterprise ERP crash or payment portal failure—standard ticketing workflows are insufficient. Major Incident Management (`com.snc.incident.mim`) provides an executive workbench, collaboration bridges, status communication broadcast tools, and post-incident reviews (PIR).

- **Major Incident Workbench:** A unified, full-screen command console displaying incident duration, impacted business services, child incidents, chat bridges, and active tasks.
- **Communication Plans:** Predefined templates (`incident_alert_task`) allowing communications managers to draft and publish updates to technical resolvers, senior executives, and end customers simultaneously.

#### 3. Problem Management (`problem`)
The goal of Problem Management is to eliminate recurring incidents and minimize the impact of incidents that cannot be prevented. 

```mermaid
flowchart LR
    A["New / Triage"] --> B["Root Cause Analysis (RCA)"]
    B --> C["Workaround Found (Known Error)"]
    C --> D["Fix in Progress (Change Request)"]
    D --> E["Resolved & Closed"]
```

- **Known Error Database (KEDB):** When the root cause is understood and an effective workaround is documented, the problem is marked as a Known Error (`is_known_error = true`). This instantly generates a Known Error article in the Knowledge Base (`kb_template_known_error_article`), enabling Tier 1 agents to apply the workaround to future incidents with a single click.

#### 4. Change Management (`change_request`)
Change Management governs modifications to configuration items, software code, network configurations, and production infrastructure.

ServiceNow provides three core Change models:
1. **Normal Change:** Requires risk assessment, technical review, peer testing, and approval by the Change Advisory Board (CAB) before scheduling and implementation.
2. **Standard Change:** Pre-authorized, low-risk, repeatable changes that follow an established procedure (such as routine OS security patching or routine SSL certificate renewal). Standard changes bypass the CAB.
3. **Emergency Change:** Expedited changes required to restore a critical service outage or apply an urgent security hotfix. These are approved by a streamlined Emergency CAB (ECAB).

#### 5. Service Request Management (`sc_request`, `sc_req_item`, `sc_task`)
End users should never open an Incident ticket to ask for a new laptop, a software license, or access to a project folder. Those needs are fulfilled through the Service Catalog using the standard 3-tier hierarchy:

```mermaid
flowchart TD
    REQ["Request (sc_request)<br/><i>The Shopping Cart Order Header</i>"]
    RITM1["Requested Item 1 (sc_req_item)<br/><i>MacBook Pro 16-inch</i>"]
    RITM2["Requested Item 2 (sc_req_item)<br/><i>Docker Desktop Enterprise License</i>"]
    
    TASK1["Catalog Task (sc_task)<br/><i>Asset Tagging & Hardware Prep</i>"]
    TASK2["Catalog Task (sc_task)<br/><i>Desktop Imaging & Shipping</i>"]
    TASK3["Catalog Task (sc_task)<br/><i>Automated License Allocation</i>"]

    REQ --> RITM1
    REQ --> RITM2
    RITM1 --> TASK1
    RITM1 --> TASK2
    RITM2 --> TASK3
```

- **`sc_request` (Cart Level):** Holds aggregate price, requester details, and overarching approval status.
- **`sc_req_item` (Item Level):** Individual line item. Flow Designer automation, approval policies, and catalog variables attach here.
- **`sc_task` (Fulfillment Level):** Discrete work tasks assigned to specific resolver teams (e.g., Desktop Support, Security, Facilities).

---

### Hands-On: Configuring Incident Priority via Data Lookup

In ServiceNow, Incident Priority should **never** be manually selected by callers or hardcoded into client-side scripts. It is calculated dynamically based on **Impact** (business extent) and **Urgency** (time criticality) via the **Priority Data Lookup Facility**.

```mermaid
flowchart LR
    Impact["Impact<br/>(1 - High, 2 - Medium, 3 - Low)"] --> Matrix["Priority Lookup Matrix<br/>(dl_u_priority)"]
    Urgency["Urgency<br/>(1 - High, 2 - Medium, 3 - Low)"] --> Matrix
    Matrix --> Priority["Calculated Priority<br/>(1 - Critical to 5 - Planning)"]
```

#### Step-by-Step Configuration in Your PDI:
1. In the Application Navigator, type `System Policy > Rules > Priority Lookup Rules` (or type `dl_u_priority.list` in the filter box and press Enter).
2. Review the out-of-the-box 3x3 decision matrix:
   - **Impact 1 (High)** + **Urgency 1 (High)** = **Priority 1 (Critical)**
   - **Impact 1 (High)** + **Urgency 2 (Medium)** = **Priority 2 (High)**
   - **Impact 2 (Medium)** + **Urgency 1 (High)** = **Priority 2 (High)**
   - **Impact 2 (Medium)** + **Urgency 2 (Medium)** = **Priority 3 (Moderate)**
   - **Impact 3 (Low)** + **Urgency 3 (Low)** = **Priority 5 (Planning)**
3. Open any record to inspect how it works:
   - **Match Table:** `incident`
   - **Source Fields:** `impact`, `urgency`
   - **Target Field:** `priority`
4. **Why this matters:** Data Lookup rules run natively on both the client (instant UI feedback) and server (REST API inserts and background imports) without writing a single line of custom JavaScript.

---

### Real-World Enterprise Scenario: The E-Commerce Outage

Let’s trace how these capabilities orchestrate during a high-stakes retail crisis:

```mermaid
sequenceDiagram
    autonumber
    actor Monitoring as CloudWatch / Prometheus
    participant INC as Incident Management
    participant MIM as Major Incident Team
    participant CHG as Emergency Change
    participant PRB as Problem Management
    participant KB as Knowledge Base

    Monitoring->>INC: Alert: API error rate > 45% on Checkout Service
    INC->>INC: Auto-generates P1 Incident linked to CI: Checkout-Prod
    INC->>MIM: Triggers Major Incident Candidate
    MIM->>MIM: MIM Manager declares Major Incident & opens Teams Swarm
    MIM->>CHG: Engineers diagnose bad deployment; draft Emergency Change
    CHG->>CHG: ECAB approves rollback; automated deployment succeeds
    MIM->>INC: Service restored; Incident moves to Resolved (MTTR: 22 mins)
    INC->>PRB: Incident Manager creates Problem record for RCA
    PRB->>PRB: RCA finds memory leak in third-party tax calculation library
    PRB->>KB: Publishes Known Error article with workaround instructions
    PRB->>CHG: Logs Normal Change to upgrade library in next sprint
```

1. **Automated Detection (Incident):** Monitoring alerts trigger an automated P1 incident linked to the `Checkout-Prod` Application Service.
2. **Major Incident Command:** The Major Incident Manager accepts the incident, spins up a Teams bridge, and notifies executive stakeholders via automated communication plans.
3. **Emergency Remediation (Change):** The swarming engineers determine that a release deployed an hour earlier contains an issue. An Emergency Change is logged, approved by the ECAB in 4 minutes, and executed to roll back the release.
4. **Permanent Root Cause (Problem):** Following service restoration, a Problem record is created. The investigation discovers a memory leak in a third-party tax calculation library.
5. **Knowledge & Prevention:** The team publishes a Known Error article so service desk agents recognize the symptoms, and schedules a Normal Change for next week's planned release to upgrade the library.

---

### Best Practices vs. Common Anti-Patterns

| Category | Best Practice | Anti-Pattern |
| :--- | :--- | :--- |
| **Data Architecture** | Extend the base `task` table for custom workflow entities to inherit SLA, approval, and activity tracking. | Creating standalone custom tables (`u_custom_ticket`) without extending `task`, breaking universal reporting and SLAs. |
| **Incident Categorization** | Keep Category and Subcategory hierarchies simple (maximum 2 tiers, under 8 choices each) and focus on linking accurate CIs. | Creating massive 5-level deep category drop-downs with 300 options that fulfillers never choose accurately. |
| **Change Governance** | Maximize the use of Standard Change templates for routine, pre-tested, automated tasks to keep the CAB focused on high-risk changes. | Forcing every routine software patch and harmless config tweak through a 3-hour weekly CAB meeting. |
| **Request Catalog** | Use Record Producers for incident submission and Catalog Items with variables for standard equipment/access provisioning. | Using Service Requests as a catch-all for reporting broken systems or vice versa. |
| **CMDB Integration** | Use the Identification and Reconciliation Engine (IRE) to ingest CIs from automated discovery tools. | Manually importing raw Excel spreadsheets into `cmdb_ci`, creating thousands of duplicate and orphaned CI records. |

---

### Assignment

Solidify your understanding of core ITSM capabilities with this hands-on lab in your ServiceNow Personal Developer Instance (PDI):

1. **Inspect Task Table Polymorphism:**
   - In your PDI filter navigator, type `task.list` and press Enter.
   - Filter by `Active = true`.
   - Right-click the column header, select **Configure > List Layout**, and add the **Class** (`sys_class_name`) column to the list.
   - Observe how Incident, Problem, Change Request, and Catalog Task records all coexist in the same underlying database table.

2. **Verify Priority Data Lookup in Action:**
   - Navigate to `incident.do` to create a new Incident record.
   - Set **Impact** to `1 - High` and **Urgency** to `1 - High`. Observe that **Priority** immediately calculates to `1 - Critical`.
   - Change **Impact** to `3 - Low` and **Urgency** to `3 - Low`. Observe that **Priority** recalculates to `5 - Planning`.

3. **Explore the 3-Tier Request Architecture:**
   - In the filter navigator, type `sc_req_item.list` and open any existing record.
   - Notice the breadcrumb showing the parent **Request (`request`)** reference.
   - Scroll to the **Catalog Tasks** related list at the bottom of the form to view the child fulfillment tasks (`sc_task`).

---

### Knowledge check

This section contains questions for you to check your understanding of this lesson on your own. If you’re having trouble answering a question, click it and review the material above.

<details>
<summary>1. What architectural benefits does extending the base `task` table provide for ITSM modules?</summary>

Extending the base `task` table provides universal schema inheritance:
- Child tables (`incident`, `problem`, `change_request`, `sc_task`) inherit common operational fields (`number`, `state`, `priority`, `assignment_group`, `assigned_to`, `work_notes`).
- Unified platform engines—such as SLA calculations (`task_sla`), assignment routing rules, approval engines, and activity streams—operate out-of-the-box across all child records without custom code.
- Cross-process operational reporting can query the single `task` table to show all open enterprise work in one consolidated dashboard.
</details>

<details>
<summary>2. What is the fundamental difference between an Incident and a Problem?</summary>

An **Incident** is an unplanned disruption to an IT service with the primary objective of restoring normal operation as quickly as possible (focus on speed, workarounds, and reducing MTTR). 

A **Problem** is the underlying root cause of one or more past or potential future incidents, with the primary objective of diagnosing the technical root cause, documenting workarounds, and implementing a permanent fix via Change Management to eliminate recurrence.
</details>

<details>
<summary>3. Explain the relationship between `sc_request`, `sc_req_item`, and `sc_task`.</summary>

They form a 3-tier hierarchy for request fulfillment:
- **`sc_request` (Request):** The shopping cart container holding aggregate financial total, requester identity, and overarching delivery stage.
- **`sc_req_item` (Requested Item):** The specific catalog item ordered (e.g., Laptop, VPN Access). Workflow automation, approvals, SLA tracking, and catalog variables attach here.
- **`sc_task` (Catalog Task):** Discrete operational work orders assigned to fulfiller groups (e.g., "Image hard drive", "Ship hardware") required to fulfill that specific item.
</details>

<details>
<summary>4. How does ServiceNow calculate Incident Priority dynamically without writing custom JavaScript?</summary>

ServiceNow uses the **Data Lookup Facility** via the **Priority Lookup Rules** table (`dl_u_priority`). 

It evaluates the combination of the `impact` and `urgency` choice fields against a configurable matrix table to automatically set the `priority` field on both client-side form changes and server-side API insertions.
</details>

<details>
<summary>5. What are the three core Change Management models and when is each used?</summary>

- **Normal Change:** Used for planned, non-trivial modifications requiring risk assessment, peer review, CAB authorization, scheduled implementation windows, and post-implementation review (PIR).
- **Standard Change:** Used for low-risk, repeatable, frequently executed changes that follow a pre-approved template and procedure. Standard changes bypass the CAB.
- **Emergency Change:** Used for urgent modifications required to restore service during a critical incident (P1) or apply an emergency security patch. They are authorized quickly by an Emergency CAB (ECAB).
</details>

---

### Additional resources

This section contains helpful links to related content. It isn’t required, so consider it a bonus if you want to dive deeper into enterprise IT service delivery:

- [ServiceNow Official Documentation: Core ITSM Applications](https://docs.servicenow.com/bundle/xanadu-it-service-management/page/product/it-service-management/reference/r_ITServiceManagement.html)
- [ServiceNow Product Documentation: Priority Data Lookup Rules](https://docs.servicenow.com/bundle/xanadu-platform-administration/page/administer/field-administration/concept/c_DataLookupSupport.html)
- [Now Learning: Incident Management Process and Technical Training](https://nowlearning.servicenow.com/)
- [ServiceNow Community: CSDM and ITSM Integration Best Practices](https://www.servicenow.com/community/itsm-forum/bd-p/itsm-forum)
