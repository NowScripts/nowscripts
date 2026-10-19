# Discovery Schedules Failing: Diagnosing Freezes, Timeouts, and ECC Stalls

ServiceNow Horizontal Discovery relies on a multi-stage state machine that orchestrates network port probing, device classification, identification, and deep exploration. When a **Discovery Schedule** (`discovery_schedule`) stalls, times out, or remains perpetually stuck in an **"Active"** state (`discovery_status.state = 'Active'`), it halts CMDB synchronization, triggers ECC queue backlogs, and starves MID Server worker threads.

This guide provides an end-to-end operational framework for diagnosing stalled Discovery Schedules, understanding Shazzam probe mechanics, resolving thread pool exhaustion, and optimizing enterprise scan topologies.

---

## 1. Discovery State Machine & The 4 Phases

A Discovery run proceeds through four distinct, sequential phases. A breakdown in any single phase halts the entire state machine.

```mermaid
flowchart TD
    subgraph Phase_1 ["Phase 1: Scanning (Shazzam)"]
        Sch["discovery_schedule\n(Triggered)"] --> ShazzamOut["ECC Queue Output:\nShazzam Probe"]
        ShazzamOut --> MID_PortScan["MID Server executes TCP/UDP\nSYN/Connect port scans across IP range"]
        MID_PortScan --> ShazzamIn["ECC Queue Input:\nShazzam Results (Open Ports)"]
    end

    subgraph Phase_2 ["Phase 2: Classification"]
        ShazzamIn --> ClassSens["Classification Sensor\nevaluates listening ports\n(22, 135/WMI, 161, 80/443)"]
        ClassSens --> ClassProbeOut["ECC Queue Output:\nClassification Probes (e.g. WMI, SSH, SNMP)"]
        ClassProbeOut --> ClassProbeIn["ECC Queue Input:\nOS & Model Fingerprint"]
    end

    subgraph Phase_3 ["Phase 3: Identification (IRE)"]
        ClassProbeIn --> IRE["Identification & Reconciliation Engine (IRE)\nMatches Serial Numbers, MACs, Names"]
        IRE --> ExistingCI{"CI Exists\nin CMDB?"}
        ExistingCI -- Yes --> UpdateCI["Bind to Existing sys_id"]
        ExistingCI -- No --> InsertCI["Generate New CI Record"]
    end

    subgraph Phase_4 ["Phase 4: Exploration"]
        UpdateCI --> ExploreOut["ECC Queue Output:\nExploration Probes / Patterns"]
        InsertCI --> ExploreOut
        ExploreOut --> Patterns["Execute Discovery Patterns\n(Disks, Network Adapters, Software, Processes)"]
        Patterns --> CMDB_Final["CMDB Updated\n(cmdb_ci_*, cmdb_rel_ci)"]
    end

    CMDB_Final --> StatusComplete["discovery_status\nState: Completed"]

    classDef phase fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    classDef step fill:#0f172a,stroke:#64748b,stroke-width:1px,color:#e2e8f0;
    classDef final fill:#065f46,stroke:#10b981,stroke-width:2px,color:#fff;
    class Phase_1,Phase_2,Phase_3,Phase_4 phase;
    class Sch,ShazzamOut,MID_PortScan,ShazzamIn,ClassSens,ClassProbeOut,ClassProbeIn,IRE,ExistingCI,UpdateCI,InsertCI,ExploreOut,Patterns step;
    class CMDB_Final,StatusComplete final;
```

### Critical Architecture Tables

| Table Name | System Table | Critical Fields to Inspect | Operational Diagnostic Function |
| :--- | :--- | :--- | :--- |
| **Discovery Schedule** | `discovery_schedule` | `max_run`, `mid_select_method`, `shazzam_batch_size`, `use_snmp_version` | Schedule definition, MID allocation rules, and execution windows. |
| **Discovery Status** | `discovery_status` | `state`, `started`, `completed`, `canceled_by`, `devices_scanned` | The operational execution instance of a schedule run. |
| **Discovery Device History** | `discovery_device_history` | `status`, `cmdb_ci`, `stage`, `last_activity_time`, `issues` | Granular per-IP device state (Identified, Classified, Timed Out). |
| **Discovery Range Item** | `discovery_range_item` | `type`, `summary`, `network_ip`, `netmask`, `discovery_schedule` | CIDR blocks, IP networks, and single ranges assigned to schedules. |
| **ECC Queue** | `ecc_queue` | `topic`, `name`, `queue`, `state`, `agent`, `response_to`, `payload` | Operational message pipe; reveals stalled outputs or unparsed inputs. |

---

## 2. Root Causes of Frozen & Timed-Out Schedules

### Root Cause 1: Over-Sized IP Ranges and Shazzam Saturation
The Shazzam probe is responsible for discovering responsive IP addresses and open ports across the target range. A common enterprise design flaw is assigning an entire `/16` network (65,536 theoretical host addresses) or multiple massive `/20` subnets to a single Discovery Schedule bound to one MID Server.

#### The Math of Shazzam Exhaustion
If a single MID Server must test 65,536 IP addresses across 8 standard ports (`22, 135, 161, 443, 80, 53, 8080, 445`):
- Total socket connection attempts: $65,536 \times 8 = 524,288$ TCP/UDP connection probes.
- In enterprise networks with silent packet drops (firewalls with drop rules rather than TCP RST), each port scan must wait for a socket timeout (default 2,000–4,000 ms).
- If the MID Server has a concurrency of 100 worker threads, this single Shazzam probe can consume the MID's thread capacity for 6 to 12 hours, during which no classification, exploration, or other scheduled scans can execute.

### Root Cause 2: MID Server Thread Pool Starvation
Every MID Server has a defined worker thread limit controlled by the configuration parameter `threads.max` (default is typically 25 to 50 threads in `config.xml`). When a massive Shazzam probe or dozens of deep WMI exploration probes trigger simultaneously, all worker threads become blocked in `SocketInputStream.socketRead0()`. 

When thread pool starvation occurs:
1. The MID Server stops picking up new `output` records from the `ecc_queue`.
2. Heartbeat probes cannot obtain a thread, causing the instance to falsely flag the MID Server as **Down**.
3. All discovery schedules sharing that MID Server freeze in place.

```text
// Thread dump snippet from agent0.log.0 during thread exhaustion
"Worker-Standard:WMI-Job-142" daemon prio=5 tid=0x00007f9c8402a800 nid=0x4b12 runnable
   java.lang.Thread.State: RUNNABLE
        at java.net.SocketInputStream.socketRead0(Native Method)
        at java.net.SocketInputStream.socketRead(SocketInputStream.java:115)
        at com.service_now.mid.services.WMIJob.execute(WMIJob.java:312)
// 49 other threads in identical RUNNABLE wait states = 100% thread pool consumption
```

### Root Cause 3: The "Active" State Orphan Loop
A Discovery Schedule status record (`discovery_status`) can become orphaned in the **Active** state long after the physical scan has terminated:
1. **Network Disruption During Payload Return:** The MID Server completes its exploration and writes an `input` payload back to the `ecc_queue`. If a network glitch or instance restart occurs while the sensor job is executing, the input record is marked `error` or remains `ready`.
2. **Exceeded `max_run` Threshold:** If the schedule defines a `Max run time` (e.g., 6 hours), the platform attempts to cancel the status. However, if exploration probes are already mid-flight on remote target endpoints, the MID Server cannot abort the native OS socket calls, leaving the status in a zombie active state.

---

## 3. Systematic Remediation & Optimization

### Step 1: Splitting Monolithic IP Ranges into Managed CIDRs
Never target broad subnet masks (`/16` or `/18`) in a single schedule. Break your enterprise address space into `/22`, `/23`, or `/24` subnets (maximum 256 to 1,024 target IPs per schedule range) and distribute them across **MID Server Clusters**.

```mermaid
flowchart LR
    subgraph Antipattern ["Antipattern: Monolithic Scope"]
        Sch1["Schedule: Global Corp Scan\nTarget: 10.0.0.0/16 (65,536 IPs)"] --> SingleMID["Single MID Server\n(Thread Pool Saturated)"]
        SingleMID --> Fail["Timeouts, JVM OOM, ECC Stalls"]
    end

    subgraph Best_Practice ["Best Practice: Segmented & Clustered"]
        Set["Schedule Set / Staggered Windows"]
        Set --> SubnetA["Schedule Subnet 1\n10.0.1.0/24"]
        Set --> SubnetB["Schedule Subnet 2\n10.0.2.0/24"]
        Set --> SubnetC["Schedule Subnet 3\n10.0.3.0/24"]
        SubnetA & SubnetB & SubnetC --> Cluster["MID Server Cluster\n(Load Balancing Distributed Threads)"]
        Cluster --> Success["Rapid Completion, Clean CMDB Sync"]
    end

    classDef bad fill:#7f1d1d,stroke:#ef4444,stroke-width:1px,color:#fff;
    classDef good fill:#065f46,stroke:#10b981,stroke-width:1px,color:#fff;
    class Sch1,SingleMID,Fail bad;
    class Set,SubnetA,SubnetB,SubnetC,Cluster,Success good;
```

### Step 2: Tuning Shazzam & Concurrency Properties

Configure these key system and MID Server properties to control payload batching and timeout thresholds:

| Property Name | Location | Recommended Value | Architectural Impact |
| :--- | :--- | :--- | :--- |
| `glide.discovery.shazzam.batch_size` | `sys_properties` | `250` (Default: 5000) | Reduces the number of IP addresses batched into a single Shazzam output ECC queue payload, preventing massive XML serialization overhead. |
| `mid.shazzam.threads` | `ecc_agent_property` | `100` | Controls the dedicated thread pool utilized by the MID Server for port scanning. |
| `glide.discovery.active_status_timeout` | `sys_properties` | `360` (minutes) | Automatically cancels Discovery Status runs that have been active without progress for longer than 6 hours. |
| `mid.discovery.max_threads` | `ecc_agent_property` | `50` to `100` | Adjusts maximum exploration worker threads per MID host (ensure host RAM is scaled accordingly: minimum 8GB RAM). |

### Step 3: Recovering Stuck "Active" Discovery Status Records

When a discovery status record hangs indefinitely in **Active** state with 0 active ECC queue messages:

1. Navigate to **Discovery > Discovery Schedules**.
2. Open the affected run in **Discovery > Status** (`discovery_status.list`).
3. Click the UI Action **Cancel Discovery**.
4. If the cancellation script fails to clear the lock, execute the following script in **System Definition > Scripts - Background** to cleanly terminate the status and cancel lingering ECC records:

```javascript
// ITOM SRE Diagnostic & Safe Cancellation Script
(function forceCancelDiscoveryStatus(stuckStatusSysId) {
    var statusGr = new GlideRecord('discovery_status');
    if (!statusGr.get(stuckStatusSysId)) {
        gs.error('Discovery status sys_id not found: ' + stuckStatusSysId);
        return;
    }

    gs.info('Canceling Discovery Status: ' + statusGr.getValue('description') + ' [' + stuckStatusSysId + ']');

    // 1. Cancel all queued and processing ECC Queue records for this run
    var eccGr = new GlideRecord('ecc_queue');
    eccGr.addQuery('source', stuckStatusSysId);
    eccGr.addQuery('state', 'IN', 'ready,processing');
    eccGr.query();
    var cancelledEcc = 0;
    while (eccGr.next()) {
        eccGr.setValue('state', 'processed');
        eccGr.setValue('error_string', 'Discovery run force-cancelled by administrator');
        eccGr.update();
        cancelledEcc++;
    }
    gs.info('Cancelled ' + cancelledEcc + ' lingering ECC Queue records.');

    // 2. Transition Discovery Status to Canceled
    statusGr.setValue('state', 'Canceled');
    statusGr.setValue('canceled_by', gs.getUserID());
    statusGr.setValue('canceled_reason', 'Automated maintenance: Run exceeded operational SLA');
    statusGr.setValue('completed', new GlideDateTime().getDisplayValue());
    statusGr.update();

    gs.info('Discovery Status ' + stuckStatusSysId + ' successfully marked as Canceled.');
})('YOUR_STUCK_STATUS_SYS_ID_HERE');
```

---

## 4. Real-World Troubleshooting Scenario

### Incident Context
At an insurance enterprise, the nightly **"DataCenter-Core-Ranges"** Discovery Schedule began stalling consistently at 94% completion. The run scheduled for 23:00 would remain in the **Active** state for over 18 hours until the next scheduled run attempted to launch, causing compounding ECC Queue congestion and delaying incident routing.

### Diagnostic Protocol
1. **Discovery Status Analysis:**
   - Navigated to `discovery_status.list`. The active record showed `Devices Scanned: 4,096`, `Active: 18h 12m`.
   - Navigated to the **Discovery Device History** related list (`discovery_device_history.list`).
   - Grouped by `Stage`: 4,020 devices were in stage **Completed**, 12 in **Exploration**, and 64 were stuck in **Classification** on port 135 (WMI).
2. **ECC Queue Inspection:**
   - Filtered `ecc_queue.list` by `source = <status_sys_id>` and `state = ready`.
   - Found 64 `WMI: Classify` output probes sent to MID Server `MID-PROD-01` that had been queued for 14 hours.
   - Checked the MID Server's health: `threads_active` was reported at `50/50`. The thread pool was 100% saturated.
3. **Host-Level Root Cause Discovery:**
   - Inspected `agent0.log.0` on the MID Server host. Discovered that the 64 target IP addresses belonged to a decommissioned Windows Hyper-V cluster. The physical hosts were powered off, but the storage network firewall was configured to silently DROP incoming TCP packets to port 135 instead of rejecting them with TCP RST flags.
   - The Windows WMI wrapper (`WMIJob`) defaulted to a 15-minute socket connection timeout. Because 64 requests arrived concurrently, all 50 worker threads were consumed waiting for non-existent TCP handshakes.
4. **Resolution:**
   - Added the decommissioned IP subnet to **Discovery > Discovery Ranges > Excludes** (`discovery_range_item_exclude`).
   - Lowered the WMI connection timeout on the MID Server by setting `mid.windows.wmi_timeout` to `120000` (2 minutes) in `ecc_agent_property`.
   - Tuned `glide.discovery.shazzam.batch_size` from `5000` to `500`.
   - The subsequent nightly discovery schedule finished in 1 hour and 14 minutes with zero orphaned threads.

---

## 5. Best Practices & Antipatterns

| Operational Category | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **IP Range Allocation** | Restrict Discovery Schedules to discrete `/23` or `/24` subnets (max 512 IPs per schedule). | Defining broad `/16` networks or entering `0.0.0.0/0` across core discovery schedules. |
| **Exclusions** | Maintain strict IP Range Exclude lists (`discovery_range_item_exclude`) for firewalls, SAN arrays, VoIP systems, and lab testbeds. | Scanning entire subnets without excluding sensitive operational devices that crash on port sweeps. |
| **MID Server Load Balancing** | Assign schedules to **MID Server Clusters** utilizing `Load Balancing` behavior with automated failover. | Hardcoding a single MID Server directly onto multiple enterprise-wide schedules. |
| **Schedule Timing** | Stagger schedule launch times across staggered off-peak windows (e.g., 00:00, 02:00, 04:00). | Launching 20 enterprise schedules simultaneously at 00:00 UTC on the same MID cluster. |
| **SNMP Credentials** | Limit the active SNMP credential list; place the correct corporate SNMPv3 credentials at the top of the test list. | Retaining 50 stale SNMPv1/v2 community strings that the MID Server must test sequentially against every IP. |
