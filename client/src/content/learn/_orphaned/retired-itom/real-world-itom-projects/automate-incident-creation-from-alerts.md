# Project 6: Automated Incident Creation & Bi-Directional Alert Synchronization

## Overview & Executive Summary

In traditional IT operations, a critical infrastructure outage triggers an alert on a monitoring dashboard, after which an operator must manually notice the alarm, interpret the server hostname, look up the owning application team in a wiki or spreadsheet, and manually create an Incident ticket. This manual swivel-chair workflow introduces an average delay of 15 to 45 minutes before triage begins—an intolerable latency for tier-1, mission-critical digital services.

ServiceNow **ITOM Health** closes this gap by pairing **Alert Management Rules** with **Flow Designer**. When an actionable, high-severity alert binds to a configuration item supporting a business-critical service, ServiceNow autonomously generates an Incident ticket, populates technical diagnostic context, assigns the ticket directly to the CI's designated support group, and establishes a bi-directional synchronization loop: when the monitoring alert auto-clears, the incident automatically transitions to Resolved.

In this project, you will build a production-grade automated incident dispatch workflow. You will construct an Alert Management Rule targeted at Tier-1 business services, design a Flow Designer subflow that dynamically derives assignment groups from CMDB support attributes, implement bi-directional state synchronization, and execute an end-to-end simulation using synthetic database failure and recovery events.

```
+----------------------------------------------------------------------------------------------------+
|                                    ENTERPRISE ANALOGY                                              |
| Alert-to-Incident automation works like an automated 911 commercial building alarm system:         |
| 1. High-Hazard Alarm (Critical Alert): A fire alarm trips in a hospital operating wing             |
|    (Tier-1 Critical Business Service).                                                             |
| 2. Automated Dispatch (Alert Management Rule): The system does not wait for a nurse to dial 911.  |
|    It instantaneously generates a priority-1 dispatch order (Incident Record).                     |
| 3. Contextual Routing (Flow Designer): The dispatch order automatically routes to the specialized  |
|    hospital hazmat team (Support Group) with building blueprints and valve shutoff codes attached  |
|    (CI Relationships & Work Notes).                                                                |
| 4. Bi-Directional Clearance: When physical sensors confirm smoke is cleared (Auto-Clear Event),   |
|    the dispatch ticket automatically stands down to Resolved status.                               |
+----------------------------------------------------------------------------------------------------+
```

---

## Technical Architecture & Exact ServiceNow Tables

The Alert-to-Incident workflow coordinates across both ITOM and ITSM data models:

| Table Name | Display Label | Purpose & Architectural Role |
| :--- | :--- | :--- |
| `em_alert_rule` | Alert Management Rules | Evaluates alert criteria (severity, business criticality, flap state) to trigger actions. |
| `em_alert_action_rule` | Alert Action Rules | Binds an Alert Management Rule to a Flow Designer Subflow or Remediation Workflow. |
| `em_alert` | Alerts | Source alert record containing fields `incident`, `severity`, `state`, and `cmdb_ci`. |
| `incident` | Incidents | Core ITSM record tracking incident triage, priority, SLA countdowns, and resolution. |
| `sys_hub_flow` / `subflow` | Flow Designer Flows | Low-code orchestration engine processing payload inputs and executing data transformations. |
| `cmdb_ci_service_discovered` | Application Services | Provides business criticality context (`1 - Most Critical`) to the alert impact engine. |
| `em_alert_history` | Alert History | Immutable audit trail documenting rule triggers, flow execution IDs, and status shifts. |

---

## Bi-Directional Alert-Incident Synchronization Architecture

```mermaid
sequenceDiagram
    autonumber
    participant Mon as Monitoring / Event REST
    participant ALR as em_alert (Critical)
    participant AMR as Alert Management Rule
    participant Flow as Flow Designer Subflow
    participant INC as incident (P1 / P2)
    participant Eng as Tier-2 On-Call Engineer

    Mon->>ALR: Ingest Critical Event on PostgreSQL DB
    ALR->>AMR: Evaluate Rules (Severity=1 & Business Criticality=Tier-1)
    AMR->>Flow: Trigger Subflow "Create Incident from ITOM Alert"
    Flow->>Flow: Query CI Support Group & Impacted Service
    Flow->>INC: Insert Incident (Priority=1, Assignment Group=Database Ops, CI=ubu-db-01)
    INC-->>Flow: Return Incident Sys ID & Number (INC0010482)
    Flow->>ALR: Update Alert (incident=INC0010482, State=Work in Progress)
    INC->>Eng: Page on-call engineer with direct link to Service Map
    Note over ALR,INC: Incident & Alert Linked Bi-Directionally

    Mon->>ALR: Ingest Clear Event (Severity=0)
    ALR->>ALR: Set Alert State = Closed
    ALR->>INC: Bi-Directional Sync: Set Incident State = Resolved (6)
    INC->>INC: Populate Close Notes: "Auto-resolved via ITOM Alert clearance"
```

---

## Incident Field Mapping Matrix

When an alert triggers an incident, automated mapping ensures high-fidelity triage information:

| Incident Target Field | Value Source / Logic | Example Output |
| :--- | :--- | :--- |
| **Short Description** | `${alert.description}` (Trimmed to 160 characters) | `CRITICAL: PostgreSQL disk usage exceeded 95% threshold` |
| **Configuration Item** | `${alert.cmdb_ci}` | `ubu-db-01` |
| **Business Service** | Primary Impacted Application Service | `Retail Checkout Payment Gateway` |
| **Impact** | Evaluated from Application Service Criticality | `1 - High` (for Criticality 1) |
| **Urgency** | Evaluated from Alert Severity | `1 - High` (for Severity 1) |
| **Priority** | Calculated by ServiceNow Priority Matrix | `1 - Critical` |
| **Assignment Group** | `${alert.cmdb_ci.support_group}` (Fallback: `Service Desk`) | `Database Operations Group` |
| **Work Notes** | Alert details, metric name, resource, and direct link to Service Map | `Triggered by ITOM Alert ALR0028491. Metric: Disk_Full` |

---

## Step-by-Step Implementation Walkthrough

### Step 1: Build the Flow Designer Subflow

1. Navigate to **Process Automation > Flow Designer**.
2. Click **New** > **Subflow**.
3. Name: `Create Incident from ITOM Alert`.
4. Define **Inputs**:
   - Label: `Alert Record`, Name: `alert_record`, Type: `Reference.Alert [em_alert]`, Mandatory: `true`.
5. Define **Actions**:
   - **Action 1: Look Up Record (CMDB Support Group)**
     - Table: `Configuration Item [cmdb_ci]`
     - Condition: `Sys ID is Input->Alert Record->Configuration Item`
   - **Action 2: Create Record (Incident)**
     - Table: `Incident [incident]`
     - **Caller:** `ServiceNow System` or `svc_event_api`
     - **Short description:** `Input->Alert Record->Description`
     - **Configuration item:** `Input->Alert Record->Configuration Item`
     - **Impact:** `1 - High`
     - **Urgency:** `1 - High`
     - **Assignment group:** `Action 1->Record->Support Group` (Use default `Database Operations` if null)
     - **Work notes:** `Automated Incident created from ITOM Alert: ` + `Input->Alert Record->Number`
   - **Action 3: Update Record (Link Incident to Alert)**
     - Table: `Alert [em_alert]`
     - Record: `Input->Alert Record`
     - Fields:
       - **Incident:** `Action 2->Record`
6. Click **Save** and **Publish**.

---

### Step 2: Configure the Alert Management Rule

1. Navigate to **Event Management > Rules > Alert Management Rules**.
2. Click **New**.
3. **Alert Rule Form:**
   - **Name:** `Auto Incident for Tier-1 Critical Outages`
   - **Order:** `100`
   - **Active:** `true`
4. **Alert Filter Tab (Conditions):**
   - `Severity is Critical`
   - `AND Group is not Secondary` (Prevents duplicate incidents for child alerts)
   - `AND State is Open`
   - `AND Impacted Services.Business Criticality is 1 - Most Critical`
5. **Actions Tab:**
   - Check **Flow Designer Subflow**.
   - Select: `Create Incident from ITOM Alert`.
   - In the input parameter mapping, map `Alert Record` to `Alert`.
6. Click **Submit**.

---

### Step 3: Implement Bi-Directional State Synchronization

To ensure that closing or resolving an alert automatically resolves the related incident:

1. In **Flow Designer**, click **New** > **Flow**.
2. **Name:** `Sync ITOM Alert Closure to Incident`.
3. **Trigger:**
   - **Trigger Type:** `Record Updated`
   - **Table:** `Alert [em_alert]`
   - **Condition:** `State changes to Closed` AND `Incident is not empty`
4. **Action 1: Update Record (Incident)**
   - Record: `Trigger->Alert Record->Incident`
   - Fields:
     - **State:** `6 - Resolved`
     - **Resolution code:** `Solved (Permanently)`
     - **Resolution notes:** `Incident automatically resolved: Underlying ITOM Alert was cleared.`
5. Click **Save** and **Publish**.

---

### Step 4: End-to-End Outage and Auto-Recovery Simulation

#### Phase 1: Trigger Critical Outage Event
Post a critical failure event targeting our database host (`10.100.20.53` / `ubu-db-01`):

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
        "type": "PostgreSQL_Process_Down",
        "resource": "postgres.service",
        "severity": "1",
        "description": "CRITICAL: PostgreSQL service crashed on port 5432. Connection refused."
      }
    ]
  }'
```

#### Verification Phase 1:
1. Navigate to **Event Management > All Alerts**.
2. Open the newly generated alert.
3. Verify that the **Incident** field is populated with a clickable link (e.g., `INC0010482`).
4. Click into `INC0010482` and verify:
   - **Priority:** `1 - Critical`
   - **Assignment Group:** `Database Operations Group`
   - **Configuration Item:** `ubu-db-01`
   - **Work Notes:** Displays link to source alert.

```
+----------------------------------------------------------------------------------------------------+
| INCIDENT FORM: INC0010482                                                                         |
| Short Desc: CRITICAL: PostgreSQL service crashed on port 5432. Connection refused.                |
| Priority: [ 1 - Critical ]   State: [ In Progress ]   Assignment Group: [ Database Operations ]    |
| Configuration Item: [ ubu-db-01 ]   Business Service: [ Retail Checkout Payment Gateway ]          |
+----------------------------------------------------------------------------------------------------+
```

#### Phase 2: Send Recovery Event
Simulate the monitoring tool reporting that the database service was successfully restarted:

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
        "type": "PostgreSQL_Process_Down",
        "resource": "postgres.service",
        "severity": "0",
        "description": "RESOLVED: PostgreSQL service is active (running)."
      }
    ]
  }'
```

#### Verification Phase 2:
1. Refresh the alert: **State** displays `Closed`.
2. Open `INC0010482`:
   - **State:** Displays `Resolved`.
   - **Resolution Notes:** Displays `Incident automatically resolved: Underlying ITOM Alert was cleared.`

---

## Enterprise Troubleshooting Scenarios

### Scenario 1: Alert Management Rule Does Not Fire
- **Symptoms:** A Critical alert is created and bound to the CI, but no incident is spawned in the `incident` table.
- **Diagnosis:** The Alert Management Rule condition requires impacted service criticality, but the service impact calculation job (`Event Management - Calculate Impact`) has not yet run or the CI has no upstream service relationship in `cmdb_rel_ci`.
- **Resolution:**
  1. Inspect the alert form under the **Impacted Services** related list. If empty, the CI is not linked to an Application Service.
  2. Verify that the scheduled job `Event Management - Calculate Impact` is running.
  3. In the Alert Management Rule condition builder, temporarily relax the service filter or add an `OR` condition allowing standalone critical server CIs during lab testing.

### Scenario 2: Flapping Alerts Generating Ticket Storms
- **Symptoms:** An unstable network link causes an alert to open, close, and re-open 50 times in 10 minutes, generating 50 separate incidents.
- **Diagnosis:** Flapping detection is disabled or set with too narrow a threshold.
- **Resolution:**
  1. Navigate to **Event Management > Administration > Properties**.
  2. Set `evt_mgmt.enable_flapping` to `true`.
  3. Configure flap thresholds: If an alert toggles more than 4 times within 300 seconds, the state changes to `Flapping`, which suppresses automated incident re-creation until the node stabilizes.

---

## Best Practices vs. Common Antipatterns

| Operational Area | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Incident Trigger Scope** | Restrict automated incident generation to **Primary** alerts on Tier-1/Tier-2 critical services. | Triggering incidents for every minor or warning alert on dev/test environments, flooding the service desk. |
| **Secondary Suppression** | Enforce `Group is not Secondary` in alert filter rules to ensure correlated child alerts don't create tickets. | Allowing root-cause analysis alerts and all 50 child alerts to each create separate incidents. |
| **Fallback Routing** | Define fallback assignment groups in Flow Designer if the CI's `support_group` is empty in the CMDB. | Allowing tickets to be created without an assignment group, causing them to sit unassigned indefinitely. |
| **Bi-Directional Bounds** | Prevent incident closure from closing an alert if active critical monitoring events are still firing. | Allowing manual incident closure to falsely clear infrastructure alerts while hardware is still burning. |

---

## Lab Deliverables & Verification Checklist

- [ ] **Published Flow Designer Subflow:** Completed `Create Incident from ITOM Alert` subflow with input parameters and incident mapping.
- [ ] **Configured Alert Management Rule:** Active `em_alert_rule` record showing Tier-1 filter conditions and attached subflow.
- [ ] **Generated Incident Record:** Validated P1 Incident (`INC00...`) with populated CI, Business Service, and Support Group.
- [ ] **Bi-Directional Resolution Proof:** Incident audit history demonstrating automatic transition to `Resolved` upon receipt of clear event.
