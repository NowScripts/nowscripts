# Infrastructure Monitoring Concepts in ServiceNow ITOM

## Overview: The Evolution of Enterprise Infrastructure Observability

Enterprise IT environments have expanded from static on-premises data centers into dynamic, hyper-distributed topologies encompassing multi-cloud instances, bare-metal mainframes, virtualized server farms, containerized Kubernetes pods, and edge micro-gateways. Historically, organizations monitored these heterogeneous environments using fragmented point solutions: network engineering monitored switches via SolarWinds or PRTG, database administrators tracked Oracle performance using native OEM tools, virtualization engineers lived inside VMware vCenter, and cloud teams watched AWS CloudWatch and Azure Monitor.

This fragmented monitoring strategy created severe operational blind spots. When an incident occurred, each silo reported "green" dashboards while end users experienced outages. IT operations teams were thrown into high-stress war rooms where hours were lost debating which subsystem was culpable.

```
+---------------------------------------------------------------------------------+
| DISCONNECTED POINT-MONITORING (REACTIVE SILO)                                   |
| [Net Tool] -> Alarm 1 \                                                        |
| [DB Tool]  -> Alarm 2  ---> War Room Arguments -> High MTTR -> Customer Impact   |
| [VM Tool]  -> Alarm 3 /                                                        |
+---------------------------------------------------------------------------------+
                                      │
                                      ▼ SERVICENOW ITOM UNIFICATION
+---------------------------------------------------------------------------------+
| CENTRALIZED SERVICE OPERATIONS WORKSPACE (PROACTIVE & SERVICE-AWARE)            |
| Unified Telemetry -> CSDM CMDB Mapping -> AI Health Score -> Automated Recovery|
| "Payment Portal degraded: Alert correlated to DB latency. Incident auto-routed."|
+---------------------------------------------------------------------------------+
```

ServiceNow IT Operations Management (ITOM) eliminates this tribal dissonance by ingesting raw operational telemetry, normalizing it, associating it directly with Configuration Items (CIs) in the Configuration Management Database (CMDB), and evaluating overall system health through the **Service Operations Workspace (SOW)**.

---

## The Four Golden Signals in Enterprise ITOM

Modern infrastructure monitoring in ServiceNow is grounded in the **Google Site Reliability Engineering (SRE) Four Golden Signals**. Applying these signals across underpinning infrastructure enables operations teams to identify service degradation before end users experience an outage:

```mermaid
flowchart TD
    subgraph GoldenSignals["The 4 Golden Signals of Infrastructure Monitoring"]
        direction TB
        L["1. Latency<br/>Round-trip time, I/O wait, DB execution time"]
        T["2. Traffic / Throughput<br/>Network bandwidth (Mbps), HTTP RPS, Storage IOPS"]
        E["3. Errors<br/>HTTP 5xx responses, packet drops, failed queries"]
        S["4. Saturation / Capacity<br/>CPU utilization %, RAM usage %, disk fill rate"]
    end

    L -->|Performance Degradation| HealthEngine["ServiceNow Service Health Engine<br/>(Calculates Health Score 0-100)"]
    T -->|Load Surges| HealthEngine
    E -->|Service Failures| HealthEngine
    S -->|Resource Exhaustion| HealthEngine
    HealthEngine --> SOW["Service Operations Workspace (SOW)"]
```

### 1. Latency
Latency measures the duration required to service a request or execute an atomic operation. In infrastructure monitoring, this includes:
- **Operating System & Storage:** Disk I/O wait times, queue depth, and write acknowledgment latencies on SAN/NAS storage volumes.
- **Database & Middleware:** SQL query response times, transaction locking latencies, and thread execution queues.
- **Network Fabrics:** Round-trip time (RTT), TCP handshake latency, and packet round-trip time between application tiers.

### 2. Traffic (Throughput)
Traffic quantifies real-time demand placed upon the infrastructure:
- **Network Interfaces:** Interface traffic rates measured in gigabits per second (Gbps) or packets per second (PPS).
- **Web & Application Tier:** Incoming HTTP/HTTPS requests per second (RPS) routed across Load Balancer Virtual IPs (VIPs).
- **Storage Subsystems:** Input/Output Operations Per Second (IOPS) and sequential read/write throughput (MB/s).

### 3. Errors
Error rates represent the rate of requests or operations that fail explicitly, implicitly, or via policy breach:
- **Protocol & Web Errors:** HTTP 500, 502, 503, and 504 server-side error codes.
- **Network Interface Drops:** Frame Check Sequence (FCS) errors, duplex mismatches, buffer overflows, and discarded packets.
- **OS & Kernel Errors:** Out-Of-Memory (OOM) killer terminations, file descriptor exhaustions, and TCP socket resets.

### 4. Saturation (Capacity)
Saturation measures how close a system resource is to operating at maximum capacity. Because performance often degrades non-linearly after 80–90% utilization, tracking saturation provides early warning:
- **Compute:** CPU core utilization, load averages exceeding core counts, and hypervisor CPU ready time.
- **Memory:** Physical RAM consumption, memory swap paging rates, and JVM Garbage Collection (GC) pauses.
- **Storage:** Local file system capacity percentage and storage pool quota usage.

---

## Agent-Based vs. Agentless Monitoring

When designing an ITOM observability architecture, architects must choose between or blend **Agent-Based** and **Agentless** data collection methodologies.

| Dimension | Agent-Based Monitoring (ACC) | Agentless Monitoring (MID Server Probes / APIs) |
| :--- | :--- | :--- |
| **Primary Technology** | ServiceNow Agent Client Collector (ACC-M), osquery, Telegraf | MID Server via SNMP v2c/v3, WMI/WinRM, SSH, REST APIs |
| **Installation Footprint** | Lightweight binary deployed directly on the target endpoint OS | Zero software footprint on target; managed entirely via remote credentials |
| **Telemetry Granularity** | High-frequency streaming (sub-minute intervals, process sockets) | Polled intervals (typically 5 to 15-minute cycles) |
| **Network & Firewall** | Push model: Agent initiates outbound TLS (Port 443) to MID Server | Pull model: MID initiates inbound remote sessions (SSH/WMI/SNMP) |
| **Credential Management** | No local admin passwords stored in ServiceNow; agent runs locally | Requires valid privileged credentials stored in `discovery_credentials` |
| **Cloud & Ephemeral Scope** | Ideal for auto-scaling VM instances, VDI pools, and hybrid workloads | Ideal for network switches, routers, firewalls, and storage arrays |
| **Resource Overhead** | Minor memory/CPU footprint (<2% CPU, ~50MB RAM) on host | Zero host footprint, but scales load across host MID servers |

### The Agent Client Collector (ACC) Architecture
ServiceNow Agent Client Collector for Metrics (ACC-M) uses an open-source `osquery` framework bundled into a secure, signed binary. The agent executes scheduled local checks (e.g., checking CPU spikes, memory leaks, and process crashes) and pushes encrypted JSON telemetry over port 443 to a designated MID Server listening on a secure web socket endpoint.

### The Agentless MID Server Model
For immutable infrastructure, network hardware, and legacy servers where enterprise policy prohibits third-party agent installations, ServiceNow MID Servers query target endpoints using remote protocols (WMI/WinRM for Windows, SSH for Linux/UNIX, SNMP for network/appliances) or ingest metrics via cloud provider APIs (AWS CloudWatch, Azure Monitor).

---

## Centralizing Observability: Service Operations Workspace (SOW)

The ultimate goal of infrastructure monitoring in ServiceNow is to retire disconnected consoles and converge all telemetry into the **Service Operations Workspace (SOW)**. SOW acts as the mission control center for Site Reliability Engineers (SREs), system administrators, and tier-1/tier-2 operations staff.

```mermaid
sequenceDiagram
    autonumber
    participant Target as Monitored Host (Linux/Windows)
    participant MID as ServiceNow MID Server
    participant ECC as ECC Queue (ecc_queue)
    participant SNEngine as Metric & Event Engine
    participant SOW as Service Operations Workspace

    Target->>MID: Metric Stream (ACC push or SNMP/SSH poll)
    MID->>ECC: Insert metric payload into ecc_queue (queue=input)
    ECC->>SNEngine: Scheduled Job / Push Engine processes payload
    SNEngine->>SNEngine: Evaluates Metric Thresholds (sys_threshold)
    alt Threshold Breached
        SNEngine->>SNEngine: Generates Alert (em_alert)
        SNEngine->>SOW: Updates CI Health Score & Triggers Alert Card
    else Normal Behavior
        SNEngine->>SNEngine: Stores compressed time-series in sa_metric_data
    end
```

Rather than forcing engineers to scan through tables of raw CPU percentages, SOW synthesizes telemetry into high-level visual indicators:
- **Service Health Overview:** Displays dynamic cards for Business Services and Application Services, color-coded by real-time alert severity.
- **Alert Intelligence:** Groups related infrastructure alerts into a single actionable incident using topological relationships and machine learning.
- **Metric Visualizer:** Correlates time-series performance graphs (CPU, RAM, latency) directly alongside recent change requests (`change_request`), allowing operators to verify whether a performance drop coincided with an unauthorized deployment.

---

## ServiceNow Architecture & Core Data Tables

The infrastructure monitoring pipeline leverages specific tables across the ITOM, CMDB, and platform layers:

| Table Name | Display Label | Purpose & Architectural Role |
| :--- | :--- | :--- |
| `sa_metric_data` | Metric Data | Stores incoming time-series metric data points, associating the timestamp, metric name, numerical value, and target CI. |
| `em_alert` | Alert | Contains deduplicated, active, and historical alerts generated when telemetry breaches operational thresholds. |
| `sys_threshold` | Threshold Rule | Defines numeric baseline boundaries (warning and critical limits) for specific metric categories and CI classes. |
| `sa_metric_threshold` | Metric Threshold | Advanced metric rules specifying statistical bounds, duration limits, and automated alert triggering behaviors. |
| `sn_agent_asset` | Agent Asset | Tracks installed Agent Client Collector (ACC) instances, version info, host connection state, and assigned policies. |
| `ecc_queue` | External Communication Channel | Asynchronous message bus buffering raw inbound JSON/XML telemetry payloads from the MID Server before platform ingestion. |
| `cmdb_ci` | Configuration Item | Base table containing the infrastructure objects (servers, databases, network switches) evaluated by monitoring rules. |

---

## Practical Configuration Walkthrough

### Walkthrough: Enabling ACC-M Infrastructure Metric Collection

Follow these steps to deploy and activate performance metric collection on a Linux or Windows host using Agent Client Collector:

1. **Verify MID Server Web Server Extension:**
   - Navigate to **MID Server > MID Servers** and open your target MID Server.
   - In the **Related Links** section, verify that **Agent Client Collector Web Server** is active and listening on port `443` (or custom port e.g. `8443`).
   - Confirm that the MID Server SSL/TLS certificate is signed and trusted by your enterprise PKI.

2. **Publish the Metric Monitoring Policy:**
   - Navigate to **Agent Client Collector > Configuration > Policies**.
   - Select **New** or edit the baseline policy `Linux OS Metric Collection`.
   - Under **Check Definitions**, activate `os.linux.metrics` (which queries CPU, memory, disk, and network stats every 60 seconds).
   - In the **CI Filter** tab, target the condition: `[Class] [is] [Linux Server]` AND `[Operational status] [is] [Operational]`.
   - Click **Save** and select **Publish Policy**.

3. **Validate Metric Ingestion in Platform Tables:**
   - On the target Linux host, start the agent service:
     ```bash
     sudo systemctl status acc
     sudo systemctl start acc
     ```
   - In the ServiceNow navigator, enter `sa_metric_data.list` in the filter navigator.
   - Filter by `Configuration Item is <Host_Name>`.
   - Verify that rows for metrics such as `cpu_utilization`, `memory_used_percentage`, and `disk_free_percentage` arrive with valid timestamps.

---

## Enterprise Troubleshooting Scenario

### Scenario: The 3:00 AM Metric Ingestion Black Hole
**Symptoms:** 
At 03:00 AM during nightly batch processing, all infrastructure dashboards in SOW freeze. Server health cards show "No recent data" or display stale metrics from two hours prior. Alert generation stops firing even though end users report that multiple database servers are unresponsive.

**Diagnosis Flow:**
1. **Check the ECC Queue:** Navigate to **ECC > Queue**. Filter by `Queue = input`, `State = ready`, and `Agent = <Target_MID_Server>`. Operators discover over 120,000 unprocessed records backed up in the `ready` state.
2. **Inspect MID Server Resource Consumption:** Access the host operating system of the MID Server. Check memory and thread pools:
   - The MID Server's Java Virtual Machine (JVM) memory allocation (`wrapper.java.maxmemory`) is set to the default `1024 MB`.
   - Reviewing `agent/logs/wrapper.log` reveals repeated `java.lang.OutOfMemoryError: Java heap space` crashes.
3. **Analyze Payload Size:** Review the size of incoming metric batches. A rogue script on 200 virtual machines dumped massive uncompressed JSON payloads containing per-second system call traces, overwhelming the MID Server's XML/JSON parser.

**Step-by-Step Resolution:**
1. **Scale MID Server JVM Heap:** Edit `conf/wrapper-override.conf` on the MID Server host. Increase max memory to match the workload:
   ```properties
   wrapper.java.maxmemory=8192
   ```
2. **Restart the MID Service:**
   ```bash
   sudo systemctl restart sn_mid_server
   ```
3. **Purge Backlogged Stale Metrics:** Stale metric data points older than 60 minutes no longer reflect real-time infrastructure state. Run a targeted background cleanup script to set stale ECC Queue input records from `ready` to `processed` or `error` so the engine can immediately ingest fresh real-time metrics.
4. **Tune Agent Collection Frequencies:** Update the ACC policy check interval from 5 seconds to 60 seconds across development and QA clusters, preventing excessive flood during heavy batch processing.

---

## Best Practices and Antipatterns

### Best Practices
- **Align Telemetry with CSDM 4.0:** Always ensure metric streams link to CIs that roll up to Technical Service Offerings (`service_offering`) and Application Services (`cmdb_ci_service_auto`). Isolated metrics provide zero business context.
- **Implement Tiered Polling:** Monitor production mission-critical tiers at 30 to 60-second intervals; poll non-production environments at 5 to 15-minute intervals to preserve MID Server bandwidth and platform storage.
- **Prune Raw Metric Data:** Leverage automated table rotation and cleanup jobs on `sa_metric_data` to compress raw time-series data into 1-hour and 24-hour averages after 7 days.

### Antipatterns to Avoid
- **Treating ServiceNow as a Raw TSDB:** Do not stream thousands of raw metric data points per second (such as microsecond network packet traces) directly into ServiceNow. ServiceNow is an operational decision, correlation, and remediation engine—not a replacement for petabyte-scale time-series databases like Prometheus or InfluxDB.
- **Static Threshold Over-Alerting:** Never configure fixed critical alerts at arbitrary thresholds (e.g., CPU > 85%) across all CIs without evaluating workload context. Database servers naturally operate at 90% memory utilization due to buffer caching, leading to alert fatigue.
- **Single MID Server Bottlenecks:** Never route discovery, orchestration, and high-frequency metric collection through a single shared MID Server. Dedicate specialized MID Server clusters exclusively to metric ingestion.

---

## Summary

Foundational infrastructure monitoring in ServiceNow ITOM transforms raw telemetry into actionable intelligence. By standardizing on Google SRE Golden Signals, balancing agent-based (ACC) and agentless collection, and routing performance signals into the Service Operations Workspace, enterprise operations teams gain proactive visibility, eliminate finger-pointing, and drastically reduce Mean Time to Resolution (MTTR).
