# Introduction to ServiceNow ITOM Discovery

## Overview & The Enterprise Visibility Challenge

In a modern enterprise, IT infrastructure is constantly evolving. Virtual machines spin up and down in hybrid clouds, microservices deploy dynamically across Kubernetes clusters, and physical servers, network switches, storage arrays, and database instances receive continuous security patches and firmware updates. 

When organizations rely on manual asset tracking, spreadsheets, or disjointed point monitoring solutions, their configuration data decays rapidly. Within weeks, infrastructure documentation becomes obsolete. This visibility void creates severe operational blind spots:
* Security teams cannot identify unpatched vulnerabilities because they do not know what assets exist on their network.
* Incident response teams waste hours trying to determine which server or database caused a critical business outage.
* Change advisory boards (CAB) approve changes blindly without knowing the upstream or downstream dependencies.

**ServiceNow ITOM Discovery** provides automated, agentless detection and cataloging of all IP-enabled infrastructure across on-premises data centers, private clouds, and multi-cloud environments (AWS, Microsoft Azure, Google Cloud Platform). By systematically probing corporate networks, interrogating operating systems, and parsing configuration files, Discovery delivers real-time visibility into the ServiceNow Configuration Management Database (CMDB).

```
+-------------------------------------------------------------------------------+
|                       The Enterprise Infrastructure Gap                       |
|                                                                               |
|  Unmanaged Reality:           ITOM Discovery Engine:         Enterprise CMDB: |
|  - Shadow IT                  - Agentless IP Scanning        - Unified CIs    |
|  - Ephemeral Cloud VMs   ==>  - Credentialed Probing    ==>  - Precise Specs  |
|  - Unaudited Network Gear     - IRE Reconciliation           - Live Relations |
|  - Ghost Database Nodes       - Pattern-Based Parsing        - CSDM Aligned   |
+-------------------------------------------------------------------------------+
```

---

## Conceptual Breakdown & Enterprise Analogy

To understand how ServiceNow Discovery operates, consider the analogy of an **Automated Airport Border & Customs Inspection System**:

```
+-------------------------------------------------------------------------+
|                  The Airport Inspection Analogy                         |
+----------------------+--------------------------------------------------+
| Discovery Phase      | Airport Customs Parallel                         |
+----------------------+--------------------------------------------------+
| 1. Scanning          | Primary Radar: Detects an aircraft enters        |
|    (Shazzam)         | airspace; confirms a physical craft is present.  |
+----------------------+--------------------------------------------------+
| 2. Classification    | Transponder Interrogation: Identifies whether it |
|    (Probes/Patterns) | is a commercial airliner, cargo, or helicopter.  |
+----------------------+--------------------------------------------------+
| 3. Identification    | Customs Registry Match: Checks tail number and   |
|    (IRE Engine)      | serial against the national registry to prevent  |
|                      | creating duplicate flight records.               |
+----------------------+--------------------------------------------------+
| 4. Exploration       | Full On-Board Inspection: Inspects the cargo     |
|    (Deep Patterns)   | manifest, passenger count, avionics, and engines.|
+----------------------+--------------------------------------------------+
```

### Agentless vs. Agent-Based Discovery

A foundational architectural choice in ServiceNow Discovery is its **agentless** methodology. Rather than requiring software agents to be pre-installed, licensed, and maintained across tens of thousands of target servers, Discovery uses native administration protocols already built into operating systems and hardware:
* **SSH (Secure Shell)** for Linux, Unix, Solaris, AIX, and network appliances.
* **WMI (Windows Management Instrumentation)** and **WinRM (Windows Remote Management)** for Microsoft Windows Server platforms.
* **SNMP (Simple Network Management Protocol)** for routers, switches, firewalls, load balancers, and uninterruptible power supplies (UPS).
* **REST & Web APIs** for hypervisors (VMware vCenter/ESXi), storage systems, and cloud providers.

> [!NOTE]
> While ServiceNow also offers an **Agent Client Collector (ACC)** for edge devices like laptops and restricted DMZ hosts, core ITOM datacenter discovery relies on agentless probing coordinated by the Management, Instrumentation, and Discovery (MID) Server.

---

## What Discovery Can and Cannot Find

ITOM Discovery is purpose-built to extract deep configuration and topological telemetry. However, architects must understand its operational boundaries:

### What Discovery Finds
1. **Network Infrastructure:** IP addresses, MAC addresses, subnets, routing tables, switchports, VLANs, and network interface cards (NICs).
2. **Hardware Specifications:** Physical chassis serial numbers, CPU models, core counts, RAM modules, storage controllers, and disk partitions.
3. **Operating System Attributes:** Exact OS version, kernel build, service packs, installed patches, and file system mount points.
4. **Running Processes:** Active system processes, daemons, command-line arguments, and listening TCP/UDP ports.
5. **TCP Connections:** Active network connections between processes, enabling horizontal dependency mapping between servers.
6. **Installed Software:** Complete inventory of installed software packages, binaries, versions, publishers, and installation dates.

### What Discovery Cannot Find
1. **Offline or Powered-Off Equipment:** Since Discovery relies on active network protocols, cold-standby hardware or unplugged devices cannot respond.
2. **Non-IP Hardware:** Unmanaged dumb switches, standalone patch panels, and unmonitored cabling.
3. **Application Internal Data:** Discovery inspects configuration files and processes, but does not read proprietary database transactions, customer records, or payload data.
4. **Transient Containers Without Orchestrator Access:** Docker containers running on an uncredentialed host without Kubernetes API integration.

---

## The Four Discovery Phases

Every discovery cycle runs through four sequential phases. If a target fails any individual phase, discovery halts for that specific device while continuing for others in the range.

```mermaid
flowchart TD
    Start(["Start Discovery Schedule"]) --> P1["Phase 1: Scanning (Shazzam)<br/>Checks ports 22, 135, 161, 443, 5985"]
    
    P1 --> PortOpen{"Are Target<br/>Ports Open?"}
    PortOpen -- No --> DevDead["Device Dead / Unreachable<br/>Status: Active, Couldn't Classify"]
    
    PortOpen -- Yes --> P2["Phase 2: Classification<br/>Executes OS-specific probes (uname, WMI, sysDescr)"]
    
    P2 --> ClassMatch{"OS / Device<br/>Classified?"}
    ClassMatch -- No --> Unclass["Unclassified Device<br/>CMDB Class Not Resolved"]
    
    ClassMatch -- Yes --> P3["Phase 3: Identification (IRE)<br/>Matches Serial Number, MAC, Hostname"]
    
    P3 --> IRECheck{"Match Existing CI<br/>or Create New?"}
    IRECheck -- Match --> UpdateCI["Link to Existing CI Record"]
    IRECheck -- New --> InsertCI["Generate New CI Record"]
    
    UpdateCI --> P4["Phase 4: Exploration<br/>Executes Discovery Patterns for CPU, Disks, Software, Processes"]
    InsertCI --> P4
    
    P4 --> Complete(["Discovery Complete<br/>CMDB Updated & Relationships Mapped"])
```

### Phase 1: Scanning (Shazzam)
The initial reconnaissance phase. The MID Server runs a high-speed, lightweight port probe called **Shazzam**. It tests whether target IP addresses in the scheduled range have standard management ports open (Port 22 for SSH, Port 135 for WMI, Port 5985/5986 for WinRM, Port 161 for SNMP). If no ports respond, the IP is marked as dead and dropped from the current run.

### Phase 2: Classification
For each responding IP, the MID Server triggers protocol-specific classification probes to answer: *What kind of device is this?*
* For port 22, it sends `uname -a` to distinguish Linux from AIX or Solaris.
* For port 135/5985, it queries the Windows WMI/WinRM namespace to confirm Windows Server OS.
* For port 161, it queries the SNMP `sysDescr.0` OID (1.3.6.1.2.1.1.1) to classify Cisco, Juniper, or F5 appliances.

### Phase 3: Identification
Before writing or updating records in the CMDB, the payload passes through the **Identification and Reconciliation Engine (IRE)**. The IRE evaluates strict identification rules to ensure no duplicate Configuration Items (CIs) are created. It compares incoming attributes (such as BIOS serial number, chassis serial number, MAC address, and DNS name) against existing records in `cmdb_ci`.

### Phase 4: Exploration
Once the device's identity is resolved, Discovery initiates deep exploration. Using **Discovery Patterns** (or legacy probes), it traverses the target operating system to collect granular configuration details: storage mount points, memory modules, running process commands, and installed software packages.

---

## Core Architecture Tables

ServiceNow Discovery leverages a dedicated data model to orchestrate schedules, manage queue messaging, audit execution, and populate the CMDB:

| Table Name | Display Label | Operational Purpose |
| :--- | :--- | :--- |
| `discovery_schedule` | Discovery Schedule | Defines target IP networks, subnets, execution frequency, and assigned MID Server or MID Cluster. |
| `discovery_status` | Discovery Status | Parent runtime record created for each execution; tracks overall progress, duration, and error counts. |
| `ecc_queue` | ECC Queue | External Communication Channel; asynchronous message broker table between ServiceNow and MID Servers. |
| `discovery_device_history` | Device History | Tracks the discovery lifecycle and outcome (Classified, Identified, Explored, Failed) for each target IP. |
| `discovery_log` | Discovery Log | Stores detailed warning, informational, and error log statements generated during a run. |
| `cmdb_ci` | Configuration Item | Base parent table for all physical, logical, and virtual assets discovered in the enterprise. |
| `cmdb_ci_hardware` | Hardware | Extension of `cmdb_ci` storing physical/virtual infrastructure specs (serial number, model, manufacturer). |
| `cmdb_ci_server` | Server | Parent class for all server operating systems (Windows, Linux, Unix, ESXi). |
| `cmdb_rel_ci` | CI Relationship | Stores directional dependency relationships between discovered components (e.g., `Runs on::Runs`). |

---

## Practical Configuration Walkthrough

### Step 1: Navigating to Discovery Schedules
1. In the Application Navigator, enter `Discovery` and navigate to **Discovery > Discovery Schedules**.
2. Click **New** to create a fresh schedule.
3. Set **Name** to `Corporate Data Center - DMZ Subnet`.
4. Set **Discover** to `IP Networks`.
5. Select a validated MID Server or MID Server Cluster from the **MID Server** lookup.

### Step 2: Defining Target IP Ranges
1. Save the record to display the related lists at the bottom of the form.
2. In the **Include IP Ranges** tab, click **Insert a new row...**.
3. Set the Type to `IP Network` and specify `10.10.40.0/24`.
4. In the **Exclude IP Ranges** tab, add critical exclusion ranges (such as VoIP subnets or network printer addresses that should never be scanned).

### Step 3: Triggering Quick Discovery for Immediate Validation
Before scheduling enterprise-wide discovery jobs, test an individual node using Quick Discovery:
1. Navigate to **Discovery > Discovery Schedules**.
2. Click the **Quick Discovery** UI Action button in the header.
3. In the modal dialog:
   * **Target IP:** Enter `10.10.40.15`
   * **MID Server:** Select your target MID Server.
4. Click **OK**. ServiceNow immediately creates a `discovery_status` record and redirects you to the live dashboard.

```
+-------------------------------------------------------------------------------+
|                       Quick Discovery Execution Monitor                       |
| Status: Completed              MID Server: MID-PROD-EAST-01                   |
| Total Devices: 1               Discovered CIs: 1                              |
+-------------------------------------------------------------------------------+
| Device History:                                                               |
| IP: 10.10.40.15 | Class: cmdb_ci_linux_server | Status: Explored | New CI? Yes|
+-------------------------------------------------------------------------------+
```

---

## Real-World Enterprise Troubleshooting Scenario

### Scenario: Security Intrusion Alarm Triggered During Discovery
* **Symptom:** During a newly scheduled discovery of an offshore data center subnet (`172.16.0.0/20`), the Corporate Security Operations Center (SOC) receives 25,000 alerts from their Intrusion Detection System (IDS). Firewall rules automatically blackhole the MID Server's IP address. The Discovery Status shows 4,000 devices in the `Active, couldn't classify` state.
* **Diagnosis:** 
  1. The default Shazzam probe configuration was scanning 15 different TCP and UDP ports across 4,000 IPs concurrently with 10 worker threads.
  2. To the network intrusion detection system, this sudden burst of SYN packets from a single host mirrored a malicious SYN Flood attack.
  3. The firewall triggered rate-limiting and dropped all return packets, leaving Discovery with no open port responses.
* **Resolution:**
  1. **Coordinate with Network Security:** Register the MID Server IP in the enterprise firewall's authorized scanning whitelist.
  2. **Tune Shazzam Port Probes:** Navigate to **Discovery Definition > Port Probes** and deactivate unused protocols (such as `hp-jetdirect` or legacy `snmp` ports if the range only contains Linux hosts).
  3. **Throttle Shazzam Batch Size:** Open `sys_properties.list` and tune `glide.discovery.shazzam.batch_size` from `5000` down to `1000`, reducing packet bursts to manageable thresholds.

---

## Best Practices and Common Antipatterns

### Best Practices
* **Standardize IP Range Sizing:** Divide discovery schedules into `/24` or `/23` CIDR blocks rather than huge `/16` networks. This isolates failures and keeps execution durations under 2 hours.
* **Leverage Credential Affinity:** Ensure credential caching is active so Discovery does not iterate through multiple incorrect passwords, avoiding enterprise account lockouts.
* **Align with Enterprise Change Windows:** Schedule production server discoveries during off-peak hours (e.g., 01:00 AM - 04:00 AM) to avoid consuming bandwidth or CPU cycles during high business transaction periods.

### Antipatterns to Avoid
* **Direct Scripted CMDB Inserts:** Never bypass Discovery and the IRE using raw `GlideRecord.insert()` scripts from external tools. This causes duplicate CIs, orphaned relationships, and invalid class hierarchies.
* **Scanning Dynamic DHCP User Pools:** Avoid running horizontal IP discovery against dynamic Wi-Fi or VPN client subnets. Workstations frequently change IPs, leading to stale and corrupted CMDB records. Use ServiceNow Agent Client Collector (ACC) for laptops instead.
* **Scanning Without Exclusion Lists:** Never launch discovery across an entire subnet without excluding default gateway VIPs (HSRP/VRRP addresses), cluster virtual IPs, and fragile operational technology (OT) devices.
