# Service Level Agreements (SLAs) in Workplace Service Delivery

If an employee reports a gas smell or a flooded restroom, waiting three days for an initial response is unacceptable. Conversely, if someone requests a replacement plant or an extra monitor stand, expecting on-site maintenance within twenty minutes is unrealistic and wasteful.

To balance expectations, prioritize critical emergencies, and measure operational efficiency, organizations configure **Service Level Agreements (SLAs)** in Workplace Service Delivery.

In this lesson, we will explore how ServiceNow's native SLA engine powers Workplace Case Management, configure Response vs. Resolution SLAs, set up business schedules, manage pause conditions, and analyze breach escalations.

---

## The Purpose of SLAs in Workplace Operations

In physical workplace management, an SLA is a formalized agreement defining the maximum acceptable timeframe to acknowledge and resolve service requests or facility failures.

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Set Clear Expectations for Hybrid Workers                │
│    Employees know exactly when a technician will arrive     │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Prioritize Critical Safety & Environmental Hazards       │
│    Active water leaks and power faults jump ahead in queue  │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Enforce External Contractor Contracts (IFM Vendors)      │
│    Hold vendors (CBRE, JLL, ISS) to contractual performance │
└─────────────────────────────────────────────────────────────┘
```

---

## Response SLAs vs. Resolution SLAs vs. OLAs

A robust WSD implementation utilizes three complementary SLA metrics:

```mermaid
flowchart LR
    Submit[Case Submitted] -->|Response SLA Starts| Ack[Technician Accepts Case\nState: Work in Progress]
    Ack -->|Resolution SLA Continues| Fix[Work Completed\nState: Resolved]
    
    subgraph "Response SLA (e.g., 30 mins)"
    Submit -.-> Ack
    end

    subgraph "Resolution SLA (e.g., 4 hours)"
    Submit -.-> Fix
    end
```

### 1. Response SLA
* **Definition**: The time elapsed between when a case is created and when a workplace coordinator or technician acknowledges it and initiates work.
* **Start Condition**: `state == 1 (Submitted)`.
* **Stop Condition**: `state IN (2 - Work in Progress, 6 - Resolved, 7 - Closed)`.
* **Why it matters**: Gives employees peace of mind that their emergency has been seen and someone is responding.

### 2. Resolution SLA
* **Definition**: The total time from case submission until the physical problem is verified repaired.
* **Start Condition**: `state == 1 (Submitted)`.
* **Stop Condition**: `state IN (6 - Resolved, 7 - Closed)`.
* **Pause Condition**: `state == 3 (Awaiting Info / On Hold)`.

### 3. Operational Level Agreements (OLAs)
* **Definition**: Internal agreements between internal departments (e.g., between Workplace Facilities and IT Network Support for restoring conference room Wi-Fi).

---

## Target Matrix: Priority, Schedules & Durations

Because physical facilities operate under varying urgency levels, SLA definitions must reflect both priority and operational hours:

| Priority | Example Workplace Issue | Schedule | Target Response SLA | Target Resolution SLA |
| :--- | :--- | :--- | :--- | :--- |
| **P1 - Critical** | Main power outage on floor, raw sewage leak, building fire alarm defect. | **24x7 Continuous** | **15 Minutes** | **2 Hours** |
| **P2 - High** | Executive boardroom screen down before board meeting, HVAC down in entire wing. | **24x7 Continuous** | **30 Minutes** | **4 Hours** |
| **P3 - Moderate** | Single desk height-adjuster jammed, single restroom sink clogged. | **8x5 Weekdays** (Excl. Holidays) | **2 Hours** | **1 Business Day (8 hrs)** |
| **P4 - Low** | Scuffed drywall paint, squeaky door hinge, minor furniture smudge. | **8x5 Weekdays** | **4 Hours** | **3 Business Days (24 hrs)** |
| **P5 - Planning** | Bulk desk relocation next quarter, seasonal plant rotation. | **8x5 Weekdays** | **1 Business Day** | **10 Business Days** |

---

## Configuring a Workplace SLA Definition

SLAs are created in the standard ServiceNow table `contract_sla`. Let's examine the exact configuration for a **P1 Critical Workplace Emergency Resolution SLA**:

```
+--------------------------------------------------------------------------+
|                  SLA Definition: WSD - P1 Emergency Resolution           |
+--------------------------------------------------------------------------+
|  Table:             Workplace Case [sn_wsd_case_workplace_case]          |
|  Target:            Resolution                                           |
|  Duration:          2 Hours                                              |
|  Schedule:          24x7 Any time                                        |
|  Timezone:          Location of Workplace Site (e.g., Campus Timezone)   |
+--------------------------------------------------------------------------+
|  START CONDITION:                                                        |
|  - Active is true                                                        |
|  - Priority is 1 - Critical                                              |
|  - State is Submitted                                                    |
+--------------------------------------------------------------------------+
|  PAUSE CONDITION:                                                        |
|  - State is Awaiting Info                                                |
|  - On Hold Reason is Awaiting Parts OR Awaiting Customer                 |
+--------------------------------------------------------------------------+
|  STOP CONDITION:                                                         |
|  - State is one of (Resolved, Closed)                                    |
+--------------------------------------------------------------------------+
|  RESET CONDITION:                                                        |
|  - Priority changes from any value to 1 - Critical                       |
+--------------------------------------------------------------------------+
```

> [!IMPORTANT]
> **Timezone Precision**: In global enterprises, never configure your SLA to use the server's local timezone. Always set the SLA definition's **Timezone Source** to `"The Location's Timezone"` or `"The Caller's Timezone"`. An 8x5 business hour SLA for a case in Tokyo must count Japanese business hours, not California headquarters hours!

---

## Escalation Paths and Breach Warnings

When an SLA clock is running down, ServiceNow's **SLA Workflow / Flow Engine** proactively fires alerts at predetermined milestone thresholds:

```
[ Case Created: 2-Hour SLA Timer Starts ]
                     │
                     ▼
          [ 50% Time Elapsed (1 Hour) ]
          - Action: Subtle flag in Workplace Workspace queue.
                     │
                     ▼
          [ 75% Time Elapsed (1.5 Hours) ]
          - Action: Automated Push notification to assigned technician.
          - Action: Work note added: "Warning: SLA at 75% threshold."
                     │
                     ▼
          [ 100% BREACH (2 Hours Elapsed) ]
          - Action: Case highlighted in red in Workplace Central.
          - Action: High-priority SMS / Teams alert dispatched to Facilities Manager.
          - Action: Incident flagged for Monthly Vendor Contract Penalty Review.
```

### Proactive Notification using Flow Designer
Instead of legacy SLA workflows, modern ServiceNow implementations trigger a subflow triggered by `task_sla` updates where `percentage >= 75`:
* Sends an actionable Microsoft Teams card to the on-duty shift supervisor: *"Workplace Case WPC0010482 (Water Leak) has 30 minutes remaining before SLA breach. Click here to reassign or escalate."*

---

## Measuring SLA Performance in Workplace Central

Facilities leadership tracks performance metrics through **Workplace Central** and **Performance Analytics**:

```
+--------------------------------------------------------------------------+
|                  Workplace Central - SLA Compliance Hub                  |
+--------------------------------------------------------------------------+
|  Overall SLA Compliance Rate:   96.4%   ▲ 1.2% vs last month             |
|  P1 Resolution Compliance:      98.8%   (Goal: > 98%)                    |
|  P3 Resolution Compliance:      94.1%   (Goal: > 90%)                    |
+--------------------------------------------------------------------------+
|  Top Breach Factors:                                                     |
|  1. Backordered HVAC filter components (34% of breaches)                 |
|  2. Vendor technician dispatch delays in London campus (28% of breaches) |
|  3. Incomplete location info provided by requesters (18% of breaches)    |
+--------------------------------------------------------------------------+
```

### Actionable Insights:
* If 90% of breaches occur because tickets sat unassigned for 6 hours, the bottleneck is in **Triage and Dispatch**.
* If response time is instant, but resolution time breaches because parts are missing, the issue is in **Inventory and Supply Chain Management**.

---

## Next Steps

Now that we have covered how cases are classified, assigned, moved through states, and governed by SLAs, how do we automate the repetitive manual steps? In the next lesson, we will explore **Case Automation: Flow Designer, Virtual Agent & AI**.
