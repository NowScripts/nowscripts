# MID Server Fundamentals & Architecture

## Overview & The Core Architecture of the MID Server

The **Management, Instrumentation, and Discovery (MID) Server** is the architectural bridge connecting the cloud-hosted ServiceNow platform to on-premises enterprise data centers, private clouds, and segmented network enclaves.

Because modern enterprise security architectures strictly forbid inbound connections from external public clouds into internal secure networks, standard cloud-to-datacenter communication models cannot function. The MID Server solves this challenge through a **unidirectional outbound long-polling architecture**. It operates entirely from within the protected enterprise network, eliminating the need to poke holes in the corporate perimeter firewall.

```
+-------------------------------------------------------------------------------+
|                       The Unidirectional Security Barrier                     |
|                                                                               |
|   ServiceNow Cloud Platform                         Corporate Enterprise DMZ   |
|   +-----------------------+                         +---------------------+   |
|   |                       |                         |                     |   |
|   |   ecc_queue Table     |                         |   MID Server        |   |
|   |                       |  <-- HTTPS Outbound --  |   (Java Daemon)     |   |
|   |   - Output (Commands) |      TLS 1.2/1.3        |                     |   |
|   |   - Input (Responses) |      Port 443 Only      |   - Worker Threads  |   |
|   |                       |                         |   - JVM Memory Pool |   |
|   +-----------------------+                         |   - Credential Cache|   |
|                                                     +----------+----------+   |
|   NO INBOUND PORTS EVER OPENED                                 |              |
|   TO THE INTERNAL ENTERPRISE NETWORK                           | Intranet     |
|                                                                v Scan (LAN)   |
|                                                     [Target Infrastructure]   |
+-------------------------------------------------------------------------------+
```

---

## Technical Architecture & Security Token Handshake

The MID Server is a lightweight, headless Java application (running on OpenJDK) packaged as a system service. It operates under a continuous asynchronous polling loop:

1. **Continuous Outbound Long-Polling:** The MID Server initiates an outbound HTTPS connection (TCP port 443) using TLS 1.2 or TLS 1.3 to the ServiceNow cloud instance URL (`https://<instance_name>.service-now.com`).
2. **Checking the Queue:** It queries the `ecc_queue` table for records where `queue=output`, `state=ready`, and the `agent` matches its own identifier (`mid.server.<mid_name>`) or a cluster to which it belongs.
3. **Task Acquisition & Execution:** When work is found, the MID Server updates the record state to `processing`, retrieves the payload, and executes the specified probes or discovery patterns locally against the target devices.
4. **Returning Results:** Once probing completes, the MID Server constructs an XML or JSON result payload and pushes it back up to the instance as an `ecc_queue` record where `queue=input` and `state=ready`.
5. **Mutual Authentication & Encryption:** The communication is protected using HTTP Basic Authentication or Mutual TLS (mTLS) with client certificates. Sensitive parameters such as administrative passwords are encrypted using strong asymmetric key pairs before leaving the instance.

---

## Hardware Sizing & System Specifications

MID Server sizing depends heavily on the volume of IP addresses scanned, the frequency of discovery schedules, and whether secondary applications (such as IntegrationHub, Event Management, or Service Mapping) share the same host.

```
+-------------------------------------------------------------------------------+
|                       MID Server Sizing Recommendations                       |
+-------------------+---------------+-------------------+-----------------------+
| Sizing Tier       | Small / Dev   | Standard Prod     | Enterprise / High-Vol |
+-------------------+---------------+-------------------+-----------------------+
| Managed CIs       | Up to 2,000   | 2,000 - 15,000    | 15,000 - 50,000+      |
| Host CPU Cores    | 2 vCPU        | 4 - 8 vCPU        | 8 - 16 vCPU           |
| Host Total RAM    | 4 GB - 8 GB   | 16 GB             | 32 GB - 64 GB         |
| JVM Max Heap      | 2 GB (2048 MB)| 4 GB - 8 GB       | 16 GB (16384 MB)      |
| Storage (SSD/NVMe)| 40 GB Free    | 100 GB Free       | 250 GB Free           |
| Network Link      | 1 Gbps        | 1 Gbps Dedicated  | 10 Gbps Redundant     |
+-------------------+---------------+-------------------+-----------------------+
```

### Tuning the JVM Heap Size
By default, the MID Server installs with a conservative Java Virtual Machine (JVM) heap size (typically 1024 MB or 2048 MB). In high-volume production environments, this can cause `java.lang.OutOfMemoryError` during large Shazzam port scans or when processing multi-megabyte XML payloads.

To tune JVM memory:
1. Locate the configuration directory: `<MID_INSTALL_DIR>/agent/conf/`.
2. Edit `wrapper-override.conf` (never edit `wrapper.conf` directly, as platform upgrades overwrite it):
   ```properties
   # Allocate 8 GB Maximum Heap to the MID Server JVM
   wrapper.java.maxmemory=8192
   wrapper.java.initmemory=4096
   ```
3. Restart the MID Server service for changes to take effect.

---

## Supported Operating Systems: Windows Server vs. Linux

A frequent design question is whether to deploy the MID Server on Microsoft Windows Server or Linux. Each platform carries specific operational advantages:

| Dimension | Windows Server (2019 / 2022 / 2025) | Linux (RHEL 8/9, Ubuntu 20.04/22.04 LTS) |
| :--- | :--- | :--- |
| **Native Protocol Support** | WMI, WinRM, DCOM, PowerShell, Active Directory. | SSH, SNMP, REST, Docker/Container native. |
| **Windows Target Discovery** | Seamless; native WinRM and WMI without extra proxies. | Requires PowerShell Core and Kerberos configuration. |
| **Resource Efficiency** | Higher OS overhead; requires Windows licensing. | Extremely lightweight; lower memory and CPU footprint. |
| **Deployment Model** | Bare-metal, VMware VM, Hyper-V, AWS EC2, Azure VM. | Virtual machine or lightweight Docker container. |
| **Enterprise Recommendation**| Standard choice for subnets dominated by Windows hosts. | Ideal for cloud enclaves, DMZs, and pure Linux subnets.|

> [!TIP]
> In enterprise environments with mixed infrastructure, the recommended practice is deploying a **Windows-based MID Server** in active directory environments to handle Windows infrastructure natively, while deploying **Linux MID Servers** in containerized cloud enclaves and remote DMZ segments.

---

## MID Server Clustering: Load Balancing vs. Failover

To prevent a single point of failure and scale horizontal throughput across tens of thousands of hosts, ServiceNow supports **MID Server Clustering**.

```mermaid
flowchart TD
    subgraph LB["Load Balancing Cluster"]
        direction TB
        SchedLB["Discovery Schedule<br/>Subnet: 10.10.0.0/16"] --> ClusterLB["Cluster: PROD-LB-EAST"]
        ClusterLB --> MID1["MID-EAST-01<br/>(Processes 50% of IPs)"]
        ClusterLB --> MID2["MID-EAST-02<br/>(Processes 50% of IPs)"]
    end

    subgraph FO["Failover Cluster"]
        direction TB
        SchedFO["Discovery Schedule<br/>Subnet: 192.168.1.0/24"] --> ClusterFO["Cluster: PROD-FO-WEST"]
        ClusterFO --> MIDP["Primary: MID-WEST-01<br/>(Active - 100% Workload)"]
        ClusterFO -. Heartbeat Fail .-> MIDS["Secondary: MID-WEST-02<br/>(Hot Standby - Takes Over)"]
    end
```

### 1. Load Balancing Clusters
* **Mechanism:** Multiple MID Servers are grouped together and assigned the same IP ranges and capabilities.
* **Workload Distribution:** When a large Discovery Schedule executes, the ServiceNow scheduler slices the IP range into chunks and distributes probes evenly across all active members of the cluster.
* **Use Case:** High-density datacenters with tens of thousands of targets where a single MID Server would become bottlenecked by thread limits.

### 2. Failover Clusters
* **Mechanism:** Consists of a **Primary** MID Server and one or more **Secondary** (Failover) MID Servers.
* **Heartbeat Monitoring:** The primary node handles 100% of the active workload. The ServiceNow instance sends periodic heartbeat probes to verify node health.
* **Automated Takeover:** If the primary MID fails to respond within a configured threshold (typically 3 consecutive failed heartbeats), the instance automatically redirects all queued and incoming jobs to the secondary standby node.
* **Use Case:** Mission-critical production monitoring, automated Event Management, and 24/7 IntegrationHub spokes.

---

## Core Architecture Tables

| Table Name | Display Label | Operational Purpose |
| :--- | :--- | :--- |
| `ecc_agent` | MID Servers | Primary registry tracking all connected MID Servers, operational status (Up, Down, Upgrading), version, and host OS. |
| `ecc_agent_cluster` | MID Server Clusters | Defines logical groupings of MID Servers for Load Balancing or Failover. |
| `ecc_agent_cluster_member_m2m` | Cluster Members | Many-to-many relationship table linking individual MID Servers to clusters, including failover order. |
| `ecc_agent_capability_m2m` | MID Capabilities | Assigns specific functional capabilities (e.g., `Discovery`, `Event Management`, `IntegrationHub`) to a MID Server. |
| `ecc_agent_ip_range_m2m` | MID IP Ranges | Restricts a MID Server to scan only designated IP address networks or subnets. |
| `ecc_agent_property` | MID System Properties | Overrides default MID behavior (e.g., heartbeat intervals, max threads, log retention) pushed from the instance. |

---

## Practical Configuration Walkthrough

### Configuring a Load Balancing Cluster
1. Navigate to **MID Server > Clusters**.
2. Click **New** to create a cluster.
3. Complete the form:
   * **Name:** `CLUSTER-PROD-DATACENTER-A`
   * **Cluster Type:** Select `Load Balancing`
   * **Status:** Select `Enabled`
4. Right-click the header and click **Save**.
5. Scroll down to the **Cluster Members** related list and click **Edit...**.
6. Select two or more validated MID Servers located in the same data center (e.g., `MID-DC-A-01` and `MID-DC-A-02`) and move them to the slushbucket right-hand column.
7. Click **Save**.

```
+-------------------------------------------------------------------------------+
| MID Server Cluster: CLUSTER-PROD-DATACENTER-A                                 |
| Type: Load Balancing               Status: Enabled                            |
+-------------------------------------------------------------------------------+
| Cluster Members:                                                              |
| 1. MID-DC-A-01 | Status: Up | Load Percentage: Dynamic                        |
| 2. MID-DC-A-02 | Status: Up | Load Percentage: Dynamic                        |
+-------------------------------------------------------------------------------+
```

---

## Real-World Enterprise Troubleshooting Scenario

### Scenario: The 02:00 AM Mid Server Heartbeat Dropped Alert
* **Symptom:** Every weekday morning at exactly 02:05 AM, the ServiceNow platform triggers a P1 Alert indicating that `MID-PROD-NORTH-01` has transitioned from `Up` to `Down`. Discovery schedules fail with `No active MID Server found in cluster`. At 02:45 AM, the MID Server spontaneously recovers and returns to `Up`.
* **Diagnosis:**
  1. Inspecting the host operating system logs (`/var/log/messages` on Linux or Windows Event Viewer) showed heavy disk I/O saturation at 02:00 AM.
  2. The enterprise storage backup agent (Commvault) was taking an unthrottled live disk snapshot of the entire virtual machine.
  3. The backup snapshot caused high storage latency, freezing the JVM process threads.
  4. Because the Java process was frozen, the MID Server missed three consecutive 2-minute heartbeat polling cycles to `ecc_queue`. The instance flagged the MID Server as dead.
* **Resolution:**
  1. Configure backup software exclusions to omit the live `<MID_INSTALL_DIR>/agent/work/` and log directories from synchronous file-lock backups.
  2. Increase the MID Server heartbeat timeout property in `ecc_agent_property` (`mid.heartbeat.interval`) from 120 seconds to 300 seconds to tolerate temporary snapshot latency.
  3. Re-schedule the backup window to occur during an empty discovery change window.

---

## Best Practices and Common Antipatterns

### Best Practices
* **Deploy in Redundant Pairs (N+1):** Never deploy an enterprise datacenter with a single standalone MID Server. Always configure at least two MID servers in a Load Balancing cluster.
* **Place MIDs Close to Targets:** Locate MID Servers within the same local network zone or VLAN as the targets being scanned. Running Discovery across high-latency WAN links or VPN tunnels causes probe timeouts and packet drops.
* **Enforce Resource Exclusivity:** Never run resource-intensive third-party software (such as Microsoft SQL Server, antivirus deep scanners, or build agents) on the same host operating system as the MID Server.

### Antipatterns to Avoid
* **Installing on Domain Controllers:** Never install a MID Server directly onto an Active Directory Domain Controller. Doing so creates serious security risks and potential service account privilege escalation vulnerabilities.
* **Overloading Default JVM Heap:** Never leave production MID Servers on the default 1024 MB heap memory allocation when discovering subnets with thousands of nodes.
* **Ignoring Disk Space for Log Files:** Avoid installing the MID Server on a small operating system partition without configuring log rotation. Debug-level logs (`agent0.log.0`) can fill a disk drive in days, corrupting the MID installation.
