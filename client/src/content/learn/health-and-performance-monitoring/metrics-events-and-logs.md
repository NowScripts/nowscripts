# Metrics, Events, and Logs: The Telemetry Trinity in ITOM

## Overview: Understanding the Observability Trinity

In large-scale enterprise environments, maintaining high availability across hybrid cloud infrastructure, microservices, and legacy mainframe systems requires continuous operational intelligence. Systems generate billions of discrete signals every day. Without a cohesive framework to parse and correlate these signals, operations teams drown in noise.

In ServiceNow ITOM, full-stack observability relies on the **Telemetry Trinity**:
1. **Metrics:** Quantitative, time-stamped numerical measurements that describe system state over time (the *"How much?"* or *"How fast?"*).
2. **Events:** Discrete, qualitative notifications representing a state transition, threshold breach, or operational status update (the *"What happened?"*).
3. **Logs:** Immutable, textual execution records containing detailed contextual traces, stack dumps, and transaction histories (the *"Why did it happen?"*).

```
+---------------------------------------------------------------------------------+
| THE TELEMETRY TRINITY                                                           |
|                                                                                 |
|  [ METRICS ]                  [ EVENTS ]                  [ LOGS ]              |
|  Time-Series Numbers          State Change Triggers       Diagnostic Traces     |
|  - CPU: 96.4%                 - Node Unreachable          - OutOfMemoryError    |
|  - Disk IOPS: 4,800           - Link Down (Port 24)       - Connection Timed Out|
|  - Latency: 420ms             - Certificate Expiring      - NullPointerException|
|        │                            │                            │              |
|        ▼                            ▼                            ▼              |
|  Metric Intelligence         Event Management            Health Log Analytics   |
|  (Anomaly Detection)         (Deduplication/Rules)       (Pattern Mining)       |
|        │                            │                            │              |
|        +----------------------------+----------------------------+              |
|                                     │                                           |
|                                     ▼                                           |
|                           [ ACTIONABLE ALERT ]                                  |
|                 Service Operations Workspace / Incident CIs                     |
+---------------------------------------------------------------------------------+
```

By unifying all three telemetry pillars into a single service-aware CMDB context, ServiceNow provides a continuum from real-time anomaly detection to automated root-cause isolation.

---

## Pillar 1: Metrics (Continuous Numerical Telemetry)

Metrics are structured, numerical data points collected at regular intervals (e.g., every 10, 30, or 60 seconds) that measure resource utilization and throughput:
- **Compute:** CPU user %, CPU system %, run queue depth, steal time.
- **Memory:** Total physical RAM used, page faults per second, buffer cache, swap exhaustion.
- **Storage:** IOPS (reads/writes per second), queue length, average wait time ($ms$).
- **Network:** Inbound/outbound octets, packet discard rates, CRC errors.

In ServiceNow, metrics are ingested into **Metric Intelligence** (formerly known as Operational Intelligence). Unlike traditional systems that merely fire alerts when static limits are crossed, Metric Intelligence builds dynamic statistical profiles to detect metric anomalies before hard thresholds are breached.

```mermaid
flowchart TD
    subgraph TrinityPipeline["The ServiceNow ITOM Telemetry Ingestion Pipeline"]
        direction TB
        M["Time-Series Metrics<br/>(ACC, Prometheus, StatsD)"]
        E["Discrete Events<br/>(SNMP Traps, REST, Webhooks)"]
        L["Streaming Logs<br/>(Fluentd, Logstash, Syslog)"]

        MID["ServiceNow MID Server<br/>(Metric Collector & Log Agent)"]

        M -->|Encrypted TLS Stream| MID
        E -->|Push to REST/Trap Port| MID
        L -->|Health Log Analytics Stream| MID

        subgraph ServiceNowPlatform["ServiceNow Instance (Health Engine)"]
            ECC["ECC Queue & Ingestion Buffers"]
            MI["Metric Intelligence<br/>(sa_metric_data & ML Engine)"]
            EM["Event Management<br/>(em_event & Event Rules)"]
            HLA["Health Log Analytics<br/>(Pattern Anomaly Engine)"]
            Alerts["Correlated Alert Engine<br/>(em_alert)"]
            SOW["Service Operations Workspace (SOW)"]
        end

        MID --> ECC
        ECC --> MI
        ECC --> EM
        ECC --> HLA

        MI -->|Statistical Anomaly| Alerts
        EM -->|Correlated State Change| Alerts
        HLA -->|Log Signature Surge| Alerts
        Alerts --> SOW
    end
```

---

## Pillar 2: Events (State Change Signals)

An event is a structured record that documents a specific point-in-time occurrence. Events are generated when:
- A monitoring tool or agent detects a fault (e.g., Windows Service `spooler` terminated unexpectedly).
- A network device loses link status on an interface (e.g., Cisco switch interface `GigabitEthernet0/1` transitioned to `DOWN`).
- An external APM tool detects an SLA breach (e.g., Dynatrace reports synthetic transaction failure).

Unlike metrics—which arrive continuously in high volume regardless of health—events only fire when a trigger condition or poll state change occurs. Events enter ServiceNow via the `em_event` table, where they undergo:
1. **Filtering:** Irrelevant informational events are discarded.
2. **Deduplication:** Repeated events from the same source and CI are aggregated by incrementing a counter on an existing alert.
3. **CI Binding:** The event is matched against the CMDB using Identification and Reconciliation (IRE) rules.
4. **Alert Promotion:** If critical, the event creates or updates an operational alert in `em_alert`.

---

## Pillar 3: Logs (Granular Execution Traces)

Logs contain unstructured or semi-structured timestamped text written by applications, kernels, and middleware engines:
- Application stack traces (e.g., Java `NullPointerException`, Python tracebacks).
- Security events (e.g., SSH authentication failures, invalid API tokens).
- Transaction journals (e.g., SQL execution deadlocks, transaction rollback logs).

While metrics tell operations engineers *that* performance is degrading (e.g., database query latency increased from 10ms to 2400ms), logs reveal *why* (e.g., `ORA-00060: Deadlock detected while waiting for resource on table PAYMENTS`).

In ServiceNow, **Health Log Analytics (HLA)** ingests raw log streams via MID Server Log Connectors. Rather than requiring engineers to manually write complex regex search queries, HLA uses unsupervised machine learning to classify log lines into structural patterns, learn baseline frequencies, and immediately detect anomalous log bursts (such as an unprecedented wave of HTTP 503 gateway timeouts).

---

## Metric Intelligence: Ingestion and Collector Architecture

Metric Intelligence utilizes specialized collectors running on or alongside the MID Server:

1. **Pull Metric Collectors:** The MID Server executes scheduled queries against third-party metric APIs (such as AWS CloudWatch, Microsoft Azure Monitor, or VMware vCenter Performance Manager).
2. **Push Metric Collectors:** The MID Server hosts an embedded HTTP/HTTPS listener (using the MID Web Server extension) that receives metric streams formatted in JSON or standard formats (such as Prometheus scrape endpoints or OpenTelemetry protocols).

```
[Target Servers] ---> (Push via HTTPS: 443) ---> [MID Server Metric Listener]
                                                          │
                                                          ▼
                                              [sa_metric_data Ingestion]
                                                          │
                                             +------------+------------+
                                             │                         │
                                             ▼                         ▼
                                    [Moving Average]           [Upper/Lower Bounds]
                                  (Dynamic Baseline)           (Anomaly Trigger)
```

The incoming metric packet contains:
- `metric_type`: The identifier of the measurement (e.g., `cpu.idle`, `memory.free`).
- `ci_identifier`: Key attributes used to bind the metric to a CMDB CI (such as IP address, MAC address, or hostname).
- `timestamp`: Epoch millisecond timestamp.
- `value`: Numeric reading (e.g., `14.25`).

---

## Metric Retention, Aggregation, and Compression

High-frequency time-series data consumes tremendous database storage if left unmanaged. Ingesting metrics every 10 seconds for 10,000 servers generates 86.4 million rows per metric per day. To prevent database bloating and ensure rapid query response times in SOW, ServiceNow applies a strict multi-tier **Metric Rollup and Retention Strategy**:

| Storage Tier | Granularity | Retention Period | Storage Mechanism | Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **Raw Tier** | 10s – 60s raw readings | 7 Days | `sa_metric_data` (Table Rotation / Sharding) | Immediate real-time triage, anomaly detection, active alert diagnosis |
| **Hourly Rollup** | 1-Hour aggregated (Min, Max, Avg, Count) | 30 Days | `sa_metric_hourly_data` | Short-term trending, weekly capacity planning, incident post-mortems |
| **Daily Rollup** | 24-Hour aggregated (Min, Max, Avg, P95) | 365 Days | `sa_metric_daily_data` | Long-term capacity forecasting, SLA compliance, executive health reporting |

ServiceNow leverages **Table Rotation** (`sys_table_rotation`) to shard `sa_metric_data` across dynamic physical sub-tables. When a partition expires beyond 7 days, the platform drops the partition cleanly without incurring expensive row-by-row SQL `DELETE` table-locking overhead.

---

## Architecture & Core Data Tables

| Table Name | Display Label | Purpose & Architectural Role |
| :--- | :--- | :--- |
| `sa_metric_data` | Metric Data | Stores incoming high-frequency time-series telemetry. Sharded via Table Rotation. |
| `sa_metric_series` | Metric Series | Master registry mapping specific metric definitions (e.g., `vmware.cpu.usage`) to target CI types and units. |
| `em_event` | Event | Ingests raw, unstructured or semi-structured state changes before filtering, deduplication, and binding. |
| `em_alert` | Alert | Correlated operational alerts promoted from events or metric anomalies that require operator attention. |
| `ecc_queue` | ECC Queue | Message queue buffering communication between the MID Server and the ServiceNow application instance. |
| `sys_table_rotation` | Table Rotation | Configuration table defining table sharding schedules, partition durations, and retention limits for high-volume telemetry. |

---

## Step-by-Step Configuration Walkthrough

### Walkthrough: Configuring a Push Metric Collector on a MID Server

Follow these steps to configure a MID Server to receive push-based performance metrics from external infrastructure agents:

1. **Activate the Metric Intelligence Plugin:**
   - Ensure plugin `com.snc.sa.operational_intelligence` is activated on your ServiceNow instance.

2. **Configure MID Web Server:**
   - Navigate to **MID Server > Extensions > Web Server**.
   - Create a **New** record:
     - **MID Server:** Select your primary production MID Server.
     - **Port:** `8443`
     - **Protocol:** `HTTPS`
     - **Status:** `Active`
   - Save the record. Under Related Links, select **Start Web Server**.

3. **Register Push Metric Collector:**
   - Navigate to **Event Management > Integrations > Metric Collectors**.
   - Click **New** and configure:
     - **Name:** `Enterprise-Prometheus-Push-Collector`
     - **Type:** `Push`
     - **Protocol:** `JSON / REST`
     - **MID Server:** Select your activated MID Server.
   - Click **Submit**.

4. **Validate Metric Binding via Script Background:**
   - Once metrics are posted to the listener endpoint (`https://<mid_ip>:8443/api/mid/metric`), verify that incoming metric strings match CMDB CIs by reviewing `sa_metric_data`:
   ```javascript
   var grMetric = new GlideRecord('sa_metric_data');
   grMetric.addQuery('sys_created_on', '>=', gs.minutesAgo(15));
   grMetric.setLimit(5);
   grMetric.query();
   while (grMetric.next()) {
       gs.info('Ingested Metric: ' + grMetric.metric_type.getDisplayValue() + 
               ' | CI: ' + grMetric.cmdb_ci.getDisplayValue() + 
               ' | Value: ' + grMetric.value);
   }
   ```

---

## Real-World Enterprise Troubleshooting Scenario

### Scenario: High Alert Volume from Normal Nightly Database Backups
**Symptoms:** 
Every night at 01:15 AM, Event Management triggers 80+ Critical Alerts across primary Oracle and PostgreSQL database clusters. Alerts cite `CPU Utilization > 98%` and `Disk Latency Exceeded 50ms`. On-call DBAs are paged out nightly, only to find that standard RMAN database backup jobs are running as scheduled.

**Diagnosis Flow:**
1. **Analyze Telemetry Alignment:** Inspect `em_alert` records. Notice alerts are being generated by rigid static threshold rules in Event Management rather than Metric Intelligence dynamic baselines.
2. **Review Historical Metrics in `sa_metric_data`:** Query metric records for the affected database CIs over the past 30 days. The data clearly shows an identical, predictable spike between 01:00 AM and 02:30 AM every night.
3. **Check Metric Intelligence Model State:** Navigate to **Metric Intelligence > Anomaly Models**. The model for `cpu.utilization` on the `cmdb_ci_database` class was disabled, forcing the system to fall back on generic static threshold checks.

**Resolution Steps:**
1. **Enable Diurnal Anomaly Modeling:** In **Metric Intelligence**, activate the cyclical learning model for the database CI class. Allow the algorithm to learn the recurring daily backup pattern.
2. **Establish Maintenance Windows:** Correlate the nightly backup schedule with ServiceNow Change Management / Maintenance Schedules (`cmn_schedule`).
3. **Configure Event Rule Suppression:** Update the event rule for metric threshold breaches to automatically apply maintenance flags during active scheduled windows, preventing paging while continuing to record time-series telemetry.

---

## Best Practices and Antipatterns

### Best Practices
- **Combine Trinity Signals for Correlation:** Never treat metrics, events, and logs as separate operational domains. Configure Alert Grouping rules to bind log anomaly spikes directly to performance metric degradations on the same CI.
- **Enforce Table Sharding:** Ensure table rotation is active on `sa_metric_data` and `em_event` with a maximum rotation schedule of 7 to 14 days to prevent storage degradation.
- **Normalize Metric Names:** Standardize metric taxonomy (e.g., `cpu.utilization.percentage`, `disk.io.iops.read`) across all data sources using Metric Translation Scripts before persisting records.

### Antipatterns to Avoid
- **Alerting Directly on Raw Single-Point Metrics:** Never fire a critical incident based on a single 10-second CPU spike. Temporary spikes are normal OS behavior. Always enforce a persistence duration (e.g., metric must exceed baseline for 3 consecutive intervals).
- **Ingesting Debug Logs indiscriminately:** Avoid piping verbose debug logs (`DEBUG`, `TRACE`) into ServiceNow Health Log Analytics. Only stream `WARN`, `ERROR`, `FATAL`, and critical transaction logs to prevent bandwidth and licensing saturation.
- **Bypassing the CMDB:** Ingesting metrics or logs without resolving the target Configuration Item strips telemetry of business impact, rendering automated service health calculations impossible.

---

## Summary

The Telemetry Trinity—Metrics, Events, and Logs—forms the bedrock of modern ServiceNow ITOM observability. By routing real-time metrics through Metric Intelligence, filtering discrete state changes via Event Management, and extracting log patterns through Health Log Analytics, enterprise organizations gain unmatched operational visibility, prevent alert fatigue, and protect core business services.
