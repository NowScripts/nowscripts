# Horizontal Discovery in Action

## Horizontal Discovery: Scope and Conceptual Model

In the ServiceNow ITOM ecosystem, Discovery operates across two primary operational paradigms: **Horizontal Discovery** and **Vertical (Service) Mapping**.

Understanding the distinction is vital for every ITOM Architect:
* **Horizontal Discovery** answers: *What infrastructure and software exist across my network?* It sweeps through IP subnets and ranges to inventory physical servers, virtual machines, cloud instances, network switches, storage filers, and installed software packages without prior knowledge of how they connect to business services.
* **Vertical (Top-Down) Service Mapping** answers: *Which specific infrastructure components combine to deliver the Customer Checkout Service or Banking Portal?* It starts from a business entry point (such as a URL) and follows live network traffic and configuration dependencies to construct a business-centric service map.

Horizontal Discovery serves as the essential baseline. Without an accurate, comprehensively populated CMDB created by Horizontal Discovery, Service Mapping and Event Management cannot function effectively.

```
+-------------------------------------------------------------------------------+
|                       Horizontal vs. Vertical Discovery                       |
|                                                                               |
|  Horizontal Discovery (Bottom-Up Sweep):                                      |
|  [IP Range: 10.50.10.0/24] -------------------------------------------------+ |
|  - Windows Server 2022     (Specs, Disks, NICs, Software, Processes)        | |
|  - RHEL 9 Linux Server     (Specs, Disks, NICs, Software, Processes)        | |
|  - Cisco Catalyst Switch   (VLANs, Switchports, Routing Tables)             | |
|  - NetApp SAN Storage      (Pools, Aggregates, LUNs, Volumes)               | |
|                                                                               |
|  Vertical Service Mapping (Top-Down Context):                                 |
|  [Business Service: Online Banking]                                           |
|       |                                                                       |
|       v (Entry Point: https://bank.example.com)                               |
|  [F5 Load Balancer VIP] ---> [Apache Web Nodes] ---> [PostgreSQL DB Node]     |
+-------------------------------------------------------------------------------+
```

---

## Discovering a Heterogeneous Mixed Enterprise Subnet

To illustrate how Horizontal Discovery works in an enterprise environment, consider a discovery sweep targeting a mixed datacenter subnet: **`10.50.10.0/24`**.

This subnet contains four fundamentally distinct infrastructure assets:
1. **Host 1 (`10.50.10.20`):** Microsoft Windows Server 2022 (Active Directory & IIS Web Server).
2. **Host 2 (`10.50.10.35`):** Red Hat Enterprise Linux 9 (PostgreSQL Database Server).
3. **Host 3 (`10.50.10.1`):** Cisco Catalyst 9300 Core Network Switch.
4. **Host 4 (`10.50.10.80`):** NetApp Storage Array (Filer / SAN).

```mermaid
flowchart TD
    SubnetScan["Shazzam Port Sweep: 10.50.10.0/24<br/>Scans Ports 22, 135, 161, 443, 5985"] --> PortsFound{"Which Management<br/>Ports Respond?"}
    
    PortsFound -- Port 135 / 5985 Open --> WinBranch["Target: 10.50.10.20<br/>Trigger: Windows - Classify (WinRM/WMI)"]
    WinBranch --> WinClass["Class: cmdb_ci_win_server<br/>Pattern: Windows OS - Servers"]
    WinClass --> WinCI["CMDB: Windows Server CI<br/>+ Disks, NICs, IIS Web Sites"]

    PortsFound -- Port 22 Open --> LinuxBranch["Target: 10.50.10.35<br/>Trigger: Linux - Classify (uname -a via SSH)"]
    LinuxBranch --> LinuxClass["Class: cmdb_ci_linux_server<br/>Pattern: Linux Server"]
    LinuxClass --> LinuxCI["CMDB: Linux Server CI<br/>+ PostgreSQL Application CI"]

    PortsFound -- Port 161 Open (SNMP) --> CiscoBranch["Target: 10.50.10.1<br/>Trigger: SNMP - Classify (sysDescr OID)"]
    CiscoBranch --> CiscoClass["Class: cmdb_ci_ip_switch<br/>Pattern: SNMP - Networking"]
    CiscoClass --> CiscoCI["CMDB: IP Switch CI<br/>+ VLANs, Switchports, IP Routes"]

    PortsFound -- Port 161 / 443 Open --> NetAppBranch["Target: 10.50.10.80<br/>Trigger: Storage - Classify (REST / SMI-S)"]
    NetAppBranch --> NetAppClass["Class: cmdb_ci_storage_server<br/>Pattern: NetApp Storage"]
    NetAppClass --> NetAppCI["CMDB: Storage Server CI<br/>+ Pools, Aggregates, LUNs"]
```

### The Discovery Journey for Each Asset

#### 1. The Windows Server Node (`10.50.10.20`)
* **Scanning:** Shazzam detects TCP ports 135 and 5985 open.
* **Classification:** The MID Server executes a WinRM query against namespace `root\cimv2`. The returned OS caption identifies Microsoft Windows Server 2022 Datacenter. The target classifies as `cmdb_ci_win_server`.
* **Identification:** The IRE evaluates the BIOS serial number (`VMware-42 1a 8b...`) and network MAC address against existing records in `cmdb_ci_win_server`. A match is found, updating the existing record.
* **Exploration:** The *Windows OS - Servers* pattern executes, cataloging:
  * CPU processor cores, physical RAM capacity, storage volumes (C:, D:, E:).
  * Network adapters, IPv4/IPv6 addresses, subnet masks.
  * Installed software packages from the Windows Registry into `cmdb_sam_sw_install`.
  * IIS Web Sites into `cmdb_ci_web_server` with `Runs on::Runs` relationships to the host.

#### 2. The Linux Server Node (`10.50.10.35`)
* **Scanning:** Shazzam detects TCP port 22 open.
* **Classification:** The MID Server logs in via SSH using a configured Ed25519 private key and runs `uname -a`. The kernel string indicates `Linux 5.14.0-362.el9.x86_64`. It classifies as `cmdb_ci_linux_server`.
* **Identification:** The IRE extracts the system UUID from `/sys/class/dmi/id/product_uuid` and the primary MAC address. No existing record is found; a new CI is generated.
* **Exploration:** The *Linux Server* pattern explores disk mount points (`/`, `/var`, `/data`), CPU sockets, RAM sticks, and active network connections.
* **Process Discovery:** Discovery inspects running processes and identifies `postgres -D /var/lib/pgsql/data`. A **Process Classifier** fires, triggering the *PostgreSQL Database Pattern*, which creates a database instance CI (`cmdb_ci_db_postgresql_instance`) linked to the server.

#### 3. The Cisco Core Switch (`10.50.10.1`)
* **Scanning:** Shazzam detects UDP port 161 open.
* **Classification:** An SNMP GET queries `sysDescr.0` (`1.3.6.1.2.1.1.1`). The switch returns `Cisco IOS Software, C9300 Software (CAT9K_IOSXE)`. It classifies as `cmdb_ci_ip_switch`.
* **Identification:** The IRE extracts the switch chassis serial number and base MAC address.
* **Exploration:** The *SNMP - Networking* pattern walks MIB tables to catalog:
  * Physical switchports and interfaces into `dscy_switchport`.
  * Active VLAN assignments into `cmdb_ci_vlan`.
  * IP routing tables and ARP tables, identifying adjacent downstream servers.

#### 4. The NetApp Storage Array (`10.50.10.80`)
* **Scanning:** Shazzam detects TCP port 443 and UDP port 161 open.
* **Classification:** Storage probes communicate via NetApp ONTAP REST API. The array identifies as a NetApp FAS storage controller, classifying into `cmdb_ci_storage_server`.
* **Identification & Exploration:** The storage pattern explores storage pools, aggregates, volumes, LUNs, and Fiber Channel targets, populating SAN storage relationships in `cmdb_rel_ci`.

---

## Process Discovery & Software Classification

A critical capability of Horizontal Discovery is bridging raw operating system discovery to application software discovery via **Process Discovery**.

When discovering a server, the exploration pattern retrieves the full process table (equivalent to `ps -ef` on Linux or `Get-CimInstance Win32_Process` on Windows).

```
+-------------------------------------------------------------------------------+
|                       Process Classification Pipeline                         |
|                                                                               |
|  Raw Running Process on Host:                                                 |
|  PID: 4128 | Command: /usr/pgsql-14/bin/postgres -D /var/lib/pgsql/data       |
|                                     |                                         |
|                                     v Evaluated Against Rules                 |
|  Process Classifier (discovery_proc_spec):                                    |
|  - Process Name: postgres                                                     |
|  - Condition: Parameters contains "/var/lib/pgsql"                            |
|                                     |                                         |
|                                     v Match Found! Action Triggered           |
|  Triggered Application Pattern: PostgreSQL Database                           |
|  - Discovers: Database Port (5432), Version (14.2), Active Databases          |
|  - Creates CI: cmdb_ci_db_postgresql_instance                                 |
|  - Creates Relationship: PostgreSQL Instance [Runs on::Runs] Linux Server CI  |
+-------------------------------------------------------------------------------+
```

### Table: `discovery_proc_spec` (Process Classifiers)
ServiceNow maintains hundreds of out-of-the-box process classifiers for standard enterprise software:
* `apache2` or `httpd` -> Apache Web Server (`cmdb_ci_web_server`)
* `sqlservr.exe` -> Microsoft SQL Server (`cmdb_ci_db_mssql_instance`)
* `ora_pmon_<SID>` -> Oracle Database Instance (`cmdb_ci_db_ora_instance`)
* `mongod` -> MongoDB Database Instance (`cmdb_ci_db_mongodb_instance`)
* `node` or `java` -> Java / Node Application Server (`cmdb_ci_appl`)

---

## Analyzing Discovery Execution Results

Once Horizontal Discovery completes, administrators review the run using the **Discovery Status** form (`discovery_status.do`):

```
+-------------------------------------------------------------------------------+
| Discovery Status: DS100912                                                    |
| Schedule: DC-PROD-SUBNET-10-50-10   State: Completed   Duration: 00:08:45     |
+-------------------------------------------------------------------------------+
| Dashboard Tabs:                                                               |
| 1. Discovery Log: Granular system logging, warnings, and IRE operations.      |
| 2. Device History: Per-IP execution records and stage progression.            |
| 3. Created CIs: List of brand-new CIs inserted into the CMDB (e.g., 4 CIs).   |
| 4. Updated CIs: List of pre-existing CIs whose attributes were updated (28).  |
| 5. ECC Queue: Complete audit of all outbound probes and inbound XML payloads. |
+-------------------------------------------------------------------------------+
```

### Navigating Device History (`discovery_device_history`)
The **Device History** related list shows the exact milestone reached by every single IP address in the schedule:
* `Active, couldn't classify:` The device responded to Shazzam, but no classification probe could authenticate or identify the OS.
* `Classified, couldn't identify:` Classification succeeded, but the IRE failed to find an identifier rule match and lacked sufficient attributes to insert a new CI.
* `Identified, couldn't explore:` Identity was resolved, but the exploration pattern failed (e.g., due to insufficient sudo or WMI permissions).
* `Explored:` Complete success; all hardware attributes, software packages, and child components were written to the CMDB.

---

## Core Architecture Tables

| Table Name | Display Label | Operational Purpose |
| :--- | :--- | :--- |
| `discovery_status` | Discovery Status | Master execution record for the discovery run. |
| `discovery_device_history` | Device History | Tracks the discovery lifecycle and outcome for each individual IP address. |
| `cmdb_ci_hardware` | Hardware CI | Base parent table for discovered servers, switches, and storage devices. |
| `cmdb_ci_server` | Server CI | Parent table for all operating systems (Windows, Linux, AIX). |
| `cmdb_running_process` | Running Processes | Temporary or tracked table of active operating system processes. |
| `discovery_proc_spec` | Process Classifiers | Maps process executable names and parameters to application discovery patterns. |
| `cmdb_rel_ci` | CI Relationships | Directional dependency relationships between discovered components. |

---

## Practical Configuration Walkthrough

### Step 1: Configuring a Process Classifier for NGINX Web Server
1. Navigate to **Discovery Definition > CI Classifiers > Process**.
2. Click **New**.
3. Configure the classifier:
   * **Name:** `NGINX Web Server`
   * **Process name:** `nginx`
   * **Parameters condition:** `contains master process`
   * **Table:** Select `Web Server` (`cmdb_ci_web_server`)
4. In the **Trigger Pattern** tab, select `Nginx Web Server`.
5. Click **Submit**.
6. On the next discovery run of any Linux server hosting NGINX, Discovery will automatically instantiate a `cmdb_ci_web_server` CI and link it to the server.

---

## Real-World Enterprise Troubleshooting Scenario

### Scenario: The Missing Production Oracle Databases
* **Symptom:** Following horizontal discovery of 50 database servers in an enterprise financial data center, all 50 Red Hat Linux servers are discovered successfully. However, not a single Oracle Database instance CI appears in the CMDB.
* **Diagnosis:**
  1. Inspecting the server CIs revealed that the `cmdb_ci_linux_server` records were healthy, but the `cmdb_ci_db_ora_instance` related list was completely empty.
  2. The Discovery Log showed: `Process Classifier 'Oracle Database' did not trigger`.
  3. Investigating the process table on target servers showed that Oracle processes ran under the dedicated operating system user `oracle`.
  4. The discovery service account (`sn_discovery`) lacked permissions to inspect process command-line arguments for processes owned by other users (`hidepid=2` was enabled in `/proc` mount options for security hardening).
  5. As a result, `ps -ef` returned only the process name `ora_pmon` without command-line parameters, failing the classifier condition.
* **Resolution:**
  1. Update the Linux host configuration to grant the `sn_discovery` service account read access to `/proc` or membership in the local `dba` group.
  2. Configure `/etc/sudoers.d/servicenow` to permit `sudo /bin/ps -ef`.
  3. Re-run Discovery on the database subnet; all Oracle Database instances classify and explore cleanly, creating 50 database CIs with their respective table spaces and listener relationships.

---

## Best Practices and Common Antipatterns

### Best Practices
* **Filter Ephemeral Worker Processes:** Tune `glide.discovery.proc.skip_process` to ignore ephemeral background worker threads (such as short-lived bash loops or backup sub-processes) to prevent bloating the `cmdb_running_process` table.
* **Leverage Network Device Topology:** Discover core network switches and routers first before discovering servers. Switch ARP and MAC tables populate Layer 2 connections, providing topological context for server discovery.
* **Regularly Audit Unclassified Devices:** Run weekly reports on `discovery_device_history` where `status = Active, couldn't classify` to identify new subnets, decommissioned devices, or missing credentials.

### Antipatterns to Avoid
* **Discovering Container Hosts Without Container Patterns:** Never discover modern Kubernetes or Docker container hosts using simple horizontal OS scans alone. You will only discover the underlying Linux VM, missing all running microservices and pods.
* **Ignoring Relationship Data:** Never evaluate Discovery purely by CI counts. High-quality discovery requires populated relationships in `cmdb_rel_ci` (e.g., `Runs on::Runs`, `Connected to::Connects to`).
* **Unrestricted Software Ingestion:** Avoid discovering every minor Windows patch or user utility without software normalization. Utilize ServiceNow Software Asset Management (SAM) normalization rules to filter out junk software entries.
