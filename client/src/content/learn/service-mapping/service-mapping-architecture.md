# Service Mapping Architecture and Top-Down Mechanics

## 1. Architectural Overview: The Top-Down Discovery Engine

Service Mapping operates on an algorithmic principle fundamentally different from subnet-based scanning. Rather than issuing indiscriminate network pings, Service Mapping functions as a **recursive topological crawler**. It behaves like an end-user request propagating through an enterprise architecture: entering through an external portal, striking a load balancer, dispatching to an application server, and querying an underlying database.

```
+-----------------------------------------------------------------------------------------+
|                                    ServiceNow Cloud Instance                            |
|                                                                                         |
|  [Application Service: PROD] ---> [Identification Engine] ---> [Service Mapping Engine]  |
|               ^                                                        |                |
|               | (Updates Topology & cmdb_rel_ci)                       |                |
|               +------------------ [ECC Queue: Input] <-----------------+                |
|                                         ^                                               |
+-----------------------------------------|-----------------------------------------------+
                                          | HTTPS (Port 443 - TLS 1.3)
+-----------------------------------------|-----------------------------------------------+
| Enterprise On-Prem / Cloud Datacenter   |                                               |
|                                         v                                               |
|                             +-----------------------+                                   |
|                             |   MID Server Cluster  |                                   |
|                             +-----------+-----------+                                   |
|                                         | SSH / WMI / SNMP / REST                       |
|        +--------------------------------+--------------------------------+              |
|        |                                |                                |              |
|        v                                v                                v              |
|  +------------+                 +---------------+                 +---------------+     |
|  | Web Tier   | --(TCP:8080)--> | App Server    | --(JDBC:1521)-> | Database Tier |     |
|  | Nginx / F5 |                 | Tomcat / Java |                 | Oracle RAC    |     |
|  +------------+                 +---------------+                 +---------------+     |
+-----------------------------------------------------------------------------------------+
```

The system requires only a single seed coordinate—the **Entry Point**—and uses runtime configuration inspection and live socket state telemetry to map the entire operational topology down to physical and virtual boundary boundaries.

---

## 2. The Four Stages of Top-Down Discovery Mechanics

The recursive traversal progresses through four synchronized phases for every discovered node:

```mermaid
sequenceDiagram
    autonumber
    participant Engine as Service Mapping Engine (SaaS)
    participant MID as MID Server
    participant Web as Web Tier (Nginx / F5)
    participant App as App Tier (Tomcat)
    participant DB as DB Tier (Oracle)

    Note over Engine,Web: Stage 1: Entry Point Resolution
    Engine->>MID: Resolve Entry Point (https://app.enterprise.com)
    MID->>Web: DNS Lookup & TCP Handshake (IP: 10.100.1.50:443)
    Web-->>MID: Ack & Banner
    MID->>Engine: Host Reachable. Process: nginx worker

    Note over Engine,Web: Stage 2: Pattern Identification
    Engine->>MID: Execute Pattern 'Nginx Reverse Proxy'
    MID->>Web: Query OS PID, Listen Ports, and Config files (/etc/nginx/nginx.conf)
    Web-->>MID: Upstream Proxy Pass: 10.100.2.20:8080, 10.100.2.21:8080
    MID->>Engine: CI Identified (cmdb_ci_web_server) + 2 Outgoing Endpoints

    Note over Engine,App: Stage 3: Recursive Traversal to App Tier
    Engine->>MID: Query Host 10.100.2.20 on Port 8080
    MID->>App: SSH Login & Process Lookup (PID 4821 - org.apache.catalina.startup.Bootstrap)
    MID->>App: Parse /opt/tomcat/conf/server.xml & check netstat -antp
    App-->>MID: Outgoing TCP Socket established to 10.100.5.10:1521
    MID->>Engine: CI Identified (cmdb_ci_app_server_tomcat) + DB Endpoint

    Note over Engine,DB: Stage 4: Database Identification & Boundary Halt
    Engine->>MID: Query Host 10.100.5.10 on Port 1521
    MID->>DB: SQL / Oracle Listener Check (TNSPING / Listener query)
    DB-->>MID: Instance 'ORCL_PROD_01' confirmed
    MID->>Engine: CI Identified (cmdb_ci_db_instance)
    Note over DB,Engine: No downstream outbound connections; Traversal completes
```

### Stage 1: Entry Point Identification
Discovery starts at `sa_entry_point`. The engine assigns the entry point to a MID Server with matching IP range and network capability. The MID Server verifies network reachability, completes a transport handshake (TCP/SSL), and identifies the receiving IP address and listening port.

### Stage 2: Host Classification & Process Match
The MID Server establishes credentials (SSH key, Windows WMI/WinRM, or SNMP) to access the underlying host. It queries the operating system process table (`ps -ef` or `Get-WmiObject Win32_Process`) to identify the exact executable, command-line arguments, and process ID (PID) listening on the target port.

### Stage 3: Pattern Execution & Outgoing Connection Analysis
ServiceNow triggers the matching Pattern in `sa_pattern`. The pattern performs two mandatory sections:
- **Identification Section:** Gathers software version, install path, configuration files, and serial numbers, sending identification attributes to the Identification and Reconciliation Engine (IRE).
- **Connection Section:** Gathers downstream connection targets through two primary methods:
  - *Configuration File Analysis:* Reads configuration files (`context.xml`, `application.yml`, `db.properties`) to extract hardcoded connection strings, hostnames, and ports.
  - *Network Socket Telemetry:* Executes socket queries (`netstat -anop` or `ss -t -p`) to identify active outbound established sockets initiated by this specific PID.

### Stage 4: Recursive Despatch & Boundary Halting
For every discovered downstream target, the Service Mapping engine dynamically generates a child endpoint record in `sa_endpoint_discovered`. The engine validates whether the target has already been mapped or hits an exclusion boundary. If valid, the target becomes a new entry point, and the engine recurses into Stage 2 for that child node. This continues down until the tier terminates (typically at a database, cold storage volume, or third-party external SaaS boundary).

---

## 3. Boundary Rules and Inclusion / Exclusion Mechanics

Because enterprise systems communicate with monitoring systems, DNS servers, domain controllers, and backup agents, top-down discovery would endlessly traverse the corporate global network if boundaries were not strictly enforced.

```
       [ Discovered App Server ]
                   |
     +-------------+-------------+---------------------+
     |                           |                     |
     v                           v                     v
[ Oracle Database ]     [ Active Directory DC ]   [ Backup Appliance ]
  (Status: Included)      (Status: Excluded)        (Status: Excluded)
  [Valid Business Tier]   [Port 389/636 Filtered]   [Traffic Noise]
```

### Boundary Configuration Mechanics

ServiceNow utilizes boundary and exclusion filters located under **Service Mapping > Administration**:

1. **Port Exclusion List (`sa_port_filter`):**
   Excludes universal infrastructure ports that do not represent unique business application dependencies:
   - Port 53 (DNS)
   - Port 123 (NTP)
   - Port 389 / 636 (LDAP / Active Directory)
   - Port 88 (Kerberos)
   - Port 161 / 162 (SNMP)
   - Port 514 (Syslog)
2. **Process Exclusion Rules:**
   Suppresses telemetry from common enterprise management agents such as:
   - `splunkd`, `filebeat`, `datadog-agent`, `falcon-sensor` (CrowdStrike), `besclient` (BigFix).
3. **Blacklisted IP Ranges:**
   Configured to prevent discovery from traversing across disaster recovery replication links, security sandbox subnets, or public internet ranges.
4. **Service Mapping Boundary Thresholds:**
   The property `sa.mapping.max_depth` (default: 20) stops traversal if circular dependencies or deep microservice loops exceed normal architectural limits.

---

## 4. Key ITOM Architecture Tables

| Table Name | Description | Key Fields & Attributes |
| :--- | :--- | :--- |
| `sa_discovered_service` | Tracks top-down discovery process state for each map | `service_id`, `status` (In Progress, Ready, Error), `last_discovered` |
| `sa_entry_point` | Registered entry points defined by administrators | `service`, `endpoint_type`, `host`, `port`, `url` |
| `sa_endpoint_discovered`| Internal ledger of dynamic downstream endpoints | `parent_ci`, `target_host`, `target_port`, `traversal_status` |
| `discovery_status` | Discovery run execution monitor | `state`, `started`, `ended`, `source` (Service Mapping) |
| `ecc_queue` | Asynchronous message broker between ServiceNow and MID | `agent`, `topic`, `queue` (input/output), `payload`, `state` |
| `sa_pattern` | Blueprint rules executed during mapping | `cpt_name`, `pattern_type`, `cpt_active`, `cpt_ndl` |
| `sa_pattern_prepost_script`| Pre- and Post-pattern execution scripts | `script_type`, `pattern`, `script` |

---

## 5. MID Server Clustering and Operational Roles

For enterprise resiliency, Service Mapping requires dedicated MID Server configurations:

```mermaid
flowchart TD
    subgraph SaaS ["ServiceNow Production Instance"]
        SME["Service Mapping Engine"]
        DISPATCH["Cluster Load Balancer Algorithm"]
        SME --> DISPATCH
    end

    subgraph Cluster ["Service Mapping MID Cluster: DC-US-EAST"]
        MID1["MID Server Node 01<br/>Capabilities: Service Mapping, SSH, WMI"]
        MID2["MID Server Node 02<br/>Capabilities: Service Mapping, SSH, WMI"]
        MID3["MID Server Node 03<br/>Capabilities: Service Mapping, SSH, WMI"]
    end

    DISPATCH -->|Payload 1: Web Tier| MID1
    DISPATCH -->|Payload 2: App Tier| MID2
    DISPATCH -->|Payload 3: DB Tier| MID3
```

- **Capabilities:** Every MID Server dedicated to top-down mapping must include the `Service Mapping` capability, alongside protocol capabilities (`SSH`, `WMI`, `SNMP`).
- **Clustering:** MID Servers should be configured in **Load Balancing Clusters** (`mid_cluster`). When a multi-tier service spawns 50 simultaneous child node queries, the cluster distributes the payload across cluster members, avoiding MID JVM garbage collection stalls.
- **Network Proximity:** MID Servers must reside within the same VPC or security enclave as the targets. Traversing deep corporate stateful firewalls for RPC and high-frequency SSH introduces timeouts.

---

## 6. Practical Configuration Walkthrough: Configuring Traversal Boundaries

To prevent a service map from expanding uncontrollably into internal Active Directory or monitoring infrastructure:

1. **Configure Global Port Filter:**
   - Navigate to **Service Mapping > Administration > Port Filters** (`sa_port_filter.list`).
   - Click **New**.
   - **Port:** `8888` (Enterprise APM telemetry agent).
   - **Protocol:** `TCP`.
   - **Action:** `Exclude`.
   - **Description:** Exclude Datadog/Splunk tracing endpoints from service maps.
   - Click **Submit**.

2. **Configure Process Boundary Rule:**
   - Navigate to **Service Mapping > Administration > Process Filters**.
   - Click **New**.
   - Set **Process Name:** `*metricbeat*`.
   - Set **Action:** `Ignore Connections`.
   - Click **Update**.

3. **Validate Discovery Mapping Properties:**
   - Navigate to **System Properties > Service Mapping Properties** (`sys_properties.list?sysparm_query=nameSTARTSWITHsa.`).
   - Confirm `sa.traffic.discovery.enabled` = `true`.
   - Set `sa.mapping.connection.timeout` = `30000` (30 seconds).

---

## 7. Real-World Troubleshooting Scenario: Traversal Halts at Unreachable Endpoint

### Problem Statement
An application service map for an enterprise Claims Settlement Portal stopped discovering after reaching the Tomcat Application Server. The database node appeared on the map as an unclassified red endpoint icon (`10.150.40.88:1521`), with the error message:
`Failed to connect to host 10.150.40.88 via SSH/WMI. Discovery could not identify the CI.`

### Diagnostic Investigation
1. **Analyze `sa_message_log`:**
   Filtered for the affected service ID. Found:
   ```
   Classifying target 10.150.40.88:1521
   WMI connection failed: Failed to access remote host. Network path not found.
   SSH connection failed: Connection refused on port 22.
   ```
2. **Review CMDB Discovery Architecture:**
   Investigated what technology runs on `10.150.40.88:1521`.
   Checked the network firewall configuration between the MID Server VLAN and the Database VLAN.
3. **Root Cause:**
   The host at `10.150.40.88` was an **Oracle Database Appliance running Solaris SPARC**, but the MID Server was configured to attempt only Windows WMI and standard Linux SSH with sudo credentials. The MID Server's private key had not been distributed to the Solaris host's `authorized_keys` file, causing SSH connection rejection.

### Resolution Procedure
1. Provisioned the MID Server's public key into `/home/svc-snow-discovery/.ssh/authorized_keys` on the Solaris Oracle database host.
2. Verified manual SSH connectivity from the MID Server console:
   `ssh -i /path/to/id_rsa svc-snow-discovery@10.150.40.88` -> Connection established.
3. Added the credentials to ServiceNow under **Discovery > Credentials** and assigned an IP Affinity tag.
4. Resumed discovery on the Claims Settlement Portal.
5. Service Mapping immediately authenticated, ran the Oracle Database Pattern, identified the Oracle RAC instance, and marked the Application Service topology as `Complete and Validated`.

---

## 8. Best Practices and Antipatterns

### Best Practices
- **Define Explicit Boundary Rules Before Large Scale Discovery:** Never initiate top-down discovery without pre-populating port and process exclusion lists for monitoring tools, storage replicators, and backup systems.
- **Maintain High MID Server Resources:** Allocate at least 8 GB JVM heap (`wrapper.java.maxmemory=8192` in `wrapper-override.conf`) on MID Servers dedicated to Service Mapping.
- **Use Load Balancer Clusters:** When scanning high-density environments, deploy at least two MID Servers per datacenter cluster to handle parallel pattern workloads.
- **Review Discovered Endpoints Regularly:** Periodically inspect `sa_endpoint_discovered` for unclassified IP addresses to detect missing credentials or firewall blocks.

### Antipatterns to Avoid
- **Allowing Deep Traversal Without Timeouts:** Leaving default connection timeouts when scanning across high-latency WAN links causes MID Server worker threads to deadlock.
- **Using One Shared MID Server for All ITOM Tasks:** Running horizontal discovery scans, high-frequency event management ingestion, and deep top-down service mapping on a single MID Server leads to CPU exhaustion and dropped discovery payloads.
- **Hardcoding Outgoing Target IPs in Patterns:** Never write patterns that assume fixed IP addresses. Always parse runtime configuration variables or live netstat tables dynamically.
