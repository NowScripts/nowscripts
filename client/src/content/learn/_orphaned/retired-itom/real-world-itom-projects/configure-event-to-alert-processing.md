# Project 5: Event Management Ingestion, Event Rules, Deduplication, & CI Binding

## Overview & Executive Summary

Enterprise monitoring ecosystems are notoriously noisy. Monitoring agents such as Prometheus, Datadog, Dynatrace, Splunk, and AWS CloudWatch generate hundreds of thousands of raw telemetry events every hour. If each event were routed directly to an on-call engineer or opened an IT Service Management (ITSM) incident ticket, operations centers would suffer immediate alert fatigue, catastrophic ticket backlogs, and missed critical outages.

ServiceNow **Event Management** acts as an intelligent noise-reduction and operational triage gateway. It ingests high-volume raw events, normalizes heterogenous payloads through **Event Rules**, binds events to the exact Configuration Item (CI) in the CMDB, deduplicates redundant signals using deterministic **Message Keys**, and consolidates alerts into actionable records. Furthermore, when monitoring agents signal that an issue has resolved, Event Management automatically closes the corresponding alert through **Auto-Clearing**.

In this project, you will configure an end-to-end event processing pipeline. You will provision an API service account, transmit simulated outage events using the `/api/global/em/jsonv2` REST endpoint via `curl` or Postman, build an Event Rule with dynamic regex parsing and CI binding, test event deduplication, and verify automated alert clearance.

```
+----------------------------------------------------------------------------------------------------+
|                                    ENTERPRISE ANALOGY                                              |
| ServiceNow Event Management operates like an Air Traffic Control (ATC) radar system:              |
| 1. Raw Events (Radar Pings): Every aircraft transponder broadcasts thousands of pings per minute   |
|    ("Altitude 32,000 ft", "Altitude 31,990 ft"). These are telemetry logs, not emergencies.       |
| 2. Event Rules & CI Binding: The ATC computer maps each transponder code to the exact registered  |
|    Boeing 777 aircraft record in the national aviation database (CMDB).                            |
| 3. Alerts & Deduplication: If 500 pings report "Engine 2 Oil Pressure Low", the system does NOT   |
|    sound 500 sirens. It deduplicates them into ONE active Alert.                                   |
| 4. Auto-Clearing: When subsequent pings report "Oil Pressure Normal (Severity 0)", the alert      |
|    closes automatically without human intervention.                                                |
+----------------------------------------------------------------------------------------------------+
```

---

## Technical Architecture & Exact ServiceNow Tables

The Event Management pipeline relies on a dedicated hierarchy of operational tables:

| Table Name | Display Label | Purpose & Architectural Role |
| :--- | :--- | :--- |
| `em_event` | Events | Ephemeral staging table storing raw ingested payloads (`node`, `source`, `severity`, `description`). |
| `em_alert` | Alerts | Actionable, deduplicated operational records generated from processed events. |
| `em_event_rule` | Event Rules | Normalization rules defining regex parsing, threshold logic, and `message_key` composition. |
| `em_mapping_rule` | Event Field Mappings | Translates external monitoring severities (e.g., `CRIT`, `ERR`, `5`) into ServiceNow standard integers (1-5). |
| `em_ci_binding_rule` | CI Binding Rules | Dictates how incoming node identifiers (IP, MAC, FQDN, System Name) bind to `cmdb_ci` records. |
| `em_threshold` | Threshold Rules | Suppresses alerts until an event occurs $N$ times within a specified time window. |
| `sys_user` | Users | Houses the integration account assigned the `evt_mgmt_integration` role. |

---

## Event-to-Alert Processing Pipeline Flow

```mermaid
sequenceDiagram
    autonumber
    participant Mon as External Monitoring (Prometheus/curl)
    participant REST as /api/global/em/jsonv2
    participant EVT as em_event Table
    participant Job as Scheduled Job (Process Events)
    participant Rule as Event Rule & CI Binding
    participant ALR as em_alert Table
    participant CMDB as cmdb_ci Table

    Mon->>REST: POST JSON Event (Source=Prometheus, Node=10.100.20.53, Severity=1)
    REST->>EVT: Insert raw event (State=Ready)
    loop Every 5-10 seconds
        Job->>EVT: Query pending events (State=Ready)
    end
    Job->>Rule: Apply Event Rule matching Source="Prometheus"
    Rule->>CMDB: Lookup CI by IP 10.100.20.53 & Class cmdb_ci_server
    CMDB-->>Rule: Matched CI: ubu-db-01 (sys_id: a891df...)
    Rule->>Rule: Compute message_key = "Prometheus_ubu-db-01_PostgreSQL_DiskFull"
    Rule->>ALR: Query em_alert by message_key where state != Closed
    alt Existing Open Alert Found
        Rule->>ALR: Increment event_count (+1) & update last_event_time
    else No Open Alert Found
        Rule->>ALR: Create New em_alert (Severity=Critical, CI=ubu-db-01, State=Open)
    end
    Job->>EVT: Update event state = Processed
```

---

## Standard ServiceNow Severity Mapping Matrix

External tools send severities in diverse formats. ServiceNow normalizes all events into a standardized 0–5 numeric scale:

| External Severity String | ServiceNow Numeric Value | ServiceNow Severity Label | Operational Impact |
| :--- | :--- | :--- | :--- |
| `CRITICAL` / `FATAL` / `DOWN` | `1` | **Critical** | Complete service outage or data corruption imminent. |
| `MAJOR` / `ERROR` / `ERR` | `2` | **Major** | Severe degradation, failover active, high latency. |
| `MINOR` / `WARN` / `WARNING`| `3` | **Minor** | Non-service-affecting issue or capacity warning threshold. |
| `WARNING` / `INFO` / `NOTICE` | `4` | **Warning** | Informational alert requiring diagnostic awareness. |
| `OK` / `CLEAR` / `RESOLVED` | `0` | **Clear** | Issue recovered; triggers automated alert closure. |

---

## Step-by-Step Implementation Walkthrough

### Step 1: Provision the REST Integration Service Account

1. In ServiceNow, navigate to **User Administration > Users**.
2. Click **New**:
   - **User ID:** `svc_event_api`
   - **First Name:** `Event Management`
   - **Last Name:** `Integration Account`
   - **Password:** `<Secure-Password-String>`
   - **Internal Integration User:** `true`
3. Click **Submit**.
4. Open `svc_event_api` and assign the **`evt_mgmt_integration`** role in the **Roles** related list.

---

### Step 2: Send Initial Outage Event via REST API

Use `curl` or Postman to post an initial Critical event to the standard endpoint:

#### Endpoint URL:
`POST https://<your-instance>.service-now.com/api/global/em/jsonv2`

#### Headers:
- `Content-Type: application/json`
- `Accept: application/json`
- `Authorization: Basic <base64(svc_event_api:password)>`

#### Request Payload:
```json
{
  "records": [
    {
      "source": "Prometheus",
      "node": "10.100.20.53",
      "type": "PostgreSQL_Disk_Full",
      "resource": "/var/lib/postgresql/data",
      "severity": "1",
      "description": "CRITICAL: Disk usage on PostgreSQL mount /var/lib/postgresql/data exceeded 95% threshold (Current: 98.4%)",
      "additional_info": "{\"cluster\":\"prod-east\",\"threshold\":\"95%\",\"current_value\":\"98.4%\",\"mount_point\":\"/var/lib/postgresql/data\"}"
    }
  ]
}
```

#### Execute with cURL:
```bash
curl -X POST \
  "https://dev12345.service-now.com/api/global/em/jsonv2" \
  -H "Content-Type: application/json" \
  -u "svc_event_api:YourLabPassword123!" \
  -d '{
    "records": [
      {
        "source": "Prometheus",
        "node": "10.100.20.53",
        "type": "PostgreSQL_Disk_Full",
        "resource": "/var/lib/postgresql/data",
        "severity": "1",
        "description": "CRITICAL: Disk usage on /var/lib/postgresql/data exceeded 95% threshold"
      }
    ]
  }'
```

Verify the response:
```json
{
  "result": "OK"
}
```

---

### Step 3: Configure the Event Rule

Navigate to **Event Management > Rules > Event Rules** and click **New**.

1. **Rule Info:**
   - **Name:** `Prometheus Infrastructure & DB Normalization`
   - **Order:** `100`
   - **Active:** `true`
2. **Event Filter:**
   - Define condition: `Source is Prometheus`
3. **Event Mapping (Transforming Attributes):**
   - **Metric name:** `${type}`
   - **Source instance:** `${resource}`
4. **Message Key Composition (Critical for Deduplication):**
   - In the **Transform and Compose Alert Output** tab, locate **Message key**.
   - Enter: `${source}_${node}_${type}_${resource}`
   - *Example generated key:* `Prometheus_10.100.20.53_PostgreSQL_Disk_Full_/var/lib/postgresql/data`

> [!IMPORTANT]
> The `message_key` is the unique fingerprint of an alert. Every incoming event with the identical `message_key` will be collapsed into the existing alert instead of creating a new one.

---

### Step 4: Configure CI Binding

In the same Event Rule record, navigate to the **CI Binding** tab:

1. **Binding method:** Select **CI Identification (IRE)** or **Search for CI by IP / Name**.
2. Set **Class:** `cmdb_ci_hardware` (or `cmdb_ci_server`).
3. Set **Search criteria:**
   - Select **Look up by IP Address**: Match incoming `${node}` with `ip_address` on `cmdb_ci_network_adapter` or `cmdb_ci_server`.
4. Click **Update** to save the Event Rule.

---

### Step 5: Test Event Deduplication

To verify that alert noise reduction is functioning, send 10 identical events in rapid succession:

```bash
for i in {1..10}; do
  curl -s -X POST "https://dev12345.service-now.com/api/global/em/jsonv2" \
    -H "Content-Type: application/json" \
    -u "svc_event_api:YourLabPassword123!" \
    -d '{
      "records": [
        {
          "source": "Prometheus",
          "node": "10.100.20.53",
          "type": "PostgreSQL_Disk_Full",
          "resource": "/var/lib/postgresql/data",
          "severity": "1",
          "description": "CRITICAL: Disk usage on /var/lib/postgresql/data exceeded 95% threshold"
        }
      ]
    }' > /dev/null
  echo "Event $i dispatched..."
done
```

#### Verification:
1. Navigate to **Event Management > All Alerts** (`em_alert`).
2. Search for the alert.
3. Open the record and observe:
   - **Severity:** `Critical` (1)
   - **State:** `Open`
   - **Configuration Item:** Bound correctly to `ubu-db-01`
   - **Event Count:** Exactly `11` (1 initial + 10 loop iterations)
   - **Initial Event Time:** Shows timestamp of first post.
   - **Last Event Time:** Shows timestamp of the 10th post.

---

### Step 6: Test Auto-Clearing with Resolution Event

When an engineer cleans up disk space or automated partition expansion triggers, the monitoring tool transmits a Clear event (`severity = 0`).

Send the recovery payload using the **exact same `source`**, **`node`**, **`type`**, and **`resource`**:

```bash
curl -X POST \
  "https://dev12345.service-now.com/api/global/em/jsonv2" \
  -H "Content-Type: application/json" \
  -u "svc_event_api:YourLabPassword123!" \
  -d '{
    "records": [
      {
        "source": "Prometheus",
        "node": "10.100.20.53",
        "type": "PostgreSQL_Disk_Full",
        "resource": "/var/lib/postgresql/data",
        "severity": "0",
        "description": "RESOLVED: Disk usage on /var/lib/postgresql/data recovered to 42.1%"
      }
    ]
  }'
```

#### Verification:
1. Refresh the `em_alert` record in ServiceNow.
2. Observe the state transitions:
   - **Severity:** `Clear` (0)
   - **State:** `Closed`
   - **Closure Reason:** Automatically closed by clear event with matching `message_key`.

---

## Enterprise Troubleshooting Scenarios

### Scenario 1: Events Stuck in "Ready" State in `em_event` Table
- **Symptoms:** Events arrive via REST, but stay with `State = Ready` for minutes. No alerts are created or updated.
- **Diagnosis:** The scheduled job that processes events is paused or overwhelmed by a runaway event storm.
- **Resolution:**
  1. Navigate to **System Scheduler > Scheduled Jobs**.
  2. Locate `Event Management - Process Events`. Verify `State = Ready` and `Next action` is within the next 5-10 seconds.
  3. If stalled, execute via Background Scripts:
     ```javascript
     SncEventProcessor.process();
     ```
  4. For high-volume environments, scale out multi-threaded event processors by increasing the system property `evt_mgmt.process_event_threads` from `4` to `8` or `16`.

### Scenario 2: Unbound Alerts (CI Displays as Blank)
- **Symptoms:** Alerts are generated, but the **Configuration Item** field remains blank, displaying only the raw string in the **Node** field.
- **Diagnosis:** The incoming node string contains an unexpected format (e.g., short name `ubu-db-01` instead of FQDN `ubu-db-01.internal.corp`), or the IP address does not exist in `cmdb_ci_network_adapter`.
- **Resolution:**
  1. Inspect the Event Rule **CI Binding** tab.
  2. Enable **Lookup by Name, FQDN, and IP**.
  3. Configure an **Input Transform Rule** in the Event Rule to strip domain suffixes using regex:
     ```regex
     ^(?<short_name>[^.]+)\.?.*$
     ```
  4. Map `${short_name}` to CI lookup.

---

## Best Practices vs. Common Antipatterns

| Dimension | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Message Key Design** | Construct deterministic keys incorporating `source`, `node`, `resource`, and `metric` (`${source}_${node}_${metric}_${resource}`). | Omitting `message_key` or using random GUIDs, which spawns duplicate alerts for every repeated ping. |
| **API Endpoints** | Always use the optimized multi-record endpoint `/api/global/em/jsonv2` for bulk event batches. | Posting single events one at a time to generic Table API (`/api/now/table/em_event`), causing severe API throttling. |
| **Severity Normalization** | Map raw external severity strings strictly through Event Rules or Mapping Rules before alert creation. | Leaving severities unmapped, resulting in Critical outages defaulting to Warning (4) or Info. |
| **Data Retention** | Ensure automated table rotation and cleanup jobs (`em_event` rotated every 7 days) are active. | Allowing millions of historic processed raw events to accumulate in `em_event`, bloating instance database storage. |

---

## Lab Deliverables & Verification Checklist

- [ ] **REST Payload Log:** Recorded cURL / Postman request and response headers from `/api/global/em/jsonv2`.
- [ ] **Configured Event Rule:** Completed `em_event_rule` record showing filter criteria, `message_key` composition, and CI binding.
- [ ] **Deduplication Verification:** Active `em_alert` record demonstrating `event_count > 10` for an identical outage stream.
- [ ] **Auto-Clear Proof:** Audit log showing alert state transitioned from `Open` to `Closed` upon receipt of severity `0` event.
