# CMDB Health & Governance

## Overview & Executive Summary

A Configuration Management Database that lacks rigor and continuous governance degrades quickly. Without systematic quality controls, data imports create rampant duplicate servers, decommissioned hardware remains marked as operational ("ghost CIs"), critical ownership fields remain blank, and IT service desks lose trust in the platform.

To maintain an authoritative, trusted single pane of glass, ServiceNow provides the **CMDB Health Framework** paired with the **Identification and Reconciliation Engine (IRE)**. Built around the industry-standard **"Three C's" (Completeness, Correctness, Compliance)**, this framework continuously audits configuration items, scores overall database integrity, flags data drift, and triggers automated remediation tasks.

This lesson explores the CMDB Health Dashboard architecture, metric configuration, discovery ingestion controls, CI ownership models, and enterprise governance frameworks.

---

## 1. The CMDB Health Framework: The Three C's

ServiceNow organizes CMDB health into three primary Key Performance Indicators (KPIs), each broken down into specific sub-metrics:

```mermaid
flowchart TD
    HEALTH["Overall CMDB Health Score (%)"]
    
    C1["1. Completeness"]
    C2["2. Correctness"]
    C3["3. Compliance"]
    
    HEALTH --> C1
    HEALTH --> C2
    HEALTH --> C3
    
    C1 --> C1_1["Mandatory Attributes<br/>(e.g., Name, Serial #, IP)"]
    C1 --> C1_2["Recommended Attributes<br/>(e.g., Support Group, Environment)"]
    
    C2 --> C2_1["Orphans<br/>(CIs missing mandatory relationships)"]
    C2 --> C2_2["Staleness<br/>(No updates within X days)"]
    C2 --> C2_3["Duplicates<br/>(Multiple records for one physical asset)"]
    
    C3 --> C3_1["Audit Rules<br/>(Attribute value matches baseline policy)"]
```

### Detailed Breakdown of the Three C's

| Health Metric | Sub-Metric | Definition & Calculation | Target Goal |
| :--- | :--- | :--- | :--- |
| **Completeness** | **Mandatory** | Percentage of CIs that have all required class attributes populated. | $\ge 98\%$ |
| | **Recommended** | Percentage of CIs that have secondary operational attributes populated. | $\ge 90\%$ |
| **Correctness** | **Orphans** | CIs that lack required parent/child relationships (e.g., an Application with no host server, or a Network Interface with no host computer). | $< 2\%$ |
| | **Staleness** | CIs that have not been updated or discovered within a configured threshold (e.g., 60 days). Indicates decommissioned or unreachable equipment. | $< 3\%$ |
| | **Duplicates** | Multiple CI records that represent the exact same entity based on IRE identification rules. | $0\%$ |
| **Compliance** | **Audit Rules** | CIs whose actual attribute values match expected organizational baselines or security compliance policies (e.g., OS Version must be $\ge$ RHEL 8.4). | $\ge 95\%$ |

---

## 2. Ingestion Controls: The Identification & Reconciliation Engine (IRE)

Data enters the CMDB from numerous disparate sources: ServiceNow Discovery, Service Graph Connectors (SCCM, Jamf, Intune), Cloud Integrations (AWS, Azure), and manual spreadsheets. Without a centralized traffic cop, these sources would continuously overwrite each other and spawn duplicate records.

The **Identification and Reconciliation Engine (IRE)** is ServiceNow's centralized framework for data validation and updates.

```
       [Service Graph: SCCM]      [ServiceNow Discovery]      [Cloud Integration: AWS]
                 │                           │                           │
                 └──────────────┬────────────┴───────────────────────────┘
                                │ Inbound Payloads
                                ▼
         ┌──────────────────────────────────────────────────────────────┐
         │          Identification & Reconciliation Engine (IRE)        │
         │  1. Identification Rules: Match against existing records?    │
         │  2. Reconciliation Rules: Does data source have authority?   │
         │  3. Data Precedence: Attribute-level write permissions       │
         └──────────────────────────────┬───────────────────────────────┘
                                        │
                         ┌──────────────┴──────────────┐
                         ▼                             ▼
                 [Valid Match / Insert]       [Duplicate Detected]
                         │                             │
                         ▼                             ▼
                 Update cmdb_ci Record        Generate De-duplication Task
                                             (sys_audit_duplication)
```

### 1. Identification Rules
Identification rules define how the IRE queries the database to find an existing CI before inserting a new one. Each rule consists of prioritized **Identifier Entries**:
- **Priority 1**: Serial Number + Serial Number Type.
- **Priority 2**: BIOS UUID / Cloud Resource ID.
- **Priority 3**: MAC Address + Network Adapter.
- **Priority 4**: Name (Hostname) + IP Address.

If Priority 1 matches an existing CI, the IRE updates that CI. If not, it falls through to Priority 2, and so forth. If no entry matches, a new CI record is created.

### 2. Reconciliation Rules & Data Source Precedence
Reconciliation rules dictate **which data source is authorized to update specific attributes** on a CI class.

```
Rule Example on [cmdb_ci_server]:
- Source: ServiceNow Discovery -> Authorized to update: [os_version, ip_address, ram, cpu_count]
- Source: Active Directory / SCCM -> Authorized to update: [managed_by, last_logged_in_user]
- Source: Enterprise Architecture (Manual/CSV) -> NOT authorized to overwrite discovered hardware specs.
```

If SCCM attempts to update the server's IP address, but ServiceNow Discovery holds higher precedence for that attribute, the IRE quietly rejects the update to protect data fidelity.

---

## 3. Accountable CI Ownership Model

A major governance failure in IT operations is the "unclaimed CI"—a server or database with no identifiable owner when a vulnerability alert or outage occurs. ServiceNow CMDB enforces accountability through a structured ownership matrix on `cmdb_ci`:

```mermaid
classDiagram
    direction LR
    class ConfigurationItem {
        +owned_by: sys_user
        +managed_by: sys_user
        +support_group: sys_user_group
        +change_control: sys_user_group
        +assignment_group: sys_user_group
    }
```

### CI Ownership Responsibility Matrix

| Field Name | Type | Target Entity | Core Operational Responsibility |
| :--- | :--- | :--- | :--- |
| `owned_by` | Reference | `sys_user` | **Business / Financial Owner**: Executive or manager accountable for the business justification, licensing costs, and operational lifecycle of the CI. |
| `managed_by` | Reference | `sys_user` | **Technical Custodian**: Senior engineer or administrator responsible for day-to-day configuration health, firmware updates, and architecture. |
| `support_group` | Reference | `sys_user_group` | **Incident Resolution Group (L2/L3)**: The default engineering team to whom incident tickets are automatically assigned when this CI breaks. |
| `change_control` | Reference | `sys_user_group` | **Change Approval Authority**: The engineering CAB or team that must review and approve any planned changes or maintenance windows for this CI. |
| `assignment_group` | Reference | `sys_user_group` | Legacy fallback field. (Best practice: Standardize on `support_group` for Incident routing). |

---

## 4. Hands-on Configuration: Setting Up Health Inclusion & Rules

### Step 1: Defining Completeness Rules (Mandatory & Recommended Attributes)
1. Navigate to **Configuration > CI Class Manager**.
2. Click **Hierarchy** and select **Hardware > Server > Windows Server** (`cmdb_ci_win_server`).
3. In the left navigation pane, select **Health > Completeness**.
4. Under **Mandatory Attributes**, verify or add:
   - `name`
   - `ip_address`
   - `serial_number`
5. Under **Recommended Attributes**, add:
   - `support_group`
   - `owned_by`
   - `used_for` (Environment: Production/Test/Dev)
6. Click **Save**.

### Step 2: Defining Staleness Rules
1. In CI Class Manager, navigate to **Health > Correctness > Staleness**.
2. Check **Active** and set the threshold:
   - Set **Effective Duration**: `60 days` (CIs without an updated timestamp or discovery check-in for 60 days will be flagged as stale).
3. Click **Save**.

### Step 3: Running the CMDB Health Dashboard Job
The health scores are not calculated in real-time on every page refresh; they are compiled by nightly scheduled background jobs:
1. Navigate to **System Definition > Scheduled Jobs**.
2. Search for: `CMDB Health Dashboard - Correctness Score Calculation` and `CMDB Health Dashboard - Completeness Score Calculation`.
3. Click **Execute Now** to force calculation during testing.
4. View results at **Configuration > CMDB Dashboard > CMDB View**.

```
Health Dashboard URL: /now/nav/ui/classic/params/target/cmdb_health_dashboard.do
Scores aggregate up the class hierarchy from Windows Server -> Server -> Computer -> Hardware.
```

---

## 5. De-Duplication Tasks & Automated Remediation

When discovery sources ingest conflicting data or identifiers change, the IRE flags duplicate records and inserts an entry into the **De-duplication Tasks** table (`reconcile_duplicate_task`).

### The Remediation Workflow

```mermaid
flowchart TD
    DETECT["IRE Detects Duplicate CIs<br/>(Matching Serial Number / BIOS UUID)"] --> TASK["Generate De-Duplication Task<br/>(reconcile_duplicate_task)"]
    TASK --> ASSIGN["Assign to CI Owner / CMDB Steward"]
    ASSIGN --> REMEDIATE{"Remediation Action"}
    REMEDIATE -->|"Option A: Merge"| MERGE["CMDB De-Duplication Wizard<br/>Select Master Record.<br/>Merge relationships & audit history."]
    REMEDIATE -->|"Option B: Delete"| DEL["Retire or delete obsolete record"]
    REMEDIATE -->|"Option C: Remap"| REMAP["Adjust IRE Identification Rule<br/>to prevent recurrence"]
```

#### Using the De-Duplication Wizard
1. Navigate to **Configuration > CMDB Health > De-duplication Tasks**.
2. Open a task record.
3. Click **Remediate**.
4. The wizard displays the candidate duplicate records side-by-side.
5. Select the **Master CI** (typically the record with the most recent discovery timestamp and attached incident history).
6. Click **Merge**: ServiceNow re-parents all active incidents, changes, and child relationships to the master CI and soft-deletes or archives the duplicate.

---

## 6. Real-World Scenario: The Phantom Server Vulnerability Panic

### The Incident
During a critical Log4j / OpenSSL zero-day emergency, the Chief Information Security Officer (CISO) pulled a report from ServiceNow showing **1,420 Linux servers** running an unpatched version.
The Security Operations team dispatched high-priority remediation tickets to infrastructure engineers. After three days of investigation, engineers discovered that **680 of those servers had been physically decommissioned 18 months earlier**, but remained in the CMDB with `install_status = Installed`.

### The Root Cause
1. Decommissioning processes were manual and unlinked to Change Management.
2. The CMDB Staleness metric had never been configured. The 680 decommissioned servers had not reported to Discovery or puppet agents for over 500 days, yet their records remained marked operational.

### The Governance Solution
1. **Configured Staleness Metric**: Any server with `sys_updated_on < 45 days ago` and no discovery update is flagged as `Stale`.
2. **Automated Decommissioning Workflow**:
   - If a CI is marked Stale for 60 consecutive days, an automated Task is assigned to the `support_group` to confirm if the server was retired.
   - If no response is received in 14 days, a scheduled script updates `install_status = Retired` and `operational_status = Non-Operational`.
3. **Change Gate Validation**: Decommissioning Change Requests require automated closure tasks that flip CI status before the RFC can be closed.

---

## 7. Best Practices & Common Anti-Patterns

### Best Practices
- **Assign Governance Stewards**: Every critical CI class must have an assigned data owner (e.g., Linux Systems Architect owns `cmdb_ci_linux_server` health).
- **Enforce Ingestion through IRE**: Never write direct `GlideRecord.insert()` scripts for bulk CI imports. Always route payloads through `sn_cmdb.IdentificationEngine.createOrUpdateCI()`.
- **Review CMDB Health Weekly**: CMDB stewards and platform owners should review the Completeness and Correctness dashboards weekly to address duplicates and missing support groups before tickets fail to route.
- **Set Realistic Mandatory Rules**: Only mark fields as Mandatory if they are strictly required for operational routing (e.g., `name`, `support_group`). Overloading mandatory rules creates artificial health score plummets.

### Anti-Patterns to Avoid
> [!WARNING]
> - **Ignoring De-Duplication Tasks**: Allowing thousands of duplicate tasks to accumulate without remediation slows down search queries and leads to split incident histories.
> - **Allowing Blank Support Groups**: A CI without a `support_group` causes automated Incident Routing engines to fail, sending incidents to the generic IT help desk queue.
> - **Hard Deleting Duplicate Records**: Deleting a CI without reviewing relationships breaks historical change request audit logs and foreign keys in resolved incidents. Always merge or retire.

---

## 8. Troubleshooting Scenarios

| Issue Symptom | Root Cause | Remediation Procedure |
| :--- | :--- | :--- |
| CMDB Health Dashboard displays $0\%$ or blank values across all classes. | The CMDB Health scheduled jobs have never executed. | Navigate to **Scheduled Jobs** and execute the `CMDB Health Dashboard` collector jobs manually or ensure their cron triggers are active. |
| Discovery generates duplicate CIs instead of updating the existing record. | Inbound payload lacks the primary identifier attribute (e.g., Serial Number missing), or Identifier Entry order is incorrect. | Inspect IRE identification rules in CI Class Manager. Check discovery log payloads to ensure the MAC address or Serial Number is being parsed correctly. |
| CI attributes keep reverting back and forth after different discovery runs. | Two data sources (e.g., SCCM and Discovery) competing without Reconciliation Rules. | Configure **Reconciliation Definitions** and **Data Source Precedence** in CI Class Manager to give definitive authority to one source. |

---

## 9. Interview Questions & Detailed Model Answers

### Q1: What are the "Three C's" of CMDB Health, and why are they essential for enterprise IT governance?
**Model Answer:**
The Three C's are:
1. **Completeness**: Evaluates whether CI records possess all required attributes. It is split into *Mandatory* (vital operational fields like Name and Serial Number) and *Recommended* (governance fields like Support Group and Environment).
2. **Correctness**: Assesses data accuracy and hygiene. It monitors *Orphans* (CIs missing required architectural relationships), *Staleness* (records not updated or discovered within a set timeframe), and *Duplicates* (multiple records representing the same physical item).
3. **Compliance**: Checks whether CI configurations conform to internal regulatory baselines and standard operating policies.
Together, they provide measurable KPIs that ensure the CMDB is accurate, trustworthy, and actionable for ITSM processes.

### Q2: What is the purpose of the Identification and Reconciliation Engine (IRE) in ServiceNow?
**Model Answer:**
The IRE is ServiceNow's centralized data integrity engine for all CMDB insertions and modifications. It solves two critical challenges:
1. **Identification**: It uses standardized rules (checking prioritized attributes like Serial Number, UUID, MAC address, and Hostname) to uniquely identify whether an incoming payload matches an existing CI, preventing duplicate creation across different discovery sources.
2. **Reconciliation**: It uses data source precedence rules to govern which source (e.g., Discovery vs. SCCM vs. Cloud API) is authorized to overwrite specific attributes on a CI, preventing lower-priority data sources from corrupting verified authoritative data.

### Q3: What is the difference between `support_group` and `change_control` on a Configuration Item record?
**Model Answer:**
While both reference `sys_user_group`:
- `support_group` is the **break-fix operational team**. When an Incident is raised against the CI, ServiceNow routing rules automatically assign the incident to this group for triage and restoration.
- `change_control` represents the **governance and approval authority**. When a Change Request (RFC) is submitted affecting this CI, the change control group is added to the approval workflow or CAB notification list to assess risk, test plans, and implementation schedules.
Separating them ensures that Tier 2/3 break-fix technicians are not burdened with CAB approval duties that belong to architectural or platform leads.
