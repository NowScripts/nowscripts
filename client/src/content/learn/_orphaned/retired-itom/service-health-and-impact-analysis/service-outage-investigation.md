# Service Outage Investigation

## Executive Overview & Architectural Purpose

When business services falter, post-incident reviews often devolve into contentious disputes between IT engineering and business stakeholders over numbers: *Was the service truly unavailable, or just running slowly? How many minutes did the outage actually last? Does scheduled maintenance count against our 99.99% availability commitment?*

Without a standardized, auditable mechanism to track operational disruptions, enterprises struggle to measure service reliability, calculate contractual Service Level Agreement (SLA) penalties, or conduct accurate root cause analysis. 

The ServiceNow **Service Outage Investigation** framework, centered on the `cmdb_ci_outage` table, provides an automated, indisputable system of record for capturing service disruptions. By linking directly to Event Management alerts, Incident state transitions, and Service Mapping topologies, ServiceNow automatically creates, calculates, and reconciles outage durations—differentiating between full outages, performance degradations, and authorized maintenance windows.

```
+-------------------------------------------------------------------------+
|                  The Flight Data Recorder Analogy                       |
|                                                                         |
|  Consider a commercial airliner's Flight Data Recorder ("Black Box"):  |
|                                                                         |
|  - When an in-flight anomaly occurs, the black box does not rely on     |
|    the pilot's memory after landing. It records the exact millisecond   |
|    an engine throttled down, how long hydraulic pressure dropped, and    |
|    when redundant systems restored normal equilibrium.                  |
|                                                                         |
|  - Furthermore, it distinguishes between routine scheduled ground      |
|    maintenance in the hangar versus an in-flight engine flameout.       |
|                                                                         |
|  In ServiceNow, cmdb_ci_outage serves as the Black Box for business     |
|  services. It captures the precise microsecond an alert knocked down a  |
|  service, tracks whether it was degraded or dead, and records the exact  |
|  duration for contractual SLA calculations.                             |
+-------------------------------------------------------------------------+
```

---

## Types of Outages in ServiceNow

In the `cmdb_ci_outage` table, every record is classified under one of three standardized `type` choices, each carrying distinct SLA and operational implications:

```mermaid
flowchart LR
    subgraph Outage_Classification ["Outage Classifications (cmdb_ci_outage.type)"]
        direction TB
        OUT["Type: Outage\nSeverity: 100% Unplanned Down\nSLA Impact: Full Downtime Deducted"]
        DEG["Type: Degradation\nSeverity: Partial Impairment\nSLA Impact: Configurable Weighted Deduction"]
        PLN["Type: Planned Outage\nSeverity: Scheduled Maintenance\nSLA Impact: 0% Deducted (Exempt Window)"]
    end

    subgraph SLA_Engine ["Availability SLA Recalculation"]
        Availability["SLA Availability Formula:\n(Total Available Time - Unplanned Downtime) / Total Time * 100"]
    end

    OUT -->|100% Counted| Availability
    DEG -->|Proportional / 50% Counted| Availability
    PLN -->|Excluded from Penalties| Availability

    style OUT fill:#ef4444,stroke:#b91c1c,stroke-width:2px,color:#fff
    style DEG fill:#f59e0b,stroke:#b45309,stroke-width:2px,color:#fff
    style PLN fill:#3b82f6,stroke:#1d4ed8,stroke-width:2px,color:#fff
    style Availability fill:#10b981,stroke:#047857,stroke-width:2px,color:#fff
```

### 1. Outage (`type = 'Outage'`)
- **Definition:** The business service or CI is completely inoperative and inaccessible to users. Zero business transactions can be processed.
- **SLA Impact:** 100% of the duration between `begin` and `end` is deducted from availability commitments.
- **Trigger Examples:** Complete database crash without replica failover; fiber cut severing primary and secondary data links; power loss in an un-generator-backed data hall.

### 2. Degradation (`type = 'Degradation'`)
- **Definition:** The service remains operational, but end users experience severe latency, intermittent errors, reduced throughput, or partial feature unavailability (e.g., checkout works, but product catalog search fails).
- **SLA Impact:** Configurable in SLA definitions. Can count as partial downtime (e.g., 50% weight) or tracked under separate "Performance SLAs".
- **Trigger Examples:** High database connection pool exhaustion resulting in 12-second page response times; 3 of 4 cluster web nodes offline.

### 3. Planned Outage (`type = 'Planned Outage'`)
- **Definition:** Authorized, pre-scheduled maintenance performed during an approved change window.
- **SLA Impact:** Completely excluded from unplanned downtime calculations provided the outage occurred within the approved `change_request` window and did not breach the scheduled end time.
- **Trigger Examples:** Rolling hypervisor OS upgrades; schema migrations during Sunday 02:00 - 04:00 maintenance windows.

---

## Core ServiceNow Architecture Tables

| Table Name | Display Label | Function in Outage Tracking & Investigation |
| :--- | :--- | :--- |
| `cmdb_ci_outage` | Outage | Core entity tracking start (`begin`), end (`end`), duration (`duration`), type (`type`), target CI (`cmdb_ci`), and parent task (`task_number`). |
| `task_ci` | Task CIs | Associates generated outage records to affected Application Services, Incidents, and Changes. |
| `service_sla` | SLA Definition | Defines contractual targets (e.g., 99.95% Availability) and the specific schedules (e.g., 24x7 or 8x5 Business Hours) against which outages are measured. |
| `sla_service_offering` | Offering Commitments | Junction table associating Service Offerings with Service Commitments and availability tracking. |
| `incident` | Incident | Major Incident record driving operational triage; state transitions trigger outage record generation. |
| `em_alert` | Alert | Event Management alert whose severity lifecycle automates outage start and end timestamps. |
| `sa_discovered_service` | Discovered Service | Operational service whose health state provides the target for outage calculation. |

---

## Technical Execution Flow: Automated Outage Lifecycle

Manually logging outage records leads to inaccuracies and delayed timestamps. ServiceNow ITOM enables end-to-end automated lifecycle management for outage tracking:

```mermaid
sequenceDiagram
    autonumber
    participant Inf as Infrastructure CI
    participant Alrt as em_alert (Event Mgmt)
    participant Svc as sa_discovered_service
    participant Auto as Outage Automation Engine
    participant OutTbl as cmdb_ci_outage
    participant Inc as Incident (P1)
    participant SLA as SLA Calculation Engine

    Inf->>Alrt: Critical Failure Detected
    Alrt->>Svc: Impact Engine flips Service to CRITICAL
    Svc->>Auto: Service Health State Change Event
    Auto->>OutTbl: Create cmdb_ci_outage (begin = alert.initial_event_time, type = "Outage")
    Auto->>Inc: Create Major Incident and link Outage (task_number = inc.sys_id)
    
    Note over Inf,SLA: Service Remains Down for 42 Minutes
    
    Inf->>Alrt: Recovery Telemetry Received (Alert Auto-Closes)
    Alrt->>Svc: Impact Engine flips Service to OPERATIONAL (Green)
    Svc->>Auto: Service Health State Change Event
    Auto->>OutTbl: Update cmdb_ci_outage (end = now, duration = 42m)
    Auto->>Inc: Propose Incident Resolution
    OutTbl->>SLA: Recalculate Service Availability Percentage
```

### 1. Initiation Phase
When the ITOM Impact Engine marks an Application Service as **Critical (Down)**, an automated business rule or Flow Designer action fires. It creates a `cmdb_ci_outage` record, setting:
- `cmdb_ci`: The Application Service Sys ID.
- `begin`: The exact timestamp when the root cause alert first occurred (`initial_event_time`), ensuring true downtime is captured rather than the later incident creation time.
- `type`: `Outage` (or `Degradation` if calculated severity was Warning/Minor).

### 2. Association Phase
The outage record is linked to the active Major Incident via `task_number` and populated in the incident's **Outages** related list (`task_outage`).

### 3. Termination & Duration Calculation
When the root cause alert clears or the Major Incident moves to `State = Resolved`:
- The outage `end` timestamp is stamped.
- The business rule automatically computes the `duration` field as `glide_duration`.
- The system checks whether the outage coincided with an active, approved `change_request`. If so, and approved by the Change Manager, the type can be reconciled to `Planned Outage`.

---

## Outage Duration Calculations & SLA Degradation Deductions

Service availability is evaluated against contractual commitments defined in `service_commitment` records:

$$\text{Availability } (\%) = \left( \frac{\text{Total Scheduled Operating Time} - \text{Unplanned Outage Time}}{\text{Total Scheduled Operating Time}} \right) \times 100$$

### Handling Degradation Weighting
Enterprises frequently apply weighted formulas for degradations:
- If an Application Service is degraded for 60 minutes with a degradation weight of 50%, ServiceNow computes the penalty as:

$$\text{Adjusted Downtime} = 60 \text{ min} \times 0.50 = 30 \text{ min of chargeable outage}$$

---

## Step-by-Step Practical Configuration Walkthrough

### Automating Outage Creation from Critical Service Alerts via Flow Designer

#### Step 1: Create a New Flow in Flow Designer
1. Navigate to **All > Process Automation > Flow Designer**.
2. Click **New > Flow**.
3. Name: `ITOM Auto-Manage Service Outages`.
4. Trigger: **Record Updated** on table `Discovered Service [sa_discovered_service]`.
   - Condition: `Severity` CHANGES TO `1 - Critical` `OR` `Severity` CHANGES TO `4 - Warning`.

#### Step 2: Implement Flow Actions for Outage Generation
1. Add Action: **Create Record** on `cmdb_ci_outage`.
   - `Configuration Item`: Triggering Service `[sa_discovered_service]`.
   - `Type`: If Severity == 1, set `Outage`; Else set `Degradation`.
   - `Begin`: Set to current system time (or alert's `initial_event_time`).
   - `Short Description`: Dynamic string: `Automatic Outage triggered by ITOM Alert on ` + Triggering Service name.

#### Step 3: Scripted Outage Resolution and Reconciliation

Use the following Business Rule on `incident` to close associated outages when the incident is resolved:

```javascript
(function executeRule(current, previous /*null when async*/) {
    // Execute when Incident moves to Resolved or Closed
    if (current.state.changesTo(6) || current.state.changesTo(7)) {
        var outageGr = new GlideRecord('cmdb_ci_outage');
        outageGr.addQuery('task_number', current.getUniqueValue());
        outageGr.addNullQuery('end'); // Only open outages
        outageGr.query();

        while (outageGr.next()) {
            var resolveTime = current.resolved_at || new GlideDateTime();
            outageGr.setValue('end', resolveTime);

            // Compute Duration
            var beginTime = new GlideDateTime(outageGr.getValue('begin'));
            var endTime = new GlideDateTime(resolveTime);
            var durationMs = endTime.getNumericValue() - beginTime.getNumericValue();
            
            var dur = new GlideDuration(durationMs);
            outageGr.setValue('duration', dur);

            // If an approved change was active for this CI, mark as Planned Outage
            var chgGr = new GlideRecord('change_request');
            chgGr.addQuery('cmdb_ci', outageGr.cmdb_ci);
            chgGr.addQuery('state', '3'); // Implement state
            chgGr.addQuery('work_start', '<=', beginTime);
            chgGr.addQuery('work_end', '>=', endTime);
            chgGr.query();

            if (chgGr.hasNext()) {
                outageGr.setValue('type', 'Planned Outage');
                outageGr.comments = 'Reclassified as Planned Outage matching approved Change Request.';
            }

            outageGr.update();
            gs.info('Auto-closed Outage record: ' + outageGr.getUniqueValue() + ' with duration: ' + dur.getDisplayValue());
        }
    }
})(current, previous);
```

---

## Real-World Enterprise Troubleshooting Scenario

### Problem Statement
A telecommunications provider faced a $450,000 SLA breach penalty dispute with a commercial banking client. The customer's monthly availability report in ServiceNow showed 98.4% uptime (contract target: 99.95%). The customer audit revealed that a single 11-hour outage was recorded on Sunday from 01:00 to 12:00. However, the engineering team had only conducted a 90-minute approved database maintenance task from 01:00 to 02:30. Because the engineer forgot to click "Resolve" on the associated incident until noon when he woke up, the automated outage record remained open for 11 continuous hours.

### Diagnostic Matrix

| Stage | Data Inspected | Diagnostic Finding |
| :--- | :--- | :--- |
| **Outage Record (`cmdb_ci_outage`)** | `begin` = 01:00, `end` = 12:00, `type` = `Outage`. | Outage end timestamp was bound strictly to manual incident resolution time, not actual technical recovery. |
| **Event Management Telemetry (`em_alert`)** | Clear event received at 02:28:14; alert state transitioned to `Closed` at 02:28:15. | Technical service restoration occurred at 02:28, but outage record was decoupled from alert telemetry. |
| **Change Association** | `CHG0038102` existed for 01:00 - 03:00, but was never linked in `task_number`. | The outage was logged against the Incident ticket rather than the Change Request, losing its planned status. |

### Resolution Procedure

1. **Retroactive Outage Correction:**
   - As an authorized ITOM / SLA Administrator, access `cmdb_ci_outage`.
   - Update `end` timestamp to match the Alert Closure time: `02:28:14`.
   - Associate the outage to `CHG0038102`.
   - Reclassify `type` from `Outage` to `Planned Outage`.
2. **Execute SLA Recalculation Engine:**
   - Run the scheduled script `recalculate_service_sla` for the banking customer offering.
   - The revised monthly availability recalculated from 98.4% to 99.98%, successfully exonerating the provider from the $450,000 penalty.
3. **Architectural Hardening:**
   - Re-engineer the Outage Automation to prioritize the Alert `closed_at` timestamp over human incident closure timestamps to permanently eliminate human latency in outage tracking.

---

## Best Practices & Antipatterns

### Best Architectural Practices
- **Bind Outage Timestamps to Telemetry:** Base `begin` and `end` times on `em_alert` timestamps (`initial_event_time` and `closed_at`) rather than human incident ticket creation and resolution clicks.
- **Enforce Change-to-Outage Linking:** Make it mandatory for change implementation tasks to create a `Planned Outage` upfront so operations teams can distinguish planned downtime from unplanned failures in real time.
- **Implement Outage Data Auditing:** Enable strict field auditing on `cmdb_ci_outage` (`begin`, `end`, `type`) to ensure contractual integrity during external client or regulatory audits.

### High-Risk Antipatterns to Avoid
- **Relying Exclusively on Manual Outage Logging:** Expecting engineers on high-stress incident bridges to manually navigate to `cmdb_ci_outage` and type in timestamps results in missing records or exaggerated durations.
- **Deleting Outage Records to "Fix" SLA Reports:** Deleting records destroys CMDB historical integrity and audit compliance. Always correct timestamps and types using documented administrative procedures.
- **Failing to Model Planned Outage Exclusions:** Omitting scheduled maintenance windows from SLA definitions will cause legitimate upgrades to erroneously penalize operational availability scores.
