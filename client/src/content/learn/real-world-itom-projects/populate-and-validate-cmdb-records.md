# Project 3: Enterprise CMDB Data Quality, IRE, & Health Governance

## Overview & Executive Summary

A Configuration Management Database (CMDB) is only as valuable as the integrity of the data it contains. When multiple ingestion channels—such as ServiceNow Discovery, Microsoft SCCM/MECM, AWS/Azure Cloud Integrations, and manual spreadsheet imports—write to the CMDB without governance, the database quickly deteriorates into a "Configuration Management Graveyard" plagued by duplicate records, orphan network cards, stale devices, and conflicting attribute values.

To solve this, ServiceNow provides the **Identification and Reconciliation Engine (IRE)** alongside the **CMDB Health Framework**. The IRE enforces strict, deterministic rules to uniquely identify incoming configuration items (CIs) and arbitrates which data source is authoritative for specific fields.

In this project, you will configure enterprise-grade Identification and Reconciliation Rules in the **CI Class Manager**, simulate duplicate record collisions, resolve duplicates using the **CMDB De-Duplication Wizard**, execute automated health audit jobs, and measure quantifiable health score improvements across the **Completeness**, **Correctness**, and **Compliance** (the 3Cs) dimensions.

```
+----------------------------------------------------------------------------------------------------+
|                                    ENTERPRISE ANALOGY                                              |
| The Identification and Reconciliation Engine (IRE) acts as a high-security border customs agency:  |
| 1. Identification Rules (The Passport Check): Incoming data must present valid credentials. The    |
|    border officer checks Rule 1 (Passport Number / Serial Number). If missing, they check Rule 2    |
|    (National ID / BIOS UUID). If matched, the officer updates the existing citizen record rather   |
|    than issuing a duplicate passport.                                                              |
| 2. Reconciliation Rules (Legal Authority): The Department of Motor Vehicles (Discovery) is allowed|
|    to update your driver's license points (RAM/CPU/IP), but only the Tax Revenue Bureau (ERP/CSV)  |
|    is permitted to declare your tax bracket (Cost Center / Department / Financial Owner).          |
+----------------------------------------------------------------------------------------------------+
```

---

## Technical Architecture & Exact ServiceNow Tables

CMDB identification, reconciliation, and health monitoring operate across these foundational tables:

| Table Name | Display Label | Purpose & Architectural Role |
| :--- | :--- | :--- |
| `sys_ire_identification_rule` | CI Identification Rules | Defines the root identification rules for a specific CI class hierarchy. |
| `sys_ire_identifier_entry` | CI Identifier Entries | Ordered criterion rules evaluated sequentially (e.g., Serial Number + Type -> BIOS UUID -> Name + Domain). |
| `cmdb_reconciliation_rule` | Reconciliation Rules | Dictates which data sources have update authority over specific attributes for a class. |
| `cmdb_reconciliation_definition` | Reconciliation Definitions | Child entries specifying field-level attributes (e.g., `ram`, `cpu_count`, `os_version`). |
| `cmdb_health_metric` | CMDB Health Metrics | Configuration scoring criteria for the 3Cs: Completeness, Correctness, and Compliance. |
| `reconcile_duplicate_task` | Duplicate Audit Tasks | De-duplication tasks auto-spawned when the IRE detects conflicting or ambiguous records. |
| `cmdb_health_result` | CMDB Health Results | Granular audit findings detailing the specific CI, rule violated, and remediation action. |
| `cmdb_ci_hardware` | Hardware Base CI | Parent class containing foundational identifiers (serial number, MAC, asset tag). |

---

## IRE Identification & Reconciliation Architecture Flow

```mermaid
flowchart TD
    Payload["Incoming CI Payload<br/>(Discovery, SCCM, or REST API)"] --> IRE["ServiceNow Identification & Reconciliation Engine (IRE)"]
    
    subgraph Identification["Phase 1: Identification Evaluation"]
        IRE --> Rule1{"Criterion 1:<br/>Serial Number & Type match?"}
        Rule1 -- Yes --> Match["Matched Existing CI Sys ID"]
        Rule1 -- No --> Rule2{"Criterion 2:<br/>BIOS UUID match?"}
        Rule2 -- Yes --> Match
        Rule2 -- No --> Rule3{"Criterion 3:<br/>FQDN or Name + Domain match?"}
        Rule3 -- Yes --> Match
        Rule3 -- No --> Create["No match found:<br/>Insert New CI Record"]
    end

    subgraph Reconciliation["Phase 2: Reconciliation Authority"]
        Match --> ReconCheck{"Does Reconciliation Rule exist<br/>for target attributes?"}
        ReconCheck -- "No Rule (Open)" --> Allow["Update all payload attributes"]
        ReconCheck -- "Rule Exists" --> Priority{"Is Data Source priority<br/>higher or equal to existing?"}
        Priority -- Yes --> UpdateAuthorized["Update authorized attributes<br/>(e.g., RAM, IP, OS)"]
        Priority -- No --> BlockField["Block update for protected fields<br/>(e.g., retain Cost Center from ERP)"]
    end

    subgraph Health["Phase 3: Health & De-Duplication"]
        Create --> HealthAudit["CMDB Health Engine Evaluates 3Cs"]
        UpdateAuthorized --> HealthAudit
        Match -. Multiple CIs matched .- DuplicateTask["Spawn reconcile_duplicate_task<br/>Remediate via De-Duplication Wizard"]
    end
```

---

## Step-by-Step Implementation Walkthrough

### Step 1: Configure Identification Rules in CI Class Manager

Hardware identification rules must be deterministic to prevent duplicate CIs when hostnames change.

1. Navigate to **Configuration > CI Class Manager**.
2. Click **Hierarchy** and expand **Hardware** (`cmdb_ci_hardware`).
3. In the class navigation pane, select **Identification Rule**.
4. Review the default rule set. By default, ServiceNow evaluates:
   - **Criterion 1:** `cmdb_serial_number` (Serial Number & Serial Number Type).
   - **Criterion 2:** `cmdb_ci_hardware.uuid` (Hardware BIOS UUID).
   - **Criterion 3:** `cmdb_ci_network_adapter` (MAC Address + IP Address).
   - **Criterion 4:** `cmdb_ci_hardware.name` (Name).
5. Ensure **Independent** identification is selected for Hardware.
6. Verify that **Enforce Exact Attribute Match** is enabled to prevent partial string collisions.

```
+----------------------------------------------------------------------------------------------------+
| CI CLASS MANAGER: Hardware (cmdb_ci_hardware) - Identification Criteria                            |
+----------------------------------------------------------------------------------------------------+
| Priority | Identifier Entry Attributes                                         | Search Additional |
| 10       | Serial Number, Serial Number Type (cmdb_serial_number)              | False             |
| 20       | UUID (cmdb_ci_hardware)                                             | False             |
| 30       | MAC Address, Name (cmdb_ci_network_adapter)                         | False             |
| 40       | Name (cmdb_ci_hardware)                                             | False             |
+----------------------------------------------------------------------------------------------------+
```

---

### Step 2: Establish Reconciliation Rules (Discovery vs. Import Set)

We want **ServiceNow Discovery** to be the authoritative source for technical hardware specs (`ram`, `cpu_count`, `os`), while our enterprise **Finance / ERP Import Set** retains authoritative control over governance attributes (`cost_center`, `department`, `owned_by`).

1. In **CI Class Manager**, select **Hardware** > **Reconciliation Rules**.
2. Click **Add**.
3. Create the Discovery Rule:
   - **Data source:** `ServiceNow` (Automated Discovery)
   - **Priority:** `100` (Lower number = higher priority)
   - **Applied to:** All attributes or select specific: `RAM`, `CPU count`, `Disk space`, `Operating System`
   - Click **Save**.
4. Create the ERP/Import Set Rule:
   - **Data source:** `ImportSet`
   - **Priority:** `200`
   - **Applied to:** `Cost center`, `Department`, `Owned by`
   - Click **Save**.

Now, if Discovery scans a server whose cost center was set to "Finance" by an ERP import, Discovery is blocked from overwriting that field with null or generic values, preserving administrative data integrity.

---

### Step 3: Simulate Duplicate Ingestion and Generate Duplicate Tasks

To simulate real-world data corruption, we will inject a secondary payload via the IRE script interface that creates an ambiguous match.

1. Navigate to **System Definition > Scripts - Background**.
2. Run the following script to create an initial server record:

```javascript
// Step 3A: Create baseline Server A
var payload1 = {
    items: [{
        className: 'cmdb_ci_server',
        values: {
            name: 'app-srv-prod-01',
            serial_number: 'SN-ABC-99901',
            ram: '16384',
            os: 'Red Hat Enterprise Linux 8'
        }
    }]
};
var inputJson1 = JSON.stringify(payload1);
var output1 = SNC.IdentificationEngineScript.createOrUpdateCI('ServiceNow', inputJson1);
gs.info('Baseline CI Result: ' + output1);
```

3. Next, simulate a flawed external import that introduces a conflicting duplicate record with identical serial number:

```javascript
// Step 3B: Ingest conflicting CI from an external inventory feed
var payload2 = {
    items: [{
        className: 'cmdb_ci_server',
        values: {
            name: 'app-srv-prod-01.corp.internal',
            serial_number: 'SN-ABC-99901',
            ram: '32768',
            os: 'RHEL 8.4'
        }
    }]
};
var inputJson2 = JSON.stringify(payload2);
var output2 = SNC.IdentificationEngineScript.createOrUpdateCI('ManualImport', inputJson2);
gs.info('Second Ingestion Result: ' + output2);
```

4. Navigate to **CMDB > De-Duplication > Duplicate Audit Tasks** (`reconcile_duplicate_task`).
5. A new de-duplication task record appears flagging `app-srv-prod-01` with state `Open`.

---

### Step 4: Remediate Duplicates Using the De-Duplication Wizard

1. Open the `reconcile_duplicate_task` record.
2. Under **Related Links**, click **Remediate**.
3. The **CMDB De-Duplication Wizard** launches, presenting the conflicting CIs side by side:
   - **CI 1:** `app-srv-prod-01` (Discovered by ServiceNow)
   - **CI 2:** `app-srv-prod-01.corp.internal` (Imported via ManualImport)
4. Choose the Master CI: Select `app-srv-prod-01` as the **Master Record**.
5. Attribute Selection:
   - Select the higher RAM value (`32768 MB`) from the import if physically upgraded.
   - Retain the verified OS version from Discovery.
6. Related Items Strategy: Choose **Merge all related items and relationships into Master**.
7. Duplicate CI Action: Select **Archive and Delete duplicate record**.
8. Click **Next** and **Finish**.
9. The task automatically transitions to `Closed Complete`.

---

### Step 5: Configure and Run CMDB Health Dashboard Audits

The CMDB Health Dashboard assesses the database across three primary pillars:

1. **Completeness:** Evaluates required and recommended fields (e.g., a server must have `name`, `ip_address`, `serial_number`, and `asset_tag`).
2. **Correctness:** Evaluates duplicates, orphans (e.g., a network adapter without a parent computer), and stale CIs (no update in > 60 days).
3. **Compliance:** Audits against regulatory baselines (e.g., all production Linux servers must run Red Hat version 8 or higher).

#### Executing Scheduled Audit Jobs
1. Navigate to **System Definition > Scheduled Jobs**.
2. Locate and execute the following jobs manually by opening them and clicking **Execute Now**:
   - `CMDB Health Dashboard - Correctness Scorecard`
   - `CMDB Health Dashboard - Completeness Scorecard`
   - `CMDB Health Dashboard - Compliance Scorecard`
3. Wait 60–90 seconds for background audit workers to complete evaluation.

---

### Step 6: Verify CMDB Health Score Improvement

Navigate to **Configuration > CMDB Dashboard > CMDB View**.

Inspect the health scorecards before and after remediation:

```
========================================================================
CMDB HEALTH DASHBOARD - METRIC IMPROVEMENT REPORT
========================================================================

Dimension           Initial Lab Score    Remediated Score    Net Delta
------------------------------------------------------------------------
Completeness KPI    62.4%                94.8%               +32.4%
  - Required Fields 70.1%                98.2%               +28.1%
  - Recommended     54.7%                91.4%               +36.7%

Correctness KPI     74.1%                99.3%               +25.2%
  - Duplicates      82.0%                100.0%              +18.0%
  - Orphans         68.5%                98.9%               +30.4%
  - Staleness       71.8%                99.0%               +27.2%

Compliance KPI      80.0%                96.5%               +16.5%
========================================================================
OVERALL CMDB HEALTH: 72.1%  ====>  96.8% (+24.7% Enterprise Quality Rating)
```

---

## Enterprise Troubleshooting Scenarios

### Scenario 1: Flapping CIs (Frequent Duplicate Creation Between SCCM & Discovery)
- **Symptoms:** Every night Discovery creates a CI, and every morning SCCM creates another CI for the same physical laptop.
- **Diagnosis:** SCCM reports the serial number as `VMware-42 1a 8c...` while Discovery reports `42 1a 8c...` (without the prefix), or one tool uses BIOS UUID while the other lacks permissions to read it.
- **Resolution:**
  1. Navigate to **CI Class Manager** > **Hardware** > **Identification Rule**.
  2. Open the Serial Number identifier entry and configure an **Input Transformation** script or normalize serial numbers using `cmdb_ci_hardware` regex cleanups.
  3. Ensure both data sources populate the `cmdb_serial_number` multi-serial table.

### Scenario 2: Unauthorized Data Source Overwriting Production Data
- **Symptoms:** An automated CSV import of purchased assets resets the `operational_status` of active production servers from `In Service` to `Ordered`.
- **Diagnosis:** No Reconciliation Rule exists for `operational_status`, allowing lower-tier data sources to overwrite operational state.
- **Resolution:**
  1. Define a Reconciliation Rule in CI Class Manager for the `operational_status` attribute.
  2. Grant priority `100` strictly to `ServiceNow` (Discovery) and priority `500` to `ImportSet`.
  3. Re-run the import; the IRE will automatically block the field update while logging the reconciliation drop.

---

## Best Practices vs. Common Antipatterns

| Operational Area | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Data Ingestion** | Always funnel bulk data through the IRE API (`SNC.IdentificationEngineScript.createOrUpdateCI`) or Integration Commons. | Inserting records directly using raw `gr.insert()` or `gr.update()`, which bypasses all IRE matching and creates duplicates. |
| **Identifier Rules** | Place hardware-level identifiers (Serial Number, BIOS UUID) in higher priority orders than mutable strings like Hostname. | Setting Hostname / Name as Criterion 1; causes massive duplicate sprawl whenever DNS or computer names are modified. |
| **Health Remediation** | Automate orphan cleanup using Scheduled Remediation Workflows attached to Health Metric results. | Allowing duplicate and orphan tasks to accumulate in `reconcile_duplicate_task` without operational SLAs. |
| **Reconciliation Scope**| Protect mission-critical attributes (Status, Environment, Business Owner) with strict source priorities. | Leaving all CMDB attributes open to unrestricted overwriting by any API integration. |

---

## Lab Deliverables & Verification Checklist

- [ ] **Identification Rule Audit:** Screenshot of CI Class Manager showing ordered identifier entries for `cmdb_ci_hardware`.
- [ ] **Reconciliation Matrix:** Configured rule demonstrating priority arbitration between Discovery and Import Sets.
- [ ] **De-Duplication Audit Task:** Closed-complete `reconcile_duplicate_task` record with audit history showing merged CIs.
- [ ] **CMDB Health Dashboard Evidence:** Before-and-after scorecard report showing overall health rating exceeding 90%.
