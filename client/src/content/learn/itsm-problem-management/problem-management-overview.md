---
title: "Problem Management Overview & Lifecycle"
description: "Master ServiceNow Problem Management fundamentals, contrasting Incident vs Problem, preventing recurrence, understanding the 6-stage lifecycle, table schemas, roles, and enterprise governance."
module: "Problem Management"
level: "Intermediate"
estimatedTime: 40
---

# Problem Management Overview & Lifecycle

## Learning Objectives
By completing this lesson, you will be able to:
- Clearly articulate the fundamental conceptual and operational differences between **Incident Management** and **Problem Management**.
- Explain the business and financial value of eliminating recurring incidents and decreasing Mean Time to Resolution (MTTR).
- Master the ServiceNow Problem Management lifecycle state machine (`New` &rarr; `Assess` &rarr; `Root Cause Analysis` &rarr; `Fix in Progress` &rarr; `Resolved` &rarr; `Closed`).
- Identify the data model, tables (`problem`), key fields, dictionary attributes, and role hierarchy (`problem_coordinator`, `problem_manager`, `problem_analyst`).
- Navigate the ServiceNow Problem workspace and classic form, performing state transitions through out-of-the-box (OOTB) UI actions.
- Recognize common enterprise anti-patterns such as treating Problem records as "mega-incidents" or closing problems without verifying long-term fix efficacy.
- Confidently answer Certified Implementation Specialist - ITSM (CIS-ITSM) exam questions and senior architect interview scenarios.

---

## 1. Introduction: Firefighters vs. Fire Investigators

In IT operations, disruptions to digital services are inevitable. When a payment gateway times out or an enterprise resource planning (ERP) database runs out of connection pools, business operations grind to a halt.

Two distinct disciplines address these disruptions:
1. **Incident Management (The Firefighter):** Focuses on restoring normal service operation as quickly as possible, minimizing business impact and meeting agreed Service Level Agreements (SLAs). If rebooting a crashed server restores customer checkouts within 5 minutes, Incident Management has completed its duty—even if the underlying memory leak remains untouched.
2. **Problem Management (The Fire Investigator):** Focuses on analyzing why the fire started, identifying underlying systemic defects, documenting temporary workarounds, and driving permanent architectural or code fixes to guarantee the fire never ignites again.

```
+-----------------------------------------------------------------------------------------+
|                                    SERVICE DISRUPTION                                   |
+-----------------------------------------------------------------------------------------+
         |                                                                |
         v                                                                v
+----------------------------------+            +-----------------------------------------+
|       INCIDENT MANAGEMENT        |            |           PROBLEM MANAGEMENT            |
| "How do we restore service now?" |            | "Why did it fail, and how do we prevent |
|                                  |            |  it from ever happening again?"         |
| Focus: Speed & Availability      |            | Focus: Root Cause & Prevention          |
| Metric: MTTR (Mean Time to Fix)  |            | Metric: Recurrence Rate & Defect Reduct.|
| Action: Reboot, Failover, Bypass |            | Action: Code Patch, Firmware, Redesign  |
+----------------------------------+            +-----------------------------------------+
```

Without mature Problem Management, an IT organization is trapped in a perpetual cycle of break-and-fix firefighting:
- The Service Desk solves the same printer spooler crash 40 times a week.
- Critical batch jobs crash every end-of-month financial cycle.
- Engineering teams waste thousands of hours restarting unstable microservices instead of shipping business features.

---

## 2. Incident vs. Problem: In-Depth Comparison

A common mistake made by junior administrators and organizations transitioning from legacy ticketing systems is confusing an Incident with a Problem. Let us analyze their contrasts across operational dimensions:

| Dimension | Incident Management (`incident`) | Problem Management (`problem`) |
| :--- | :--- | :--- |
| **ITIL 4 Definition** | An unplanned interruption to a service or reduction in the quality of an IT service. | A cause, or potential cause, of one or more prior or future incidents. |
| **Primary Goal** | Rapid restoration of normal service operation with minimal downtime. | Identify root cause, provide workarounds, and eliminate recurring incidents. |
| **Time Horizon** | Tactical, immediate, minutes-to-hours SLA clock. | Strategic, investigative, days-to-weeks structured project flow. |
| **Success Criteria** | Service is restored (even if temporary via a restart or bypass). | Root cause identified, permanent fix deployed, recurrence rate reduced to zero. |
| **Data Relationship** | Many Incidents can be child records of one Problem record (`incident.problem_id`). | One Problem record can link and synchronize many related Incident records. |
| **Target Output** | Incident Resolution Code & Notes (e.g., "Service restarted"). | Root Cause Summary, Known Error Article (KEDB), Workaround, Change Request (`change_request`). |
| **SLA Measurement** | Response SLA & Resolution SLA (strictly penalizes outage time). | OLA / Resolution Target (focused on quality of investigation rather than rushed closure). |

> [!IMPORTANT]
> A Problem record is **not** an escalation tier for a stubborn Incident. Never convert an Incident into a Problem simply because the tier-2 team failed to resolve it within SLA. Incidents stay open until the service is restored; Problems exist independently to eliminate the defect.

---

## 3. The End-to-End Problem Lifecycle

Modern ServiceNow ITSM (powered by the ITIL 4 Problem Management Best Practice plugin `com.snc.best_practice.problem.madrid`, the standard baseline across Utah, Vancouver, Washington DC, and Xanadu) implements a state model built on the ITIL 4 lifecycle:

```mermaid
stateDiagram-v2
    [*] --> New: Logged / Triaged
    New --> Assess: Click 'Assess'
    Assess --> RootCauseAnalysis: Click 'Confirm' (Problem Accepted)
    Assess --> Closed: Click 'Duplicate' / 'Cancel'
    RootCauseAnalysis --> FixInProgress: Click 'Start Fix' (RCA Documented)
    RootCauseAnalysis --> Resolved: Click 'Accept Risk' / 'Cancel'
    FixInProgress --> Resolved: Click 'Resolve' (Fix Applied / Change Complete)
    Resolved --> Closed: Automated timer / Click 'Close'
    Closed --> [*]
```

### Stage 1: New (State Value: `101`)
- **Trigger:** A problem is logged manually by an engineer, created directly from a Major Incident, or triggered by automated threshold alerts.
- **Activities:**
  - Basic details captured: `short_description`, `description`, impacted `cmdb_ci`, `service`, and initial `urgency`/`impact`.
  - Assigned to an intake queue or Problem Coordinator for initial triage.
- **Exit Action:** The Problem Coordinator clicks **Assess** to move the record to `Assess` state.

### Stage 2: Assess (State Value: `102`)
- **Activities:**
  - The Problem Coordinator validates whether this issue genuinely constitutes a Problem.
  - Checks if an existing Problem record already tracks this defect (if duplicate, links via `duplicate_of` and cancels).
  - Assigns the record to the appropriate technical resolver group (e.g., Database Engineering, Core Network Operations).
- **Exit Action:**
  - The resolver group clicks **Confirm** if the problem warrants technical investigation &rarr; moves to `Root Cause Analysis`.
  - Or clicks **Duplicate** / **Cancel** if invalid.

### Stage 3: Root Cause Analysis (State Value: `103`)
- **Activities:**
  - Resolver engineers actively investigate log files, code commits, thread dumps, and infrastructure metrics.
  - If a temporary stabilization procedure is discovered, it is entered into the `workaround` field and published to linked incidents and the Knowledge Base.
  - The technical team creates **Problem Tasks (`problem_task`)** to delegate sub-investigations (e.g., asking storage admin to inspect SAN latency while app admin profiles JVM heap).
- **Exit Action:**
  - Once the root cause is identified and documented in `root_cause_summary`, the team clicks **Start Fix** &rarr; moves to `Fix in Progress`.
  - If the fix is deemed commercially or technically impossible (e.g., legacy mainframe decommission scheduled next quarter), the team enters justification and clicks **Accept Risk** &rarr; moves directly to `Resolved`.

### Stage 4: Fix in Progress (State Value: `104`)
- **Activities:**
  - Remediation is actively developed, tested, and scheduled.
  - In enterprise environments, fixing a production problem almost always requires a **Change Request (`change_request`)** to alter code, patch firmware, or modify infrastructure.
  - Problem tasks of type `General` or `Root Cause Analysis` can track deployment verification.
- **Exit Action:** Once the Change Request is successfully implemented and tested, the Problem Coordinator clicks **Resolve** &rarr; moves to `Resolved`.

### Stage 5: Resolved (State Value: `105`)
- **Activities:**
  - The permanent fix is live in production.
  - ServiceNow automatically executes business rules to synchronize resolution details across all linked incidents (if configured).
  - A Post-Incident Review (PIR) or Post-Mortem may be attached.
  - The system initiates an auto-closure timer (e.g., 7 days) to monitor production stability.
- **Exit Action:** The Problem Coordinator manually clicks **Close**, or the auto-close scheduled job marks it `Closed`.

### Stage 6: Closed (State Value: `106`)
- **Activities:**
  - Record becomes read-only.
  - Historical data contributes to trend analytics and machine learning clustering models.

---

## 4. Tables, Fields, and Role Architecture

### Key Database Tables
ServiceNow implements Problem Management using two primary tables extending the `task` table:

```
        +-----------------------------------------+
        |                  task                   |
        +-----------------------------------------+
                 |                       |
                 v                       v
    +-------------------------+   +-------------------------------+
    |         problem         |   |         problem_task          |
    | (Parent Problem Record) |   | (Modular Sub-Task Delegation) |
    +-------------------------+   +-------------------------------+
```

1. **`problem` Table:**
   - Base table: Extends `task`.
   - Stores the parent problem case, state lifecycle, root cause findings, workaround, and links to incidents and change requests.
2. **`problem_task` Table:**
   - Base table: Extends `task`.
   - Stores granular work assigned to different specialist groups (e.g., Investigation, Fix implementation, Post-fix verification).

### Core Fields on `problem`

| Field Name | Column Name | Type | Description |
| :--- | :--- | :--- | :--- |
| **Number** | `number` | String (Prefix: PRB) | Unique autogenerated identifier (e.g., PRB0040012). |
| **State** | `state` | Integer (Choice) | `101` (New), `102` (Assess), `103` (RCA), `104` (Fix in Progress), `105` (Resolved), `106` (Closed). |
| **Configuration Item** | `cmdb_ci` | Reference (`cmdb_ci`) | The primary CI suspected or verified as containing the flaw. |
| **First Reported By Task**| `first_reported_by_task`| Reference (`task`) | The original Incident or Major Incident that spawned this Problem. |
| **Root Cause Summary** | `root_cause_summary` | String (Multi-line) | Detailed technical description of what caused the failure. |
| **Workaround** | `workaround` | String (Multi-line) | Documented manual or automated bypass for immediate incident relief. |
| **Workaround Applied** | `workaround_applied` | Boolean | Flag indicating whether a workaround is currently mitigating symptoms. |
| **Cause Code** | `cause_code` | Choice | Categorization (e.g., `Software Defect`, `Hardware Failure`, `Human Error`, `Vendor Issue`). |
| **Duplicate Of** | `duplicate_of` | Reference (`problem`) | Links redundant problems to the master investigation record. |

### Role Hierarchy & Access Controls

```
               +---------------------------+
               |      problem_admin        |  (System Admin / Governance Lead)
               +---------------------------+
                             |
                             v
               +---------------------------+
               |     problem_manager       |  (Owns process, approves risk acceptance)
               +---------------------------+
                             |
                             v
               +---------------------------+
               |    problem_coordinator    |  (Triages, facilitates RCA, oversees lifecycle)
               +---------------------------+
                             |
                             v
               +---------------------------+
               |      problem_analyst      |  (Investigates technical root cause & tasks)
               +---------------------------+
```

- **`problem_admin`**: Full administrative configuration authority over categories, state flows, UI actions, and properties.
- **`problem_manager`**: Executive operational oversight; authorizes **Accept Risk** actions, reopens closed problems, and conducts Post-Implementation Reviews.
- **`problem_coordinator`**: Manages problem intake, coordinates cross-functional teams, drives the lifecycle transitions from Assess to Resolved.
- **`problem_analyst`**: Assigned to investigate the technical root cause, document workarounds, and fulfill assigned `problem_task` records.
- **`problem_task_analyst`**: Focused role for domain specialists assigned specific granular problem tasks without needing broad problem write access.

---

## 5. Step-by-Step Hands-On Guide: Creating and Driving a Problem

### Scenario:
A production payment microservice (`PayFlow-API`) experienced three memory saturation outages during flash sale events. We will create a Problem record, move it through triage, perform RCA, document a workaround, and initiate remediation.

### Step 1: Create Problem from Incident
1. In the Application Navigator, enter `Incidents` &rarr; Open the latest incident (e.g., `INC0010944`).
2. Right-click the form header (or click the context menu) &rarr; select **Create Problem**.
3. ServiceNow automatically populates:
   - `first_reported_by_task` = `INC0010944`
   - `cmdb_ci` = Copied from Incident (`PayFlow-API`)
   - `short_description` and `description` = Seeded from Incident.
4. Click **Submit**. A new record `PRB0001050` is generated in state `New`.

### Step 2: Transition to Assess and Confirm Investigation
1. Open `PRB0001050`. Verify the details.
2. In the top right header, click the **Assess** UI Action button.
   - The State shifts to **Assess** (`102`).
3. Set the **Assignment group** to `Payment Platform Engineering` and choose an **Assigned to** engineer.
4. Click **Confirm**.
   - The State shifts to **Root Cause Analysis** (`103`).

### Step 3: Document Workaround and Communicate to Incidents
1. Under the **Analysis** form section:
   - In the **Workaround** field, enter:
     ```text
     WORKAROUND:
     Execute automated container recycle via Kubernetes CLI:
     kubectl rollout restart deployment/payflow-api-prod -n payments
     This clears the leaked native memory buffer without transaction data loss.
     ```
2. Click the **Communicate Workaround** UI Action.
   - **System Behavior:** ServiceNow updates the Workaround field on all active incidents linked in the `Incidents` related list, alerting Service Desk agents instantly!

### Step 4: Complete RCA and Move to Fix in Progress
1. Enter the verified findings into **Root Cause Summary**:
   - *"Unclosed JDBC database connections in the invoice reconciliation worker thread pool lead to gradual heap exhaustion under concurrent throughput exceeding 120 req/sec."*
2. Select **Cause Code** = `Software Defect`.
3. Click the **Start Fix** UI Action.
   - The State shifts to **Fix in Progress** (`104`).

---

## 6. Real-World Enterprise Scenario

### Financial Banking Case Study: The Midnight Settlement Failure
**Context:** An international retail bank processes batch automated clearing house (ACH) transfers nightly between 00:00 and 03:00 UTC. Every Monday night, the batch job terminated abruptly with exit code `137` (Out of Memory).

```
   Incident History:
   - Monday Wk 1: INC09201 -> Service desk restarted batch job manually -> Recovered.
   - Monday Wk 2: INC09412 -> Service desk restarted batch job manually -> Recovered.
   - Monday Wk 3: INC09789 -> Major Incident declared. Executive escalation.
```

**Problem Management Intervention:**
1. Problem Coordinator logs `PRB0032900` linking all 3 incidents.
2. Dispatches two parallel `problem_task` records:
   - PTASK01 (Database Admin): Examine lock contention during settlement.
   - PTASK02 (Platform Engineer): Profile Java heap memory dumps at crash timestamp.
3. **RCA Finding:** Weekend transaction volumes accumulated over 48 hours generated 4x more records than weekday batches. The JVM heap allocation was hardcoded to 4 GB in the legacy startup script from 2018.
4. **Remediation:**
   - Normal Change Request (`CHG0050110`) raised from PRB0032900.
   - Heap max parameter `-Xmx` updated to 16 GB with container auto-scaling.
5. **Outcome:** Zero batch failures over subsequent 12 months, saving an estimated $420,000 in regulatory penalty exposure.

---

## 7. Best Practices vs. Common Anti-Patterns

### Best Practices
- **Segregate Duties:** Maintain separation between Incident and Problem roles. Incident handlers prioritize uptime; Problem analysts prioritize meticulous root-cause determination.
- **Link All Symptomatic Incidents:** Always relate incoming recurring tickets to the parent Problem. This aggregates true downtime metrics and enables one-click mass updates via **Communicate Workaround** and **Resolve**.
- **Leverage Problem Tasks:** Use `problem_task` records rather than reassigned parent problem records back and forth between silos. Parallel investigations reduce Mean Time to Identify Root Cause (MTTI).
- **Enforce Cause Codes:** Never allow a problem to resolve with an empty `cause_code` or generic "Unknown" without Problem Manager sign-off.

### Common Anti-Patterns to Avoid
- ❌ **The "Mega-Incident" Anti-pattern:** Keeping a Problem record open for 4 hours during an active outage and using it to run conference bridges. Major Incident Management manages the bridge; Problem Management conducts the post-mortem.
- ❌ **Closing Problems at Workaround:** Marking a Problem "Closed" the moment a workaround is found. A workaround is merely an operational band-aid; the underlying vulnerability remains open until permanently fixed or accepted via formal governance.
- ❌ **Bypassing Change Management:** Developers applying direct hotfixes to production infrastructure under the banner of "Problem Resolution" without submitting a linked Change Request.

---

## 8. Review & Certification Practice Questions

### Question 1 (CIS-ITSM Scenario)
**An organization notices that when a Problem record moves to the `Resolved` state, linked Incidents remain in the `On Hold` state. What out-of-the-box configuration or action controls the automated resolution of linked Incidents?**
- A) Business Rule: `SNC - Incident problem closer` controlled by the system property `glide.ui.incident_problem_resolve`.
- B) System property `problem.incident.resolve_related` set to true and selecting the "Resolve Incidents" UI Action or setting.
- C) Workflow scratchpad script on `task_sla`.
- D) Incidents can never be automatically resolved from a Problem in ServiceNow due to ITIL 4 audit compliance restrictions.

*Correct Answer: B*  
*Explanation:* ServiceNow provides out-of-the-box properties (such as `problem.incident.resolve_related` or the Resolve Incident dialog options) enabling Problem Coordinators to resolve all associated child incidents upon solving the parent problem, automatically copying resolution notes and codes.

---

### Question 2 (Architecture & Data Model)
**Which ServiceNow table directly stores sub-tasks assigned to different engineering teams during a Root Cause Analysis investigation?**
- A) `incident_task`
- B) `task_ci`
- C) `problem_task`
- D) `change_task`

*Correct Answer: C*  
*Explanation:* The `problem_task` table extends `task` and allows the Problem Coordinator to divide investigative or fix-related labor across multiple assignment groups concurrently without altering the parent problem's primary assignment.

---

### Question 3 (Lifecycle States)
**If a technical team discovers that resolving an identified root cause is technically impossible without replacing an unsupported legacy hardware appliance scheduled for retirement in 60 days, what is the approved ServiceNow state progression?**
- A) Move state to `Cancelled` and delete the record.
- B) In the `Root Cause Analysis` state, click the `Accept Risk` UI Action with Problem Manager authorization to move to `Resolved`.
- C) Keep the problem in `Fix in Progress` indefinitely until the hardware is decommissioned.
- D) Change the problem Priority to P5 - Planning and assign it to the vendor.

*Correct Answer: B*  
*Explanation:* When a root cause is known but permanent remediation is economically or operationally infeasible, ITIL and ServiceNow prescribe **Accept Risk**. This generates a Known Error, archives the risk rationale, and transitions the problem to `Resolved` without leaving stale tasks open.

---

## 7. Official Documentation & References
- [ServiceNow Product Documentation: Problem Management](https://docs.servicenow.com)
- [ServiceNow ITIL 4 Problem Management Best Practices](https://support.servicenow.com)
