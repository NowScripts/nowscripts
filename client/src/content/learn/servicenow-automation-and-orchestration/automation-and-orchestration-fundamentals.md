# Automation and Orchestration Fundamentals

## Overview
In modern hybrid cloud and enterprise IT environments, the volume of operational events, telemetry alerts, and infrastructure incidents far outpaces the manual capacity of operations teams. Relying on manual runbooks—static PDF documents, wiki pages, or tribal knowledge passed between engineers—leads to extended Mean Time to Resolution (MTTR), human error during high-stress outages, and severe operational fatigue.

**ServiceNow ITOM Automation and Orchestration** transforms manual, reactive procedures into deterministic, policy-governed, and closed-loop workflows. By binding IT Operations Management (ITOM) telemetry directly to automated execution engines, enterprises can diagnose, mitigate, and resolve infrastructure anomalies in seconds without human delays.

```
+---------------------------------------------------------------------------------------------------+
|                                  THE AUTONOMOUS OPERATIONS FLYWHEEL                               |
|                                                                                                   |
|     +--------------------+          +--------------------+          +--------------------+        |
|     |     DISCOVER       |  ====>   |      MONITOR       |  ====>   |      CORRELATE     |        |
|     |  CMDB & Topology   |          |  Events & Metrics  |          |   AIOps & Context  |        |
|     +--------------------+          +--------------------+          +--------------------+        |
|               ^                                                               |                   |
|               |                                                               v                   |
|     +--------------------+          +--------------------+          +--------------------+        |
|     |       VERIFY       |  <====   |      EXECUTE       |  <====   |     ORCHESTRATE    |        |
|     | Health & Compliance|          | Remote MID Actions |          |  Flows & Approvals |        |
|     +--------------------+          +--------------------+          +--------------------+        |
+---------------------------------------------------------------------------------------------------+
```

---

## Enterprise Analogy: Manual Checklist vs. Fly-by-Wire Avionics

Consider commercial aviation. In early aviation, when an engine experienced pressure drop or fuel imbalance, the flight crew referenced paper checklists, manually turned valves, throttled levers, and calculated fuel burn. In modern commercial jets, a **Fly-by-Wire (FBW) Autonomous Flight Control System** detects anomalies in milliseconds. Computerized controllers cross-reference thousands of sensor inputs against aerodynamic models, automatically re-trim control surfaces, throttle secondary engines, and notify the pilot of the self-corrected state. The flight crew intervenes only when policy, governance, or edge cases mandate human executive judgment.

ServiceNow ITOM Automation operates as enterprise IT's Fly-by-Wire system:
- **Manual Runbook:** At 2:15 AM, an alert fires for disk exhaustion on a database node. A Level 1 operator is paged, logs into VPN, searches the intranet wiki for the storage cleanup script, SSHs into the wrong host, runs a command with a syntax error, and finally clears logs at 3:45 AM. Total outage: 90 minutes.
- **ServiceNow Automated Remediation:** At 2:15 AM, Event Management binds an alert to the specific Configuration Item (`cmdb_ci_database`). An automated remediation flow executes a validated MID Server script, truncates verified rotate logs, confirms free capacity, and auto-resolves the alert at 2:16 AM. Total outage: 48 seconds.

---

## Architectural Evolution: Legacy Orchestration vs. Flow Designer & IntegrationHub

ServiceNow's approach to infrastructure automation has undergone a generational transition. Understanding this architectural shift is essential for designing maintainable enterprise automations.

```mermaid
flowchart TD
    subgraph Legacy ["Legacy Architecture (Workflow Editor & Orchestration)"]
        WFE["Workflow Editor (wf_workflow)"] --> OA["Custom Orchestration Activities"]
        OA --> OMID["Orchestration MID Probes"]
        OMID --> SCR["Monolithic Shell / WMI Scripts"]
        SCR --> LIC1["Per-Node / Per-Transaction Licensing"]
    end

    subgraph Modern ["Modern Architecture (Flow Designer & IntegrationHub)"]
        FD["Flow Designer & Subflows (sys_hub_flow)"] --> IH["IntegrationHub Actions (sys_hub_action_type_definition)"]
        IH --> SPOKES["Modular ITOM Spokes (AD, AWS, Azure, VMware)"]
        SPOKES --> MIDA["IntegrationHub MID Steps (REST, SSH, PowerShell)"]
        MIDA --> CCA["Connection & Credential Aliases (sys_alias)"]
        CCA --> LIC2["IH Subscription Tiers & Consumption Tracking"]
    end

    Legacy -.->|Platform Modernization| Modern

    style Legacy fill:#fff1f0,stroke:#f5222d,stroke-width:1px
    style Modern fill:#f6ffed,stroke:#52c41a,stroke-width:1px
```

### 1. Legacy Orchestration (Workflow Editor)
- Built on the legacy `wf_workflow` engine.
- Required writing complex JavaScript script activities and custom Orchestration activity definitions.
- Tight coupling between workflow logic, credential handling, and probe payload construction.
- Difficult to upgrade, test in isolation, or expose to non-programmers.

### 2. Modern IntegrationHub and Flow Designer
- Built on high-performance execution engines within the Now Platform (`sys_hub_flow`).
- Low-code/no-code natural language interface with reusable **Spokes** and modular **Subflows**.
- Clean decoupling of logic from endpoint configuration via **Connection & Credential Aliases** (`sys_alias`).
- Native data stream processing, structured JSON parsing, and declarative error-handling blocks.

---

## Core Enterprise Use Cases

ITOM Automation encompasses operational automations across on-premises data centers, private hypervisors, and hyperscale public clouds.

| Automation Use Case | Target CI Class | Triggering Condition | Automated Remediation Flow | Business Benefit |
| :--- | :--- | :--- | :--- | :--- |
| **Automated Disk Cleanup** | `cmdb_ci_linux_server`, `cmdb_ci_win_server` | Disk space utilization alert > 90% | Purge `/tmp`, archive old application logs, truncate Docker dangling containers. | Prevents system crash; zero downtime. |
| **Service Restart & Health Check** | `cmdb_ci_appl` | Synthetic health probe failure or process dead alert | Execute `systemctl restart` or `Restart-Service`, verify TCP port listener, run smoke test. | Deflects 70% of repetitive midnight P2 incidents. |
| **Service Account Credential Rotation** | `cmdb_ci_service_account` | Expired credential or scheduled security posture event | Interface with enterprise vault (CyberArk/HashiCorp), update Active Directory, update MID credentials. | Closes privileged identity compliance gaps. |
| **Elastic Cloud VM Provisioning** | `cmdb_ci_vm_instance` | Capacity threshold reached on Kubernetes/VMware cluster | Trigger AWS EC2 / Azure VM spoke, spin up worker node, register node to load balancer. | Dynamic scaling matching live transaction volume. |
| **Zero-Touch Firewall Rule Remediation** | `cmdb_ci_ip_firewall` | Security event detecting unauthorized open port or stale rule | Dispatch Palo Alto / Fortinet spoke action, remove rule, update change audit log. | Immediate containment of security exposure. |

---

## Architectural Data Model & Platform Tables

ServiceNow ITOM automation relies on a dedicated set of system and application tables that track execution states, alert links, credentials, and queue payloads.

| Table Name | Display Label | Purpose in Automation | Key Fields to Inspect |
| :--- | :--- | :--- | :--- |
| `sys_hub_flow` | Flow | Stores Flow Designer flow definitions. | `name`, `internal_name`, `status`, `trigger_type`, `copied_from` |
| `sys_hub_action_type_definition` | Action Definition | Stores reusable IntegrationHub and custom actions. | `name`, `category`, `outputs`, `execution_type` |
| `sys_flow_context` | Flow Context | Captures runtime execution instances and diagnostic state. | `flow`, `state`, `source_record`, `started`, `ended`, `runtime_duration` |
| `em_alert` | Alert | Central operational entity triggering automated remediation. | `severity`, `cmdb_ci`, `remediation_rule`, `state`, `correlation_rule` |
| `em_alert_remediation` | Alert Remediation | Maps an alert pattern or rule to an execution subflow/workflow. | `alert_rule`, `subflow`, `workflow`, `condition`, `order` |
| `ecc_queue` | External Communication Channel | Message bus between ServiceNow instance and MID Server. | `agent`, `topic`, `name`, `source`, `state`, `payload`, `queue` |
| `sys_alias` | Connection & Credential Alias | Abstract routing pointer decoupling credentials from flow logic. | `id`, `type`, `connection_type`, `default_credential` |
| `change_request` | Change Request | ITIL change audit record logged before or after invasive actions. | `type`, `phase`, `risk`, `work_notes`, `cmdb_ci` |

---

## End-to-End Execution Sequence: Alert to Remediation

The following diagram illustrates how an operational anomaly flows from monitoring ingestion, through CMDB binding and alert evaluation, to MID Server execution and automatic closure.

```mermaid
sequenceDiagram
    autonumber
    participant Mon as Monitoring Tool / Agent
    participant EM as Event Management (em_alert)
    participant CMDB as CMDB & CSDM
    participant AR as Alert Remediation Rule
    participant FD as Flow Designer Engine
    participant ECC as ECC Queue (ecc_queue)
    participant MID as MID Server Behind Firewall
    participant Node as Production Target Server

    Mon->>EM: Ingest Raw Anomaly Event (em_event)
    EM->>CMDB: Bind Event to CI (IRE Match on FQDN / IP)
    EM->>EM: Deduplicate & Generate Correlated Alert (Severity: Major)
    EM->>AR: Evaluate Alert Remediation Rules
    AR->>FD: Invoke Remediation Subflow (Pass Alert & CI Reference)
    FD->>FD: Validate CI Maintenance State & Change Window
    FD->>ECC: Insert Output Record (topic=PowerShell/SSH, queue=output, state=ready)
    ECC-->>MID: Long Poll / AMB Notification Dispatches Command
    MID->>Node: Execute Remote Script (e.g., Disk Truncation / Process Restart)
    Node-->>MID: Script Output (ExitCode=0, FreedCapacity=18GB)
    MID->>ECC: Insert Input Record (queue=input, state=ready, payload=XML/JSON)
    ECC-->>FD: Flow Context Wakes Up & Evaluates Response
    alt Post-Verification Check Passed
        FD->>EM: Update Alert State to 'Closed' (Resolution Notes Appended)
        FD->>CMDB: Append Remediation History to CI Work Notes
    else Execution Failed or Threshold Still Breached
        FD->>FD: Route to Error Handler Block
        FD->>EM: Escalate Alert Severity to 'Critical'
        FD->>FD: Open High-Priority Incident & Notify On-Call Engineer
    end
```

---

## Practical Configuration Walkthrough: Linking an Alert Rule to an Automated Remediation Flow

To operationalize closed-loop remediation in ServiceNow ITOM:

### Step 1: Design the Remediation Subflow
1. Navigate to **Process Automation > Flow Designer**.
2. Click **New > Subflow**.
3. Define **Inputs**:
   - `alert` (`Reference` -> `em_alert`)
   - `target_ci` (`Reference` -> `cmdb_ci_server`)
4. In the subflow canvas, add actions:
   - Action 1: **Look Up CI Details** (retrieve OS type and IP address).
   - Action 2: **Execute Remote Script via MID Server** (run targeted maintenance).
   - Action 3: **Verification Step** (verify service or resource metric).
   - Action 4: **Update Alert Record** (set state to Closed and add work notes).
5. Click **Publish**.

### Step 2: Configure the Alert Remediation Rule
1. Navigate to **Event Management > Rules > Alert Remediation Rules** (`em_alert_remediation`).
2. Click **New**.
3. Populate the rule fields:
   - **Name:** `Auto-Remediate Web Server Service Failure`
   - **Order:** `100`
   - **Active:** `true`
   - **Remediation Type:** `Subflow`
   - **Subflow:** Select the published remediation subflow.
   - **Filter Conditions:** `Metric Name is Windows Service Stopped` AND `Configuration Item.Class is Windows Server` AND `Severity is Major`.
   - **Execution Type:** Select `Automatic` for zero-touch remediation or `Manual` to require an operator to click **Remediate** in the Alert Intelligence Workspace.
4. Click **Submit**.

---

## Enterprise Troubleshooting Scenario: Remediation Flapping Loop

### Symptom
An automated remediation subflow configured to restart an unresponsive web application service triggers 45 times in 60 minutes. The web service restarts, runs for 30 seconds, crashes due to an underlying database dead-lock, and triggers another alert, causing a severe restart flap loop that saturates the MID Server queue.

### Diagnosis
1. Inspect `sys_flow_context` filtered by `flow.name=Restart Web Application Service`. Observe dozens of active contexts triggered in rapid succession.
2. Inspect the alert remediation rule. It lacks **remediation throttling** or an execution frequency cap.
3. Review the ECC Queue. The MID Server thread pool (`max_threads`) is saturated with restart probes, delaying standard Discovery scans.

### Resolution
1. **Implement Remediation Throttling in Flow Logic:**
   - In the subflow, before executing the remote restart, query the alert's history and related incident records for previous execution timestamps within the last 30 minutes.
   - Add a conditional check:
     ```javascript
     // Script evaluation step in Action Designer
     var grContext = new GlideRecord('sys_flow_context');
     grContext.addQuery('flow', fd_data.flow_id);
     grContext.addQuery('source_record', fd_data.subflow_inputs.alert.sys_id);
     grContext.addQuery('sys_created_on', '>=', gs.minutesAgo(30));
     grContext.query();
     if (grContext.getRowCount() >= 3) {
         // Circuit breaker triggered: abort automated restart to prevent flapping
         outputs.circuit_breaker_tripped = true;
     } else {
         outputs.circuit_breaker_tripped = false;
     }
     ```
2. **Circuit Breaker Branch:**
   - If `circuit_breaker_tripped == true`, suppress automated restart, post work notes to the alert ("Remediation threshold exceeded: aborting auto-restart to prevent flapping"), escalate severity to `Critical`, and open an Incident for Tier-3 engineering investigation.

---

## Best Practices and Antipatterns

### Best Practices
- **Design for Idempotency:** Every automated script must be safe to run multiple times without causing side effects. A cleanup script should verify file existence before deletion; a restart script should verify current process state before sending signals.
- **Enforce State Pre-Checks and Post-Checks:** Never assume a script succeeded based solely on the command dispatch. Execute an independent verification step (e.g., query the TCP socket or re-read disk capacity) before closing an operational alert.
- **Utilize Connection & Credential Aliases:** Never hardcode MID Server IP addresses or domain credentials inside script parameters. Always route commands through `sys_alias` pointers.
- **Maintain an Audit Trail in ITSM:** If an automation modifies an infrastructure configuration (e.g., expanding a volume or patching a kernel), automatically generate and close a Standard Change Request (`change_request`) linked to the originating Alert and CI.

### Antipatterns
- **Direct Database Modification via Scripts:** Writing automated scripts that directly manipulate SQL tables or bypass the ServiceNow IRE (Identification and Reconciliation Engine).
- **Infinite Retry Loops Without Backoff:** Retrying failed SSH/PowerShell actions without exponential backoff or hard failure thresholds.
- **Silent Failure Handling:** Catching an exception in a flow step and marking the flow as `Complete` without alerting the operations team or documenting the failure in the alert record.
- **Monolithic All-in-One Flows:** Combining discovery, health checks, multi-platform scripts, and notification logic into a single 50-step flow instead of modular, reusable subflows.
