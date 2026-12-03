# Change Management Overview & Lifecycle

## 1. Executive Summary & Core Philosophy

In modern digital enterprises, IT infrastructure and software systems are under continuous transformation. Whether deploying a hotfix to a payment gateway, upgrading enterprise SAN storage, or rolling out a cloud Kubernetes microservice, every operational modification introduces both **business value** and **systemic risk**.

```
                +------------------------------------------+
                |        The Change Dilemma:               |
                |   Velocity (Agility) vs. Stability (Risk)|
                +------------------------------------------+
                                     ▲
                                    / \
                                   /   \
                                  /     \
           +---------------------+       +---------------------+
           |   Velocity Driver   |       |   Stability Driver  |
           | CI/CD Pipelines     |       | 99.999% Service SLA |
           | Fast Feature Delivery|      | Regulatory Compliance|
           | Competitive Agility |       | Outage Minimization |
           +---------------------+       +---------------------+
```

ServiceNow Change Management (aligned with ITIL v4 **Change Enablement**) provides the governance architecture necessary to maximize the volume of successful changes while minimizing disruption, regulatory non-compliance, and service outage penalties.

### ITIL v3 "Change Management" vs. ITIL v4 "Change Enablement"
* **ITIL v3 (Control-centric):** Focused on gatekeeping, centralized CAB (Change Advisory Board) approval, rigorous documentation gates, often creating delivery bottlenecks.
* **ITIL v4 / Modern ServiceNow (Enablement-centric):** Focuses on automating low-risk changes (Standard / Automated DevOps changes), shifting assessment left, decentralizing authority to product teams where possible, and reserving high-touch governance (CAB) exclusively for complex, high-risk, cross-functional normal changes.

---

## 2. Change Models Architecture

In ServiceNow (`sys_id` table: `change_model` introduced in Rome/San Diego and enhanced in Washington DC / 2026 releases), change requests are categorized into distinct pathways tailored to risk profile, frequency, and authorization urgency:

```mermaid
flowchart TD
    A[New Modification Proposed] --> B{What is the risk & predictability?}
    B -->|Pre-approved, Low Risk, Repeatable| C[Standard Change]
    B -->|High Urgency: P1/P2 Major Outage| D[Emergency Change]
    B -->|Standard/Custom, Risk Assessed, Planned| E[Normal Change]
    
    C --> C1[Template Applied & Pre-authorized\nBypasses CAB]
    D --> D1[eCAB Verbal/Rapid Approval\nRetroactive Documentation]
    E --> E1[Peer Review -> Technical Assessment -> CAB Approval]
```

### Comparative Breakdown

| Attribute | Standard Change | Normal Change | Emergency Change |
| :--- | :--- | :--- | :--- |
| **Primary Trigger** | Routine maintenance, proven procedure | Planned release, infrastructure modification | Active P1/P2 outage, security vulnerability fix |
| **Risk Profile** | Low, repeatable, well-tested | Low to High, requires assessment | Critical/High urgency, compressed lead time |
| **Approval Flow** | Pre-authorized by CAB template | Peer/Technical Review + Full CAB | Emergency CAB (eCAB) / Change Manager only |
| **Lead Time** | Zero approval lead time | Standard SLA lead time (e.g., 3-5 days) | Immediate / Expedited (< 2 hours) |
| **State Sequence** | New → Scheduled → Implement → Review → Closed | New → Assess → Authorize → Scheduled → Implement → Review → Closed | New → Authorize → Scheduled → Implement → Review → Closed |
| **Table Record** | `change_request` (Type = `standard`) | `change_request` (Type = `normal`) | `change_request` (Type = `emergency`) |

---

## 3. Data Model & Architecture

ServiceNow implements Change Management extending the task engine (`task`).

```mermaid
classDiagram
    Task <|-- change_request
    Task <|-- change_task
    change_request "1" o-- "many" change_task : Spawns
    change_request "many" o-- "many" cmdb_ci : Impacts (task_ci)
    change_request "1" o-- "many" sysapproval_approver : Governed By
    change_request "many" o-- "1" change_model : Follows Model

    class change_request {
        +string number
        +string type
        +integer state
        +integer risk
        +integer impact
        +glide_date_time start_date
        +glide_date_time end_date
        +glide_date_time work_start
        +glide_date_time work_end
        +reference chg_model
        +boolean cab_required
        +boolean conflict_status
    }

    class change_task {
        +string number
        +string change_task_type
        +reference change_request
        +integer state
        +reference assigned_to
        +reference assignment_group
    }
```

### Key Tables & Data Dictionary

| Table Name | Label | Extends | Description |
| :--- | :--- | :--- | :--- |
| `change_request` | Change Request | `task` | Core record tracking the overarching lifecycle, approvals, planned dates, risk, and verification. |
| `change_task` | Change Task | `task` | Discrete execution units (Planning, Implementation, Testing, Rollback) assigned to specific engineering groups. |
| `std_change_producer_version` | Standard Change Template Version | `sys_metadata` | Stores version-controlled, CAB-approved catalog items for pre-authorized standard changes. |
| `std_change_record_producer` | Standard Change Template | `sc_cat_item_producer` | The catalog entry allowing engineers to order pre-approved changes from the Service Catalog. |
| `change_model` | Change Model | None | Defines custom state flows, transition rules, and conditions for specific change types (e.g., Cloud, DevOps). |
| `task_ci` | Affected CIs | None | M2M relationship table binding multiple Configuration Items to the Change Request. |
| `task_cmdb_ci_service` | Impacted Services | None | Calculated M2M mapping showing business and technical services impacted via CMDB CI relationships. |
| `cab_meeting` | CAB Meeting | None | Represents a scheduled CAB agenda, managing attendees, times, and decisions. |
| `cab_agenda_item` | CAB Agenda Item | None | Links individual `change_request` records to a `cab_meeting`. |

---

## 4. Roles & Security Matrix

Change Management enforces segregation of duties to prevent unauthorized production modifications.

| Role Name | Description | Key Capabilities |
| :--- | :--- | :--- |
| `itil` | IT Service Management fulfiller | Creates change requests, logs implementation notes, requests approvals, creates change tasks. |
| `change_manager` | Change Governance Lead | Manages change policies, coordinates CAB meetings, overrides conflict checks, creates standard change templates. |
| `approver_user` | General Approver | Reviews assessment details, risk score, and implementation plans to grant or reject changes. |
| `sn_change_cab.cab_manager` | CAB Manager | Runs CAB Workbench, sets agendas, facilitates review sessions, records board approvals. |
| `emergency_cab_member` | eCAB Member | Authorized to grant immediate approval during major emergency outages. |
| `change_coordinator` | Change Coordinator | Coordinates implementation teams, verifies prerequisites, ensures post-implementation reviews (PIR) complete. |

---

## 5. End-to-End Change Lifecycle & State Machine

ServiceNow utilizes a standardized state model (integers stored in `change_request.state`):

```mermaid
stateDiagram-v2
    [*] --> New: State = -5
    New --> Assess: State = -4 (Normal only: Peer Review)
    Assess --> Authorize: State = -3 (CAB / Manager Approval)
    New --> Authorize: (Emergency bypasses Assess)
    New --> Scheduled: (Standard Change pre-approved)
    Authorize --> Scheduled: State = -2 (Approved, Conflict Free)
    Scheduled --> Implement: State = -1 (Work Start)
    Implement --> Review: State = 0 (PIR / Verification)
    Review --> Closed: State = 3 (Completed Successfully)
    
    Assess --> Canceled: State = 4
    Authorize --> Canceled: State = 4
    Implement --> Canceled: State = 4
```

### Detailed State Transitions

```
+---------------+----------------------------------------------------------------------------------------+
| State         | Engineering Activities & System Triggers                                               |
+---------------+----------------------------------------------------------------------------------------+
| 1. New (-5)   | Record creation. Engineer drafts Scope, Justification, Implementation, Test, Backout.   |
|               | CI selection, Planned Start/End dates defined. Risk assessment questionnaire taken.     |
+---------------+----------------------------------------------------------------------------------------+
| 2. Assess (-4)| Initiated via 'Request Approval'. System evaluates technical feasibility.              |
|               | Peer review and technical owner group approval required.                               |
+---------------+----------------------------------------------------------------------------------------+
| 3. Authorize  | Change enters CAB queue. Business owners, platform leads, and CAB assess scheduling,    |
|    (-3)       | enterprise collision, and risk. Approvers execute digital signature.                   |
+---------------+----------------------------------------------------------------------------------------+
| 4. Scheduled  | Formal approvals attained. Change sits in maintenance window queue. Conflict detection |
|    (-2)       | runs automatically to ensure blackouts/freezes are not breached.                       |
+---------------+----------------------------------------------------------------------------------------+
| 5. Implement  | Engineer clicks 'Implement'. Work Start timestamp recorded. Implementation and testing |
|    (-1)       | change tasks are activated and executed.                                               |
+---------------+----------------------------------------------------------------------------------------+
| 6. Review (0) | Implementation completed. Post-Implementation Review (PIR) initiated.                  |
|               | Close code selected: 'Successful', 'Successful with Issues', 'Unsuccessful'.            |
+---------------+----------------------------------------------------------------------------------------+
| 7. Closed (3) | Final closure. Lessons documented. CMDB baseline updated. Associated incidents closed. |
+---------------+----------------------------------------------------------------------------------------+
```

---

## 6. Real-World Enterprise Scenario

### The Scenario: Production Core Payment Database Failover Testing
* **Organization:** Global Tier-1 Fintech.
* **Component:** `cust-db-cluster-01.fintech.internal` supporting payment processing.
* **Objective:** Failover primary cluster node to secondary node to test disaster recovery resilience.
* **Planned Window:** Sunday 02:00 UTC – 04:00 UTC.

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Database Engineer (itil)
    participant CR as Change Record (change_request)
    participant RE as Risk Engine
    participant CD as Conflict Detection
    actor CAB as CAB Board
    actor Ops as L3 DB Ops Group

    Dev->>CR: Create Normal Change (Type: Normal)
    Dev->>CR: Attach CIs (Cluster node, Payment Service)
    Dev->>CR: Complete Implementation, Test & Backout Plan
    Dev->>RE: Run Risk Assessment Questionnaire
    RE-->>CR: Computes Risk = Moderate, Impact = High
    Dev->>CD: Check Conflicts
    CD-->>CR: Conflict Status: No Conflicts (Within Sunday Maintenance Window)
    Dev->>CR: Click "Request Approval" (State -> Assess)
    CR->>Dev: Peer approval requested
    Dev->>CR: Peer Lead Approves (State -> Authorize)
    CR->>CAB: Generates CAB Approval sysapproval_approver
    CAB->>CR: CAB Reviews in CAB Workbench & Approves
    CR-->>CR: State -> Scheduled
    Note over Dev,Ops: Maintenance Window Reached (Sunday 02:00 UTC)
    Ops->>CR: Click "Implement" (State -> Implement, work_start populated)
    Ops->>CR: Complete Change Tasks (Failover, Sanity Test)
    Ops->>CR: Click "Review" (State -> Review, work_end populated)
    Ops->>CR: Submit PIR (Close Code: Successful)
    CR-->>CR: State -> Closed
```

---

## 7. Configuration Best Practices & Common Pitfalls

### Best Practices
1. **Automate Standard Change Catalog:** Move at least 60-70% of repeatable infrastructure changes (OS patching, SSL certificate renewal, DNS record updates) into the Standard Change Catalog to free up CAB bandwidth.
2. **Strict Change Windows (Blackout Calendars):** Configure `cmn_schedule` maintenance windows and blackout periods. Run Conflict Detection engine automatically on insert and update of schedule dates.
3. **Mandatory Backout Plans:** Never permit a Normal or Emergency Change to move past the `Assess` or `Authorize` state without a non-empty, actionable backout plan and rollback threshold timestamp.
4. **Enforce Change Task Sequencing:** Use change task types (`Planning`, `Implementation`, `Testing`, `Review`) and script flow logic so downstream tasks are only assigned when prerequisite tasks close complete.

### Common Pitfalls
* **The "Rubber Stamp" CAB:** Forcing 150 low-risk items through CAB every week causes change fatigue, leading approvers to click "Approve" without reading impact or backout plans.
* **Emergency Abuse:** Teams bypassing lead times by logging Normal changes as Emergency changes. Mitigate this by requiring mandatory VP-level retroactive PIR for any Emergency change.
* **Date Slippage / Zombie Changes:** Changes remaining in `Scheduled` or `Implement` indefinitely when engineers miss the window. Enforce scheduled script jobs to automatically transition expired changes to `Canceled` or flag them as `Unimplemented`.

---

## 8. Summary Checklist & Exam/Interview Tips

> [!TIP]
> **Key Exam & Interview Focus Points:**
> * Understand the exact default state integer values in ServiceNow:
>   * `New`: `-5`
>   * `Assess`: `-4`
>   * `Authorize`: `-3`
>   * `Scheduled`: `-2`
>   * `Implement`: `-1`
>   * `Review`: `0`
>   * `Closed`: `3`
>   * `Canceled`: `4`
> * What triggers Conflict Detection? Manual UI action, scheduled batch job, or Business Rule on insert/update of `start_date`, `end_date`, or `cmdb_ci`.
> * Difference between `std_change_record_producer` and `change_request`: The producer generates pre-populated `change_request` records pre-set to State = `Scheduled`.
