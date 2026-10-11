# Incident Management Overview

## 1. Executive Summary & Core Definitions

In modern enterprise digital workflows, business operations rely squarely on the uninterrupted availability and performance of IT infrastructure and business applications. When an enterprise service degrades or fails, the resulting disruption carries immediate financial, reputational, and operational consequences.

Within the **ITIL 4** framework and the **ServiceNow Information Technology Service Management (ITSM)** suite, an **Incident** is defined as:

> **Incident**: An unplanned interruption to an IT service or a reduction in the quality of an IT service.

### Operational Priority: Rapid Service Restoration vs. Root Cause Investigation

A foundational tenet of IT Service Management is the sharp distinction between **Incident Management** and **Problem Management**:

| Dimension | Incident Management | Problem Management |
| :--- | :--- | :--- |
| **Primary Goal** | **Restore normal service operation as quickly as possible** to minimize business disruption. | **Identify root cause**, implement permanent fixes, and prevent recurring incidents. |
| **Operational Mindset** | Reactive, fast-paced, pragmatic (workarounds are preferred if fast). | Analytical, structural, root-cause driven (permanent remediation). |
| **Key Performance Indicator (KPI)** | Mean Time to Restore Service (MTRS) / Mean Time to Resolve (MTTR). | Incident recurrence rate, Known Error volume, Problem resolution time. |
| **Deliverable** | Validated workaround or immediate service restoration. | Root Cause Analysis (RCA), Known Error Article (KEDB), Change Request (`change_request`). |

```mermaid
flowchart LR
    A["Service Outage / Degradation"] --> B["Incident Management\n(Immediate Workaround / Restoration)"]
    B --> C["Service Restored to Normal Ops"]
    B -.->|"Underlying Cause Unknown / Recurring"| D["Problem Management\n(Root Cause Analysis & Permanent Fix)"]
    D --> E["Change Request / Infrastructure Fix"]
```

> [!IMPORTANT]
> The primary charter of an Incident Management specialist is **not** to engineer an elegant, permanent structural fix while users are offline. It is to implement a safe, verified **workaround** or rollback that immediately restores functionality, routing deep diagnostic investigations to Problem Management.

---

## 2. ServiceNow Incident Architecture & Data Model

In ServiceNow, Incident Management is built on top of the extensible **Task (`task`)** base table. The `incident` table extends `task`, inheriting core task management capabilities while adding incident-specific schema, states, metrics, and relationships.

```mermaid
classDiagram
    class Task {
        +sys_id: GUID
        +number: String (TASKXXXXXXX)
        +short_description: String
        +description: String
        +sys_created_on: DateTime
        +opened_by: Reference sys_user
        +opened_at: DateTime
        +assigned_to: Reference sys_user
        +assignment_group: Reference sys_user_group
        +priority: Integer
        +state: Integer
        +work_notes: Journal_Input
        +comments: Journal_Input
    }

    class Incident {
        +caller_id: Reference sys_user
        +category: String
        +subcategory: String
        +business_service: Reference cmdb_ci_service
        +cmdb_ci: Reference cmdb_ci
        +impact: Integer
        +urgency: Integer
        +incident_state: Integer
        +hold_reason: Integer
        +resolved_by: Reference sys_user
        +resolved_at: DateTime
        +close_code: Choice
        +close_notes: String
        +parent_incident: Reference incident
        +problem_id: Reference problem
        +rfc: Reference change_request
        +reopen_count: Integer
    }

    Task <|-- Incident
```

### Key Tables & Schema Hierarchy

| Table Name | Display Label | Inheritance / Purpose |
| :--- | :--- | :--- |
| `task` | Task | Base table containing universal workflow attributes: number, assigned_to, assignment_group, priority, work notes, activity stream. |
| `incident` | Incident | Direct extension of `task`. Holds incident-specific fields such as `caller_id`, `category`, `subcategory`, `close_code`, `hold_reason`. |
| `incident_task` | Incident Task | Child tasks (`incident_task`) spawned to delegate sub-activities across multiple technical teams (e.g., DBA check, Network routing fix). |
| `sys_user` | User | Contains user profile information, contact points, location, VIP status, and organizational hierarchy. |
| `sys_user_group` | Group | Technical resolver groups, service desks, and specialized operational teams. |
| `cmdb_ci` / `cmdb_ci_service` | Configuration Item / Service | The affected IT asset or business service underpinning the incident. |
| `metric_instance` | Metric Instance | Tracks duration metrics, such as Assignment Group duration, MTTR, and State duration. |

### Core Incident Fields & Architectural Usage

* **`caller_id`** (`sys_user` reference): The end-user or business stakeholder experiencing the degradation.
* **`business_service`** & **`cmdb_ci`**: Configuration Item directly impacted. Drives service-level business impact, automated alerting, and event correlation.
* **`incident_state` vs. `state`**: In modern ServiceNow releases (starting with Istanbul/Kingston and standardized in Vancouver/Washington DC), `state` on `task` is synchronized with `incident_state`.
* **`hold_reason`**: Mandatory when the incident enters the `On Hold` state (Choices: *Awaiting Caller*, *Awaiting Evidence*, *Awaiting Problem*, *Awaiting Vendor*).
* **`parent_incident`**: Self-referencing foreign key linking child incidents to a parent incident during major service outages.

---

## 3. End-to-End Incident Lifecycle

The ServiceNow Incident Lifecycle follows a standardized, audited state flow designed to ensure governance, accountability, and continuous performance tracking.

```mermaid
stateDiagram-v2
    [*] --> New: Logged (Portal, Email, Event, API, Phone)
    New --> InProgress: Resolver starts working
    New --> OnHold: Dependency identified
    InProgress --> OnHold: Blocked on caller / vendor / problem
    OnHold --> InProgress: Dependency cleared / Caller replies
    InProgress --> Resolved: Workaround / Fix applied
    Resolved --> InProgress: Caller rejects resolution / Reopened
    Resolved --> Closed: Verified by caller or auto-close timer fires
    Closed --> [*]
```

### Standard Incident States & Numeric Mapping

ServiceNow stores states as integer values on the `incident` table:

| State Constant | Internal Value | Technical Description | Operational Expectations |
| :--- | :---: | :--- | :--- |
| **New** | `1` | Incident record has been created but active triage/investigation has not started. | Incoming triage queue; assignment rules or service desk agents route to resolver. |
| **In Progress** | `2` | Active troubleshooting and diagnostics are underway by the `assigned_to` technician. | Assigned technician is actively working; Response SLA stops upon assignment/transition. |
| **On Hold** | `3` | Investigation paused pending external action. Requires `hold_reason`. | Resolution SLA clock can be configured to pause (e.g., Awaiting Caller). |
| **Resolved** | `6` | Service restoration verified by technical resolver. Workaround or fix deployed. | Resolution SLA stops. Notification dispatched to caller for review. |
| **Closed** | `7` | Final terminal state. Permanent audit lock. | Auto-closed after set duration (e.g., 5 days) or explicitly closed by caller. |
| **Canceled** | `8` | Duplicate or invalid incident created in error. | SLA canceled; no metrics penalized. |

---

## 4. Lifecycle Stages: In-Depth Operational Breakdown

### Stage 1: Identification & Ingestion

Incidents enter ServiceNow through multiple ingestion channels:
1. **Self-Service Portals (Employee Center / Service Portal)**: End-users submit Record Producers (e.g., "Report an Issue"). Catalog variables are mapped directly into incident fields.
2. **Inbound Email Actions**: Process incoming emails (`sys_email`) parsing headers, subject lines, and sender profiles to auto-generate incidents.
3. **ITOM Event Management & Alerts**: Automated monitoring tools (Datadog, Dynatrace, CloudWatch, SCOM) push events into ServiceNow. Event correlation rules aggregate anomalies into a single High-Priority Incident linked to the CI.
4. **REST/SOAP APIs**: Integration with 3rd-party vendor service desks (e.g., Jira Service Management, Salesforce Service Cloud).
5. **Direct Walk-Up / Service Desk Phone Call**: Technicians log incidents directly via the Agent Workspace or Classic UI.

### Stage 2: Logging & Categorization

Accurate logging captures complete diagnostic context:
* **Caller Identification**: Look up VIP status, department, device assignment.
* **Category & Subcategory**: Multi-level choice list taxonomy (e.g., `Hardware -> Laptop`, `Software -> Office 365`, `Network -> VPN`).
* **Affected CI**: Links to the CMDB dependency map, allowing the agent to evaluate upstream infrastructure dependencies.

### Stage 3: Prioritization

Incident priority is determined by the intersection of **Impact** (business scale/scope) and **Urgency** (time sensitivity), dynamically computed via the **Data Lookup Matrix** rules (`dl_u_priority`).

### Stage 4: Assignment & Routing

ServiceNow routes tickets to the optimal technical resolver team using one of three mechanisms:
* **Assignment Rules (`sys_rule_assignment`)**: Match rules based on Category, Subcategory, Location, and CI to assign `assignment_group` and optionally `assigned_to`.
* **Advanced Work Assignment (AWA)**: Real-time, omnichannel capacity and skills-based routing engine. Distributes incidents to online agents in Agent Workspace based on agent availability, capacity limits, and linguistic/skill attributes.
* **Flow Designer / Workflow**: Custom automated triage routines.

### Stage 5: Investigation & Diagnosis

Technicians document every technical milestone:
* **Work Notes (`work_notes`)**: Journal field visible strictly to internal IT fulfillers (`itil` role). Used to document code snippets, logs, internal communication, and diagnostics.
* **Additional Comments (`comments`)**: Customer-visible journal field. Triggers automatic email notifications and portal updates to the caller.
* **Parent-Child Bundling**: When a broad infrastructure failure occurs, multiple callers report the same symptom. Technicians link incoming incidents to a designated **Parent Incident**. State changes, work notes, and resolutions on the parent cascade automatically to all child records.

### Stage 6: Resolution & Recovery

Once the service is operational:
* The technician moves the state to **Resolved (`6`)**.
* Mandatory resolution fields become active via UI Policy:
  * `close_code`: Structured taxonomy (e.g., *Solved (Work Around)*, *Solved (Permanently)*, *Not Solved (Not Reproducible)*).
  * `close_notes`: Clear description of the restoration actions taken.
  * `resolved_by` & `resolved_at`: System populated via business rules.

### Stage 7: Closure

* **Caller Confirmation**: The caller receives a resolution notification with action buttons to "Accept Solution" or "Reject Solution / Reopen".
* **Auto-Closure Schedule**: If the caller does not reply, a scheduled job (`Incident Autoclose`) runs daily and closes resolved incidents after a set inactivity period (typically 5 calendar days or 120 hours).
* **Terminal Immutability**: Once an incident enters the **Closed (`7`)** state, out-of-the-box (OOTB) ACLs lock the record against any further modifications. Any recurring symptom requires a new incident.

---

## 5. Security & Roles Architecture

Access control to the `incident` table is governed by ServiceNow Access Control Lists (ACLs) evaluated against user roles:

| Role Name | Scope & Responsibilities | Key Capabilities |
| :--- | :--- | :--- |
| `itil` | Standard IT Fulfiller / Service Desk Agent | Create, read, and update incidents; write work notes; resolve assigned tickets; manage child incidents. |
| `itil_admin` | ITIL Administrator / Team Lead | Override assignments, adjust closed incidents (if authorized), manage category/choice lists, delete invalid records. |
| `incident_manager` | Process Owner / Incident Manager | Review incident KPIs, manage assignment routing rules, oversee Major Incidents, manage escalation policies. |
| `sn_incident_write` | Granular incident write role | Fine-grained access control in modern scoped applications. |
| `sn_incident_read` | Granular incident read role | Read-only access for external audit or executive monitoring. |
| `public` / End User (No role) | Requester / Employee | Access via Service Portal / Employee Center to view their own submitted incidents (`caller_id == gs.getUserID()`) and append comments. Cannot view Work Notes. |

---

## 6. Real-World Enterprise Scenario

### Scenario: Global VPN Gateway Disruption

* **08:15 AM**: 45 remote employees across the EMEA region report an inability to authenticate into the corporate VPN gateway.
* **08:18 AM**: Automated alerts from the Network Monitoring platform push an event into ServiceNow, automatically spawning incident **`INC0049210`**:
  * `category` = `Network`
  * `subcategory` = `VPN`
  * `cmdb_ci` = `VPN-GW-EMEA-01`
  * `impact` = `2 - Large`
  * `urgency` = `1 - Critical`
  * `priority` = `1 - Critical`
* **08:20 AM**: Incident Assignment Engine matches CI routing and dispatches the incident to the **`Network-L3-Ops`** group via Advanced Work Assignment.
* **08:25 AM**: Service Desk receives 30 additional direct calls. Rather than keeping 31 distinct tickets open, agents set `parent_incident = INC0049210` on the 30 child incidents.
* **08:42 AM**: Resolver identifies a corrupted routing table on `VPN-GW-EMEA-01`. As an **immediate operational workaround**, the resolver shifts EMEA user sessions to the redundant secondary gateway `VPN-GW-EMEA-02`.
* **08:45 AM**: Traffic normalizes. Resolver updates `INC0049210` with:
  * `state` = `Resolved`
  * `close_code` = `Solved (Work Around)`
  * `close_notes` = `EMEA VPN traffic failed over to secondary node VPN-GW-EMEA-02. Routing table remediation logged under PRB0010482.`
* **Result**: The parent incident resolution automatically resolves all 30 child incidents, dispatches resolution confirmations to all callers, and creates a child Problem record to permanently debug the primary gateway firmware.

---

## 7. Best Practices & Anti-Patterns

### Recommended Best Practices
1. **Enforce Work Notes vs. Additional Comments Hygiene**: Strictly train agents to never place technical jargon, internal server credentials, or sensitive debugging details in *Additional Comments*.
2. **Utilize Parent-Child Relationships during Outages**: Prevent duplicate effort by designating one parent incident and routing all communications through it.
3. **Minimize Mandatory Fields at Creation**: Overloading the initial submission form with mandatory fields causes agents to select arbitrary placeholder data. Only enforce fields when advancing to *In Progress* or *Resolved*.
4. **Automate Auto-Close**: Always rely on standard scheduled auto-closure jobs rather than manual administrative ticket closing.

### Critical Anti-Patterns to Avoid
* ❌ **Allowing Direct Edit of Closed Incidents**: Never loosen out-of-the-box ACLs to allow editing closed records. Closed incidents are permanent financial and audit compliance records.
* ❌ **Mixing Incidents and Service Requests**: Do not log hardware purchase requests or access provisionings as Incidents. Use Service Catalog (`sc_req_item`) for requests and `incident` strictly for interruptions and outages.
* ❌ **Using Problem Management as a Waiting Room**: Never move an incident to *On Hold - Awaiting Problem* if the user is completely down without an operational workaround. Deploy a workaround first, resolve the incident, and handle the defect in Problem.

---

## 8. Frequently Asked Interview Questions

### Q1: What is the exact structural difference between the `task` and `incident` tables in ServiceNow?
**Answer**: `task` is the base root table for all workflow-driven activities in ServiceNow (inheriting to `incident`, `change_request`, `problem`, `sc_req_item`). It contains general workflow fields such as `number`, `assigned_to`, `assignment_group`, `priority`, and `state`. The `incident` table extends `task` with domain-specific columns such as `caller_id`, `category`, `subcategory`, `hold_reason`, `close_code`, `close_notes`, and `parent_incident`.

### Q2: What happens out-of-the-box when a Parent Incident is resolved?
**Answer**: When a parent incident is transitioned to `Resolved`, the OOTB business rule **`Update Child Incidents`** executes. It iterates through all active child incidents where `parent_incident == current.sys_id`, sets their state to `Resolved`, and synchronizes the parent's `close_code`, `close_notes`, `work_notes`, and customer comments down to the child records.

### Q3: Why does ServiceNow maintain both `state` and `incident_state` fields on the Incident form?
**Answer**: Historically, the `incident` table implemented `incident_state` before the platform-wide consolidation of task states under the base `task.state` field. In current versions, ServiceNow synchronizes the two via Business Rules (`Incident State Handler`) so that reports across mixed task types can query `task.state` uniformly while preserving backward compatibility for legacy scripts referencing `incident_state`.
