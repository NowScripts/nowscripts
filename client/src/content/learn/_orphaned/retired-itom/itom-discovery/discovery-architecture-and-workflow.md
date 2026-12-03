# Discovery Architecture and Execution Workflow

## Architectural Overview & The Execution Pipeline

ServiceNow ITOM Discovery operates as a distributed, asynchronous computing pipeline. At its core, Discovery decouples orchestration—which takes place in the cloud-hosted ServiceNow instance—from network execution, which is conducted by the **Management, Instrumentation, and Discovery (MID) Server** behind the corporate firewall.

The entire end-to-end execution lifecycle is driven by four sequential phases, synchronized through an asynchronous queueing system known as the **External Communication Channel (ECC) Queue**. Understanding how data flows through these phases and how messages transition across the ECC Queue is essential for any ITOM Architect designing resilient, enterprise-scale Discovery deployments.

```
+-------------------------------------------------------------------------------+
|                       The Asynchronous Discovery Pipeline                     |
|                                                                               |
|  [ServiceNow Cloud]                [MID Server (On-Prem)]     [Data Center]   |
|  +--------------------+             +------------------+     +--------------+ |
|  | Discovery Schedule |             |  Worker Threads  |     | Target Hosts | |
|  +---------+----------+             +--------+---------+     +-------+------+ |
|            |                                 |                       |        |
|            v                                 v                       |        |
|      (ecc_queue)    --- HTTPS Long-Poll ---> |   --- Port Scan --->  |        |
|      Output Queue                            |   --- SSH/WinRM --->  |        |
|            ^                                 |                       |        |
|            |        <--- HTTPS POST Payload -+                       |        |
|      (ecc_queue)                             |                       |        |
|      Input Queue                             |                       |        |
|            |                                 |                       |        |
|            v                                 |                       |        |
|  [IRE / CMDB Update]                         |                       |        |
+-------------------------------------------------------------------------------+
```

---

## Detailed Mechanical Walkthrough of the Four Phases

### Phase 1: Scanning (The Shazzam Probe)
The Scanning phase is high-speed network reconnaissance. Its purpose is to eliminate dead IP addresses before allocating expensive CPU and memory resources to credentialed authentication.

1. **Triggering Shazzam:** When a Discovery Schedule runs, the instance generates an `output` record in `ecc_queue` containing the target IP ranges and the **Shazzam** probe payload.
2. **Port Probing:** The MID Server reads this payload and initiates asynchronous TCP SYN or UDP queries against specific ports defined in `discovery_port_probe`:
   * **Port 22 (TCP):** SSH (Linux, UNIX, network switch CLIs).
   * **Port 135 (TCP):** Microsoft RPC Endpoint Mapper (WMI / DCOM).
   * **Port 5985 / 5986 (TCP):** WinRM HTTP / HTTPS (Windows Remote Management).
   * **Port 161 (UDP):** SNMP (Routers, switches, firewalls, printers, storage).
   * **Port 80 / 443 (TCP):** HTTP / HTTPS (Hypervisors, web services, storage APIs).
3. **Payload Aggregation:** The MID Server aggregates the open port responses into a single XML or JSON payload and sends it back to the instance as an `input` ECC Queue record.
4. **Branching Decision:** If an IP address has no open management ports, its status is flagged as `Dead` or `Active, couldn't classify`, and Discovery terminates for that host.

```
+-------------------------------------------------------------------------+
|                  Phase 1: Shazzam Port Scan Matrix                      |
+------+---------------+---------------------------+----------------------+
| Port | Protocol      | Service / Target          | Triggered Probe      |
+------+---------------+---------------------------+----------------------+
| 22   | TCP           | SSH (Linux, BSD, Cisco)   | Linux - Classify     |
| 135  | TCP           | RPC/DCOM (Windows Legacy) | Windows - Classify   |
| 5985 | TCP           | WinRM HTTP (Windows)      | Windows - Classify   |
| 5986 | TCP           | WinRM HTTPS (Windows)     | Windows - Classify   |
| 161  | UDP           | SNMP (Network/Printers)   | SNMP - Classify      |
| 443  | TCP           | HTTPS (VMware vCenter)    | VMware - Classify    |
+------+---------------+---------------------------+----------------------+
```

### Phase 2: Classification (Operating System Resolution)
Once open ports are confirmed, Discovery must determine the specific operating system and CI class.

1. **Launching Classification Probes:** Based on open ports, the instance pushes classification probes to the MID Server. For example, if port 22 is open, a `Linux - Classify` probe is dispatched.
2. **Querying OS Fingerprints:**
   * **Linux/UNIX:** Executes `uname -a`, reads `/etc/os-release`, or interrogates `/etc/redhat-release`.
   * **Windows:** Queries WMI/WinRM namespace `root\cimv2` using query `SELECT Caption, Version, BuildNumber FROM Win32_OperatingSystem`.
   * **Network Gear:** Sends an SNMP GET for `sysDescr.0` (OID: `1.3.6.1.2.1.1.1`).
3. **Evaluation Against Classification Criteria:** The returned OS string is evaluated against records in the **Discovery Classifiers** table (`discovery_classy`). If the string matches `Linux`, the target is assigned to `cmdb_ci_linux_server`. If it matches `Cisco IOS`, it is assigned to `cmdb_ci_ip_switch`.

### Phase 3: Identification (The IRE Engine)
Before any new Configuration Item is created or an existing record is overwritten, the payload passes through the **Identification and Reconciliation Engine (IRE)**.

1. **Extraction of Identification Attributes:** The IRE extracts distinct hardware identity markers from the classification data:
   * Serial numbers (BIOS serial, chassis serial number from `Win32_BIOS` or `/sys/class/dmi/id/product_serial`).
   * Network interface MAC addresses.
   * System UUIDs.
   * Fully Qualified Domain Names (FQDN) and hostnames.
2. **Identification Rules Evaluation:** The IRE navigates the class hierarchy in `sys_ire_identification_rule`. For a Linux Server, it checks rules in priority order:
   * *Rule 1:* Serial Number + Serial Number Type.
   * *Rule 2:* System Object ID / UUID.
   * *Rule 3:* MAC Address + IP Address.
   * *Rule 4:* Hostname + Domain Name.
3. **Reconciliation Decision:**
   * If a match is found in `cmdb_ci`, the IRE associates the incoming data with that existing CI `sys_id` (preventing duplicates).
   * If no match exists, a new CI record is created in the appropriate CMDB table.

### Phase 4: Exploration (Deep Configuration Telemetry)
With the CI identified, Discovery extracts comprehensive configuration attributes, hardware sub-components, and installed software.

1. **Executing Discovery Patterns:** The MID Server triggers the target CI's **Horizontal Discovery Pattern** (e.g., *Linux Server Pattern* or *Windows OS - Servers*).
2. **Deep Attribute Collection:**
   * **Hardware & Storage:** Disks, disk partitions, file systems, mount points, RAM sticks, and physical network adapters.
   * **Software Packages:** Installed applications (via RPM/DPKG queries on Linux, or Windows Registry uninstall keys).
   * **Running Processes:** Complete process list with PID, process name, and execution path (`discovery_proc_spec`).
   * **TCP Connections:** Active local and foreign socket connections (`netstat` or `ss` output) to map real-time communication between hosts.
3. **Relationship Mapping:** Discovery writes child CIs (e.g., `cmdb_ci_disk`, `cmdb_ci_network_adapter`) and populates relationship links in `cmdb_rel_ci` (e.g., `Disk contained by::Contains Server`).

---

## The ECC Queue Lifecycle

The **External Communication Channel (ECC) Queue** (`ecc_queue`) is the asynchronous heart of ITOM Discovery. Neither the ServiceNow instance nor the MID Server blocks while waiting for network responses.

```
+-------------------------------------------------------------------------------+
|                           The ECC Queue State Machine                         |
|                                                                               |
|   Instance Creates Output:                                                    |
|   [Queue: output] ---> [State: Ready]                                         |
|                                 |                                             |
|                                 v (MID Server Claims Job)                     |
|                        [State: Processing]                                    |
|                                 |                                             |
|                                 v (Job Execution Dispatched to Target)       |
|                        [State: Processed]                                     |
|                                                                               |
|   MID Server Returns Input:                                                   |
|   [Queue: input]  ---> [State: Ready]                                         |
|                                 |                                             |
|                                 v (Instance Discovery Sensor Claims Payload)  |
|                        [State: Processing]                                    |
|                                 |                                             |
|                                 v (IRE Evaluated & CMDB Updated)              |
|                        [State: Processed]                                     |
+-------------------------------------------------------------------------------+
```

### ECC Queue Field Mechanics
* **`queue`:** Indicates message direction:
  * `output`: A command or probe sent from the ServiceNow cloud instance down to the MID Server.
  * `input`: A response payload sent from the MID Server up to the ServiceNow cloud instance.
* **`state`:** Tracks processing status:
  * `ready`: The message is queued and waiting for a consumer to pick it up.
  * `processing`: The consumer (MID Server or Instance Sensor) is currently executing the payload.
  * `processed`: Execution completed successfully.
  * `error`: Execution failed, timed out, or threw an unhandled exception.
* **`topic`:** The functional probe or command name (e.g., `Shazzam`, `SSHCommand`, `WMIRunner`, `Discovery`).
* **`name`:** Descriptive parameter (e.g., the specific shell command being executed or target IP range).
* **`source`:** The target IP address or network range being discovered.
* **`agent`:** Specifies the recipient or sender MID Server (formatted as `mid.server.<mid_name>`).

---

## Discovery Execution Sequence Diagram

The following sequence diagram details the complete communication flow across the ServiceNow Instance, the MID Server, and target infrastructure nodes:

```mermaid
sequenceDiagram
    autonumber
    participant Inst as ServiceNow Instance
    participant ECC as ECC Queue (ecc_queue)
    participant MID as MID Server (Java Service)
    participant Target as Target Infrastructure

    Note over Inst,Target: Phase 1: Scanning
    Inst->>ECC: Insert Output (Topic: Shazzam, State: Ready)
    MID->>ECC: Long-poll query for assigned Output jobs
    ECC-->>MID: Deliver Shazzam Output (State: Processing -> Processed)
    MID->>Target: TCP/UDP Port Probes (Ports 22, 135, 161, 5985)
    Target-->>MID: SYN-ACK Responses (Port 22 Open)
    MID->>ECC: Insert Input (Topic: Shazzam, Payload: Open Ports, State: Ready)
    Inst->>ECC: Process Input (State: Processing -> Processed)

    Note over Inst,Target: Phase 2: Classification
    Inst->>ECC: Insert Output (Topic: SSHCommand, Name: uname -a, State: Ready)
    MID->>ECC: Fetch SSHCommand Output
    MID->>Target: Execute SSH 'uname -a' with Credentials
    Target-->>MID: Return "Linux 5.14.0-362.el9.x86_64"
    MID->>ECC: Insert Input (OS Fingerprint, State: Ready)
    Inst->>ECC: Sensor evaluates Classifier -> cmdb_ci_linux_server

    Note over Inst,Target: Phase 3: Identification
    Inst->>Inst: IRE evaluates Serial, UUID, and MAC against cmdb_ci
    Inst->>Inst: Match Found! Link to existing sys_id

    Note over Inst,Target: Phase 4: Exploration
    Inst->>ECC: Insert Output (Topic: Discovery Pattern, State: Ready)
    MID->>ECC: Fetch Pattern Output
    MID->>Target: Execute Pattern Steps (CPU, Disks, Memory, Packages)
    Target-->>MID: Return Deep Configuration Telemetry
    MID->>ECC: Insert Input (Full Discovery Payload, State: Ready)
    Inst->>Inst: Update CMDB Records & Insert Relationships in cmdb_rel_ci
```

---

## Core Architecture Tables

| Table Name | Display Label | Operational Purpose |
| :--- | :--- | :--- |
| `ecc_queue` | ECC Queue | Central messaging table recording every probe sent and sensor payload returned. |
| `discovery_schedule` | Discovery Schedule | Defines execution timing, IP boundaries, and assigned MID servers. |
| `discovery_status` | Discovery Status | Real-time orchestration dashboard tracking execution state, start/end timestamps, and device counts. |
| `discovery_device_history` | Device History | Correlates an individual IP to its discovered CI, classification status, and stage progress. |
| `discovery_port_probe` | Port Probe | Registry of TCP and UDP ports tested during the Shazzam scanning phase. |
| `discovery_classy` | Discovery Classifier | Rules evaluating OS fingerprint strings to route devices into specific CMDB CI classes. |
| `sys_ire_identification_rule` | Identification Rule | Defines the hierarchy of identifier criteria used by the IRE to prevent duplicate CIs. |
| `cmdb_rel_ci` | CI Relationships | Stores discovered topological links (e.g., `Hosted on::Hosts`, `Runs on::Runs`). |

---

## Practical Configuration Walkthrough

### Inspecting Live Execution via Discovery Status
1. Navigate to **Discovery > Discovery Schedules**.
2. Select an active schedule and click **Discover Now**.
3. ServiceNow redirects to the **Discovery Status** form (`discovery_status.do`).
4. Monitor the four key tabs:
   * **Discovery Log:** Displays system logs in real-time, showing probe dispatches and IRE resolutions.
   * **Device History:** Displays each IP scanned, showing whether it reached `Classified`, `Identified`, or `Explored`.
   * **ECC Queue:** Displays all related `output` and `input` records generated for this discovery run.

```
+-------------------------------------------------------------------------------+
| Discovery Status: DS100042                                                    |
| State: Completed                   Duration: 00:04:12                         |
| Range: 10.200.1.0/24               MID Server: MID_SVR_PROD_01                |
+-------------------------------------------------------------------------------+
| Summary Metrics:                                                              |
| Scanned IPs: 254 | Responding IPs: 32 | Classified: 28 | CIs Created/Updated: 28|
+-------------------------------------------------------------------------------+
```

---

## Real-World Enterprise Troubleshooting Scenario

### Scenario: The "Identified, Couldn't Explore" Bottleneck
* **Symptom:** During horizontal discovery of 350 production Linux virtual machines, the Discovery Status reports that all 350 nodes reached `Identified`, but 120 nodes stopped abruptly at `Identified, couldn't explore`. Server CIs exist in the CMDB with only hostnames and IP addresses, but disk volumes, CPU details, and installed software are completely missing.
* **Diagnosis:**
  1. Reviewing the **Discovery Log** revealed: `Pattern execution failed: Step 'Get Disk Information' returned exit code 1: Permission denied`.
  2. In Phase 2 (Classification), basic OS interrogation (`uname -a`) succeeded using standard user credentials.
  3. In Phase 4 (Exploration), the *Linux Server Pattern* required elevated permissions to execute `dmidecode`, `fdisk -l`, and inspect `/etc/sudoers`.
  4. The 120 failing nodes had a misconfigured `/etc/sudoers.d/servicenow` file where `NOPASSWD` had not been applied to storage and hardware enumeration utilities.
* **Resolution:**
  1. Update enterprise Ansible playbooks to ensure the discovery service account on all Linux hosts has the correct `sudoers` configuration:
     ```bash
     servicenow_discovery ALL=(ALL) NOPASSWD: /usr/sbin/dmidecode, /sbin/fdisk, /usr/bin/lsof
     ```
  2. Navigate to **Discovery Definition > Credentials** and verify that the target SSH credential has the **Must use sudo** flag enabled.
  3. Re-run Discovery for the failing subnet; all 120 servers transition to `Explored`.

---

## Best Practices and Common Antipatterns

### Best Practices
* **Tune ECC Queue Retention:** Set up automated Table Cleaner jobs (`sys_auto_flush`) on `ecc_queue`. In high-volume enterprises, the ECC Queue can accumulate millions of rows weekly, degrading database performance.
* **Inspect Identification Rules Before Modifying:** Always review `sys_ire_identification_rule` before altering identifier attributes. Modifying rule order without testing can cause duplicate CIs across the entire CMDB.
* **Utilize Pattern Debugger:** When an exploration phase fails, use the **Discovery Pattern Designer** in debug mode against the live host rather than analyzing raw ECC Queue XML payloads manually.

### Antipatterns to Avoid
* **Manually Modifying ECC Queue Records:** Never manually update the `state` of records in `ecc_queue` directly from list view while Discovery is running. This desynchronizes the MID Server worker threads and causes hung jobs.
* **Disabling IRE Identifiers to Force Matching:** Never delete OOTB identifier rules (such as Serial Number or MAC address) to force CIs to match solely on hostname. Doing so leads to severe data collisions when servers share hostnames across separate domains.
* **Overloading Single Discovery Schedules:** Avoid placing thousands of heterogeneous IP addresses spanning multiple firewalled zones into a single schedule. Segment schedules by data center zone and assigned MID server cluster.
