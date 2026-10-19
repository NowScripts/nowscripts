# Events vs Alerts vs Incidents: Architectural Tiers & Operational Lifecycle

In IT Operations, the most frequent architectural mistake made by organizations adopting ServiceNow is treating every monitoring notification as an Incident. When an engineer connects an external monitoring tool directly to the ITIL Incident table (`incident`), the platform is instantly overwhelmed. A single database restart generates 4,000 syslog messages, creating 4,000 distinct incidents assigned to tier-1 service desk technicians. The result is **alert fatigue**, missed SLA deadlines, and an inflated Mean Time to Repair (MTTR) as engineers drown in duplicate notifications.

To prevent operational paralysis, ServiceNow ITOM establishes three distinct architectural tiers: **Events**, **Alerts**, and **Incidents**. Understanding the operational, technical, and lifecycle boundaries between these tiers is the cornerstone of scalable AIOps.

```mermaid
flowchart LR
    subgraph TIER1 ["1. Telemetry Tier: Event (em_event)"]
        E1["Raw Signal / Metric Trap"]
        E2["High Velocity (10k - 100k/min)"]
        E3["Audience: Machine Processing Engine"]
        E4["State: Ready -> Processing -> Processed"]
    end

    subgraph TIER2 ["2. Operational Tier: Alert (em_alert)"]
        A1["Actionable Technical Condition"]
        A2["Deduplicated & Thresholded"]
        A3["Bound to CMDB Configuration Item"]
        A4["Audience: NOC Engineers / SREs"]
        A5["State: Open -> Reopen -> Closed"]
    end

    subgraph TIER3 ["3. Service Tier: Incident (incident)"]
        I1["Unplanned Service Disruption"]
        I2["Governed by ITIL SLA & Prioritization"]
        I3["Assigned to Human Support Groups"]
        I4["Audience: Business Owners / Service Desk"]
        I5["State: New -> In Progress -> Resolved -> Closed"]
    end

    TIER1 -->|"Normalization & Deduplication"| TIER2
    TIER2 -->|"Alert Management Rule (Impact / Severity Threshold)"| TIER3

    classDef tier1 fill:#1e293b,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef tier2 fill:#3b0764,stroke:#a855f7,stroke-width:2px,color:#fff;
    classDef tier3 fill:#0f172a,stroke:#10b981,stroke-width:2px,color:#fff;

    class TIER1 tier1;
    class TIER2 tier2;
    class TIER3 tier3;
```

---

## 1. Defining the Three Tiers

### A. The Event (`em_event`)
An **Event** is an atomic, transient status notification, log line, or telemetry payload emitted by an external system or device.
- **Nature:** High-volume, unstructured or semi-structured, machine-generated.
- **Actionability:** Completely non-actionable on its own. An event such as *"Interface GigabitEthernet0/1 up"* or *"Process httpd started"* is merely informational context.
- **Lifespan:** Ephemeral. It exists in the `em_event` table for minutes while being evaluated by the rule engine, after which it enters the `Processed` state and is eventually purged during partition rotation.
- **Storage Target:** Table `em_event`.

### B. The Alert (`em_alert`)
An **Alert** represents a qualified, operational condition that requires technical investigation or automated remediation.
- **Nature:** Qualified, aggregated, and stateful. Alerts are synthesized from one or more events via deduplication keys and threshold rules.
- **Actionability:** Highly actionable by technical operations teams. For example: *"Host esx-node-03.corp.com hypervisor memory consumption exceeding 95% for 15 consecutive minutes"*.
- **Lifespan:** Long-lived. An alert stays `Open` until a corresponding "Clear" event arrives, an engineer closes it, or an automated remediation flow resolves the underlying condition.
- **Storage Target:** Table `em_alert`.

### C. The Incident (`incident`)
An **Incident** is an ITIL-governed record signifying an unplanned interruption to or reduction in the quality of an IT service.
- **Nature:** Human-governed, service-oriented, contractual. An incident reflects the business impact of an infrastructure breakdown.
- **Actionability:** Owned by a designated support group (e.g., Tier 2 Linux Operations, Database Administration) and tracked against formal Service Level Agreements (SLAs) with contractual breach timers.
- **Lifespan:** Follows strict ITIL lifecycle states (`New`, `In Progress`, `On Hold`, `Resolved`, `Closed`).
- **Storage Target:** Table `incident`.

---

## 2. Comprehensive Comparison Matrix

| Architectural Dimension | Event (`em_event`) | Alert (`em_alert`) | Incident (`incident`) |
| :--- | :--- | :--- | :--- |
| **Primary Purpose** | Telemetry ingestion and audit buffer. | Operational health tracking and CI diagnosis. | Business service restoration and SLA management. |
| **Typical Ingestion Volume** | 50,000 to 5,000,000 per day. | 500 to 10,000 per day (95%+ noise reduction). | 50 to 500 per day (filtered for genuine service impact). |
| **Primary Audience** | Automated parsing engines, MID Servers, REST APIs. | Network Operations Center (NOC) operators, SREs. | Service Desk agents, Application owners, Business users. |
| **Lifecycle State Field** | `state` (`Ready`, `Processing`, `Processed`, `Error`, `Ignored`). | `state` (`Open`, `Reopen`, `Closed`). | `state` (`New`, `In Progress`, `On Hold`, `Resolved`, `Closed`). |
| **Severity / Priority Model** | `severity` (0=Clear, 1=Critical, 2=Major, 3=Minor, 4=Warning, 5=OK). | `severity` (same enum) + `priority_score` (calculated composite score 1-1000). | `priority` (calculated matrix: `impact` × `urgency`, 1=Critical to 5=Planning). |
| **CMDB Binding Level** | Raw string in `node` or `resource` (unverified). | Concrete reference to `cmdb_ci` resolved via IRE. | Impacted CI reference (`cmdb_ci`) + Affected Services (`task_ci`). |
| **Data Retention Policy** | Purged automatically after 7 days via table rotation. | Maintained permanently or archived after 90 days. | Maintained permanently for regulatory and auditing compliance. |
| **Creation Trigger** | Inbound push/pull from external monitoring tools. | Event Rule transformation or deduplication match. | Alert Management Rule (`em_alert_rule`) or manual user report. |

---

## 3. The Lifecycle State Progression & Bi-directional Feedback Loop

The relationship between an Event, an Alert, and an Incident is dynamic and bidirectional. As telemetry changes in the data center, the operational alert and ITIL incident must synchronize state without human intervention.

```mermaid
sequenceDiagram
    autonumber
    participant Mon as Third-Party Tool (Dynatrace)
    participant Evt as em_event Table
    participant Alt as em_alert Table
    participant IRE as CMDB / IRE
    participant Inc as incident Table
    participant Ops as Remediation / Engineer

    Note over Mon,Evt: Step 1: Initial Anomaly Detected
    Mon->>Evt: POST /api/global/em/jsonv2 (Severity: 1, Critical)
    Evt->>IRE: Resolve node to cmdb_ci_database
    IRE-->>Evt: Bound CI: ora-prod-01 (sys_id)
    Evt->>Alt: Create em_alert (State: Open, Severity: Critical)
    Alt->>Inc: Alert Management Rule -> Auto-Create Incident (P1)
    Inc-->>Alt: Link incident_id to em_alert.incident

    Note over Mon,Alt: Step 2: Flapping Telemetry (De-duplicated)
    Mon->>Evt: POST /api/global/em/jsonv2 (Severity: 1, Critical)
    Evt->>Alt: Deduplicate on Message Key -> Increment event_count (+1)
    Note over Inc: Incident is NOT duplicated; work notes updated

    Note over Ops,Inc: Step 3: Resolution / Recovery
    Ops->>Inc: Remediate underlying memory leak & Mark Incident "Resolved"
    Inc->>Alt: Business Rule syncs state -> em_alert marked "Closed"

    Note over Mon,Alt: Step 4: Infrastructure Clears
    Mon->>Evt: POST /api/global/em/jsonv2 (Severity: 0, Clear)
    Evt->>Alt: Deduplicate on Message Key -> em_alert severity updated to "Clear"
    Alt->>Alt: Alert State transitions to Closed
```

### Critical State Transitions Explained

1. **Event State Loop:** An incoming event enters `Ready`. The background worker locks the event record, changing its state to `Processing`. After field mapping, threshold evaluation, and alert synthesis, the state changes to `Processed`. If the event fails validation or is suppressed by an exclusion rule, it is marked `Ignored` or `Error`.
2. **Alert State Loop:** When an alert is instantiated, its state is `Open`. If an incoming event carries `severity = 0` (Clear), the alert automatically transitions to `Closed`. If a subsequent critical event with the identical `message_key` arrives within the reopen threshold window (controlled by `evt_mgmt.alert_reopen_interval`), the alert transitions to `Reopen`.
3. **Bi-Directional Incident Synchronization:** When an Alert Management Rule creates an Incident:
   - The Incident's `cmdb_ci` is populated directly from `em_alert.cmdb_ci`.
   - The Alert's `incident` reference field is populated with the sys_id of the generated incident.
   - If an engineer updates the Incident state to `Resolved`, an out-of-the-box Business Rule (`Update Alert on Incident Resolution`) sets `em_alert.state` to `Closed`.
   - Conversely, if the monitoring tool detects that the server recovered and sends a Clear event (`severity = 0`), the alert closes. Depending on the Alert Management Rule configuration, the associated Incident can automatically append a work note or transition to `Resolved`.

---

## 4. Why Bypassing Alerts Destroys MTTR and Causes Alert Fatigue

Connecting monitoring tools directly to the `incident` table creates an operational disaster known as **Alert Storm Cascade**. Consider what happens during a routine 30-second core switch flap in an enterprise data center:

1. **Volume Multiplication:** 200 virtual machines and 450 network interfaces lose connectivity for 15 seconds.
2. **Ticket Flooding:** 650 discrete incidents are created within 30 seconds.
3. **Notification Storm:** PagerDuty, SMS alerts, and email notifications fire for 650 individual tickets, waking dozens of on-call engineers across network, storage, application, and database teams.
4. **SLA Penalties:** Because each incident carries an ITIL SLA response timer (e.g., 15 minutes for P1, 30 minutes for P2), engineers spend their first 45 minutes manually triaging, acknowledging, and resolving duplicate tickets rather than investigating the faulty switch.
5. **False Post-Mortem Metrics:** Reporting metrics reflect 650 distinct major incidents for the month, skewing organizational reliability KPIs and masking true Mean Time to Resolution (MTTR).

### The Event Management Buffer Defense
When Event Management is positioned between monitoring tools and incidents:
- The 650 raw events land in `em_event`.
- Deduplication groups the transient interface traps into existing active alerts.
- **Flapping Detection** suppresses alerts whose state toggles rapidly within a short window (e.g., 5 state changes in 3 minutes).
- **Service Mapping Topology Correlation** recognizes that the 200 VM connectivity alerts are downstream children of the core switch.
- Only **one primary alert** is created on the Core Switch CI.
- Only **one major incident** is created, assigned directly to the Network Infrastructure team with all 200 impacted VMs listed in the *Affected CIs* related list.
- **Noise reduction: 99.8%.**

---

## 5. Real-World Scenario: The E-Commerce Holiday Catastrophe

### The Breakdown
During a global retailer's peak Black Friday shopping event, a memory leak in a Redis cache cluster caused node `redis-prod-04` to reject client socket connections. 

The retailer had configured their legacy APM tool to create an Incident via REST API whenever an HTTP 500 error was logged. Within 12 minutes:
- 18,400 HTTP 500 error logs triggered **18,400 distinct P2 Incidents**.
- The platform database hit thread capacity limits under the massive concurrent write load.
- The service desk manager had to instruct engineers to stop answering phones because ServiceNow web pages were timing out.
- The single engineer who knew how to restart the Redis node was never alerted because their pager notifications were throttled by their telecommunications provider due to spam limits.

### The Remediation Architecture
Following the outage, ITOM architecture was restructured:
1. **Direct Incident Creation Banned:** All APM webhooks were redirected to `POST /api/global/em/jsonv2`.
2. **Threshold Rule Implemented:** An Event Rule was configured on `source = Dynatrace` and `type = HTTP 500`:
   - An alert is only generated if HTTP 500 events exceed **50 errors in a rolling 60-second window**.
3. **Deduplication Key Hardened:** The `message_key` was defined as `${node}_${type}_${resource}`. All 18,400 events collapsed into **one single operational alert**.
4. **Incident Rule Constrained:** An Alert Management Rule was configured to generate an Incident only when an Alert reached `Severity = Critical` AND `Impacted CI.Business Criticality = 1 - Most Critical`.
5. **Automated Subflow Triggered:** Flow Designer was configured to attempt an automated Redis cluster failover and service restart before notifying an engineer.
6. **Outcome:** During the subsequent holiday shopping event, a similar Redis spike generated 24,000 events, 1 operational alert, 0 manual incidents, and an automated recovery completed in 18 seconds.

---

## 6. Best Practices and Antipatterns

| Operational Area | Antipattern | Recommended Practice |
| :--- | :--- | :--- |
| **Ingestion Routing** | Allowing third-party integrations to call `/api/now/table/incident` directly. | Block table API access for monitoring service accounts. Require all telemetry integrations to use `/api/global/em/jsonv2`. |
| **Incident Escalation** | Creating an Incident for every alert regardless of severity or CI environment. | Trigger Incidents only for Critical and Major alerts affecting Production CIs. Route Development and Test alerts to NOC dashboards or collaboration channels without an Incident ticket. |
| **Alert Management** | Leaving operational alerts open indefinitely after the human engineer closes the incident. | Enforce bidirectional state synchronization so that closing the Incident automatically closes the underlying Alert, and clearing the alert closes the incident. |
| **Notification Strategy** | Paging engineers on every incoming raw event or initial warning alert. | Configure notifications at the Alert level with threshold delays (e.g., page only if the alert remains unacknowledged in Critical state for > 5 minutes). |
| **Clear Event Handling** | Treating "OK" or "Clear" events as new alerts. | Ensure monitoring tools pass standard clear payloads (`severity = 0`) with the exact matching `message_key` so ServiceNow can close the active alert automatically. |

---

## 7. Summary & Architectural Takeaway

The division between **Events**, **Alerts**, and **Incidents** is not an arbitrary semantic difference—it is the foundational boundary that protects enterprise engineers from operational paralysis. 

Events provide the raw audit telemetry; Alerts provide deduplicated, CMDB-correlated operational state; and Incidents provide the governance, ownership, and SLA tracking required to maintain business service integrity.
