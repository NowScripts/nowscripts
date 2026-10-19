# Service Health Fundamentals

## Executive Overview & Architectural Purpose

In traditional IT operations, monitoring was dominated by isolated component-level checks: pinging a server, polling SNMP traps on a core switch, or alerting when host CPU utilization exceeded 90%. While these localized indicators provide valuable telemetry to system administrators, they fail to answer the singular question that executive leadership and line-of-business stakeholders care about: **Is our business service operational, degraded, or down?**

A 95% CPU spike on a batch processing worker node during scheduled off-peak hours has negligible impact on customer checkout capability. Conversely, a seemingly minor DNS lookup failure on an internal API gateway can instantaneously paralyze an enterprise payment portal, even though all downstream database and application servers report green CPU and memory metrics.

**Service Health** within ServiceNow IT Operations Management (ITOM) bridges the chasm between raw infrastructure telemetry and business outcomes. By ingesting atomic events, correlating them into actionable alerts, binding them to Configuration Items (CIs), and propagating their operational state through service topologies, the ServiceNow Impact Engine calculates real-time, aggregate service health scores.

```
+-------------------------------------------------------------------------+
|                          The Jet Engine Analogy                         |
|                                                                         |
|  An aircraft engine consists of thousands of individual parts: sensors,  |
|  fuel pumps, turbine blades, and electronic control units (ECUs).       |
|                                                                         |
|  - Component Check: A redundant oil temperature sensor on engine #2     |
|    reports an anomalous reading.                                        |
|  - Component View (Legacy): "CRITICAL ALARM - Engine #2 is failing!"    |
|  - Service Health View (ServiceNow ITOM): Engine #2 has triple-modular  |
|    sensor redundancy; auxiliary sensors confirm normal operating temp.   |
|    The primary propulsion service remains 100% HEALTHY. A maintenance    |
|    task is created for ground inspection without delaying the flight.    |
+-------------------------------------------------------------------------+
```

---

## The Mechanics of Service Health & Blast Radius

The ServiceNow Impact Engine computes service health by executing a bottom-up graph traversal across the Configuration Management Database (CMDB) dependency model.

```mermaid
flowchart TD
    subgraph Business_Layer ["Business Outcomes"]
        BSO["Business Service Offering: Global E-Commerce Checkout\nHealth: Critical (Down)"]
    end

    subgraph App_Service_Layer ["Application Service (CSDM)"]
        AS["sa_discovered_service: Web Storefront Production\nCalculated Severity: Critical"]
    end

    subgraph Microservice_Layer ["Logical Application Tier"]
        LB["Load Balancer: AWS ALB\nStatus: Warning (Degraded Pool)"]
        API["Node.js Payment Microservice\nStatus: Critical (Down)"]
    end

    subgraph Infra_Layer ["Underlying Infrastructure CIs"]
        VM1["App Host VM-01\nAlert: Memory Normal"]
        VM2["App Host VM-02\nAlert: Process Crash"]
        DB["PostgreSQL Master DB\nAlert: Disk Full 99% (Sev 1 - Critical)"]
        SAN["SAN Volume: LUN_DB_DATA\nAlert: IOPS Latency Spike"]
    end

    BSO --> AS
    AS --> LB
    AS --> API
    LB --> VM1
    LB --> VM2
    API --> DB
    DB --> SAN

    style BSO fill:#ff4d4f,stroke:#333,stroke-width:2px,color:#fff
    style AS fill:#ff4d4f,stroke:#333,stroke-width:2px,color:#fff
    style API fill:#ff4d4f,stroke:#333,stroke-width:2px,color:#fff
    style DB fill:#ff4d4f,stroke:#333,stroke-width:2px,color:#fff
    style LB fill:#faad14,stroke:#333,stroke-width:2px,color:#000
    style VM1 fill:#52c41a,stroke:#333,stroke-width:2px,color:#fff
    style VM2 fill:#faad14,stroke:#333,stroke-width:2px,color:#000
    style SAN fill:#faad14,stroke:#333,stroke-width:2px,color:#000
```

### Blast Radius Calculation
The **blast radius** represents the full geometric footprint of business disruption caused by the failure of a specific leaf CI. When `PostgreSQL Master DB` suffers a critical disk outage:
1. The database CI transitions to **Severity 1 (Critical)** in `em_alert`.
2. The Impact Engine examines all inbound relationships (`cmdb_rel_ci`) where `PostgreSQL Master DB` is the target (child) of a dependency.
3. It identifies that `Payment Microservice` has a non-redundant dependency (`Depends on::Used by`) on the database.
4. The calculation traverses upward to `sa_discovered_service` (`Web Storefront Production`).
5. Because payment processing is a non-redundant critical path, the entire application service transitions to **Critical (Red)**.
6. The parent `Business Service Offering` and `Business Application` inherit the calculated health state, exposing the enterprise blast radius to incident commanders and executive dashboards.

### Dependency Weightings & Impact Rules
Not all infrastructure failures carry equal weight. ServiceNow calculates impact using configurable rules:
- **100% Critical Dependency (Single Point of Failure):** If a non-clustered child CI fails, the parent immediately inherits 100% of the child's severity.
- **Redundant Cluster (Load-Balanced / Quorum):** When multiple nodes provide identical functionality behind a load balancer or cluster manager, child node alerts produce **Degradation (Warning/Minor)** on the parent until a predefined quorum threshold (e.g., 51% of nodes down) is breached.
- **Weight Factor & Percentage:** CIs can be assigned mathematical weights (1-100) determining their proportional contribution to parent health.

---

## Core ServiceNow Architecture Tables

Understanding the underlying database tables is critical for configuring, scripting, and troubleshooting Service Health calculations.

| Table Name | Display Label | Architectural Role in Service Health |
| :--- | :--- | :--- |
| `sa_discovered_service` | Discovered Service | Represents the operational Application Service in Service Mapping. Stores the current aggregate operational status, calculated severity, and mapping metadata. |
| `cmdb_ci_service` | Business Service | Base table for all services in the CMDB hierarchy (Business Services, Technical Services, Application Services). |
| `cmdb_rel_ci` | CI Relationship | Stores the parent-child topology graph. Fields `parent`, `child`, and `type` define the traversal pathways for the Impact Engine. |
| `em_alert` | Alert | Contains deduplicated, normalized operational alerts. Key fields: `severity` (1-Critical to 5-Info), `ci` (bound CI), `state` (Open, Reopen, Closed), and `impact` calculation flags. |
| `em_impact_rule` | Impact Rule | Defines rules for how alerts propagate across specific CI classes and relationship types (e.g., cluster quorum rules vs direct dependency rules). |
| `em_impact_m2m_service` | Alert to Service Impact | Many-to-many junction table mapping an active alert to every affected Application Service, caching calculated impact to accelerate dashboard rendering. |
| `task_ci` | Task CIs | Associates generated remediation tasks, incidents, and changes directly to all impacted CIs within the service graph. |

---

## Technical Execution Flow: Telemetry to Service Health

The transformation of raw infrastructure monitoring telemetry into an executive service health metric follows a deterministic 5-stage pipeline:

```mermaid
sequenceDiagram
    autonumber
    participant Mon as Monitoring Tool (Datadog/Dynatrace/SCOM)
    participant MID as ServiceNow MID Server
    participant Evt as em_event (Event Buffer)
    participant Alrt as em_alert (Active Alerts)
    participant Eng as ITOM Impact Engine
    participant Svc as sa_discovered_service
    participant Inc as incident (Major Incident)

    Mon->>MID: Send JSON Payload via REST / Webhook
    MID->>Evt: Insert raw record into Event Queue
    Evt->>Alrt: Event Rules process & IRE binds to target CI (cmdb_ci)
    Alrt->>Eng: Trigger Impact Calculation Job
    Eng->>Eng: Traverse cmdb_rel_ci graph upwards
    Eng->>Svc: Update Calculated Severity (Green -> Red)
    Eng->>Inc: Auto-create or escalate P1/P2 Incident via Task CI
```

### Stage 1: Ingestion & Buffering (`em_event`)
Raw JSON/XML telemetry lands in the `em_event` table via MID Server REST endpoints, SNMP trap listeners, or direct push connectors. The event queue isolates the instance from sudden monitoring storms.

### Stage 2: Event Rule Processing & CI Binding
Event rules parse the incoming payload, extract metric details, map severity codes to ServiceNow standards, and invoke the **Identification and Reconciliation Engine (IRE)** to bind the alert to the exact CI in `cmdb_ci` based on MAC addresses, IP addresses, serial numbers, or FQDNs.

### Stage 3: Alert Creation & Deduplication (`em_alert`)
If an active alert already exists for the identical CI and message key, the existing record is updated (incrementing event count) rather than spawning duplicate records.

### Stage 4: Impact Calculation Engine Execution
Upon alert state or severity change, the system schedules the background job `Calculate Impact for Alerts`. The engine identifies all parent services linked to the bound CI via `cmdb_rel_ci` and traverses upward through the graph, evaluating `em_impact_rule` definitions.

### Stage 5: Service Status Update & Incident Automation
The `sa_discovered_service` record is updated with the highest calculated severity. If the resulting health status breaches configured escalation thresholds, Incident Alert Rules create a Major Incident candidate in `incident` and associate the service graph in `task_ci`.

---

## Step-by-Step Configuration Walkthrough in ServiceNow

### Configuring Global Impact Calculation Properties

1. Navigate to **All > Event Management > Administration > Properties**.
2. Locate and configure the following core properties:
   - `evt_mgmt.impact_calc_active`: Set to `true` to ensure the background impact calculation daemon is active.
   - `evt_mgmt.alert_impact_calculation_batch_size`: Set to `500` (default in high-volume enterprise environments) to optimize database batch queries.
   - `sa.impact.allow_manual_override`: Set to `false` in production to prevent operators from manually forcing green statuses on services with active critical alerts.
3. Click **Save**.

### Inspecting the Service Impact Tree

To verify how an alert propagates through a mapped service:
1. Navigate to **All > Service Operations Workspace** (or **Event Management > Service Health**).
2. Select the target Application Service (e.g., `SAP ERP Production`).
3. Click **View Map** to open the interactive Service Topology Map.
4. Locate the **Impact Tree** tab on the right sidebar.
5. In the impact tree, select any leaf CI. The panel displays:
   - **Self Health:** Local severity of the CI based on bound alerts.
   - **Impact on Parent:** The exact severity propagated upward.
   - **Active Impact Rule:** The specific rule (e.g., `Default Quorum 50%` or `100% Critical`) dictating propagation.

```javascript
// Background Script: Verify Impacted Services for a given Alert
var alertSysId = '4a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d'; // Replace with active em_alert sys_id
var alertGr = new GlideRecord('em_alert');

if (alertGr.get(alertSysId)) {
    var impactGr = new GlideRecord('em_impact_m2m_service');
    impactGr.addQuery('alert', alertGr.getUniqueValue());
    impactGr.query();

    gs.info('--- Impact Analysis for Alert: ' + alertGr.getValue('number') + ' (Severity: ' + alertGr.getDisplayValue('severity') + ') ---');
    while (impactGr.next()) {
        var serviceGr = impactGr.business_service.getRefRecord();
        gs.info('Impacted Service: ' + serviceGr.getValue('name') + ' | Calculated Severity: ' + serviceGr.getDisplayValue('severity'));
    }
}
```

---

## Real-World Enterprise Troubleshooting Scenario

### Problem Statement
An enterprise retail client experienced a major crisis: A nightly scheduled backup job caused an I/O spike on a secondary read-only database replica node. The monitoring tool generated a Severity 1 Critical alert. Within 30 seconds, the executive dashboard flagged the flagship **Global Customer Checkout** service as **CRITICAL (RED)**, automatically paging the Vice President of E-Commerce and assembling a 40-person Major Incident Bridge. In reality, customer checkout was functioning flawlessly at 100% capacity because the primary database and four other read replicas were healthy.

### Diagnostic Matrix

| Inspection Point | Diagnostic Finding | Architectural Root Cause |
| :--- | :--- | :--- |
| **CI Binding (`em_alert`)** | Alert successfully bound to `db-replica-04.prod.corp` | Correct CI binding; no issue with IRE. |
| **CMDB Relationship (`cmdb_rel_ci`)** | `db-replica-04` was linked directly to `Web Storefront Production` using `Depends on::Used by`. | Modeling error: The replica was modeled as a direct Single Point of Failure (SPOF) rather than a member of a clustered read pool. |
| **Impact Rule (`em_impact_rule`)** | Default 100% direct propagation rule was applied. | Lack of cluster-aware impact rules. The Impact Engine treated the read replica identically to the primary write master. |

### Resolution Procedure

1. **Reclassify the CMDB Relationship:**
   - Navigate to the Application Service map for `Web Storefront Production`.
   - Remove the direct `Depends on::Used by` relationship between the application tier and `db-replica-04`.
   - Create a Cluster CI (`cmdb_ci_db_cluster`) representing the Read Replica Pool.
   - Link all 5 read replicas to the Cluster CI with `Members of::Contains`.
   - Link the Application Service to the Cluster CI with `Depends on::Used by`.

2. **Configure Cluster Impact Threshold Rule:**
   - Navigate to **Event Management > Rules > Impact Rules**.
   - Create a new rule for CI Class: `cmdb_ci_db_cluster`.
   - Set **Calculation Type** to `Percentage`.
   - Configure Threshold:
     - If `< 40%` of cluster members fail -> Propagate **Minor (Warning)**.
     - If `>= 40% and < 80%` fail -> Propagate **Major (Degraded)**.
     - If `>= 80%` fail -> Propagate **Critical (Down)**.
3. **Re-evaluate Impact:**
   - Run the scheduled job `Event Management - Calculate Impact`.
   - The Application Service immediately transitions from **Critical (Red)** to **Warning (Yellow)**, reflecting degraded redundancy without triggering a false P1 Major Incident outage.

---

## Best Practices & Antipatterns

### Best Architectural Practices
- **Strict CSDM Alignment:** Align all mapped services with the Common Service Data Model (CSDM 4.0). Map Technical Service Offerings to hosting infrastructure and Business Service Offerings to consumer outcomes.
- **Tune Event Rule Thresholds:** Prevent transient spikes from creating premature Critical alerts. Use threshold rules (e.g., CPU > 95% for 3 consecutive 5-minute polling cycles) before promoting an event to an alert.
- **Implement Alert Flapping Protection:** Enable `evt_mgmt.flapping_interval` and `evt_mgmt.flapping_threshold` to prevent oscillating alerts from repeatedly flipping service health colors and spamming notification channels.
- **Automate Maintenance Window Suppression:** Automatically link approved Change Requests to target CIs so alerts during maintenance windows do not degrade business service health.

### High-Risk Antipatterns to Avoid
- **Treating Every Dependency as a SPOF:** Defaulting all relationships to `Depends on::Used by` without modeling clusters, load balancers, or active-passive pairs results in alert fatigue and false P1 bridges.
- **Binding Alerts Directly to Service Containers:** Binding alerts to `sa_discovered_service` or `cmdb_ci_service` directly rather than the specific failing component destroys root cause analysis (RCA) and hides the true failing CI.
- **Ignoring Orphaned CIs in Service Maps:** Allowing decommissioned servers to remain active in service maps causes permanent "phantom" degradation if those CIs have lingering unclosed alerts.
