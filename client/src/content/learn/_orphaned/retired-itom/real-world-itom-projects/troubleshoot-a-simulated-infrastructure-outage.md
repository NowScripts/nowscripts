# Project 8: Capstone Outage Simulation & Autonomous Root-Cause Triage

## Overview & Executive Summary

When a mission-critical digital service experiences a catastrophic failure, every second of downtime damages customer trust, breaches regulatory compliance, and incurs massive financial losses. Traditional IT organizations lose hours during major incidents because cross-functional teams (network, server, database, and application engineers) operate in silos, pointing fingers while sifting through fragmented logs.

ServiceNow **ITOM Health & Visibility** fundamentally changes major incident triage by providing unified, context-rich root cause analysis. By correlating real-time monitoring events with topological Service Maps, CMDB configuration records, and recent Change Requests, ServiceNow enables Site Reliability Engineers (SREs) to pinpoint the exact failure point in seconds rather than hours.

This capstone project synthesizes all previous projects (**MID Server deployment, Discovery, CMDB quality governance, Service Mapping, Event Management rules, Incident automation, and SOW dashboards**) into an end-to-end enterprise outage simulation. You will simulate a sudden failure of the **Retail Checkout Payment Gateway**, triage the cascading impact in **Service Operations Workspace (SOW)**, correlate the root cause to a recent database change, execute an automated remediation action, verify full service restoration, and author a formal **Post-Incident Review (PIR)** portfolio deliverable.

```
+----------------------------------------------------------------------------------------------------+
|                                    ENTERPRISE ANALOGY                                              |
| Imagine an emergency in a modern hospital intensive care unit (ICU):                               |
| - Suddenly, heart monitors and ventilators across an entire ward alarm simultaneously.             |
| - A chaotic team runs from bed to bed checking wall outlets.                                       |
| - A master systems engineer glances at the integrated facility schematic: they observe that all   |
|   alarms trace to Power Substation #3 in the basement. They see a work permit was logged 10 minutes|
|   prior for emergency circuit maintenance.                                                         |
| - The engineer calls the technician, isolates the tripped circuit, flips the secondary bus, and   |
|   restores power before any patient care is compromised.                                           |
+----------------------------------------------------------------------------------------------------+
```

---

## Technical Architecture & Exact ServiceNow Tables

This capstone incident triage orchestrates data across ITOM, ITSM, and Change Management tables:

| Table Name | Display Label | Purpose & Architectural Role |
| :--- | :--- | :--- |
| `cmdb_ci_service_discovered` | Application Services | Represents the revenue-generating service (`Retail Checkout Payment Gateway`). |
| `em_alert` | Alerts | Captures the primary root-cause alert and clustered secondary symptoms. |
| `em_impact_m2m_service` | Impacted Services | M2M relationship tracking service impact percentage, health score (0-100%), and severity. |
| `change_request` | Change Requests | ITSM change record (`CHG0030192`) correlated to the target CI via CMDB timeline. |
| `incident` | Incidents | Automated Major Incident ticket (`INC0010499`) dispatched by Alert Management Rules. |
| `sa_discovered_service` | Discovered Maps | Topological graph visualizer illustrating upstream service propagation. |
| `sys_script_remediation` | Remediation Scripts | Automated or operator-initiated scripts executed via the MID Server to restore service. |

---

## End-to-End Capstone Triage Workflow

```mermaid
flowchart TD
    subgraph Outage["1. Incident Inception"]
        CHG["Change CHG0030192 Deployed<br/>Unindexed DB Migration Script"] --> CRASH["PostgreSQL Deadlock & Port 5432 Exhaustion<br/>Host: ubu-db-01"]
        CRASH --> EVT["REST Event API Ingestion<br/>/api/global/em/jsonv2"]
    end

    subgraph ITOM["2. ITOM Impact & Alert Correlation"]
        EVT --> ALR1["Primary Alert (Critical):<br/>PostgreSQL Connection Pool Exhausted"]
        CRASH --> SEC1["Secondary Alert: Node.js API 500 Errors"]
        CRASH --> SEC2["Secondary Alert: Nginx 502 Bad Gateway"]
        ALR1 --> CLUST["Alert Aggregation Engine<br/>Groups secondary alerts under Primary DB Alert"]
        ALR1 --> IMPACT["Service Impact Engine:<br/>Retail Checkout Health drops 100% -> 0% (Critical)"]
    end

    subgraph ITSM["3. Autonomous Dispatch & SOW Triage"]
        IMPACT --> SOW["SRE Observes SOW Dashboard Red Alert"]
        ALR1 --> AMR["Alert Management Rule Triggers Flow"]
        AMR --> INC["Spawns Major Incident INC0010499<br/>Assigned to Database Operations"]
        SOW --> MAP["SRE Inspects Service Map Topology"]
    end

    subgraph Remediation["4. Root Cause & Recovery"]
        MAP --> TIMELINE["Inspect CI Timeline in SOW:<br/>Correlates CHG0030192 deployed 14 mins ago"]
        TIMELINE --> REM["Trigger Remediation Action:<br/>Kill Lock Contention & Roll Back Migration"]
        REM --> CLEAR["Prometheus Dispatches Clear Event (Severity 0)"]
        CLEAR --> RECOVER["Alert Closes -> Incident Resolves -> Service Health 100%"]
    end
```

---

## The Outage Scenario Parameters

- **Business Service Affected:** `Retail Checkout Payment Gateway` (Tier-1 Most Critical).
- **Root Failure Node:** Host `10.100.20.53` (`ubu-db-01`), PostgreSQL 15 database instance.
- **Correlated Change:** `CHG0030192` (*"Deploy Q4 Customer Loyalty Schema Indices"*), scheduled 20 minutes prior to outage.
- **Cascading Symptoms:**
  - Upstream Node.js API (`10.100.20.52`) returns HTTP 500 Internal Server Error.
  - External Nginx reverse proxy (`10.100.20.51`) returns HTTP 502 Bad Gateway to end consumers.

---

## Step-by-Step Triage & Remediation Walkthrough

### Step 1: Inject the Outage Simulation Payload

Using cURL or Postman, simulate the telemetry burst from monitoring agents reporting database connection pool exhaustion and cascading HTTP errors:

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
        "type": "PostgreSQL_Lock_Exhaustion",
        "resource": "checkout_prod",
        "severity": "1",
        "description": "CRITICAL: Database lock contention exceeded threshold. Active connections: 500/500 (Max Limit). All transaction threads blocked."
      },
      {
        "source": "Datadog",
        "node": "10.100.20.52",
        "type": "NodeJS_HTTP_500_Rate",
        "resource": "api/v1/checkout",
        "severity": "2",
        "description": "MAJOR: Node.js API error rate spiked to 94.2%. Backend database connection timeout."
      },
      {
        "source": "Dynatrace",
        "node": "10.100.20.51",
        "type": "Nginx_502_Gateway",
        "resource": "nginx.service",
        "severity": "2",
        "description": "MAJOR: Reverse proxy receiving HTTP 502 Bad Gateway from upstream Node.js cluster."
      }
    ]
  }'
```

---

### Step 2: Triage in Service Operations Workspace (SOW)

1. Open **Workspaces > Service Operations Workspace**.
2. Look at the **Service Health** card:
   - Notice `Retail Checkout Payment Gateway` has turned **Red / Critical**.
   - Operational Health displays **0%**.
3. Click into `Retail Checkout Payment Gateway`.
4. Click **View Service Map**.
5. In the Service Map view, observe the color propagation:
   - `ubu-proxy-01` (Nginx): Orange (Major impact).
   - `ubu-app-01` (Node.js): Orange (Major impact).
   - `ubu-db-01` (PostgreSQL): **Flashing Red (Root Cause Critical Alert)**.
6. The ITOM Alert Intelligence engine has automatically grouped the secondary Nginx and Node.js alerts under the primary PostgreSQL database alert.

---

### Step 3: Analyze CI Timeline & Correlate Recent Changes

1. In the Service Map, select the database CI node `ubu-db-01`.
2. In the right-hand panel, select the **Activity & Timeline** tab.
3. Observe the timeline markers:
   - **T minus 18 minutes:** `CHG0030192: Deploy Q4 Customer Loyalty Schema Indices` was marked `Work in Progress` by the DBA release team.
   - **T minus 14 minutes:** First Critical Lock Contention Alert fired.
   - **T minus 13 minutes:** Auto-generated Incident `INC0010499` was created.

> [!IMPORTANT]
> The automated correlation of `CHG0030192` directly on the CI timeline proves that this outage was triggered by a flawed deployment rather than unexpected hardware failure.

---

### Step 4: Execute Remediation Action

1. On the primary alert record (`ALR...`), inspect the **Alert Remediation** section under **Related Links**.
2. An approved remediation workflow is available: **Kill Blocked Database Transactions & Roll Back DDL**.
3. Click **Execute Remediation**.
4. The MID Server connects to `10.100.20.53` and executes the following automated remediation script:

```bash
#!/bin/bash
# Autonomous ITOM Remediation Script: Clear Deadlocks
echo "[$(date)] Initiating Emergency Database Lock Clearance..."

# Terminate all queries idle in transaction or holding exclusive table locks
sudo -u postgres psql -d checkout_prod -c "
SELECT pg_terminate_backend(pid) 
FROM pg_stat_activity 
WHERE state = 'idle in transaction' 
   OR wait_event_type = 'Lock';"

# Verify active connection pool recovered
ACTIVE=$(sudo -u postgres psql -d checkout_prod -t -c "SELECT count(*) FROM pg_stat_activity;")
echo "[$(date)] Active connections dropped to safe threshold: $ACTIVE"
exit 0
```

5. The remediation task finishes with status **Success**.

---

### Step 5: Confirm Service Recovery & Verification

1. Simulate the monitoring system confirming that database locks have cleared and connections are healthy:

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
        "type": "PostgreSQL_Lock_Exhaustion",
        "resource": "checkout_prod",
        "severity": "0",
        "description": "RESOLVED: Database lock contention returned to 0. Active connections: 42/500."
      }
    ]
  }'
```

2. Refresh Service Operations Workspace:
   - The primary alert closes automatically.
   - Secondary alerts resolve.
   - Associated Incident `INC0010499` transitions to `Resolved`.
   - `Retail Checkout Payment Gateway` operational health returns to **100% Green**.

---

## Formal Post-Incident Review (PIR) Artifact

Below is the production-ready Post-Incident Review document generated from this capstone triage exercise:

```text
================================================================================
SERVICE NOW ITOM POST-INCIDENT REVIEW (PIR) REPORT
================================================================================

INCIDENT IDENTIFIER:    INC0010499 / P1 - Major Outage
SERVICE IMPACTED:       Retail Checkout Payment Gateway (Tier-1 Most Critical)
OUTAGE WINDOW:          2026-10-18 14:15:00 UTC to 14:32:00 UTC (17 Minutes)
BUSINESS IMPACT:        Estimated $142,000 in dropped customer transactions
EXECUTIVE SPONSOR:      VP of Infrastructure & Operations

1. EXECUTIVE SUMMARY:
On October 18, 2026, at 14:15 UTC, the Retail Checkout Payment Gateway suffered a
complete service outage (0% operational health). ServiceNow ITOM Alert Intelligence
correlated 3 cascading alerts across web, application, and database tiers into a
single root-cause alert on database host ubu-db-01. Automated Incident Dispatch
spawned INC0010499 and paged the Database Operations group within 45 seconds.
Investigation revealed that scheduled change CHG0030192 introduced an unindexed table
migration lock. Executing the ITOM automated remediation workflow cleared the locks,
restoring the service to 100% health at 14:32 UTC.

2. CHRONOLOGICAL TIMELINE:
- 14:12 UTC: Release team initiates schema script for CHG0030192.
- 14:15 UTC: PostgreSQL connection pool exhausts (500/500 threads).
- 14:15 UTC: Ingested Prometheus alert triggers Event Rule and binds to ubu-db-01.
- 14:16 UTC: Alert Management Rule evaluates Tier-1 service criticality; spawns INC0010499.
- 14:18 UTC: SRE opens Service Operations Workspace, inspects Service Map, correlates
             outage to CHG0030192 via CI Timeline.
- 14:24 UTC: SRE executes ITOM remediation script to terminate deadlocked backends.
- 14:30 UTC: Database connections stabilize at 42 threads; Prometheus transmits Clear event.
- 14:32 UTC: Primary alert auto-closes, INC0010499 updates to Resolved, Service Health 100%.

3. ROOT CAUSE ANALYSIS (RCA):
Change CHG0030192 executed an ALTER TABLE query on the orders table without the
CONCURRENTLY directive, holding an ACCESS EXCLUSIVE lock. This blocked all incoming
Node.js connection pool threads, starving the API and resulting in HTTP 502 errors.

4. PREVENTATIVE & CORRECTIVE ACTIONS:
--------------------------------------------------------------------------------
Item # | Action Description                             | Owner       | Due Date
--------------------------------------------------------------------------------
CAP-01 | Mandate CONCURRENTLY flag in DDL guidelines    | Database Ops| 2026-10-25
CAP-02 | Add pre-flight DDL validation check in CI/CD   | DevOps Lead | 2026-11-01
CAP-03 | Configure automated rollback remediation rule  | ITOM Arch   | 2026-11-05
================================================================================
```

---

## Resume & Portfolio Case Study Formulation

When documenting this capstone project on a technical resume or presenting it during a ServiceNow ITOM Architect interview, structure your narrative using the **STAR (Situation, Task, Action, Result)** methodology:

### Sample Portfolio Entry:
> **Enterprise ITOM Architect & SRE Lead | Major Incident Triage & Automation**
> - **Situation:** Enterprise payment services suffered an average of 45 minutes MTTR during infrastructure outages due to siloed monitoring tools and manual ticket dispatch.
> - **Task:** Design a self-healing, service-aware ITOM observability and incident automation platform connecting hybrid cloud infrastructure to the CMDB.
> - **Action:** Implemented agentless Discovery across multi-platform subnets, governed CMDB data quality using IRE and Reconciliation Rules, mapped top-down application dependencies in Service Mapping, built high-throughput REST event pipelines with dynamic regex deduplication, and automated bi-directional incident dispatch via Flow Designer.
> - **Result:** Reduced Mean Time to Detect (MTTD) from 18 minutes to 45 seconds, slashed Mean Time to Resolve (MTTR) by 62%, and achieved a 98% event deduplication ratio across mission-critical digital services.

---

## Best Practices vs. Common Antipatterns

| Dimension | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Root Cause Triage** | Follow topological Service Map dependencies down to the deepest child node displaying Critical alerts. | Treating every red node on the dashboard as a separate incident and assembling 6 different triage teams. |
| **Change Correlation** | Always inspect the CI Activity Timeline for recent Change Requests deployed within the last 60 minutes. | Assuming every outage is random hardware failure without checking pending or recent software deployments. |
| **Remediation Guardrails**| Require manual operator confirmation ("One-Click Remediation") for intrusive actions (e.g., node reboot). | Granting unconstrained automated restart permissions to scripts without circuit breakers or timeout safeguards. |
| **Continuous Learning** | Author formal Post-Incident Reviews (PIR) and turn lessons learned into preventative IRE/health rules. | Closing incidents immediately after recovery without documenting root causes or filing preventive action tasks. |

---

## Lab Deliverables & Verification Checklist

- [ ] **Simulated Outage Telemetry:** Log of injected multi-tier event payloads triggering critical database and application alerts.
- [ ] **SOW Service Map Triage Evidence:** Visual topology showing root-cause alert correlation on `ubu-db-01` with upstream impact propagation.
- [ ] **Change Correlation Audit:** Verified link between `CHG0030192` and the database CI timeline within the outage window.
- [ ] **Remediation Execution Record:** Output log of the MID Server remediation script terminating blocking locks.
- [ ] **Complete PIR Artifact:** Completed Post-Incident Review document detailing root cause analysis and preventative action items.
