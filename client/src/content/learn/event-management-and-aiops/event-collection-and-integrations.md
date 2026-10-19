# Event Collection and Integrations: High-Velocity Telemetry Ingestion

Enterprise IT environments do not generate telemetry in a single uniform format. Network switches emit legacy SNMP traps over UDP; cloud-native Kubernetes microservices fire JSON webhooks; observability platforms like Datadog, Dynatrace, and Splunk provide REST APIs; enterprise message buses (Apache Kafka, RabbitMQ) stream high-throughput log events; and legacy on-premises monitoring tools send email alerts.

To establish a unified operational pane of glass, ServiceNow Event Management provides a modular ingestion architecture capable of scaling to hundreds of thousands of events per hour across **Push**, **Pull**, **Trap**, and **Stream** mechanisms.

---

## 1. Core Telemetry Ingestion Architectures

The ingestion layer operates across two primary topologies: **Direct Cloud Ingestion** (Push/Pull to the ServiceNow cloud instance) and **On-Premises / DMZ Ingestion** (via the MID Server).

```mermaid
flowchart TD
    subgraph ThirdParty ["External Telemetry Sources"]
        APM["Cloud Observability\n(Datadog, Dynatrace, AWS CloudWatch)"]
        KAFKA["Enterprise Event Bus\n(Apache Kafka / RabbitMQ)"]
        NET["Network Hardware\n(Cisco, Juniper, F5 Big-IP)"]
        LEGACY["Legacy On-Prem Tools\n(Nagios, Zabbix, Custom Scripts)"]
    end

    subgraph Ingestion_Gateways ["ServiceNow Ingestion Layer"]
        REST_EP["Instance REST Endpoint\nPOST /api/global/em/jsonv2\n(Push)"]
        IHUB["IntegrationHub Poller Spokes\n(Pull via REST API)"]
        KAFKA_CONN["Hermes Messaging / Kafka Spoke\n(Event Streaming)"]
        
        subgraph MID_CLUSTER ["On-Premises MID Server Cluster"]
            TRAP_SVC["SNMP Trap Listener\n(UDP Port 162)"]
            MID_PULL["MID Scripted REST / CLI Poller"]
            MID_MEM["In-Memory Event Buffer"]
            TRAP_SVC --> MID_MEM
            MID_PULL --> MID_MEM
        end
    end

    subgraph Instance_Core ["ServiceNow Instance Backend"]
        ECC["ecc_queue\n(Queue: input, Topic: Trap / Event)"]
        EM_EVENT["em_event Table\n(Raw Event Staging & Bucketing)"]
        ENGINE["Event Processing Scheduled Workers\n(Parallel Bucket Processing)"]
    end

    APM -->|"HTTPS Push"| REST_EP
    APM -->|"Polled by"| IHUB
    KAFKA -->|"Kafka Message Stream"| KAFKA_CONN
    NET -->|"SNMP v1/v2c/v3 Traps"| TRAP_SVC
    LEGACY -->|"Local Push/Pull"| MID_PULL

    REST_EP -->|"Direct Bulk Insert"| EM_EVENT
    IHUB -->|"Stream Record Insert"| EM_EVENT
    KAFKA_CONN -->|"Bulk Staging"| EM_EVENT
    MID_MEM -->|"Batch HTTPS POST (443)"| ECC
    ECC -->|"Process Input"| EM_EVENT
    EM_EVENT --> ENGINE

    classDef source fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    classDef gate fill:#0f172a,stroke:#f59e0b,stroke-width:2px,color:#fff;
    classDef mid fill:#1e1e2f,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef core fill:#3b0764,stroke:#a855f7,stroke-width:2px,color:#fff;

    class APM,KAFKA,NET,LEGACY source;
    class REST_EP,IHUB,KAFKA_CONN gate;
    class MID_CLUSTER,TRAP_SVC,MID_PULL,MID_MEM mid;
    class ECC,EM_EVENT,ENGINE core;
```

### Ingestion Mechanisms Compared

1. **Push Integrations (Direct REST API):** External systems push JSON payloads directly into ServiceNow over HTTPS via `POST /api/global/em/jsonv2` or custom Scripted REST APIs. This is the lowest-latency path (sub-second) and is ideal for modern SaaS monitoring tools.
2. **Pull Integrations (IntegrationHub & Scheduled Scripts):** The ServiceNow instance initiates outbound API calls at scheduled intervals (e.g., every 60 seconds) to query third-party monitoring endpoints, retrieve newly fired alarms, and transform them into `em_event` records.
3. **SNMP Traps via MID Server:** Network devices transmit unacknowledged UDP packets to port 162 on one or more internal MID Servers. The MID Server SNMP listener daemon intercepts the trap, resolves OIDs against loaded MIB files, buffers the payload, and sends it to the instance `ecc_queue`.
4. **Kafka & Message Streaming:** High-throughput streaming connectors (ServiceNow Stream Connect / Apache Kafka Spoke) subscribe to enterprise Kafka topics, staging high-velocity application logs directly into the event pipeline without REST request overhead.
5. **Inbound Email Listeners:** Legacy systems send email alerts to the ServiceNow mail listener. An Inbound Email Action parses the message subject and body, constructing an `em_event` record. (Recommended only as a last resort due to latency and parsing fragility).

---

## 2. Ingestion Payload Structure & Schema Standards

To ensure predictable rule evaluation and deduplication, inbound telemetry payloads must adhere to standard ServiceNow event attributes.

### Standard JSON Payload Schema (`/api/global/em/jsonv2`)

```json
{
  "records": [
    {
      "source": "Datadog-APM",
      "node": "prod-k8s-worker-node-104.corp.internal",
      "type": "ContainerMemorySaturation",
      "resource": "pod/payment-service-deployment-7b99c894-f28kl",
      "metric_name": "container.memory.usage_percent",
      "severity": "2",
      "description": "Container payment-service exceeded cgroup limit: current utilization 94.8% of 4096MB.",
      "message_key": "Datadog_payment-service-deployment-7b99c894-f28kl_ContainerMemorySaturation",
      "time_of_event": "2026-10-18 10:14:22",
      "ci_type": "cmdb_ci_docker_container",
      "additional_info": "{\"cluster\":\"prod-us-east\",\"namespace\":\"payments\",\"pod_ip\":\"10.244.18.91\",\"node_ip\":\"172.16.4.104\",\"git_commit\":\"a184f9c\"}"
    }
  ]
}
```

### Field Definitions and Valid Value Ranges

| Event Field | Data Type | Requirement | Operational Function & Mapping Standards |
| :--- | :--- | :--- | :--- |
| `source` | String (100) | **Mandatory** | The monitoring tool generating the event (e.g., `Datadog`, `SolarWinds`, `Dynatrace`, `AWS CloudWatch`). Used for source-based rule scoping and bucket hashing. |
| `node` | String (255) | **Mandatory** | Hostname, FQDN, or primary IP address of the device where the fault occurred. Primary attribute used by IRE to locate the target `cmdb_ci`. |
| `type` | String (100) | **Mandatory** | The classification or signature of the problem (e.g., `High CPU`, `Interface Down`, `Disk Full`, `Memory Saturation`). |
| `resource` | String (255) | Optional | The specific sub-component of the node experiencing the issue (e.g., `/dev/sda1`, `Interface GigabitEthernet0/1`, `SQL Server Instance: PROD01`). |
| `metric_name` | String (100) | Optional | The technical metric measured (e.g., `CPUPercentage`, `DiskSpaceUsedBytes`, `ResponseTimeMS`). Critical for Metric Intelligence. |
| `severity` | Integer | **Mandatory** | Numeric severity: <br>**0** = Clear (recovers active alert)<br>**1** = Critical (severe outage)<br>**2** = Major (significant degradation)<br>**3** = Minor (moderate impairment)<br>**4** = Warning (early threshold breach)<br>**5** = OK / Informational |
| `description` | String (4000) | Optional | Human-readable error message, diagnostic excerpt, or failure summary. |
| `message_key` | String (255) | Highly Recommended | Unique string identifying the specific problem instance. Used by the deduplication engine to update active alerts instead of creating duplicates. |
| `time_of_event` | GlideDateTime | Optional | The actual timestamp when the incident occurred on the monitoring host (prevents network transmission lag from skewing telemetry timelines). |
| `additional_info` | String / JSON | Optional | Raw JSON string containing auxiliary diagnostic key-value pairs (tags, cluster metadata, cloud ARNs) accessible by Event Rules. |

---

## 3. High-Throughput Sizing & Scaling (100,000+ Events/Hour)

When ingesting over 100,000 events per hour, default out-of-the-box ServiceNow configurations will develop processing queues in the `em_event` table. Scaling requires tuning across four architectural tiers:

```
[Incoming Stream: 150k events/hr]
                │
                ▼
  [REST Rate Limiter / Ingestion Buffer]
  - Multi-record JSON arrays (up to 500 records per POST)
  - Connection pooling (Keep-Alive enabled)
                │
                ▼
      [Bucket Distribution: 0 - 63]
  - Hash algorithm: MD5(source + node) % 64
                │
                ▼
  [Scheduled Reader Workers: 8 Threads]
  - Event Management - Process Events (Bucket pools 0-7, 8-15, etc.)
  - Batch fetch size: 500 records per transaction
                │
                ▼
  [Database Storage Optimization]
  - sys_partition rotation on em_event (daily partitions)
  - Selective indexes on (state, bucket, sys_created_on)
```

### Critical System Properties for Ingestion Scaling

| Property Name | Default Value | Recommended High-Scale Value | Technical Impact |
| :--- | :--- | :--- | :--- |
| `evt_mgmt.bucket_max_number` | `42` | `64` or `128` | Number of logical buckets used to distribute incoming events across parallel worker threads. Higher values allow more concurrent worker threads without locking collisions. |
| `evt_mgmt.event_batch_size` | `100` | `500` | Number of events pulled by a single worker thread per execution loop. Increases throughput by reducing SQL transaction overhead. |
| `evt_mgmt.job.process_event_jobs` | `4` | `8` to `16` | Number of parallel scheduled job workers executing the `Event Management - Process Events` script concurrently. |
| `glide.rest.max_content_length` | `10485760` (10MB) | `20971520` (20MB) | Maximum HTTP request body size allowed for bulk REST ingestion payloads. |
| `evt_mgmt.event_purge_days` | `7` | `5` | Number of days processed events remain in `em_event` before deletion. Reducing this prevents excessive table bloat and preserves index performance. |

---

## 4. Practical Configuration Walkthroughs

### Walkthrough A: Configuring High-Performance REST Push Ingestion
When integrating external tools (Datadog, Dynatrace), never send events one by one in individual HTTP requests. Each HTTP handshake imposes network latency, TLS overhead, and database transaction locking.

**Best Practice Implementation:**
1. Group events on the client monitoring proxy into batches of 100 to 200 records.
2. Post the batch in a single HTTP request to `https://<instance>.service-now.com/api/global/em/jsonv2`.
3. Provide a dedicated integration service account with the role `evt_mgmt_integration`.
4. Ensure the client application reuses HTTP connections via TLS Keep-Alive.

### Walkthrough B: Configuring SNMP Trap Ingestion on the MID Server
Network devices (routers, switches, firewalls) cannot post HTTPS REST payloads; they emit UDP traps.

1. **Verify Network Firewall Rules:** Open **UDP port 162** from all managed network subnets to the host IP address of the target MID Server.
2. **Configure MID Server Trap Listener Parameters:**
   - Navigate to **MID Server > Servers** (`ecc_agent.list`) and open the designated MID Server.
   - In the **Configuration Parameters** related list, click **New**:
     - **Parameter:** `mid.trap.port` | **Value:** `162`
     - **Parameter:** `mid.trap.community_name` | **Value:** `public,corp_snmp_v2` (comma-separated list of accepted community strings)
     - **Parameter:** `mid.trap.enable_v3` | **Value:** `true` (if using SNMPv3 authentication)
3. **Upload Enterprise MIB Files:**
   - Vendors emit proprietary traps defined in MIB files (e.g., CISCO-TRAP-MIB).
   - Navigate to **MID Server > SNMP MIBs** (`ecc_agent_mib.list`).
   - Click **New**, name the MIB record, and upload the `.mib` or `.txt` file.
   - Run the **Compile MIBs** UI action to generate the compiled binary descriptor so the MID Server can translate raw numeric OIDs (e.g., `1.3.6.1.4.1.9.9.41.2`) into human-readable strings (`clogMessageGenerated`).
4. **Restart MID Server Service:** Restart the MID service to bind the trap listener daemon to port 162.

---

## 5. Enterprise Troubleshooting Scenarios

### Scenario A: SNMP Trap Storm Freezing the MID Server
- **Symptom:** The MID Server hosting the SNMP Trap listener spikes to 100% CPU, memory consumption breaches `-Xmx` heap limits, and the record in `ecc_agent` toggles to `Down`. Discovery jobs running on the same MID Server time out.
- **Root Cause Diagnosis:** A network loop or failing top-of-rack switch emitted 35,000 traps per minute. The MID Server attempted to process each trap synchronously, overloading its in-memory queue and JVM heap.
- **Resolution:**
  1. **Isolate Capabilities:** Never run horizontal discovery and high-volume trap listening on the same MID Server. Create a dedicated MID Server cluster whose only capability is **SNMP Trap Collector**.
  2. **Tune Queue Thresholds in `config.xml`:**
     ```xml
     <parameter name="mid.snmp.trap_listener.queue_size" value="10000"/>
     <parameter name="mid.snmp.trap_listener.max_threads" value="10"/>
     ```
  3. **Apply Upstream Rate Limiting:** Configure trap rate limiting on core network switches to prevent runaway syslog storms.

### Scenario B: HTTP 429 (Too Many Requests) / REST Throttling
- **Symptom:** Datadog or Splunk webhook integrations report HTTP 429 errors or HTTP 500 timeouts when pushing event batches during morning peak hours.
- **Root Cause Diagnosis:** ServiceNow Inbound REST Rate Limiting triggered because the external monitoring tool opened 80 concurrent unbatched HTTP threads from the same IP address, breaching the instance's active transaction quota.
- **Resolution:**
  1. Configure client-side batching so the monitoring integration sends 250 events per payload across a maximum of 4 persistent HTTP connections.
  2. Navigate to **System Web Services > REST Rate Limiting > Rate Limit Rules**.
  3. Add an exemption or increased quota rule for users assigned the `evt_mgmt_integration` role.
  4. Verify that the REST user account is restricted strictly to `/api/global/em/jsonv2` and possesses no interactive login rights.

---

## 6. Antipatterns and Best Practices

| Implementation Area | Antipattern | Recommended Best Practice |
| :--- | :--- | :--- |
| **Ingestion Protocol** | Building custom scripted inbound email actions to parse server status emails. | Use direct REST API (`/api/global/em/jsonv2`) or IntegrationHub spokes. Email parsing is brittle, lacks transactional acknowledgment, and introduces minutes of latency. |
| **Batch Sizing** | Sending 1 event per HTTP POST request at a rate of 500 requests per second. | Aggregate events client-side and push batches of 100 to 500 events per HTTP payload. Reduces TCP handshake and thread allocation overhead by 90%+. |
| **Payload Cleanliness** | Transmitting multi-megabyte raw Java or .NET stack dumps in the `description` field. | Truncate stack traces at the source or place full debug logs into an external blob store (e.g., S3), passing only the URI link in `additional_info`. |
| **Trap Infrastructure** | Deploying a single standalone MID Server with no redundancy for global SNMP traps. | Deploy a load-balanced MID Server cluster behind an enterprise hardware or virtual load balancer (F5, NetScaler) configured with UDP port 162 virtual servers. |
| **Message Key Omission** | Omitting `message_key` from incoming JSON payloads and relying entirely on post-ingestion rule extraction. | Calculate the deduplication key directly in the sending monitoring system whenever possible, passing it explicitly in the `message_key` attribute. |

---

## 7. Architecture Summary

High-velocity event collection requires balancing immediate capture with controlled downstream processing. By leveraging batch REST endpoints, dedicated MID Server trap listeners, proper bucket partitioning, and disciplined payload structures, an enterprise can reliably ingest millions of events daily without risking platform latency or degraded response times.
