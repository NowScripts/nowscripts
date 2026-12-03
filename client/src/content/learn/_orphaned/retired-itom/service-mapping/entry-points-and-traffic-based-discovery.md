# Entry Points and Traffic-Based Discovery

## 1. The Anatomy of an Entry Point in Service Mapping

Every top-down service map must anchor to an initial point of ingress. In ServiceNow Service Mapping, this ingress definition is called an **Entry Point**. 

Conceptually, an entry point is the digital street address where consumers, external applications, or internal clients initiate business transactions. Without an accurate entry point, the discovery engine cannot determine where the application's execution chain begins.

```
                     Consumer Digital Ingress
                                |
             +------------------+------------------+
             |                                     |
    [ External Web Traffic ]              [ Event & Stream Payloads ]
             |                                     |
             v                                     v
   +--------------------+               +--------------------+
   | HTTP / HTTPS URL   |               | Kafka Topic / MQ   |
   | Entry Point Type   |               | Entry Point Type   |
   +---------+----------+               +----------+---------+
             |                                     |
             +------------------+------------------+
                                |
                                v
               [ Table: sa_entry_point ]
               - endpoint_type
               - host / ip_address
               - port
               - url / path
                                |
                                v
              [ Dispatched to MID Server ]
```

### Supported Entry Point Types

Service Mapping supports numerous out-of-the-box entry point categories, stored in `sa_endpoint`:

| Entry Point Type | Description | Mandatory Configuration Parameters | Example Enterprise Use Case |
| :--- | :--- | :--- | :--- |
| **HTTP(S) Endpoint** | Web-based entry point over standard or custom HTTP ports | Fully qualified URL (e.g., `https://portal.bank.com:8443/app`) | Customer portals, REST API gateways, microservice routers |
| **TCP Endpoint** | Raw Layer-4 network port listening on a target host | Host IP/FQDN and TCP Port number | Custom socket daemons, proprietary trading systems, SFTP gateways |
| **Database Connection** | Direct JDBC connection string or database listener port | Database Host, Port, Database Name / Oracle SID / Service Name | Data warehouse pipelines, ETL scheduled ingestion tasks |
| **Message Queue** | Asynchronous enterprise messaging brokers | Broker Host, Port, Queue / Topic Name, Queue Manager | IBM MQ, RabbitMQ, ActiveMQ, Apache Kafka consumer groups |
| **Cloud API Gateway** | Managed cloud ingress routers | Cloud Provider, Region, API Gateway ID, Stage URL | AWS API Gateway, Azure API Management, Google Cloud Apigee |

---

## 2. Traffic-Based Discovery Mechanics (Netstat & LSOF Tracking)

While pattern-based discovery relies heavily on static configuration files (such as parsing `server.xml` or `database.properties`), modern distributed applications often dynamically determine endpoints via environment variables, DNS discovery, or service meshes.

To uncover these unconfigured, dynamic connections, Service Mapping employs **Traffic-Based Discovery (TCP Connection Tracking)**.

```mermaid
sequenceDiagram
    autonumber
    participant MID as MID Server
    participant Host as Linux App Server (Tomcat)
    participant Engine as ServiceNow ITOM Engine
    participant Target as PostgreSQL Database

    MID->>Host: Execute Netstat/SS Command over SSH
    Note over Host: ss -ntp (State: ESTABLISHED)
    Host-->>MID: Local: 10.10.2.14:48920 <--> Remote: 10.10.8.30:5432 (PID 3812/java)
    MID->>Engine: Send TCP Connection Cache Table to ECC Queue
    Engine->>Engine: Filter connections against Port & Process Exclusion rules
    Engine->>Engine: Match PID 3812 to Running Tomcat CI
    Engine->>MID: Probe Target 10.10.8.30 on Port 5432
    MID->>Target: TCP Ping & Handshake
    Target-->>MID: Handshake Verified (PostgreSQL Listener)
    Engine->>Engine: Create downstream endpoint & draw connection line
```

### OS-Level Execution Commands

The MID Server executes low-level shell commands to snapshot established network sockets and identify the owner process:

#### On Linux / Unix Systems:
```bash
# ServiceNow executes modern socket statistics command
ss -ntp state established

# Or falls back to netstat with numeric hosts and PID mapping
netstat -antp | grep ESTABLISHED

# Process file descriptor inspection
lsof -i -P -n | grep ESTABLISHED
```
*Output parsed by MID Server:*
```text
ESTAB  0  0  10.20.1.15:42104  10.20.3.50:3306  users:(("mysqld_safe",pid=1420,fd=12))
```

#### On Microsoft Windows Systems:
```powershell
# Executed via PowerShell / WinRM
Get-NetTCPConnection -State Established | Select-Object LocalAddress, LocalPort, RemoteAddress, RemotePort, OwningProcess
```
*Output parsed by MID Server:*
```text
LocalAddress  LocalPort  RemoteAddress  RemotePort  OwningProcess
10.20.1.25    51234      10.20.4.100    1433        4192
```

---

## 3. Managing Traffic-Based Noise and False Positives

Traffic-based discovery is extremely powerful, but if left unmanaged, it introduces significant **topological noise**. A database host running a local antivirus update, querying NTP time servers, and transmitting telemetry to Splunk will map all those systems into the business service if boundaries are absent.

```mermaid
flowchart TD
    RAW["Raw Established TCP Sockets<br/>(Dozens of outgoing connections)"] --> FILTER{"Service Mapping<br/>Filter Pipeline"}
    
    FILTER -->|Rule 1: Port Filter| P_EXCL["Drop Port 123 (NTP), 53 (DNS), 8089 (Splunk)"]
    FILTER -->|Rule 2: Process Filter| PROC_EXCL["Drop 'besclient', 'ds_agent', 'splunkd'"]
    FILTER -->|Rule 3: IP Blacklist| IP_EXCL["Drop 10.254.0.0/16 (Management VLAN)"]
    FILTER -->|Rule 4: Connection Threshold| THRESH["Discard Transient Sockets (< 3 hits)"]
    
    FILTER -->|Passed All Filters| VALID["Legitimate Downstream App Connection<br/>(e.g., App Server -> Redis:6379)"]
    VALID --> MAP["Draw Edge in Application Service Map"]
```

### Filtering Controls in ServiceNow

To keep service maps clean, maintainable, and accurate, configure the four filtering mechanisms:

1. **Port Exclusion Table (`sa_port_filter`):**
   Explicitly ignores target listening ports associated with management infrastructure:
   - `53` (DNS), `123` (NTP), `161/162` (SNMP), `389/636` (LDAP/AD), `8089` (Splunk Management), `443` (External SaaS APIs when unwanted).
2. **Process Exclusion Rules (`sa_process_filter`):**
   Suppresses connections originating from specific OS executables:
   - `filebeat`, `metricbeat`, `taniumclient`, `nessus`, `qualys-cloud-agent`.
3. **Blacklisted IP Ranges (`sa_ip_blacklist`):**
   Blocks entire subnet blocks (e.g., enterprise backup VLANs, disaster recovery target zones, corporate VPN pools).
4. **Traffic Discovery Threshold Properties:**
   - `sa.traffic.discovery.min_hits` (Default: `2`): Specifies the minimum number of times an established connection must be observed over consecutive polling intervals before adding it to the map. This eliminates transient one-off connections.
   - `sa.traffic.discovery.max_connections_per_process` (Default: `100`): Protects against denial-of-service on the ServiceNow IRE if a compromised host opens thousands of random sockets.

---

## 4. Key ITOM Architecture Tables

| Table Name | Display Label | Purpose & Key Attributes |
| :--- | :--- | :--- |
| `sa_entry_point` | Service Mapping Entry Point | Stores user-defined starting points (`endpoint_type`, `host`, `port`, `url`, `service`). |
| `sa_endpoint_discovered` | Discovered Endpoint | Dynamic downstream endpoints discovered via patterns or traffic (`target_host`, `target_port`, `parent_ci`). |
| `sa_connection_cache` | Connection Cache | Staging table for raw TCP socket pairs ingested from MID Server `netstat`/`ss` commands. |
| `sa_port_filter` | Port Filters | Whitelist and blacklist definitions for destination TCP/UDP ports. |
| `sa_process_filter` | Process Filters | Ignore lists for operating system processes. |
| `sa_ip_blacklist` | IP Blacklists | Subnet ranges strictly forbidden from inclusion in top-down graphs. |

---

## 5. Practical Configuration Walkthrough: Registering an Entry Point

Follow this step-by-step procedure to define an HTTP entry point and configure traffic discovery parameters:

1. **Create the Entry Point:**
   - Navigate to **Service Mapping > Home > Application Services**.
   - Open your targeted service: `Global Customer Claims - PROD`.
   - In the **Entry Points** section, click **Add Entry Point**.
   - **Entry Point Type:** Select `HTTP(S) Endpoint`.
   - **URL:** Enter `https://claims.insurance-corp.com/api/v2/status`.
   - Set **MID Server Selection:** Select `Auto-Select` or designate a cluster (e.g., `DMZ-MID-Cluster`).
   - Click **Add**.

2. **Configure Traffic-Based Discovery Settings for the Service:**
   - In the Application Service form, check the checkbox: **Include Traffic-Based Connections**.
   - Set **Connection Inclusion Policy:** `Exclude Blacklisted and Boundary Rules`.

3. **Tune Blacklisted Ports:**
   - Navigate to **Service Mapping > Administration > Port Filters**.
   - Confirm that enterprise monitoring ports (e.g., Port `4317` for OpenTelemetry, `9090` for Prometheus) are marked `Active = true` with `Action = Exclude`.

4. **Trigger Initial Discovery:**
   - Click **Discover Service** from the Service Map canvas.
   - Observe the MID Server executing the HTTP handshake followed by host classification.

---

## 6. Real-World Troubleshooting Scenario: Traffic Noise Causes Service Map Explosion

### Problem Statement
An ITOM engineer created an application service map for an internal document repository (`Document Management Service`). Within two discovery runs, the map grew from 6 core servers to **148 connected nodes**, including print servers, domain controllers, enterprise logging clusters, and dozens of unrelated microservices. The map became unreadable and crashed the Service Operations Workspace canvas.

### Diagnostic Investigation
1. **Analyze Node Connectivity in Dependency Graph:**
   Inspected the incoming connections on the 148 nodes. Discovered that 120 of the connections originated from a single worker node: `doc-app-worker-01`.
2. **Review `sa_connection_cache` and Operating System Sockets:**
   Logged into `doc-app-worker-01` and ran:
   ```bash
   ss -ntp | grep doc-app-worker-01
   ```
   Found thousands of outgoing connections on port `5044` (Logstash), `8080` (Internal developer proxy), and `9200` (Elasticsearch analytics cluster).
3. **Review ServiceNow Properties:**
   Checked `sys_properties.list`:
   - `sa.traffic.discovery.min_hits` was set to `1` (every single transient packet created a CI dependency).
   - Port `5044` and `9200` were not listed in `sa_port_filter`.
4. **Root Cause:**
   The host had an unmanaged Logstash forwarder shipping logs to a shared corporate Elasticsearch cluster used by 80 other internal services. Because traffic-based discovery was set to 1 hit and lacked port filters, Service Mapping traversed into the Elasticsearch cluster and backwards into every other connected enterprise server.

### Resolution Procedure
1. Added port `5044` and `9200` to `sa_port_filter` with `Action = Exclude`.
2. Added the Logstash process name `logstash-forwarder` to `sa_process_filter`.
3. Updated `sa.traffic.discovery.min_hits` to `3`, requiring a connection to persist across three distinct discovery cycles before creating an endpoint.
4. Removed the spurious nodes from the service map using **Remove from Map** in the map canvas.
5. Reran top-down discovery. The map cleanly stabilized at exactly 6 legitimate CIs: the F5 VIP, 2 Web Servers, 2 App Servers, and the Dedicated Oracle Database.

---

## 7. Best Practices and Antipatterns

### Best Practices
- **Prefer Configuration-Based Mapping Over Traffic-Based Discovery:** Rely first on pattern configuration parsing (`application.properties`, `httpd.conf`). Use traffic-based discovery as a supplemental safety net to catch unconfigured dynamic sockets.
- **Set Traffic Polling Intervals Conservatively:** Keep socket inspection intervals aligned with enterprise change rates. Running netstat commands every 5 minutes on thousands of hosts causes unnecessary CPU utilization on both target servers and MID Servers.
- **Maintain Rigorous Exclusion Filters:** Regularly audit `sa_port_filter` and `sa_process_filter` whenever enterprise tooling changes (e.g., rolling out new security EDR agents or observability forwarders).

### Antipatterns to Avoid
- **Disabling All Boundary Filters:** Enabling traffic-based discovery on open subnets without boundary filters will reliably turn a single application service map into an unwieldy snapshot of the entire enterprise datacenter.
- **Using Dynamic Temporary Ports as Entry Points:** Never configure an entry point with high ephemeral client ports (e.g., `10.10.1.20:49152`). Always point entry points to stable, registered listening daemon ports.
- **Ignoring "Ignored Endpoints":** When Service Mapping marks a discovered endpoint as "Ignored", do not simply ignore it—investigate whether it represents an unmapped critical service dependency or unwanted background noise.
