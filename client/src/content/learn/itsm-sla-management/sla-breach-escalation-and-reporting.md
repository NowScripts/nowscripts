# SLA Breach, Escalation, and Reporting

Tracking commitments is meaningless without robust execution monitoring. In ServiceNow, the runtime status of an agreement is tracked on the **Task SLA (`task_sla`)** table. When an SLA approaches or crosses its threshold, automated workflows fire multi-tier escalations, notify management, and log critical compliance telemetry.

This lesson explores runtime task SLA records, the mathematical differences between business and actual elapsed time, SLA workflow and Flow Designer escalation triggers, the SLA repair engine, and breach reporting.

---

## 1. Anatomy of the Task SLA Record (`task_sla`)

When a task matches an SLA definition, the SLA engine instantiates a record in the `task_sla` table and links it via a related list to the parent task.

```
                          TASK RECORD: INC0010945 (Priority 1)
                                        |
                      +-----------------+-----------------+
                      |                                   |
              [task_sla Record #1]                [task_sla Record #2]
              P1 Incident Response SLA            P1 Incident Resolution SLA
              Target: Response                    Target: Resolution
              Stage: Completed                    Stage: In Progress
              Has breached: False                 Has breached: False
              Elapsed %: 25.0%                    Elapsed %: 78.4%
```

### Key Fields on `task_sla`

| Field Label | Database Column | Type | Architectural Purpose |
| :--- | :--- | :--- | :--- |
| **Task** | `task` | Reference (`task`) | Foreign key linking to the parent ticket (Incident, Problem, Change, Catalog Task). |
| **SLA Definition** | `sla` | Reference (`contract_sla`) | Pointer to the governing policy definition. |
| **Stage** | `stage` | Choice | Current lifecycle state: `in_progress`, `paused`, `completed`, `cancelled`. |
| **Has breached** | `has_breached` | Boolean | `true` if business elapsed time exceeded the agreed duration before completion. |
| **Actual elapsed time** | `duration` | GlideDuration | Total continuous wall-clock time passed since SLA start. |
| **Business elapsed time**| `business_duration` | GlideDuration | Time passed that fell inside the designated schedule window. |
| **Actual elapsed %** | `percentage` | Decimal | $\frac{\text{Actual Elapsed Time}}{\text{Total SLA Duration}} \times 100$ |
| **Business elapsed %** | `business_percentage`| Decimal | $\frac{\text{Business Elapsed Time}}{\text{Agreed Business Duration}} \times 100$ |
| **Planned end time** | `planned_end_time` | GlideDateTime | Calculated future timestamp when the SLA will breach (shifts during pause periods). |
| **Original breach time** | `original_breach_time`| GlideDateTime | Baseline breach timestamp before any pauses were applied. |
| **Business pause duration**| `business_pause_duration`| GlideDuration | Cumulative schedule-eligible time spent in `paused` state. |

---

## 2. Business Elapsed vs. Actual Elapsed Time

One of the most frequent sources of confusion for stakeholders is the divergence between **Actual Time** and **Business Time**:

```
Scenario: A 10-hour SLA under an 8x5 Schedule (08:00 - 17:00 M-F)
Created: Friday at 15:00.
Resolved: Monday at 11:00.

FRIDAY:
15:00 to 17:00 = 2 Calendar Hours, 2 Business Hours

SATURDAY & SUNDAY:
48 Calendar Hours passed, 0 Business Hours consumed

MONDAY:
08:00 to 11:00 = 3 Calendar Hours, 3 Business Hours

FINAL CALCULATIONS:
+-----------------------------------------------------------+
| Actual Elapsed Time:   68 Hours (Wall-clock time)         |
| Business Elapsed Time: 5 Hours (Within 8x5 schedule)      |
| SLA Target Duration:   10 Hours                           |
| Result:                ACHIEVED (5h / 10h = 50% consumed) |
+-----------------------------------------------------------+
```

### Mathematical Comparison

| Dimension | Actual Elapsed Time (`duration`) | Business Elapsed Time (`business_duration`) |
| :--- | :--- | :--- |
| **Clock Source** | 24x7 astronomical wall-clock (UTC). | Schedule engine (`cmn_schedule`). |
| **Schedule Awareness** | Completely ignores schedules, shifts, weekends, and holidays. | Pauses during non-working hours and exclude periods (holidays). |
| **Breach Determination**| Determines breach **only** if the SLA definition has *No Schedule* (24x7). | **Primary driver** of `has_breached` for all scheduled SLAs. |
| **Reporting Purpose** | Measures absolute customer wait experience. | Measures operational team compliance against contracted working hours. |

---

## 3. SLA Workflows and Flow Designer Automation

When a `task_sla` record is created, ServiceNow launches an associated workflow or Flow to handle warnings, notifications, and task updates.

### The Default SLA Workflow Architecture

The standard workflow (`Default SLA workflow`) uses **SLA Percentage Timers** rather than absolute durations. This makes a single workflow reusable across both 30-minute SLAs and 5-day SLAs!

```mermaid
flowchart LR
    Start([SLA Starts]) --> W50[Wait for 50% of SLA Duration]
    W50 --> N50[Send 50% Warning Notification]
    N50 --> W75[Wait for 75% of SLA Duration]
    W75 --> N75[Send 75% Critical Warning Notification]
    N75 --> W100[Wait for 100% of SLA Duration]
    W100 --> Breached[Trigger SLA Breach Event & Notify IT Leadership]
```

### Standard Multi-Tier Escalation Path

| Threshold | Event Generated | Notification Recipient | Operational Action |
| :--- | :--- | :--- | :--- |
| **50% Consumed** | `sla.warning` (at 50%) | Assigned To technician | Informational alert: *"Your incident has consumed half of its SLA window."* |
| **75% Consumed** | `sla.warning` (at 75%) | Assigned To + Assignment Group Manager | Warning alert: Ticket re-prioritized on queue dashboard; manager pinged. |
| **100% Breached** | `sla.breach` | Incident Commander, Major Incident Manager, Service Owner | Breach logged: Task escalation flag checked; RCA required for P1/P2. |

> [!NOTE]
> **How SLA Timers Handle Pauses:**
> SLA Percentage Timers inside Workflow and Flow Designer automatically adjust dynamically. If a ticket transitions to `Paused`, the workflow timer pauses its execution thread. When resumed, the timer recalculates remaining time before firing the next threshold.

---

## 4. Asynchronous Engine: The `SLA update (read only)` Job

How does ServiceNow know an SLA breached if no user has opened or updated the incident for 3 hours?

ServiceNow runs a critical scheduled job: **`SLA update (read only)`** (running every minute by default).

```
                      +------------------------------------------+
                      |         Scheduled Job: Every 1 Min       |
                      |          "SLA update (read only)"        |
                      +--------------------+---------------------+
                                           |
                                           v
                      +------------------------------------------+
                      | Queries active `task_sla` records        |
                      | where stage = 'in_progress'              |
                      +--------------------+---------------------+
                                           |
                                           v
                      +------------------------------------------+
                      | Calculates current elapsed % in-memory   |
                      | If planned_end_time < current_time:      |
                      |   -> Sets has_breached = true            |
                      |   -> Fires sla.breach event              |
                      +------------------------------------------+
```

This architecture ensures high-volume instances do not suffer lock contention: calculations are lightweight and trigger notifications in near-real-time without writing heavy database updates unless state changes occur.

---

## 5. SLA Repair: Fixing Historical Inaccuracies

Configuration mistakes happen. For example, an administrator accidentally configures a P1 SLA with an 8x5 schedule instead of a 24x7 schedule, causing 500 incidents to breach inaccurately over a holiday weekend.

ServiceNow provides the **SLA Repair** utility (`SLARepair` Script Include) to fix historic data:

```
+-----------------------------------------------------------------------------------+
|                              SLA REPAIR WORKFLOW                                  |
+-----------------------------------------------------------------------------------+
| 1. Administrator selects target task records (e.g., from an Incident list).       |
| 2. Action: Click "Repair SLAs".                                                   |
| 3. System creates background execution thread (`sla_repair_log`).                 |
| 4. Evaluates historical audit logs (`sys_audit`) against current SLA definitions. |
| 5. Reconstructs original timeline, deletes corrupt task_sla, and recreates valid  |
|    task_sla records with accurate elapsed times and breach flags.                 |
+-----------------------------------------------------------------------------------+
```

### Running SLA Repair via Server-Side Script:

```javascript
// Server-Side Background Script: Repair SLAs on a specific Incident
var grIncident = new GlideRecord('incident');
if (grIncident.get('number', 'INC0010945')) {
    var slaRepair = new SLARepair();
    slaRepair.setMode(SLARepair.MODE_REPAIR); // Or SLARepair.MODE_PREVIEW to simulate
    slaRepair.repairByGlideRecord(grIncident);
    gs.info('SLA Repair completed for ' + grIncident.getValue('number'));
}
```

---

## 6. Service Level Reporting & Breach Analysis

Enterprise management tracks Service Level performance through standard key performance indicators (KPIs):

### 1. SLA Achievement Rate (%)
$$\text{SLA Compliance Rate} = \left( \frac{\text{Count of Completed task\_sla with has\_breached = false}}{\text{Total Completed task\_sla records}} \right) \times 100$$

### 2. Standard SLM Dashboards & Reports

| Report Title | Source Table | Filter Query | Chart Type |
| :--- | :--- | :--- | :--- |
| **Incidents at Risk (>75% Consumed)** | `task_sla` | `stage = in_progress AND business_percentage > 75 AND task.active = true` | Single Score / Gauge |
| **Monthly Breach Rate by Assignment Group** | `task_sla` | `stage = completed AND has_breached = true AND sys_created_on = Last Month` | Bar Chart (Grouped by `task.assignment_group`) |
| **Average Business Elapsed Time by Service**| `task_sla` | `stage = completed AND task.sys_class_name = incident` | Bar Chart (Aggregated by `task.business_service`) |

---

## 7. Senior Technical Interview Questions & Answers

### Q1: What is the purpose of `original_breach_time` versus `planned_end_time` on the `task_sla` record?
**Answer:**
- `original_breach_time` is calculated strictly at the moment the SLA attaches, assuming zero pause time. It never changes throughout the ticket's life.
- `planned_end_time` represents the dynamic, true deadline. Every minute the task spends in a `paused` state (e.g., awaiting customer feedback), the `planned_end_time` is pushed forward by that paused duration.

### Q2: Why is the `SLA Percentage Timer` preferred over absolute duration timers in SLA workflows?
**Answer:** The `SLA Percentage Timer` dynamically reads the target duration from the related `contract_sla` definition. If a company manages 200 SLA definitions with durations ranging from 15 minutes to 30 days, using percentage timers (50%, 75%, 100%) allows all 200 definitions to share **one single universal workflow**. Using absolute timers would require authoring and maintaining 200 separate workflows.

### Q3: An incident's SLA breached, but the assigned technician claims the ticket was resolved before the breach time. How do you investigate?
**Answer:**
1. Open the `task_sla` record and inspect `end_time` vs. `planned_end_time`.
2. Inspect the **History -> Calendar** or `sys_audit` of the Incident to find the exact timestamp the technician set `state = Resolved`.
3. If the technician updated the record after the breach, the breach is valid.
4. If the incident was updated before the breach but the SLA engine did not register the stop condition until later, check for asynchronous update delays, custom business rules aborting SLA updates, or run `SLARepair` to verify against the audit log.
