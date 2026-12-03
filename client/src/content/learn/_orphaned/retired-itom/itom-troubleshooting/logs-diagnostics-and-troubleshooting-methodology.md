# ITOM Diagnostic Methodology: Log Triage, IRE Simulation, and Root-Cause Framework

Enterprise IT Operations Management (ITOM) spans a distributed matrix of cloud controllers, internal MID Server daemons, network infrastructure, relational graph databases, and event streaming engines. When an ITOM pipeline breaks—whether a Discovery Schedule stalls, an Event Management webhook drops payloads, or an IRE rule creates 5,000 duplicate CIs—ad-hoc guessing leads to extended downtime and CMDB corruption.

Senior ITOM architects rely on an uncompromising, structured diagnostic protocol: **The 5-Step Triage Framework (Signal -> Ingestion -> Processing -> Binding -> Action)** combined with forensic log analysis across ServiceNow instance tables and host-level MID runtimes. This guide establishes the master troubleshooting methodology for ITOM engineers.

---

## 1. The 5-Step ITOM Triage Framework

Whenever an ITOM capability malfunctions, isolate the failure by stepping sequentially through the five operational boundaries:

```mermaid
flowchart TD
    Step1["1. Signal Verification\nDoes the endpoint exist, respond on its port, and accept credentials?\n(Ping, SSH, WMI, SNMP, Cloud API, Webhook Source)"] --> Step2["2. Ingestion & Transport\nDid the telemetry cross the firewall and enter ServiceNow?\n(MID Server, AMB WebSocket, ECC Queue, REST Ingest)"]
    
    Step2 --> Step3["3. Processing & Parsing\nDid patterns, sensors, or event rules parse the raw data?\n(Discovery Patterns, Shazzam Sensors, Event Rules)"]
    
    Step3 --> Step4["4. Binding & Topology\nDid the payload reconcile against the CMDB graph?\n(IRE Rules, CI Identifiers, cmdb_rel_ci, Service Maps)"]
    
    Step4 --> Step5["5. Action & Remediation\nDid the system trigger the expected operational outcome?\n(Alerts, Incident Generation, Flow Designer, Discovery Status)"]

    classDef s1 fill:#1e293b,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef s2 fill:#1e293b,stroke:#818cf8,stroke-width:2px,color:#fff;
    classDef s3 fill:#1e293b,stroke:#a855f7,stroke-width:2px,color:#fff;
    classDef s4 fill:#1e293b,stroke:#ec4899,stroke-width:2px,color:#fff;
    classDef s5 fill:#065f46,stroke:#10b981,stroke-width:2px,color:#fff;
    class Step1 s1;
    class Step2 s2;
    class Step3 s3;
    class Step4 s4;
    class Step5 s5;
```

### Forensic Architecture Tables

| Telemetry Domain | System Table | Critical Fields to Query | Diagnostic Function |
| :--- | :--- | :--- | :--- |
| **System Event Log** | `syslog` | `sys_created_on`, `source`, `message`, `level` | Captures uncaught JavaScript errors, IRE engine rejections, and pattern exceptions. |
| **ECC Queue** | `ecc_queue` | `agent`, `topic`, `name`, `queue`, `state`, `payload`, `error_string` | Full payload payloads traveling to (`output`) and from (`input`) MID Servers. |
| **Discovery Status** | `discovery_status` | `state`, `description`, `started`, `completed`, `canceled_by` | Tracks schedule progress and per-device state machines. |
| **Service Mapping Log** | `sa_message_log` | `service_id`, `ci_id`, `message`, `severity`, `pattern_name` | Top-down pattern execution errors and URL traversal halts. |
| **MID Server Metrics** | `ecc_agent_metric` | `agent`, `metric_type`, `value`, `timestamp` | Host-level CPU utilization, JVM heap consumption, and thread latency. |
| **Raw Events** | `em_event` | `state`, `source`, `node`, `error_message`, `additional_info` | Ingested monitoring signals prior to rule evaluation. |
| **Correlated Alerts** | `em_alert` | `state`, `severity`, `cmdb_ci`, `parent`, `message_key` | Actionable operational records presented in consoles. |

---

## 2. Forensic Log Analysis Across the ITOM Stack

### Domain A: Instance-Level Logs (`syslog` and `sa_message_log`)
The ServiceNow system log (`syslog`) captures platform-level exceptions. Filter strategically to eliminate background noise:

```text
// High-Yield Syslog Query Filters:
Source = IdentificationEngine     -> Pinpoints IRE rule collisions & payload rejections
Source = DiscoveryPatternFilter    -> Identifies pattern syntax and variable assignment crashes
Source = EventManagement           -> Logs rule matching errors and CI binding drops
Message LIKE OutOfMemoryError      -> Indicates instance node memory starvation
```

For Service Mapping failures, inspect `sa_message_log`:
```sql
SELECT service_id, ci_id, severity, message 
FROM sa_message_log 
WHERE severity IN ('Error', 'Warning') 
ORDER BY sys_created_on DESC;
```

---

### Domain B: MID Server Host Logs (`agent0.log.0` and `wrapper.log`)
When troubleshooting communication deadlocks, network timeouts, or JVM crashes, inspect the physical log files located in `<MID_INSTALL_DIR>/agent/logs/`.

```mermaid
flowchart LR
    WrapperLog["wrapper.log\n(OS & JVM Lifecycle)"] --> WrapperCheck{"Checks: JVM Start/Stop,\nOOM Crashes, Signal Kills,\nService Launch Failures"}
    AgentLog["agent0.log.0\n(Application & Probe Execution)"] --> AgentCheck{"Checks: TLS Handshakes,\nHTTP 401/403 Auth,\nSocket Timeouts, Probe Exceptions"}
    MetricsLog["ecc_agent_metric\n(Resource Consumption)"] --> MetricCheck{"Checks: JVM Heap Utilization,\nThread Pool Saturation,\nCPU & Memory Spikes"}

    classDef file fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    classDef check fill:#0f172a,stroke:#64748b,stroke-width:1px,color:#e2e8f0;
    class WrapperLog,AgentLog,MetricsLog file;
    class WrapperCheck,AgentCheck,MetricCheck check;
```

#### Increasing MID Server Log Verbosity
To capture granular diagnostic traces for an intermittent bug, elevate the MID Server's logging level dynamically without restarting the host:
1. Navigate to **MID Server > Servers** (`ecc_agent.list`).
2. Open the target MID Server record.
3. In the **MID Server Properties** related list, set or add:
   - `mid.log.level` = `DEBUG` (or `TRACE` for full socket payloads).
4. Monitor `agent0.log.0` in real-time:
   ```bash
   # Linux Tail
   tail -f /opt/sn_mid/agent/logs/agent0.log.0 | grep -E "(ERROR|WARN|DEBUG)"
   ```
   ```powershell
   # Windows PowerShell Tail
   Get-Content -Path "C:\ServiceNow\MID\agent\logs\agent0.log.0" -Wait -Tail 100 | Select-String "ERROR"
   ```

---

### Domain C: Mining the ECC Queue
The `ecc_queue` is the operational black box of ITOM. Every probe request and result payload is logged here:
- **`queue = output`**: Work instructions sent *from* the instance *to* the MID Server.
- **`queue = input`**: Raw discovery and pattern results returned *from* the MID Server *to* the instance.

#### High-Value ECC Queue Queries
- Find failing probes across schedules:
  ```text
  queue = input ^ state = error ^ sys_created_on >= [Today]
  ```
- Identify large payloads causing XML parser stalls:
  ```text
  queue = input ^ payload LIKE "<?xml" ^ ORDER BY payload LENGTH DESC
  ```

---

## 3. Advanced IRE Payload Simulation via Background Scripts

Never guess how the Identification and Reconciliation Engine will handle a complex CI payload. You can simulate identification and reconciliation runs safely in **Scripts - Background** using `SNC.IdentificationEngineScriptableApi`.

### Non-Destructive Identification Simulation Script

```javascript
// Master Diagnostic: IRE Identification & Reconciliation Simulation
(function executeIRESimulation() {
    var diagnosticPayload = {
        items: [
            {
                className: "cmdb_ci_win_server",
                values: {
                    name: "srv-sql-prod-02",
                    ip_address: "10.40.10.85",
                    os: "Windows Server 2022 Datacenter",
                    ram: "65536",
                    cpu_count: "16"
                },
                lookup: [],
                related: [
                    {
                        className: "cmdb_serial_number",
                        values: {
                            serial_number: "VMware-42 1f 9c 12-88",
                            serial_number_type: "bios",
                            valid: "true"
                        }
                    },
                    {
                        className: "cmdb_ci_network_adapter",
                        values: {
                            name: "vmxnet3 Ethernet Adapter",
                            mac_address: "00:50:56:af:12:34",
                            ip_address: "10.40.10.85"
                        }
                    }
                ]
            }
        ],
        relations: []
    };

    var jsonString = JSON.stringify(diagnosticPayload);

    gs.info('================= STARTING IRE SIMULATION =================');
    
    // identifyCI executes in simulation mode (Read-Only: No CMDB commits)
    var resultJson = SNC.IdentificationEngineScriptableApi.identifyCI(jsonString);
    var parsedResult = JSON.parse(resultJson);

    if (parsedResult.hasError) {
        gs.error('IRE Simulation Encountered Fatal Errors:');
        gs.error(JSON.stringify(parsedResult.errors, null, 2));
    } else {
        var itemResult = parsedResult.items[0];
        gs.info('Identification Operation: ' + itemResult.operation); // 'INSERT', 'UPDATE', or 'NO_CHANGE'
        gs.info('Matched CI sys_id:        ' + itemResult.sysId);
        gs.info('Matched Class:            ' + itemResult.className);
        gs.info('Identifier Rule Used:     ' + JSON.stringify(itemResult.identifierRule));
        
        if (itemResult.warnings) {
            gs.warn('IRE Warnings: ' + JSON.stringify(itemResult.warnings));
        }
    }
    gs.info('================== END OF IRE SIMULATION ==================');
})();
```

---

## 4. Master 5-Step Incident Investigation Walkthrough

### Incident Context
Following an enterprise family release upgrade (e.g., to Washington DC), a global banking conglomerate experienced a cascading ITOM failure. Automated discovery schedules for three core European datacenters stalled completely in the **Active** state. Concurrently, newly provisioned Red Hat Enterprise Linux 9 hosts were not creating records in `cmdb_ci_linux_server`, and critical database alerts were arriving with empty CI bindings.

```mermaid
sequenceDiagram
    autonumber
    participant Tech as ITOM Architect
    participant Step1 as 1. Signal
    participant Step2 as 2. Ingestion
    participant Step3 as 3. Processing
    participant Step4 as 4. Binding
    participant Step5 as 5. Action

    Tech->>Step1: Test SSH to Linux target via terminal
    Step1-->>Tech: Success (SSH port 22 open & credentials work)
    Tech->>Step2: Check ECC Queue for output/input state
    Step2-->>Tech: Output probe sent; Input returned with status 'ready'
    Tech->>Step3: Inspect Pattern Sensor execution
    Step3-->>Tech: Sensor crashed on RHEL 9 'os-release' parsing syntax
    Tech->>Step4: Execute IRE Identification Simulation
    Step4-->>Tech: Serial Number valid; rule matched cmdb_ci_hardware
    Tech->>Step5: Review Alert Creation & Operator Workspace
    Step5-->>Tech: Identified root cause: Fix pattern parsing -> Restores pipeline
```

### Execution of the 5-Step Protocol

#### Step 1: Signal Verification
- Tested target host `10.120.30.50` directly from the MID Server terminal.
- Executed `Test-NetConnection -Port 22` and `ssh svc_snow@10.120.30.50`. Connection established cleanly; credentials were valid. Signal layer confirmed operational.

#### Step 2: Ingestion & Transport Verification
- Filtered `ecc_queue.list` by `agent = mid.server.PROD-MID-EU-01`.
- Located probe `Linux - Classify` sent to target IP.
- The corresponding `input` record was present, but its `state` was stuck in `ready` for 3 hours.
- Verified MID Server health: `ecc_agent` reported status `Up`, but `threads_active` was pegged at `50/50`. The MID Server was suffering thread starvation due to lingering Shazzam sweeps.

#### Step 3: Processing & Parsing Triage
- Manually processed one input payload via Background Scripts.
- The sensor threw an unhandled JavaScript exception in `DiscoverySensor`:
  ```text
  TypeError: Cannot find function split in object undefined at LinuxOsClassificationPattern
  ```
- RHEL 9 had deprecated `/etc/redhat-release` symlinks in favor of `/etc/os-release`. The legacy discovery sensor attempted to invoke `.split()` on an undefined string, causing the classification worker to abort silently without updating `discovery_device_history`.

#### Step 4: Binding & Topology Triage
- Simulated the corrected payload through the IRE simulation script.
- Confirmed that once the OS string was populated, the IRE matched entry 1 (`cmdb_serial_number`) and bound cleanly to the existing server record without triggering de-duplication conflicts.

#### Step 5: Action & Operational Recovery
- Deployed the updated ServiceNow Store **Discovery and Service Mapping Patterns** patch to support RHEL 9 `/etc/os-release` parsing.
- Cleared the stalled Shazzam threads on the European MID Server cluster by tuning `glide.discovery.shazzam.batch_size` to 250.
- Re-launched the discovery schedules. All 1,800 Linux servers classified, created CIs, established `Runs on::Runs` relationships, and incoming Event Management alerts bound immediately to their operational CIs.

---

## 5. Architectural Antipatterns vs. Best Practices

| Domain | Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Diagnostic Scripting** | Use `SNC.IdentificationEngineScriptableApi.identifyCI` (Read-Only) to test payload resolution. | Testing payload fixes by writing raw inserts directly into `cmdb_ci` tables via `gr.insert()`. |
| **Log Management** | Revert MID log levels back to `INFO` once troubleshooting completes (`mid.log.level = INFO`). | Leaving `DEBUG` or `TRACE` enabled permanently, causing disk exhaustion on the MID host. |
| **ECC Queue Hygiene** | Query the ECC Queue using indexed fields (`agent`, `queue`, `state`, `sys_created_on`). | Running unindexed full-table scans (`payload LIKE %string%`) on `ecc_queue` containing millions of rows. |
| **Root-Cause Triage** | Follow the sequential 5-step triage framework (Signal -> Ingest -> Process -> Bind -> Action). | Jumping directly to editing IRE rules or event rules before verifying network and credential signals. |
| **Pattern Testing** | Test pattern changes in Pattern Designer Debug mode against real endpoints before committing. | Publishing pattern changes directly to production without testing step outputs in sub-production. |
