# CMDB Identification and Reconciliation Engine (IRE): Multi-Source Governance and CMDB 360

In modern enterprise IT environments, the CMDB ingests data from dozens of disparate telemetry sources: ServiceNow Discovery, Service Graph Connectors (Microsoft SCCM, Microsoft Intune, Dynatrace, Tanium), cloud collectors (AWS, Azure, GCP), and legacy CSV spreadsheets. Without a centralized, deterministic ingestion gateway, these competing data feeds will overwrite each other's attributes, create hundreds of duplicate records, and corrupt operational relationships.

The **Identification and Reconciliation Engine (IRE)** is the mandatory platform subsystem that governs all data entry into the CMDB. It guarantees data integrity through two primary functions:
1. **Identification:** Identifying whether an incoming CI payload matches an existing record in the database using deterministic priority rules.
2. **Reconciliation:** Determining which data source possesses the authoritative privilege to update specific attributes on that CI.

---

## 1. The IRE Processing Pipeline

Every Discovery probe, Service Graph Connector, and REST/ETL integration submits a structured JSON payload to the IRE API (`createOrUpdateCI`). The engine evaluates the payload through a strict multi-stage pipeline:

```mermaid
flowchart TD
    PAYLOAD["Incoming Ingestion Payload\n(JSON: Discovery, SCCM, Tanium)"] --> VALIDATE{"Schema & Payload\nValidation"}
    
    VALIDATE -->|Valid| IDENTIFY["Identification Phase\n(sys_ire_identification_rule)"]
    VALIDATE -->|Malformed| REJECT["Log Error & Reject\n(sys_ire_result)"]
    
    IDENTIFY --> RULE1{"Match Priority 1?\n(Serial Number)"}
    RULE1 -->|Yes| MATCH["Match Located\n(Existing CI Found)"]
    RULE1 -->|No| RULE2{"Match Priority 2?\n(MAC Address)"}
    
    RULE2 -->|Yes| MATCH
    RULE2 -->|No| RULE3{"Match Priority 3?\n(Name + Domain)"}
    
    RULE3 -->|Yes| MATCH
    RULE3 -->|No| INSERT["Insert New CI\n(New sys_id Created)"]
    
    MATCH --> RECONCILE["Reconciliation Phase\n(sys_ire_reconciliation_rule)"]
    
    RECONCILE --> AUTH{"Is Discovery Source Authorized\nfor Target Attribute?"}
    AUTH -->|Authorized (Higher Priority)| WRITE["Update Target Attributes\nin cmdb_ci"]
    AUTH -->|Denied (Lower Priority)| DISCARD["Discard Specific Attribute\nUpdate (Retain Winner)"]
    
    WRITE --> MULTISOURCE["Record Raw Source Data\n(sys_multisource_data / CMDB 360)"]
    DISCARD --> MULTISOURCE
    INSERT --> MULTISOURCE

    classDef input fill:#0f172a,stroke:#38bdf8,stroke-width:1px,color:#fff;
    classDef engine fill:#1e293b,stroke:#0284c7,stroke-width:2px,color:#fff;
    classDef decision fill:#334155,stroke:#f59e0b,stroke-width:1px,color:#fff;
    classDef output fill:#064e3b,stroke:#059669,stroke-width:2px,color:#fff;
    classDef reject fill:#7f1d1d,stroke:#ef4444,stroke-width:1px,color:#fff;

    class PAYLOAD input;
    class IDENTIFY,RECONCILE,MULTISOURCE engine;
    class VALIDATE,RULE1,RULE2,RULE3,AUTH decision;
    class MATCH,INSERT,WRITE output;
    class REJECT,DISCARD reject;
```

---

## 2. Identification Rules and Identifiers

An **Identifier** (`sys_ire_identification_rule`) defines the matching criteria for a specific CI class. It contains ordered **Identifier Entries** (`sys_ire_identifier_entry`), each evaluated in sequential priority order until a single, unambiguous match is found.

### Anatomy of Hardware Identification Criteria

For the foundational class `cmdb_ci_hardware`, ServiceNow delivers standardized out-of-the-box identifier entries:

| Priority | Criterion Type | Matching Attributes | Condition / Logic |
| :---: | :--- | :--- | :--- |
| **10** | Criterion (Attribute) | `serial_number_type`, `serial_number` | Serial Number must not be empty or blacklisted (e.g., `To be filled by O.E.M.`, `Default string`). |
| **20** | Criterion (Related Table) | `cmdb_serial_number.serial_number` | Matches against secondary serial numbers recorded in child chassis tables. |
| **30** | Criterion (Attribute) | `mac_address` | Matches physical MAC address of active management network adapters. |
| **40** | Criterion (Attribute) | `name`, `dns_domain` | Fallback: Fully Qualified Domain Name (FQDN) combination. |
| **50** | Criterion (Attribute) | `name` | Lowest priority: Plain host name (evaluated only if domain is null). |

> [!IMPORTANT]
> If an identifier entry matches **multiple** existing CIs in the database, the IRE immediately aborts identification with a `MULTI_MATCH` error to prevent data corruption. It flags the existing CIs for de-duplication rather than guessing.

---

## 3. Reconciliation Rules and Multisource CMDB (CMDB 360)

### Reconciliation Rules (`sys_ire_reconciliation_rule`)
While Identification finds *which* CI to update, Reconciliation dictates *who* is allowed to update each attribute.

In an enterprise where Microsoft SCCM scans workstations daily and ServiceNow Discovery sweeps the data center weekly:
- We want **SCCM** to own the `os_version` and installed software on workstations.
- We want **ServiceNow Discovery** to own `ip_address`, `mac_address`, and network switch ports.
- We want to **block manual user edits** from overriding automated discovery.

```
+-------------------------------------------------------------------------------------------------+
|                               RECONCILIATION PRIORITY MATRIX                                    |
+-------------------------------------------------------------------------------------------------+
| Target Class: Linux Server [cmdb_ci_linux_server]                                               |
|                                                                                                 |
| Attribute: `ip_address`                                                                         |
| Priority 1: ServiceNow Discovery (Rank 100)                                                     |
| Priority 2: Tanium Service Graph (Rank 200)                                                     |
| Priority 3: Manual Entry (Rank 900)                                                             |
|                                                                                                 |
| Attribute: `ram`, `cpu_count`                                                                   |
| Priority 1: VMware vCenter Collector (Rank 100)                                                 |
| Priority 2: ServiceNow Discovery (Rank 200)                                                     |
+-------------------------------------------------------------------------------------------------+
```

### Multisource CMDB (CMDB 360)
Historically, when a data source was denied reconciliation rights, its data was discarded. With **Multisource CMDB** (`sys_multisource_data`), ServiceNow records the raw, un-reconciled values submitted by every discovery source:
- If Discovery reports RAM as 32 GB, but vCenter reports 64 GB, both values are recorded in Multisource storage with their respective discovery source timestamps.
- If the primary discovery source fails or is decommissioned, the platform can immediately recompute the authoritative value from the next highest priority source without rescanning.

---

## 4. Architecture Reference Table

The following system tables power the IRE framework:

| Table Physical Name | Display Label | Purpose | Key Attributes |
| :--- | :--- | :--- | :--- |
| `sys_ire_identification_rule` | CI Identifiers | Master identifier records bound to specific CI classes. | `name`, `applies_to`, `active` |
| `sys_ire_identifier_entry` | Identifier Entries | Ordered matching criteria evaluated during identification. | `identifier`, `priority`, `attributes` |
| `sys_ire_reconciliation_rule` | Reconciliation Rules | Rules governing attribute update authorization per source. | `applied_to`, `discovery_source`, `priority` |
| `sys_ire_reconcile_attr` | Reconciliation Attributes | Maps specific table columns to a reconciliation rule. | `reconciliation_rule`, `column_name` |
| `sys_object_source` | Object Sources | Tracks external source IDs mapped to internal ServiceNow CIs. | `id` (source key), `name` (source), `target_sys_id` |
| `sys_multisource_data` | Multisource Data | Stores raw attribute values from each discovery stream. | `source`, `target_sys_id`, `field`, `raw_value` |

---

## 5. Practical Configuration Walkthrough: Testing IRE Ingestion via Script

You can test identification and reconciliation directly without launching MID servers by executing an IRE payload through `IdentificationEngine.createOrUpdateCI` in **System Definition > Scripts - Background**.

```javascript
(function testIREPayload() {
    var payload = {
        items: [
            {
                className: 'cmdb_ci_linux_server',
                values: {
                    name: 'srv-app-prod01',
                    ip_address: '10.200.45.10',
                    mac_address: '00:50:56:a1:b2:c3',
                    serial_number: 'VMware-42 1a 88 f1-77',
                    ram: '16384',
                    os: 'Red Hat Enterprise Linux',
                    os_version: '8.6'
                }
            }
        ]
    };

    var discoverySource = 'ServiceNow'; // Authoritative discovery source
    var jsonPayload = JSON.stringify(payload);
    
    // Execute IRE Engine API
    var resultString = sn_cmdb.IdentificationEngine.createOrUpdateCI(discoverySource, jsonPayload);
    var resultObj = JSON.parse(resultString);

    gs.info('IRE Execution Status: ' + JSON.stringify(resultObj, null, 2));
    
    if (resultObj.items && resultObj.items[0]) {
        var item = resultObj.items[0];
        gs.info('Operation Performed: ' + item.operation); // 'INSERT' or 'UPDATE'
        gs.info('Resolved CI sys_id: ' + item.sysId);
        gs.info('Identifier Applied: ' + item.identifierName);
    }
})();
```

---

## 6. Real-World Enterprise Troubleshooting Scenario

### The Problem: Chronic Duplicate Server Generation
**Symptom:** Every evening, after both the SCCM Service Graph Connector and the native IP-based ServiceNow Discovery schedule execute, duplicate records appear for dozens of virtual Linux and Windows servers in the CMDB Health Dashboard.

### Diagnosis
1. Open the CMDB De-Duplication Console (**Configuration > De-duplication Tasks**).
2. Inspect the duplicate pair for server `srv-db-01.corp.local`:
   - CI Record A (Created by SCCM): `serial_number` = `421A88F1-77BC-8812-9A4B-33C1488FA120`
   - CI Record B (Created by Discovery): `serial_number` = `VMware-42 1a 88 f1 77 bc 88 12-9a 4b 33 c1 48 8f a1 20`
3. Inspect `sys_object_source`:
   - Both integrations created different `sys_object_source` records pointing to different `target_sys_id` values.
4. **Root Cause Analysis:** 
   - VMware vCenter and WMI format serial numbers differently. SCCM strips the `VMware-` prefix and spaces, while generic SSH discovery extracts the raw BIOS UUID string with the `VMware-` prefix intact.
   - The IRE Identifier Entry evaluated the raw strings for exact equality: `421A88F1...` != `VMware-42 1a...`.
   - Because serial numbers failed to match, and MAC addresses on virtual NICs were either missing in the SCCM payload or tied to a secondary adapter, the IRE fell through and inserted a duplicate record.

### Resolution Protocol
1. **Activate Serial Number Normalization Pre-Processing:**
   ServiceNow provides the out-of-the-box script include `DiscoverySerialFilter` and normalization rules to strip formatting quirks. Ensure serial number sanitization executes before IRE payload submission.
2. **Standardize Fallback Identifier Entry:**
   In the CI Class Manager for `Hardware`, tune the **Name + Domain** criterion:
   - Ensure the rule uses **Criterion Type: Criterion** with `name` and `dns_domain`.
   - Enable **Case Insensitive Lookup** on the identifier rule.
3. **Execute CI Remediator:**
   Use the CMDB De-duplication Remediator to merge the existing duplicate CIs:
   - Designate Record B as the Master CI.
   - Automatically re-parent related software, incidents, and relationships from Record A to Record B.
   - Retire and archive Record A.

---

## 7. Best Practices and Antipatterns

### Best Practices
- **Route ALL Ingestion Through IRE:** Never use raw `GlideRecord.insert()` or legacy Transform Maps with direct table targets to populate CMDB tables. Always direct imports to the IRE API or use **Integration Commons for CMDB / IntegrationHub ETL**.
- **Configure Granular Reconciliation Rules:** Set up reconciliation rules down to specific attributes rather than blanket class-level permissions. Allow specialized tools (e.g., Tanium for software, vCenter for hypervisor hardware) to own their authoritative fields.
- **Maintain Serial Number Exclusion Tables:** Populate the `cmdb_serial_number_format` and invalid serial tables with dummy values (`None`, `Unknown`, `To be filled by O.E.M.`) to prevent IRE from matching thousands of devices against a single generic serial string.

### Architectural Antipatterns
- **Lowering Identification Thresholds to Just "Name":** Allowing standalone hostname matches across enterprise networks with multiple domains. This causes dev, staging, and production servers sharing the name `app-server-01` to continuously overwrite each other.
- **Direct SQL / REST Writes to `cmdb_ci`:** Writing directly via Table REST API (`/api/now/table/cmdb_ci_server`) without IRE headers. This bypasses de-duplication, ignores reconciliation rules, and triggers audit non-compliance.
- **Overriding IRE in Transform Scripts:** Disabling IRE identification to "force insert" records quickly during project delivery. This creates technical debt that takes months to untangle.
