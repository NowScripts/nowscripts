# Flow Designer for IT Operations

## Overview
As IT infrastructure scales into multi-cloud architectures, microservices, and hybrid on-premises data centers, IT Operations teams cannot rely on manual triage to maintain service availability. **Flow Designer for IT Operations** provides a modern, low-code platform for authoring end-to-end automation logic that directly responds to infrastructure alerts, incident states, metric breaches, and scheduled maintenance windows.

Flow Designer decouples business operational logic from underlying programming code. By leveraging pre-built spokes, reusable subflows, dynamic data pills, and structured error-handling blocks, architects can build enterprise-grade self-healing automations that execute with high velocity, complete auditability, and minimal technical debt.

---

## Enterprise Analogy: The Intelligent Industrial Assembly Line

```
+---------------------------------------------------------------------------------------------------------+
|                                    INDUSTRIAL SENSOR INTERCEPTOR ANALOGY                                |
|                                                                                                         |
|  [ Physical Sensor ]        [ Logic Interceptor ]         [ Defect Gate ]        [ Automated Robotic Arm]
|  High Temperature  ======>  Evaluates Threshold   =====>  Checks Product  =====> Diverts to Coolant Bath|
|  Sensor Alert (>90C)        Severity = Critical           Batch Criticality      Logs Defect & Resumes  |
|                                                                                                         |
|  [ ServiceNow Alert ]       [ Trigger & Filter ]          [ Context Evaluation ] [ ITOM Spoke Action ]  |
|  CPU Saturation    ======>  em_alert Created      =====>  Evaluates CSDM  =====> Hot-Adds 2 vCPUs via   |
|  Alert (Severity 1)         Filter: CI Class & Tier       Service Tier 1         VMware vSphere Spoke   |
+---------------------------------------------------------------------------------------------------------+
```

Consider an automated automotive assembly line equipped with industrial optical sensors. If a sensor detects a component misalignment on a high-speed welding station, the assembly line controller does not shut down the entire manufacturing plant or wait for a foreman to inspect a paper clipboard. Instead:
1. The sensor trips an **event trigger** in milliseconds.
2. An **evaluator gate** analyzes the defect severity and the critical tier of the vehicle chassis.
3. If it is a minor surface defect, a robotic buffing arm is dispatched inline without halting the line.
4. If it is a major structural fault on a high-priority vehicle, the line diverts the chassis into a secondary inspection bay, logs a work order, and alerts the quality engineering lead.

In ServiceNow ITOM, Flow Designer acts as this intelligent line controller. It intercepts infrastructure signals, checks business criticality against the CMDB and Common Service Data Model (CSDM), executes surgical containment actions through ITOM spokes, and diverts unresolvable edge cases to human engineers with full diagnostic bundles.

---

## ITOM Flow Architecture: Triggers, Conditions, and Actions

Every IT Operations flow is constructed from three core operational primitives: **Triggers**, **Conditional Logic**, and **Action Blocks**.

```mermaid
flowchart TD
    subgraph TriggerLayer ["1. Trigger Ingestion Layer"]
        T1["em_alert Created / Updated"]
        T2["incident Created (P1 / P2)"]
        T3["Scheduled Trigger (Daily / Hourly)"]
        T4["Inbound Webhook (CloudWatch / Prometheus)"]
    end

    subgraph ConditionLayer ["2. Governance & Evaluation Layer"]
        C1{"Filter Criteria"}
        C1 -->|Check 1| F1["CI Class == cmdb_ci_linux_server"]
        C1 -->|Check 2| F2["Alert Severity == Critical (1)"]
        C1 -->|Check 3| F3["Service Criticality == Tier 1 Business Critical"]
        C1 -->|Check 4| F4["Maintenance Window == False"]
    end

    subgraph ActionLayer ["3. Orchestration & Remediation Layer"]
        A1["Action: Look Up CI & Credentials"]
        A2["Action: Invoke Remediation Subflow"]
        A3["Spoke: Execute SSH / PowerShell Command"]
        A4["Action: Post-Execution Verification"]
    end

    subgraph ErrorBlock ["4. Error Handling & Fallback"]
        EH["Catch Block (Flow Error Handler)"]
        EH --> E1["Rollback / Undo Changes"]
        EH --> E2["Create High-Priority Incident"]
        EH --> E3["Notify On-Call (Teams / PagerDuty)"]
    end

    TriggerLayer --> ConditionLayer
    ConditionLayer -->|All Conditions True| ActionLayer
    ActionLayer -.->|On Failure / Exception| ErrorBlock

    style TriggerLayer fill:#e6f7ff,stroke:#1890ff,stroke-width:1px
    style ConditionLayer fill:#fffbe6,stroke:#faad14,stroke-width:1px
    style ActionLayer fill:#f6ffed,stroke:#52c41a,stroke-width:1px
    style ErrorBlock fill:#fff1f0,stroke:#f5222d,stroke-width:1px
```

### 1. Triggers in IT Operations
- **Alert Created or Updated (`em_alert`):** The primary operational trigger. Fires when Event Management deduplicates raw events and creates or escalates an alert. Flow Designers can listen for specific metric categories (e.g., `Memory`, `Disk`, `Process`), severity thresholds, or alert group types.
- **Incident Created or Updated (`incident`):** Used when automations are driven from ITSM workflows, such as automatically running diagnostic health scripts when a Level 1 analyst assigns a server incident to Tier 2.
- **Scheduled Triggers (`sys_trigger`):** Executes recurring health sweeps, such as identifying orphaned cloud snapshots, scanning for unmanaged SSH keys, or evaluating disk space trends ahead of month-end financial batch jobs.
- **Inbound REST Webhook:** Ingests external JSON webhooks directly from third-party monitoring platforms (e.g., Dynatrace, Datadog, Prometheus Alertmanager) without requiring an intermediate event rule if direct flow execution is needed.

### 2. Multi-Dimensional Condition Filtering
Automations must never execute indiscriminately across all assets. Flow triggers must enforce granular conditions:
- **CI Class Filtering:** Targeting only appropriate operating systems (e.g., executing PowerShell only against descendants of `cmdb_ci_win_server`).
- **Severity Boundaries:** Restricting automated restarts to `Minor` or `Major` alerts while routing `Critical` alerts through emergency change approvals.
- **CSDM Service Criticality:** Checking the upstream Application Service (`cmdb_ci_service_discovered`). If an asset underpins a "Mission Critical" payment gateway, automation may require a human confirmation click in Alert Intelligence, whereas non-production environments execute zero-touch self-healing.
- **Maintenance State:** Ensuring `cmdb_ci.install_status != In Maintenance` to prevent automated remediation from interfering with planned change windows.

### 3. Execution Actions, ITOM Spokes, and Subflows
- **Standard Platform Actions:** Update Record, Create Task, Look Up Records, Log Message, Ask for Approval.
- **ITOM Spokes:** Specialized integrations including VMware vSphere Spoke, AWS EC2 Spoke, Microsoft Azure Spoke, and Active Directory Spoke.
- **Modular Subflows:** Encapsulating specific operational tasks (e.g., `Subflow: Linux Log Truncation`) into atomic, reusable units that can be tested independently and invoked by multiple parent flows.
- **Flow Error Handler:** A dedicated block at the bottom of the flow canvas that automatically catches step timeouts, command errors, or communication drops, executing graceful rollbacks and incident escalations.

---

## Architectural Data Model & Tracking Tables

Understanding the underlying tables in Flow Designer enables deep troubleshooting and performance auditing.

| Table Name | Display Label | Operational Role | Key Diagnostic Fields |
| :--- | :--- | :--- | :--- |
| `sys_hub_flow` | Flow | Stores the core metadata and configuration of the flow. | `name`, `sys_scope`, `status`, `compiler_version`, `trigger_type` |
| `sys_hub_action_instance` | Action Instance | Captures each discrete action step configured within the flow canvas. | `action_type`, `flow`, `order`, `label`, `ui_policy_active` |
| `sys_flow_context` | Flow Context | The runtime execution instance generated each time a flow fires. | `state` (`WAITING`, `QUEUED`, `IN_PROGRESS`, `SUCCESS`, `ERROR`), `source_record`, `duration` |
| `sys_flow_step_run` | Flow Step Run | Captures individual step execution timing and input/output payloads. | `step`, `state`, `started`, `ended`, `error_message`, `step_index` |
| `sys_hub_sub_flow_instance` | Subflow Instance | Represents the invocation link between a parent flow and a child subflow. | `sub_flow`, `parent_flow`, `inputs_map`, `outputs_map` |
| `em_alert` | Alert | Source record holding operational status, metrics, and CI link. | `severity`, `cmdb_ci`, `metric_name`, `state`, `acknowledged` |
| `cmdb_ci_service_discovered` | Discovered Service | Represents mapped business applications evaluated for service criticality. | `criticality`, `operational_status`, `bus_owner` |

---

## Testing, Debugging, and Execution History

Flow Designer includes built-in operational execution diagnostics that allow administrators to inspect live payload data pills and debug step failures.

```mermaid
sequenceDiagram
    autonumber
    participant Dev as ITOM Flow Designer
    participant Engine as Flow Engine (sys_flow_context)
    participant Record as Test Alert (em_alert)
    participant Exec as Execution Details Viewer
    participant Log as Flow Diagnostic Log

    Dev->>Engine: Click 'Test' & Select Mock Alert Record (ALERT001092)
    Engine->>Record: Read Record Attributes via Data Pills
    Engine->>Engine: Evaluate Trigger Conditions (Passed)
    Engine->>Engine: Execute Steps Sequentially
    Engine->>Log: Stream Step Execution Telemetry (Duration, Input, Output)
    Engine->>Exec: Render Step-by-Step Flow Execution Details
    Dev->>Exec: Inspect 'Inputs', 'Outputs', and 'Runtime Values'
    Note over Dev,Exec: Verify Exit Codes, Payload Sanitization, and Variable Binding
```

### Viewing Flow Execution Details
1. Navigate to **Process Automation > Flow Administration > Flow Contexts** (`sys_flow_context.list`).
2. Filter by **Flow** name and sort by **Created** descending.
3. Open the target execution context. The header displays:
   - **State:** `Completed`, `Waiting`, `Queued`, or `Error`.
   - **Run Time:** Total elapsed execution duration in milliseconds.
   - **Initiated By:** User session or system background worker.
4. Click **Open Flow Execution Details**.
5. Expand individual steps to view:
   - **Inputs:** Exact string values, parsed JSON, and resolved reference sys_ids passed into the action.
   - **Outputs:** Raw response returned by the step (e.g., standard output, exit codes).
   - **Error Messages:** Explicit exception stack traces if a step failed.

---

## Practical Configuration Walkthrough: Building an Alert-Driven Linux Service Recovery Flow

### Step 1: Create the ITOM Flow
1. Navigate to **Flow Designer > Create Flow**.
2. **Name:** `ITOM - Linux Daemon Auto-Recovery`.
3. **Application Scope:** Global or custom ITOM scope.
4. **Description:** Automatically restarts failed Apache and Nginx systemd daemons on production Linux hosts.

### Step 2: Configure the Trigger
1. Select **Add a Trigger > Record > Created or Updated**.
2. **Table:** `em_alert` (Alert).
3. **Condition Filter:**
   - `Metric Name` **is** `Daemon Down`
   - `Severity` **is one of** `Major, Minor`
   - `Configuration Item.Class` **is** `Linux Server`
   - `Configuration Item.Operational status` **is** `Operational`
4. **Run Trigger:** `For every update`.

### Step 3: Add Flow Actions
1. **Action 1 - Look Up CI Records:**
   - Action: **Look Up Record** (`cmdb_ci_linux_server`).
   - Condition: `sys_id` = `Trigger -> Alert -> Configuration Item`.
   - Data pill extraction: Extract `IP Address`, `FQDN`, and `Assigned To`.
2. **Action 2 - Evaluate Service Criticality:**
   - Add **If** branch: `Trigger -> Alert -> Configuration Item -> Environment` **is** `Production`.
3. **Action 3 - Execute Remote Restart Subflow:**
   - Add **Subflow**: `Linux - Restart Systemd Service`.
   - Map Inputs:
     - `Target Host IP` = `Action 1 -> Record -> IP Address`
     - `Service Name` = `Trigger -> Alert -> Additional Information -> service_name`
4. **Action 4 - Verify Port Listener:**
   - Add Action: **Network Probe Step** to confirm TCP port 80/443 responds within 15 seconds.
5. **Action 5 - Update Alert Record:**
   - Action: **Update Record** (`em_alert`).
   - Fields: `State` = `Closed`, `Resolution Notes` = `Automated remediation successfully restarted daemon and verified HTTP listener`.

### Step 4: Configure the Flow Error Handler
1. Click **Toggle Error Handler** at the bottom of the canvas.
2. In the catch block:
   - Action: **Create Task** (`incident`).
   - Short Description: `Automated remediation failed on: ` + `Data Pill -> Target Host`.
   - Urgency: `High`, Impact: `Medium`.
   - Description: Include `Flow Context -> Error Message` and link to the originating alert.

---

## Enterprise Troubleshooting Scenario: Flow Hanging in "Waiting" State

### Symptom
An automated remediator flow fires when alerts occur, but 100% of execution contexts remain permanently stuck in the `Waiting` state in `sys_flow_context`. The target servers never receive commands, and no error message is logged on the alert.

### Diagnosis
1. Open the execution context in `sys_flow_context`. Observe the flow is stuck on step 3: **Execute Remote Script via MID**.
2. Inspect the **ECC Queue** (`ecc_queue.list`) filtered by `queue=output` and `state=ready`.
3. The outbound payload was inserted, but its `agent` field specifies `mid.server.na_production_mid_01`.
4. Navigate to **MID Server > Servers**. The assigned MID Server status is `Down` due to an expired Java certificate. Because no timeout was defined on the flow step, the flow engine waits indefinitely for an asynchronous callback from the ECC Queue that never arrives.

### Resolution
1. **Set Action Execution Timeouts:**
   - In Action Designer, open the custom MID Server action.
   - Navigate to the **Step Execution Properties** and configure a strict **Timeout** (e.g., `60 seconds`).
   - If the MID Server does not return an input record within 60 seconds, the step throws an explicit timeout exception.
2. **Implement Resilient MID Clustering:**
   - Change the Connection Alias configuration from a hardcoded single MID Server to a **MID Server Cluster** with dynamic load balancing and automatic failover capabilities.
3. **Update Error Handler:**
   - Ensure the Flow Error Handler catches timeout exceptions, logs a warning on the alert, and falls back to a secondary execution route or human notification.

---

## Best Practices and Antipatterns

### Best Practices
- **Isolate Logic in Subflows:** Keep main flows lightweight (triggers, routing, high-level approvals) and delegate specific administrative commands to self-contained subflows.
- **Always Configure the Flow Error Handler:** Never leave an ITOM flow without an active error handler. An unhandled error leaves alerts stranded and operations teams blind.
- **Leverage Data Pills Carefully:** Always verify data pill types. Casting a reference pill into a string step parameter without validating null values can lead to silent script failures.
- **Limit Execution Concurrency on Shared Targets:** If 50 alerts arrive simultaneously for the same database cluster, throttle flow execution to prevent 50 concurrent automated restarts from taking down the cluster.

### Antipatterns
- **Direct Hardcoding of Sys_IDs:** Never paste raw 32-character sys_ids into flow filter conditions or action parameters. Use system properties or reference pills.
- **Excessive Logging in Production:** Adding excessive `Log` actions inside high-volume alert flows can create database bloat in `sys_log` and degrade instance performance.
- **Running Synchronous Long-Running Scripts:** Executing long-running scripts (>120 seconds) synchronously inside the flow engine worker thread instead of using asynchronous subflows.
