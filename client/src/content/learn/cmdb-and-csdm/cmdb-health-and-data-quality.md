# CMDB Health and Data Quality: Completeness, Correctness, and Governance

A CMDB is only as valuable as the integrity of the data it hosts. In enterprise environments where decisions regarding security vulnerabilities, IT service outages, and multi-million-dollar software licensing renewals depend directly on CMDB data, unmonitored configuration data rapidly decays into an unusable digital swamp. 

To maintain operational fidelity, ServiceNow provides the **CMDB Health Framework**—an automated auditing engine that continuously measures, scores, and remediates data quality across the **3 C's**: **Completeness**, **Correctness**, and **Compliance**.

---

## 1. The CMDB Health Framework: The 3 C's

```
+-------------------------------------------------------------------------------------------------+
|                                    THE 3 C's HEALTH PILLARS                                     |
+-------------------------------------------------------------------------------------------------+
|  COMPLETENESS                     CORRECTNESS                     COMPLIANCE                    |
|  "Is critical data populated?"    "Is the data clean and valid?"  "Does it meet audit baselines?"|
+-------------------------------------------------------------------------------------------------+
|  - Mandatory Attributes           - Orphans                       - Audit Rule Violations       |
|    (e.g., Serial, IP, Support Grp)  (Missing parents/children)      (e.g., Unauthorized OS)     |
|  - Recommended Attributes         - Duplicates                    - Baseline Deviations         |
|    (e.g., Asset Tag, Cost Center)   (Multiple CIs, same signature)  (e.g., CPU/RAM drifts)      |
|                                   - Staleness                     - Security Hardening Tests    |
|                                     (No updates in >30/60 days)                                 |
+-------------------------------------------------------------------------------------------------+
```

### 1. Completeness
Evaluates whether records contain the essential attributes required for operational workflows:
- **Mandatory Fields:** Hard platform requirements. For example, a Linux Server *must* have an `ip_address`, `support_group`, and `operating_system`. If any are null, the CI fails Completeness.
- **Recommended Fields:** Secondary governance fields, such as `asset_tag`, `location`, or `managed_by`. Missing recommended fields lower the sub-score without triggering urgent operational alerts.

### 2. Correctness
Measures the operational hygiene and validity of the CMDB records:
- **Orphans:** Configuration Items that lack mandatory structural relationships. For example:
  - A database instance (`cmdb_ci_db_instance`) that has no `Runs on` relationship to any server.
  - A virtual machine that has no `Hosted on` link to an ESXi host or cloud tenant.
- **Duplicates:** Multiple CI records representing the same physical or virtual device, identified when disparate data feeds bypass or fail IRE matching rules.
- **Staleness:** Active CIs that have not received an update from any automated discovery source, monitoring agent, or API feed within a configurable threshold (e.g., 30, 60, or 90 days).

### 3. Compliance
Measures alignment against enterprise security standards, configuration baselines, and regulatory policies:
- Tracks unauthorized configuration drifts (e.g., an unauthorized memory downgrade or an unapproved port opened).
- Verifies that servers run only enterprise-approved operating system versions (e.g., flagging Windows Server 2008 / CentOS 7 as non-compliant).

---

## 2. CMDB Health Processing and Remediation Architecture

The CMDB Health engine runs on an automated batch evaluation cycle, translating raw inventory audits into actionable remediation tasks.

```mermaid
flowchart TD
    CRON["CMDB Health Daily Scheduled Jobs\n(sys_trigger / CMDB Health Scorecard Jobs)"] --> COLLECT["Audit Execution Engine\n(Evaluates Active CIs in cmdb_ci)"]
    
    COLLECT --> T1["Evaluate Completeness\n(Check Mandatory/Recommended Fields)"]
    COLLECT --> T2["Evaluate Correctness\n(Orphans, Duplicates, Staleness)"]
    COLLECT --> T3["Evaluate Compliance\n(Check Audit Baselines & Policies)"]
    
    T1 --> METRIC["Compute Aggregate Scores\n(cmdb_health_metric_status)"]
    T2 --> METRIC
    T3 --> METRIC
    
    METRIC --> DASH["Render CMDB Health Dashboard\n(Completeness / Correctness / Compliance %)"]
    
    T2 --> DUP_CHECK{"Duplicate Found?"}
    DUP_CHECK -->|Yes| DUP_TASK["Spawn De-Duplication Task\n(reconciliation_duplicate_task)"]
    
    T2 --> ORPH_CHECK{"Orphan Found?"}
    ORPH_CHECK -->|Yes| REM_TASK["Spawn CMDB Remediation Task\n(cmdb_remediation_task)"]
    
    REM_TASK --> ASSIGN["Route to CI Support Group / Owner\n(sys_user_group / managed_by)"]
    DUP_TASK --> REMEDIATOR["CI Remediator Engine\n(Merge, Retain, or Archive)"]

    classDef cron fill:#0f172a,stroke:#38bdf8,stroke-width:1px,color:#fff;
    classDef engine fill:#1e293b,stroke:#0284c7,stroke-width:2px,color:#fff;
    classDef test fill:#334155,stroke:#f59e0b,stroke-width:1px,color:#fff;
    classDef task fill:#064e3b,stroke:#059669,stroke-width:2px,color:#fff;

    class CRON cron;
    class COLLECT,METRIC,DASH engine;
    class T1,T2,T3,DUP_CHECK,ORPH_CHECK test;
    class DUP_TASK,REM_TASK,ASSIGN,REMEDIATOR task;
```

---

## 3. Data Certification and CI Attestation Governance

Technical health audits only solve part of the equation. Human governance ensures that configuration data reflects organizational reality:
- **Data Certification (`cert_audit`):** Automated workflows that assign periodic review tasks to CI owners, requiring managers to verify whether listed CIs are still assigned to their business units.
- **CI Attestation (`cmdb_attestation_task`):** A lightweight governance feature within Workspace. If a server has gone stale because it is behind an air-gapped firewall where automated discovery cannot reach, the system generates an Attestation Task for the system administrator to manually confirm: *"This server is still active, in production, and functioning as documented."*

---

## 4. Architecture Reference Table

The following core system tables drive the CMDB Health scorecard and remediation subsystem:

| Table Physical Name | Display Label | Purpose | Key Attributes |
| :--- | :--- | :--- | :--- |
| `cmdb_health_metric` | Health Metric | Definitions for health rules across the 3 C's. | `metric_type`, `sub_metric_type`, `active` |
| `cmdb_health_metric_status` | Health Metric Status | Aggregated scores and KPI percentages per CI class. | `class_name`, `completeness`, `correctness` |
| `cmdb_health_result` | CMDB Health Result | Granular audit failure log for an individual CI. | `ci`, `metric_type`, `sub_metric_type`, `status` |
| `reconciliation_duplicate_task` | De-duplication Task | Actionable task record tracking duplicate CI clusters. | `state`, `duplicate_ci_list`, `assigned_to` |
| `cmdb_remediation_task` | CMDB Remediation Task | General remediation task assigned to fix orphans or staleness. | `cmdb_health_result`, `assigned_to`, `state` |
| `cert_audit` | Certification Audit | Schedules recurring certification and attestation runs. | `name`, `table`, `frequency`, `last_run` |
| `cert_element` | Certification Element | Individual audit items presented to users for verification. | `cert_task`, `configuration_item`, `state` |

---

## 5. Practical Configuration Walkthrough: Tuning CMDB Health Rules

### Step 1: Configure Completeness Rules in CI Class Manager
1. Navigate to **Configuration > CI Class Manager**.
2. Expand the tree and select **Linux Server** (`cmdb_ci_linux_server`).
3. In the left panel, click **Health > Completeness**.
4. Set **Mandatory Fields**: Add `IP Address`, `Support Group`, and `Operating System`.
5. Set **Recommended Fields**: Add `Assigned to`, `Location`, and `CPU Count`.
6. Click **Save**.

### Step 2: Configure Staleness Rules
1. Under **Health**, select **Correctness > Staleness**.
2. Uncheck *Inherit from parent* if you need class-specific thresholds.
3. Set the **Staleness Threshold** to `45 days` (flag CIs whose `sys_updated_on` has not changed in 45 days).
4. Click **Save**.

### Step 3: Trigger the Health Audit Job Manually
1. Navigate to **System Definition > Scheduled Jobs**.
2. Locate and open **`CMDB Health Dashboard - Correctness Scorecard`**.
3. Click **Execute Now**.
4. Once completed, navigate to **Configuration > CMDB Health Dashboard** to review updated KPI scores.

---

## 6. Real-World Enterprise Troubleshooting Scenario

### The Problem: Correctness Score Crashes from 96% to 48%
**Symptom:** During a quarterly executive audit, the Enterprise CMDB Correctness score plummets overnight from 96% down to 48%. The dashboard reveals over 8,500 new **Orphan** records.

### Diagnosis
1. Navigate to **Configuration > Health Preferences > Health Results** (`cmdb_health_result`).
2. Filter the table:
   - `sub_metric_type = orphan`
   - `sys_created_on = Today`
3. Notice that 8,200 of the 8,500 failures belong to class `cmdb_ci_vm_instance`.
4. Inspect the orphan rule definition for `cmdb_ci_vm_instance`:
   - The orphan rule requires every VM to possess a relationship of type `Hosted on::Hosts` pointing to a parent in class `cmdb_ci_esx_server`.
5. Inspect recent Discovery logs:
   - A major infrastructure project upgraded VMware vCenter from 6.7 to 7.0 over the weekend.
   - The ServiceNow Discovery schedule for vCenter was updated with an invalid read-only service account that lacked permissions to query vCenter ESXi host cluster memberships.
   - Discovery successfully found the VMs via guest OS credentials, but failed to retrieve the hypervisor relationships. Because the relationship links were missing, the nightly CMDB Health job flagged all 8,200 VMs as orphans.

### Resolution Protocol
1. **Restore vCenter Discovery Privileges:** Update the VMware credential record with read access to the vCenter Host and Cluster hierarchy.
2. **Execute Targeted Discovery:** Run the vCenter discovery schedule. The probe populates the missing `Hosted on` records in `cmdb_rel_ci`.
3. **Execute Remediation Verification Script:**
   Verify that hypervisor relationships have been restored for the orphaned VMs:
   ```javascript
   (function verifyVMOrphans() {
       var orphanCount = 0;
       var vmGr = new GlideRecord('cmdb_ci_vm_instance');
       vmGr.addQuery('operational_status', 1); // Operational
       vmGr.query();
       
       while (vmGr.next()) {
           var relGr = new GlideRecord('cmdb_rel_ci');
           relGr.addQuery('child', vmGr.getValue('sys_id'));
           relGr.addQuery('type.name', 'Hosted on::Hosts');
           relGr.query();
           
           if (!relGr.hasNext()) {
               orphanCount++;
           }
       }
       gs.info('Remaining Unlinked VMs without Hypervisor Parent: ' + orphanCount);
   })();
   ```
4. **Re-run Health Calculation:** Execute the scheduled job `CMDB Health Dashboard - Correctness Scorecard`. The Correctness score immediately rebounds to 97%, and the stale `cmdb_health_result` orphan records are purged.

---

## 7. Best Practices and Antipatterns

### Best Practices
- **Establish Realistic Staleness Baselines:** Do not set staleness to 7 days if your discovery scans run bi-weekly. Align staleness thresholds with your longest legitimate discovery cadence (typically 30–45 days) plus an operational grace buffer.
- **Automate Remediation Assignment:** Configure **CMDB Remediation Rules** (`cmdb_remediation_rule`) to automatically assign orphan and duplicate tasks directly to the CI's `support_group` or `managed_by` owner rather than dumping them into a central CMDB administrator queue.
- **De-duplicate Before Establishing Relationships:** Never attempt to map complex business services over a CMDB riddled with duplicates. Resolve duplicate CIs first using the De-duplication Remediator.

### Architectural Antipatterns
- **Setting Unrealistic Mandatory Attributes:** Marking 25 attributes as mandatory on `cmdb_ci_hardware`. If discovery sources only supply 10, the dashboard will perpetually report near-zero completeness, leading teams to ignore health metrics entirely.
- **Deleting Duplicates Manually via List View:** Highlighting duplicate records in the list view and clicking "Delete". This breaks foreign key references in historical incidents, change records, and software licenses. Always use the formal **CI Remediator** to merge dependencies safely.
- **Ignoring Attestation Workflows:** Allowing air-gapped or non-discoverable operational assets to linger as stale indefinitely without requiring annual operational re-certification from system owners.
