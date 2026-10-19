# Infrastructure Remediation Workflows

## Overview
In high-velocity enterprise operations, infrastructure incidents follow predictable failure modes: partition storage exhaustion, memory leak accumulation, zombie process saturation, and stale cache corruption. When these incidents occur outside business hours, traditional IT service management workflows incur unacceptable delays: a monitoring agent fires an event, an alert sits unassigned in an event console, an on-call engineer is paged 20 minutes later, and manual triage begins.

**Closed-Loop Infrastructure Remediation** bridges the gap between observability and resolution. By coupling ServiceNow Event Management with Flow Designer and IntegrationHub, the platform detects anomalous telemetry, validates context against the CMDB, executes precision automated runbooks, verifies post-remediation health, and either self-resolves the alert or escalates with full diagnostic context.

---

## Enterprise Analogy: The Autonomous Ship Bilge Pumping System

```
+---------------------------------------------------------------------------------------------------------+
|                                    THE AUTONOMOUS BILGE PUMP ANALOGY                                    |
|                                                                                                         |
|  [ Water Level Sensor ]      [ Autonomous Bilge Controller ]    [ High-Capacity Pump ]                  |
|  Detects water level > 90%   Evaluates compartment seal         Activates primary bilge pump            |
|  in engine hold compartment  Verifies safe overboard valve      Expels accumulated bilge water          |
|                                                                                                         |
|  [ Post-Pumping Sensor ]     [ Post-Verification Gate ]         [ Dual-Path Outcome ]                   |
|  Re-measures water level     If water level < 15%:              => Disengages pump, logs status         |
|  after 180 seconds           If water level remains > 80%:      => Sounds Emergency Alarm & Notifies    |
|                                                                    Bridge: Active Hull Breach!          |
+---------------------------------------------------------------------------------------------------------+
```

Consider the automated bilge system in a modern container vessel:
- When a sensor in the engine compartment detects bilge water exceeding 90% capacity, the ship does not immediately awaken the captain or sound emergency evacuation sirens.
- The automated controller activates the primary electric bilge pumps to clear the water overboard.
- Crucially, the system includes a **feedback verification loop**: after pumping for three minutes, it re-measures the water level.
- **Path A (Normal Accumulation):** Water drops below 15%. The pump disengages, an operational log is written, and the vessel continues steaming without human disruption.
- **Path B (Active Hull Breach):** Water remains above 80% despite pumping. The controller recognizes that automated mitigation has failed, triggers general emergency sirens, and displays exact compartment coordinates to the ship's damage control team.

In ServiceNow ITOM, closed-loop remediation mirrors this dual-path design. Automated cleanup runs first; only persistent or catastrophic breaches escalate to human engineers.

---

## The 4-Phase Closed-Loop Remediation Methodology

Every resilient infrastructure remediation workflow follows a four-phase closed-loop lifecycle:

```mermaid
flowchart TD
    subgraph Phase1 ["Phase 1: Detection & Contextual Binding"]
        E1["Raw Event Ingested (em_event)"] --> A1["Alert Generated (em_alert: Disk >95%)"]
        A1 --> C1["CMDB Binding (cmdb_ci_linux_server)"]
        C1 --> M1{"Maintenance Window Active?"}
    end

    subgraph Phase2 ["Phase 2: Automated Remediation Execution"]
        M1 -->|No| R1["Trigger Flow: Linux Disk Remediation"]
        M1 -->|Yes| S1["Suppress Remediation & Log Note"]
        R1 --> R2["Dispatch SSH Cleanup Script via MID Server"]
        R2 --> R3["Purge /tmp, Rotate Logs, Clean Docker"]
    end

    subgraph Phase3 ["Phase 3: Post-Execution Verification"]
        R3 --> V1["Wait 15 Seconds (IO Buffer Sync)"]
        V1 --> V2["Re-Query Disk Utilization (df -Pk)"]
        V2 --> V3{"Is Utilization < 80%?"}
    end

    subgraph Phase4 ["Phase 4: Feedback & Dynamic Routing"]
        V3 -->|YES: Resolved| S2["Update Alert State to 'Closed'"]
        S2 --> S3["Log Freed Space in CI Work Notes"]
        V3 -->|NO: Still Critical| F1["Escalate Alert Severity to 'Critical'"]
        F1 --> F2["Generate P1/P2 Incident"]
        F2 --> F3["Attach Triage Logs & Page On-Call via Teams"]
    end

    style Phase1 fill:#e6f7ff,stroke:#1890ff,stroke-width:1px
    style Phase2 fill:#fffbe6,stroke:#faad14,stroke-width:1px
    style Phase3 fill:#f6ffed,stroke:#52c41a,stroke-width:1px
    style Phase4 fill:#fff1f0,stroke:#f5222d,stroke-width:1px
```

---

## Real-World Case Study: Production Linux Disk Exhaustion (>95%)

### The Operational Challenge
A production e-commerce transaction processing server (`lx-prod-ord-04.corp.local`) accumulates transient application logs and orphaned container layers during peak holiday sales. At 03:14 AM, the root partition `/` reaches 96% capacity, threatening to crash the transaction engine and trigger a catastrophic database write lock.

### The Automated Solution Architecture

#### Step 1: The Production Cleanup Script (POSIX Bash)
The following script is registered in the Action Designer SSH step. It operates defensively, targeting only uncompressed rotated logs and temporary scratch files older than 48 hours:

```bash
#!/usr/bin/env bash
set -euo pipefail

TARGET_MOUNT="/"
THRESHOLD=80

echo "=== [1/4] Recording Pre-Remediation Disk State ==="
PRE_USAGE=$(df -Pk "${TARGET_MOUNT}" | awk 'NR==2 {print $5}' | tr -d '%')
echo "Initial Disk Usage on ${TARGET_MOUNT}: ${PRE_USAGE}%"

echo "=== [2/4] Executing Safe Idempotent Cleanup ==="

# 1. Purge stale temporary files older than 2 days
if [ -d "/tmp" ]; then
    find /tmp -type f -atime +2 -delete 2>/dev/null || true
fi

# 2. Safely truncate uncompressed rotated application logs (>50MB, older than 3 days)
if [ -d "/var/log" ]; then
    find /var/log -type f -name "*.log.*" -mtime +3 -size +50M -exec truncate -s 0 {} + 2>/dev/null || true
    # Remove old gzipped archives older than 14 days
    find /var/log -type f -name "*.gz" -mtime +14 -delete 2>/dev/null || true
fi

# 3. Clean dangling docker image layers and build cache if container runtime present
if command -v docker &>/dev/null; then
    docker system prune -f --filter "until=48h" 2>/dev/null || true
fi

# Sync filesystem buffers to reflect actual storage blocks
sync

echo "=== [3/4] Re-Evaluating Post-Remediation State ==="
POST_USAGE=$(df -Pk "${TARGET_MOUNT}" | awk 'NR==2 {print $5}' | tr -d '%')
FREED_PCT=$(( PRE_USAGE - POST_USAGE ))
echo "Post-Remediation Usage: ${POST_USAGE}% (Freed: ${FREED_PCT}%)"

echo "=== [4/4] Outputting Structured Execution JSON ==="
cat <<EOF
{
  "target_mount": "${TARGET_MOUNT}",
  "pre_usage_percent": ${PRE_USAGE},
  "post_usage_percent": ${POST_USAGE},
  "freed_percent": ${FREED_PCT},
  "resolved": $( [ "${POST_USAGE}" -lt "${THRESHOLD}" ] && echo "true" || echo "false" )
}
EOF
```

---

## Architectural Data Model & Platform Tables

| Table Name | Display Label | Purpose | Key Fields |
| :--- | :--- | :--- | :--- |
| `em_event` | Event | Raw telemetry record ingested from monitoring systems. | `source`, `node`, `type`, `resource`, `metric_name`, `severity` |
| `em_alert` | Alert | Correlated operational record driving remediation. | `severity`, `cmdb_ci`, `metric_name`, `state`, `remediation_rule` |
| `em_alert_rule` | Alert Rule | Evaluates alert criteria and triggers remediation subflows. | `name`, `filter`, `auto_remediate`, `subflow`, `order` |
| `em_alert_remediation` | Alert Remediation | Association table linking alerts to execution contexts. | `alert`, `remediation_rule`, `subflow`, `state`, `task` |
| `cmdb_ci_server` | Server CI | Configuration item representing target host and OS context. | `ip_address`, `fqdn`, `os`, `operational_status`, `environment` |
| `incident` | Incident | Escalation record opened if automated remediation fails. | `priority`, `urgency`, `impact`, `short_description`, `cmdb_ci` |
| `sys_flow_context` | Flow Context | Captures execution status, data pills, and runtime diagnostics. | `flow`, `state`, `started`, `ended`, `source_record` |

---

## Practical Configuration Walkthrough: Alert-to-Remediation Integration

### Step 1: Create the Remediation Action in Action Designer
1. Navigate to **Flow Designer > Create Action**. Name: `Linux - Autonomous Disk Space Remediation`.
2. Add Inputs: `Target Host IP` (String), `Mount Point` (String).
3. Add Step: **SSH Step**.
   - **Target Host:** Bind to Data Pill `Inputs -> Target Host IP`.
   - **SSH Command:** Insert the POSIX cleanup script above.
4. Add Step: **JSON Parser Step** to extract `post_usage_percent` and `resolved`.
5. Map Action Outputs to parsed JSON fields. Click **Publish**.

### Step 2: Build the Orchestration Flow
1. Create a Flow: `ITOM - Closed Loop Disk Healing`.
2. Trigger: **Record Created or Updated** on `em_alert`.
   - Condition: `Metric Name is Disk` AND `Severity is Critical` AND `Configuration Item.Class is Linux Server`.
3. Add Step: Invoke Action `Linux - Autonomous Disk Space Remediation`.
4. Add Flow Logic: **If** `Action Output -> resolved == true`:
   - Add Action: **Update Record** (`em_alert`). Set `State = Closed`, append resolution notes.
   - Add Action: **Log Record** in CMDB CI activity history.
5. Add Flow Logic: **Else** (`resolved == false`):
   - Add Action: **Create Task** (`incident`).
     - Priority: `1 - Critical`.
     - Assignment Group: `Linux Platform Infrastructure`.
     - Short Description: `Automated disk cleanup failed on: ` + `Data Pill -> Alert -> Configuration Item`.
     - Description: Paste diagnostic output showing pre- and post-usage percentages.
   - Add Action: **Send Microsoft Teams / Slack Alert** to the on-call channel.

---

## Enterprise Troubleshooting Scenario: Open File Descriptor Locking Deleted Disk Space

### Symptom
The automated remediation flow executes successfully. The SSH step returns `exit_code: 0`, and the script confirms that 40 GB of rotated log files were deleted (`rm -f /var/log/app/*.log`). However, the post-remediation verification step (`df -Pk /`) reports that disk utilization remains at 96%! The flow treats the remediation as failed and needlessly wakes the on-call engineer.

### Diagnosis
1. SSH directly into the target server to inspect filesystem allocation.
2. Run `du -sh /var/log` to check directory size: reports only 200 MB used.
3. Run `df -h /` to check volume allocation: reports 96% full.
4. This discrepancy indicates **Unlinked Open File Descriptors**. When a process holds an active file handle to a log file, running `rm` unlinks the filename from the directory directory entry, but the Linux kernel **does not free the underlying disk blocks** until the writing process closes the file or terminates.
5. Run the diagnosis command:
   ```bash
   lsof +L1 | grep deleted
   ```
   Output:
   ```
   java  14209  appuser  12u  REG  253,0  42949672960  249032  /var/log/app/transaction.log (deleted)
   ```
   An active Java process holds a 40 GB file descriptor open.

### Resolution
1. **Never use `rm` on Active Log Files:**
   - Modify the automated remediation script to **truncate** files in-place rather than unlinking them with `rm`:
     ```bash
     # Truncating zeroes the file size immediately in-place, releasing blocks to the OS:
     truncate -s 0 /var/log/app/transaction.log
     # Alternative shell syntax:
     > /var/log/app/transaction.log
     ```
2. **Signal the Application Daemon:**
   - If the application supports log rotation signals, dispatch `kill -HUP <PID>` or `systemctl reload <service>` to force the daemon to reopen its file handles.

---

## Best Practices and Antipatterns

### Best Practices
- **Always Truncate, Never Blindly Delete:** Use `truncate -s 0` on active log files to ensure immediate reclamation of disk blocks without restarting running daemons.
- **Enforce File Age Filters:** Always include explicit modification and access time filters (`-mtime +3`, `-atime +2`) to avoid deleting logs currently in use by active transactions.
- **Implement Idempotency and Sync:** Always execute `sync` prior to post-verification checks to ensure filesystem buffers are committed to storage.
- **Throttle Remediation Triggers:** Configure execution limits (e.g., maximum 1 execution per CI per hour) to prevent infinite remediation loops on servers with genuine physical capacity deficits.

### Antipatterns
- **Executing Wildcard Deletions (`rm -rf *`):** Running unconstrained wildcard deletions inside `/tmp` or `/var`, which can accidentally purge critical runtime socket files (`/tmp/.X11-unix`, systemd locks).
- **Omitting the Post-Verification Step:** Assuming a script resolved an issue simply because the command finished without errors, closing alerts prematurely.
- **Hardcoding Server IP Addresses:** Binding flows to specific host IPs rather than resolving them dynamically from the originating alert's CMDB configuration item.
