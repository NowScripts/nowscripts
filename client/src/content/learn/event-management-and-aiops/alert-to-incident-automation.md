# Alert-to-Incident Automation: Rules, Bi-Directional Sync, and Self-Healing Flows

Creating an alert in `em_alert` provides visibility, but in an enterprise operating model, visibility alone does not restore degraded services. Operations must bridge the gap between technical alerts and ITIL service governance: critical infrastructure failures must automatically generate high-priority Incidents with contractual SLA tracking, while transient or self-healing technical issues should trigger automated diagnostic and remediation scripts without human intervention.

**Alert Management Rules** (`em_alert_rule`) and **Flow Designer** provide this automation framework. They evaluate qualifying operational alerts, trigger automated ITIL Incident creation, synchronize lifecycle states bidirectionally, and launch self-healing remediation subflows via the MID Server.

---

## 1. Alert Management Rule Architecture & Automation Flow

Alert Management Rules sit downstream of the event correlation and deduplication engine. They evaluate qualified alerts to execute three primary classes of actions: **Task Creation** (Incidents), **Remediation Flows** (Flow Designer), and **Collaboration Alerts** (Teams, Slack, PagerDuty).

```mermaid
flowchart TD
    ALERT["Qualified Operational Alert (em_alert)\nState = Open | Bound to cmdb_ci"]

    subgraph AMR ["Alert Management Rule Evaluation (em_alert_rule)"]
        FILTER{"Alert Filter Matches?\n- Severity IN (1-Critical, 2-Major)\n- Parent IS EMPTY\n- Maintenance is False\n- Flapping is False"}
        TRIG{"Action Trigger Type?"}
    end

    subgraph ACTIONS ["Automated Execution Layer"]
        AUTO["Automatic Execution\n(Subflow / Task Engine)"]
        MANUAL["Manual Execution\n(Operator clicks button in SOW)"]
    end

    subgraph OUTCOMES ["Target Systems & Feedback"]
        INC["ITIL Incident Created (incident)\n- cmdb_ci populated\n- Priority mapped from Alert\n- Work notes synced"]
        FLOW["Flow Designer Subflow\n- SSH / PowerShell via MID\n- Self-healing restart / cleanup"]
        PAGE["On-Call Escalation\n- PagerDuty / MS Teams"]
    end

    SYNC["Bi-Directional State Synchronization Engine\n- Incident Resolved -> Alert Closed\n- Alert Cleared -> Incident Auto-Resolved / Work Note Appended"]

    ALERT --> FILTER
    FILTER -->|"Yes"| TRIG
    FILTER -->|"No"| SUPPRESS["No Automated Action"]
    TRIG -->|"Trigger: Immediate / Threshold"| AUTO
    TRIG -->|"Trigger: User Action"| MANUAL

    AUTO --> INC
    AUTO --> FLOW
    AUTO --> PAGE
    MANUAL --> FLOW

    INC <-->|"Bi-directional Sync"| SYNC
    ALERT <-->|"Bi-directional Sync"| SYNC

    classDef alert fill:#3b0764,stroke:#a855f7,stroke-width:2px,color:#fff;
    classDef rule fill:#0f172a,stroke:#f59e0b,stroke-width:2px,color:#fff;
    classDef exec fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    classDef out fill:#1e1e2f,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef sync fill:#701a75,stroke:#f43f5e,stroke-width:2px,color:#fff;

    class ALERT alert;
    class FILTER,TRIG,AMR rule;
    class AUTO,MANUAL,ACTIONS exec;
    class INC,FLOW,PAGE,OUTCOMES out;
    class SYNC sync;
```

---

## 2. Automatic vs. Manual Execution Triggers

ServiceNow separates actions into two distinct operational trigger categories based on alert severity and operational risk:

| Execution Trigger | Severity Scope | Operational Rationale | Typical Automation Target |
| :--- | :--- | :--- | :--- |
| **Automatic (Immediate)** | **Critical (1) & Major (2)** | High-severity outages directly threaten service availability. Human deliberation introduces unacceptable latency. | Auto-create P1/P2 Major Incidents; trigger automated diagnostic captures (heap dumps, netstat); page on-call response team. |
| **Automatic (Threshold Delayed)** | **Major (2) & Minor (3)** | Issues that may self-resolve within minutes (e.g., garbage collection spikes, burst network traffic). | Delay incident creation by **5 to 10 minutes**. If the alert clears before the timer expires, no Incident ticket is created. |
| **Manual (Operator Initiated)** | **Minor (3), Warning (4), or Invasive Actions** | High-risk actions that could cause secondary disruptions if executed automatically (e.g., rebooting a production database cluster node or rolling back a release). | Exposed as actionable buttons in Service Operations Workspace (e.g., *"Reboot VM"*, *"Restart Apache Service"*, *"Create P3 Incident"*). |

---

## 3. Bi-Directional State Synchronization

A common operational failure occurs when an Incident is resolved, but the underlying operational Alert remains `Open`—or when the monitoring system detects that infrastructure recovered, but the Incident remains in an engineer's active backlog.

ServiceNow ITOM maintains a **tight bi-directional synchronization loop** between `em_alert` and `incident`:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       BI-DIRECTIONAL SYNCHRONIZATION                        │
├──────────────────────────────────────┬──────────────────────────────────────┤
│           em_alert Action            │       incident Response Action       │
├──────────────────────────────────────┼──────────────────────────────────────┤
│ 1. Alert created (Severity Critical) │ ──► Incident auto-created (P1)        │
│ 2. Alert severity escalates to P1    │ ──► Incident urgency/impact updated  │
│ 3. Alert deduplicates new event      │ ──► Incident work notes appended     │
│ 4. Clear event arrives (Severity 0)  │ ──► Incident set to "Resolved"       │
│                                      │     (or work note added if configured│
├──────────────────────────────────────┼──────────────────────────────────────┤
│           incident Action            │          em_alert Response           │
├──────────────────────────────────────┼──────────────────────────────────────┤
│ 1. Engineer sets state = "Resolved"  │ ──► Alert state updated to "Closed"  │
│ 2. Engineer assigns Incident to DBA  │ ──► Alert assigned_to synced         │
│ 3. Incident cancelled / duplicate    │ ──► Alert closed or unlinked         │
└──────────────────────────────────────┴──────────────────────────────────────┘
```

### Critical Configuration Properties for State Sync
- **Incident Auto-Resolution:** Controlled by property `evt_mgmt.alert_auto_resolve_incident`. If set to `true`, receiving a clear event (`severity = 0`) on an alert automatically transitions the associated incident to `Resolved` with resolution code *"Automatically Resolved by Monitoring"*.
- **Incident Close Propagates to Alert:** Out-of-the-box Business Rule `Update Alert on Incident Close` automatically transitions `em_alert.state` to `Closed` when an engineer resolves or closes the incident.

---

## 4. Key ITOM Architecture & Schema Tables

| Table Label | System Identifier | Key Columns | Operational Function |
| :--- | :--- | :--- | :--- |
| **Alert Management Rule** | `em_alert_rule` | `name`, `order`, `active`, `filter`, `event_rule_action`, `execution_condition` | Primary rule defining matching criteria and linking to remediation actions. |
| **Alert Management Action** | `em_alert_rule_action` | `alert_rule`, `action_type`, `subflow`, `workflow`, `task_table`, `template` | Defines the specific subflow or task template invoked when the rule fires. |
| **Incident** | `incident` | `cmdb_ci`, `severity`, `priority`, `urgency`, `impact`, `short_description` | Standard ITIL service restoration task governed by SLAs. |
| **Remediation Execution Task** | `em_remediation_task` | `alert`, `workflow_context`, `state`, `execution_output` | Audit record tracking automated subflow execution outputs and exit codes. |

---

## 5. Practical Configuration Walkthrough: Building an Automated Self-Healing Subflow

Let's configure an automated remediation workflow that resolves a full disk partition on a Linux server without engineer intervention.

```
[Full Disk Alert Ingested: /var/log at 98%]
                    │
                    ▼
  [Alert Management Rule: Auto-Remediate Linux Disk]
                    │
                    ▼
     [Flow Designer Subflow Triggered]
                    │
                    ▼
    [Step 1: Execute SSH via MID Server]
    Command: find /var/log -type f -name "*.gz" -mtime +7 -delete
                    │
                    ▼
    [Step 2: Check Disk Capacity Post-Execution]
    Command: df -h /var/log | awk 'NR==2 {print $5}'
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
  [Usage < 80%]           [Usage >= 80%]
        │                       │
        ▼                       ▼
[Step 3a: Post Clear    [Step 3b: Escalate &
 Event to em_event;      Create P1 Incident
 Close Alert; Log audit]  for Human Triage]
```

### Step 1: Create the Remediation Subflow in Flow Designer
1. Navigate to **Process Automation > Flow Designer** and click **New > Subflow**.
2. **Subflow Inputs:**
   - `Alert` (Reference -> `em_alert`)
3. **Action 1: SSH Command (via MID Server):**
   - Target Host: `Input -> Alert -> Configuration Item -> IP Address`
   - Command:
     ```bash
     sudo find /var/log -type f \( -name "*.log.gz" -o -name "*.old" \) -mtime +7 -delete
     ```
4. **Action 2: Evaluate Remaining Disk Space:**
   - Execute a follow-up SSH command to retrieve `/var/log` percentage.
5. **Action 3: Conditional Branching:**
   - **If disk usage < 80%:**
     - Insert a clear event into `em_event` with `severity = 0` and `message_key = Alert -> Message Key`.
     - Update alert work notes: *"Automated disk remediation subflow successfully purged old log archives. Disk space restored to normal."*
   - **Else:**
     - Call the **Create Incident** action, assigning the ticket to the Linux System Operations group with `Priority = 2`.

### Step 2: Configure the Alert Management Rule
1. Navigate to **Event Management > Rules > Alert Management Rules**.
2. Click **New**:
   - **Name:** `Auto-Remediate Linux Log Partition Full`
   - **Order:** `100`
3. **Alert Filter Tab:**
   - `Severity = 1 - Critical`
   - `Resource = /var/log`
   - `Configuration Item.Class = Linux Server [cmdb_ci_linux_server]`
   - `Parent IS EMPTY`
   - `Maintenance IS FALSE`
   - `Flapping IS FALSE`
4. **Actions Tab:**
   - **Remediation Subflow:** Select the subflow created in Step 1.
   - **Execution Condition:** Set to `Automatic`.
5. Click **Submit**.

---

## 6. Real-World Troubleshooting Scenario: The Automated Disk Purge Success

### Incident Pre-Conditions
At 03:22 AM on a Sunday, an automated application batch job running on production host `app-worker-08.corp.internal` encountered an unhandled exception, dumping 40GB of debug logs into `/var/log` within 10 minutes. 

### The Failure Without Alert Automation
- Disk utilization reached 100%.
- The host crashed, taking down the background worker queue.
- Hours later, the morning shift discovered the server offline, opened a P1 incident, and spent 45 minutes manually logging in via SSH console to delete logs.

### The Automated Self-Healing Execution
1. **Alert Generation:** Monitoring agent pushes an event: `/var/log disk usage at 99.2% (Critical)`. An operational alert is created and bound to CI `app-worker-08`.
2. **Rule Match:** Alert Management Rule `Auto-Remediate Linux Log Partition Full` triggers automatically within 1.2 seconds of alert generation.
3. **Subflow Execution:** Flow Designer dispatches an SSH action through the local MID Server to `app-worker-08`. The script deletes compressed log archives older than 7 days, freeing 38GB of disk space.
4. **Automated Verification:** The follow-up check registers `/var/log` usage at 18%.
5. **Self-Resolution:** The subflow posts a `Severity = 0 (Clear)` event back to ServiceNow. The operational alert transitions to `Closed`.
6. **Outcome:** Total time from disk breach to full recovery: **14 seconds**. Zero human engineers were woken up; zero incident tickets breached SLA.

---

## 7. Best Practices and Antipatterns

| Dimension | Antipattern | Recommended Practice |
| :--- | :--- | :--- |
| **Incident Trigger Scope** | Creating Incidents for Warning (4) and Minor (3) alerts automatically. | Reserve automatic incident generation strictly for **Critical (1)** and **Major (2)** alerts on Production CIs. Route Minor alerts to operator workspaces or dashboards without opening an Incident. |
| **Parent/Child Gating** | Forgetting to filter out secondary alerts, allowing secondary child alerts to spawn independent incidents. | Always enforce `Parent IS EMPTY` on any Alert Management Rule that creates an Incident. Only the Primary alert should trigger an incident. |
| **Remediation Guardrails** | Running invasive automated actions (e.g., hard rebooting a database) without safety checks. | Build verification gates into remediation subflows. Check cluster status and read replicas before initiating any restart or failover command. |
| **State Loop Deadlocks** | Creating competing Business Rules that update both the Alert and Incident simultaneously, causing recursive update loops. | Rely on baseline out-of-the-box synchronization scripts. Never write custom `onUpdate` Business Rules on `incident` that directly call `em_alert.update()` without checking `previous.state != current.state`. |
| **Execution Logging** | Failing to log remediation script output into the alert record. | Always capture `stdout` and `stderr` from SSH/PowerShell actions and write them into `em_alert.work_notes` or `em_remediation_task` for auditing and compliance. |

---

## 8. Summary

Alert-to-Incident Automation elevates Event Management from a passive notification board to an active operational orchestration engine. By defining strict **Alert Management Filters**, leveraging **Flow Designer Subflows** for automated self-healing, and maintaining **Bi-Directional State Synchronization**, enterprises achieve significant MTTR reductions while maintaining rigorous ITIL compliance.
