---
title: "Problem to Change Remediation & Task Management"
description: "Master the remediation lifecycle in ServiceNow: generating Normal and Emergency Changes from Problems, dividing work via Problem Tasks (problem_task), and automating the mass resolution of linked Incidents."
module: "Problem Management"
level: "Intermediate"
estimatedTime: 45
---

# Problem to Change Remediation & Task Management

## Learning Objectives
By completing this lesson, you will be able to:
- Explain why Problem Management cannot directly alter production environments and must orchestrate remediation via **Change Management**.
- Determine when to spawn a **Normal Change** versus an **Emergency Change** from an active Problem record.
- Configure and delegate granular investigative and remediation work across specialist groups using **Problem Tasks (`problem_task`)**.
- Understand the state model, dependencies, and closure enforcement rules governing Problem Tasks and parent Problem records.
- Master the synchronization mechanics between Change Requests and Problems, including bidirectional field mapping and state transitions.
- Configure and execute the automated mass resolution of all linked child **Incidents** upon resolving the parent Problem.
- Solve enterprise case studies and score 100% on CIS-ITSM certification questions covering the Problem-to-Change lifecycle.

---

## 1. The Separation of Powers: Problem vs. Change

A foundational principle of enterprise IT governance (and ITIL 4) is the **Separation of Powers**:

```
+---------------------------------------------------------------------------------------------------+
|                                  THE REMEDIATION LIFECYCLE                                        |
+---------------------------------------------------------------------------------------------------+
  [PROBLEM MANAGEMENT]                   [CHANGE MANAGEMENT]                  [OPERATIONAL OUTCOME]
  "What is broken and how                "How do we safely deploy             "Production stability
   do we fix it?"                         the fix without disruption?"         restored permanently"
           |                                       |                                    |
           v                                       v                                    v
  - Identifies root cause                - Evaluates risk & impact            - Incidents eliminated
  - Validates workaround                 - Coordinates CAB approval           - Known error retired
  - Formulates code/config fix           - Schedules maintenance window       - Zero regression
  - Requests Change Request              - Manages implementation & backout   - Service SLA protected
+---------------------------------------------------------------------------------------------------+
```

### Why Problem Managers Must Not Apply Direct Fixes
1. **Uncontrolled Outage Risk:** An untested "quick fix" pushed by an engineer to resolve a problem can trigger a catastrophic cascading failure elsewhere in the infrastructure.
2. **Scheduling Conflicts:** An application patch cannot be deployed while the database is executing an end-of-quarter financial close. Change Management provides the global enterprise calendar and conflict detection engine.
3. **Audit & Regulatory Compliance:** Standards such as SOX, HIPAA, and PCI-DSS mandate that no production system modifications occur without formal segregation of duties, peer review, and authorization.

---

## 2. Spawning Change Requests from Problems

In ServiceNow, when a Problem investigation reaches the `Root Cause Analysis` or `Fix in Progress` stage, the permanent solution is submitted to Change Management via out-of-the-box UI Actions.

```mermaid
flowchart TD
    PRB[Problem Record: PRB0029011<br>State: Root Cause Analysis] --> Decision{Is the service currently<br>experiencing active P1<br>critical outage?}
    Decision -- Yes --> EMG[Spawn EMERGENCY Change<br>UI Action: Create Emergency Change]
    Decision -- No --> NRM[Spawn NORMAL Change<br>UI Action: Create Normal Change]
    EMG --> ECAB[Emergency CAB Fast-Track Approval]
    NRM --> CAB[Full Risk Assessment & CAB Review]
    ECAB --> IMP[Deploy Fix in Production]
    CAB --> IMP
    IMP --> VER{Fix Successful?}
    VER -- Yes --> RES[Problem Moves to RESOLVED<br>Auto-Resolves Child Incidents]
    VER -- No --> REV[Backout Executed<br>Problem Reverts to RCA]
```

### Normal Change vs. Emergency Change: Decision Matrix

| Evaluation Criterion | Normal Change Request | Emergency Change Request |
| :--- | :--- | :--- |
| **Out-of-the-Box UI Action** | **Create Normal Change** | **Create Emergency Change** |
| **Operational Urgency** | Non-emergency; workaround is active or incident volume is manageable. | Critical; ongoing major service outage or critical zero-day exploit with no viable workaround. |
| **Lead Time & Scheduling** | Scheduled inside standard maintenance windows (e.g., Sunday 02:00 UTC). | Immediate execution; bypasses standard lead-time policies. |
| **Approval Body** | Full Change Advisory Board (CAB) and Service Owner. | Emergency CAB (ECAB) or designated Incident Commander. |
| **Testing Requirement** | Comprehensive regression and staging validation documented. | Minimal or rapid sanity testing; retrospective post-mortem required. |

### Data Inheritance & Relationship Mapping
When a Change Request is created from a Problem record, ServiceNow automatically executes an initialization script (`ProblemUtils` or `ChangeUtils`) to inherit key context:

| Problem Field (`problem`) | Target Change Request Field (`change_request`) | Value & Behavior |
| :--- | :--- | :--- |
| `number` | `parent` / `problem_id` | Preserves bidirectional parent-child traceability. |
| `short_description` | `short_description` | Prefixed with context (e.g., "Remediate PRB0029011: ..."). |
| `cmdb_ci` | `cmdb_ci` | Ensures change conflict detection and risk calculators evaluate the affected CI. |
| `impact` / `urgency` | `impact` / `urgency` | Aligns priority models between problem and change teams. |
| `root_cause_summary` | `description` | Informs the CAB why this modification is required. |

---

## 3. Delegating Work via Problem Tasks (`problem_task`)

Complex enterprise problems cannot be solved by a single individual. For example, fixing a transaction timeout defect may require:
1. The **Database Administrator (DBA)** to capture query execution plans.
2. The **Core Network Team** to verify MTU settings across SD-WAN tunnels.
3. The **Software Development Team** to refactor Java connection pool settings.
4. The **QA Team** to execute load testing in staging.

ServiceNow handles this modular delegation through the **`problem_task`** table.

```
                         +-----------------------------------+
                         |      Parent Problem (problem)     |
                         |  Assigned to: Problem Coordinator |
                         +-----------------------------------+
                                           |
         +---------------------------------+---------------------------------+
         |                                 |                                 |
         v                                 v                                 v
+-----------------------+       +-----------------------+       +-----------------------+
|  PTASK001001 (RCA)    |       |  PTASK001002 (RCA)    |       |  PTASK001003 (General)|
|  Group: Database Team |       |  Group: Network Team  |       |  Group: QA Test Team  |
|  "Analyze slow query  |       |  "Check packet loss   |       |  "Verify fix in       |
|   execution plans"    |       |   on Core Switch 01"  |       |   staging load test"  |
+-----------------------+       +-----------------------+       +-----------------------+
```

### Types of Problem Tasks
When creating a `problem_task`, the system provides two distinct task categories (`problem_task_type`):

1. **Root Cause Analysis (RCA):**
   - **Purpose:** Used in the `Assess` or `Root Cause Analysis` state of the parent problem.
   - **Activity:** Assigned to specialized resolver groups to inspect logs, run diagnostic profilers, or isolate defect vectors.
2. **General:**
   - **Purpose:** Used in `Fix in Progress` or post-resolution verification.
   - **Activity:** Used for non-forensic operational activities, such as coordinating staging environment deployments, conducting post-implementation reviews, or writing runbooks.

### Problem Task State Machine

| State | Value | Description |
| :--- | :--- | :--- |
| **New** | `151` | The task has been created and assigned to a functional group queue. |
| **Assess** | `152` | The task assignee reviews requirements and assesses feasibility. |
| **Work in Progress** | `153` | The technical specialist is actively investigating or implementing. |
| **Closed** | `154` | The task has been completed successfully; technical notes documented. |
| **Cancelled** | `155` | The task was determined to be redundant or unnecessary. |

> [!IMPORTANT]
> **Enforcement Rule:** A parent Problem record **cannot** be moved to the `Resolved` or `Closed` state if any active child `problem_task` records remain in `New`, `Assess`, or `Work in Progress`. ServiceNow enforces this via the business rule `Validate Problem Task Closure`.

---

## 4. Mass Resolution of Linked Incidents

During a major recurring defect, hundreds of individual users may submit support tickets. Tracking and updating these tickets manually would consume days of administrative labor.

ServiceNow provides automated synchronization between parent Problems and child Incidents.

```
                             +----------------------------------+
                             |    PARENT PROBLEM: PRB0040112    |
                             |    State: Resolved (105)         |
                             |    Resolution Code: Fix Applied  |
                             +----------------------------------+
                                               |
                                (Auto-Resolution Engine)
                                               |
        +--------------------------------------+--------------------------------------+
        |                                      |                                      |
        v                                      v                                      v
+-------------------------------+  +-------------------------------+  +-------------------------------+
|     INCIDENT: INC0012901      |  |     INCIDENT: INC0012902      |  |     INCIDENT: INC0012903      |
| State: Resolved               |  | State: Resolved               |  | State: Resolved               |
| Res. Code: Solved (Permanently|  | Res. Code: Solved (Permanently|  | Res. Code: Solved (Permanently|
| Res. Notes: [Copied from PRB] |  | Res. Notes: [Copied from PRB] |  | Res. Notes: [Copied from PRB] |
+-------------------------------+  +-------------------------------+  +-------------------------------+
        |                                      |                                      |
        v                                      v                                      v
  (Caller Notified)                      (Caller Notified)                      (Caller Notified)
```

### The Synchronization Architecture:
1. **The Linkage Mechanism:**
   - Incidents link to a Problem either via the `problem_id` field on the `incident` record or through the **Incidents** related list on the Problem form.
2. **System Properties Governing Behavior:**
   - `problem.incident.resolve_related`: When set to `true`, resolving a Problem automatically prompts the coordinator or automatically resolves all associated active child incidents.
   - `glide.ui.incident_problem_resolve`: Controls modal behavior and field copy rules.
3. **Copied Fields:**
   - **Resolution Code (`close_code`):** Mapped from Problem resolution code (e.g., `Solved (Permanently)`).
   - **Resolution Notes (`close_notes`):** Automatically seeded with the Problem's `root_cause_summary` and resolution explanation:
     ```text
     "Resolved via parent Problem PRB0040112: Permanent patch deployed via CHG0030114. 
     Database connection pool limits expanded and leak patched."
     ```
4. **End-User Notification:**
   - As each incident enters the `Resolved` state, standard ServiceNow email notifications fire to the individual callers, giving them 5 business days to confirm resolution or reopen the ticket.

---

## 5. Step-by-Step Hands-On Guide: The Complete Remediation Workflow

### Scenario:
A memory leak in the billing calculation engine has caused 18 incidents over the past week (`PRB0055001`). The team has completed RCA and now needs to assign tasks, raise a Normal Change, deploy the fix, and automatically resolve all 18 incidents.

### Step 1: Create a Problem Task for Staging Verification
1. Open Problem `PRB0055001`.
2. Scroll to the **Problem Tasks** related list at the bottom of the form &rarr; Click **New**.
3. In the new `problem_task` form:
   - **Problem Task Type:** Select `General`.
   - **Short description:** `Validate patch v2.4.1 in Staging Environment under load`.
   - **Assignment group:** `QA Performance Testing`.
   - **Assigned to:** Select a QA engineer.
4. Click **Submit**.
5. Once the QA engineer finishes verification, they advance the task:
   - Click **Assess** &rarr; Click **Work in Progress** &rarr; Enter findings in Work notes &rarr; Click **Close Task**.

### Step 2: Spawn a Normal Change Request
1. On the parent Problem `PRB0055001` (now in state `Fix in Progress`), locate the form header.
2. Click the UI Action **Create Normal Change**.
3. ServiceNow opens a new record in `change_request`:
   - Verify that `short_description`, `cmdb_ci`, and `parent` are pre-populated.
4. Fill in the required Change fields:
   - **Justification:** `Permanent fix for recurring memory leak in Billing Engine (PRB0055001).`
   - **Implementation plan:** `Deploy Docker container image billing-calc:v2.4.1 to production cluster.`
   - **Backout plan:** `Rollback deployment to billing-calc:v2.4.0 tag.`
   - **Planned start date / Planned end date:** Select the approved maintenance window.
5. Click **Submit**.

### Step 3: Implement Change and Resolve Problem
1. Advance the Change Request through its standard governance lifecycle (`Assess` &rarr; `Authorize` &rarr; `Scheduled` &rarr; `Implement` &rarr; `Review` &rarr; `Closed`).
2. Return to Problem `PRB0055001`.
3. In the top header, click the **Resolve** UI Action.
4. A modal dialog appears:
   - **Resolution code:** Select `Solved (Permanently)`.
   - **Resolution notes:** Enter: `Memory leak resolved via deployment of billing-calc:v2.4.1 (CHG0090220).`
   - Check the box: **Resolve linked incidents**.
5. Click **Confirm**.

### Step 4: Verification of Mass Incident Closure
1. Check the Problem State: It is now **Resolved** (`105`).
2. Click the **Incidents** related list:
   - All 18 incidents now show State = **Resolved** (`6`).
   - Open any individual incident: The resolution notes contain the reference to `PRB0055001` and `CHG0090220`.

---

## 6. Real-World Enterprise Scenario

### Telecommunications Operator: The 5G Base Station Session Drop
**Context:** During an international sporting tournament, mobile subscribers connected to 14 metropolitan cell towers experienced sudden session terminations every 45 minutes. Over 1,200 automated incident alerts flooded the Network Operations Center (NOC).

```
   Incident Storm:
   - 1,200 network incidents logged against 14 Base Station CIs.
   - Core Problem: PRB0078120 created and assigned to Wireless Engineering.
```

**Execution of Problem-to-Change Remediation:**
1. **Problem Tasks:**
   - Wireless Engineering dispatched 3 parallel `problem_task` records:
     - PTASK01 (Firmware team): Analyze core dump from Antenna Controller 04.
     - PTASK02 (Radio frequency team): Verify signal interference on 3.5 GHz band.
     - PTASK03 (Vendor Nokia/Ericsson): Open high-priority OEM escalation ticket.
2. **Root Cause:**
   - Vendor OEM identified a buffer overflow bug in the gNodeB radio stack triggered when more than 8,000 devices transition between 4G and 5G dual-connectivity simultaneously.
3. **Remediation via Change:**
   - Vendor provided emergency patch `v11.8.4-hotfix`.
   - The team raised an **Emergency Change Request (`CHG0088901`)** from the Problem record.
   - Emergency CAB authorized deployment within 2 hours.
4. **Resolution & Mass Auto-Close:**
   - Once the patch was successfully flashed across all 14 towers, `PRB0078120` was marked **Resolved**.
   - With a single click, all 1,200 open network incidents were moved to **Resolved**, saving hundreds of hours of manual engineer effort and providing immediate status transparency to operations leadership.

---

## 7. Best Practices & Enterprise Anti-Patterns

### Best Practices
- **Never Leave Open Problem Tasks:** Before scheduling a Change Request, ensure all RCA problem tasks are closed with comprehensive technical documentation.
- **Traceability in Change Requests:** Always ensure the Change Request references the parent Problem in its `parent` or related records list. This provides auditors with the complete causal chain from incident to problem to change.
- **Post-Resolution Hold Period:** Leave the parent Problem in `Resolved` for 7 to 14 days before advancing to `Closed`. This allows the team to observe production telemetry and verify that the permanent change truly cured the defect without side effects.

### Common Anti-Patterns
- ❌ **Closing Linked Incidents prematurely:** Resolving child incidents when a workaround is communicated rather than when the incident caller's service is actually stabilized.
- ❌ **Using Problem Tasks for Unrelated Work:** Creating problem tasks to track routine administrative work that has no bearing on investigating or fixing the specific problem defect.
- ❌ **Bypassing Change Conflict Detection:** Submitting Emergency Changes from Problems during freeze periods without verifying whether another team is modifying dependent CMDB infrastructure.

---

## 8. Review & Certification Practice Questions

### Question 1 (CIS-ITSM Process Integration)
**When resolving a Problem record that has 25 child Incidents linked in its Incidents related list, what out-of-the-box ServiceNow mechanism allows the Problem Coordinator to update all child Incidents simultaneously?**
- A) A background script executing raw SQL `UPDATE` statements.
- B) The out-of-the-box Resolve dialog / Business Rule (`resolveRelatedIncidents`) that copies resolution notes and resolution codes down to all active child Incidents upon parent Problem resolution.
- C) Exporting the records to Microsoft Excel and re-importing via Easy Import.
- D) ServiceNow requires child incidents to be closed manually one-by-one to maintain SOX audit trails.

*Correct Answer: B*  
*Explanation:* ServiceNow provides native out-of-the-box synchronization logic. When a Problem transitions to `Resolved`, administrators can automatically propagate the resolution details, close codes, and close notes to all linked open incident records in a single transactional operation.

---

### Question 2 (Data Model & Schema)
**Which field on the `incident` table holds the direct foreign key reference to the parent `problem` record?**
- A) `parent_task`
- B) `problem_id`
- C) `cause_id`
- D) `rfc`

*Correct Answer: B*  
*Explanation:* The `problem_id` field on the `incident` table is a Reference field pointing directly to the `problem` table (`problem`), establishing the one-to-many relationship between a single problem and multiple symptomatic incidents.

---

### Question 3 (Problem Task Governance)
**What happens if a Problem Coordinator attempts to click the "Resolve" UI Action on a Problem record while one of its child `problem_task` records is still in the "Work in Progress" state?**
- A) The system automatically deletes the open problem task and resolves the problem.
- B) The system blocks the transition, displaying an error message that all problem tasks must be closed or cancelled before resolving the problem.
- C) The system reassigns the problem task to the System Administrator.
- D) The problem moves to Resolved, but the problem task state is changed to Suspended.

*Correct Answer: B*  
*Explanation:* ServiceNow enforces strict data integrity via business rules. A parent Problem cannot transition to `Resolved` or `Closed` while open child `problem_task` records remain unresolved.
