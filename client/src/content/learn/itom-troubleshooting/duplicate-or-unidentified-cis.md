# Duplicate or Unidentified CIs: Mastering the Identification and Reconciliation Engine (IRE)

The ServiceNow Identification and Reconciliation Engine (IRE) is the foundational gatekeeper ensuring CMDB integrity. Every automated data ingestion vector—ServiceNow Horizontal Discovery, Service Mapping, Service Graph Connectors (SCCM, Jamf, Intune), and third-party REST APIs—must pass through the IRE before inserting or updating records in the Configuration Management Database (`cmdb_ci`).

When IRE configuration is flawed or source telemetry is inconsistent, two critical failure modes emerge:
1. **Unidentified CIs:** Ingested payloads fail identifier rule criteria and are rejected, leaving gaps in CMDB coverage.
2. **Duplicate CIs:** Multiple distinct records are created for the same physical or virtual asset, fragmenting incident history, distorting software licensing entitlements, and breaking Service Mapping dependencies.

This guide provides an architectural blueprint for diagnosing IRE identification failures, resolving duplicate CI tasks (`reconcile_duplicate_task`), and executing non-destructive CI consolidation.

---

## 1. Architectural Blueprint: The IRE Identification Pipeline

The IRE executes an ordered evaluation sequence. It matches an incoming payload against the target CI class's **Identification Rule** (`sys_ire_identification_rule`) and its child **Identifier Entries** (`sys_ire_identifier_entry`).

```mermaid
flowchart TD
    Payload["Incoming CI Payload\n(Discovery, SCCM, Intune, REST)"] --> ClassResolve["Identify Target Class\n(e.g., cmdb_ci_linux_server)"]
    ClassResolve --> RuleLookup["Fetch Active Identification Rule\n(Check class, then inherit from parent)"]
    
    RuleLookup --> Entry1{"Identifier Entry 1\n(e.g., Serial Number & Model)\nFound Match?"}
    
    Entry1 -- Match Found (1 CI) --> UpdateCI["Update Target CI\nApply Reconciliation Rules"]
    Entry1 -- Multiple Matches Found --> FlagDup["Flag IRE Duplicate Conflict!\nCreate reconcile_duplicate_task\nAbort/Update based on Rule"]
    
    Entry1 -- No Match Found --> Entry2{"Identifier Entry 2\n(e.g., Name + Domain)\nFound Match?"}
    
    Entry2 -- Match Found (1 CI) --> UpdateCI
    Entry2 -- Multiple Matches Found --> FlagDup
    
    Entry2 -- No Match Found --> Entry3{"Identifier Entry 3\n(e.g., MAC Address)\nFound Match?"}
    
    Entry3 -- Match Found (1 CI) --> UpdateCI
    Entry3 -- Multiple Matches --> FlagDup
    
    Entry3 -- No Match Found --> Fallback{"Can create\nnew CI?"}
    Fallback -- Yes --> InsertCI["Insert New CI Record\nin cmdb_ci table"]
    Fallback -- No --> Unidentified["Payload Rejected:\nUnidentified CI Error logged in syslog"]

    classDef proc fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    classDef match fill:#065f46,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef fail fill:#7f1d1d,stroke:#ef4444,stroke-width:2px,color:#fff;
    class Payload,ClassResolve,RuleLookup,Entry1,Entry2,Entry3,Fallback proc;
    class UpdateCI,InsertCI match;
    class FlagDup,Unidentified fail;
```

### Key ITOM Architecture Tables

| Table Name | System Table | Critical Fields | Operational Purpose |
| :--- | :--- | :--- | :--- |
| **Identification Rules** | `sys_ire_identification_rule` | `applies_to`, `active`, `enforce_attributes` | Top-level container linking a CI class to its identity definitions. |
| **Identifier Entries** | `sys_ire_identifier_entry` | `order`, `search_on_table`, `criterion_attributes`, `enforce_exact_match` | Granular matching criteria (e.g. Serial Number table, Name+FQDN). |
| **De-Duplication Tasks** | `reconcile_duplicate_task` | `short_description`, `state`, `assigned_to`, `duplicate_ci_count` | Operational tasks generated when IRE detects multiple CIs matching one identifier. |
| **De-Duplication Task Relations** | `reconcile_duplicate_task_relation` | `task`, `duplicate_ci`, `master_ci`, `action_taken` | M2M relationship tracking candidate duplicates linked to a task. |
| **Serial Numbers** | `cmdb_serial_number` | `serial_number`, `serial_number_type`, `cmdb_ci` | Specialized table searched by identifier entries for hardware matching. |
| **Network Adapters** | `cmdb_ci_network_adapter` | `mac_address`, `ip_address`, `cmdb_ci` | Subsidiary table checked for MAC address-based identification. |

---

## 2. Root Causes of Duplicate & Unidentified CIs

### Root Cause 1: Missing or Incomplete Serial Numbers
The primary out-of-the-box identifier entry for hardware (`cmdb_ci_hardware`) searches the child table `cmdb_serial_number`. 
- **The Failure Mode:** When Linux discovery scans an enterprise server where `dmidecode` is restricted due to sudo misconfiguration, the serial number returns blank or as a dummy placeholder (e.g., `"To Be Filled By O.E.M."`, `"Not Specified"`, `"0123456789"`, `"System Serial Number"`).
- **The Consequence:** The IRE falls through the serial number identifier entry down to lower-order rules (such as `Name` or `MAC Address`). If a secondary discovery tool (such as an agent-based scanner like Microsoft Intune) ingests the valid serial number later, it matches on Entry 1 and inserts a *new* record, generating a duplicate.

### Root Cause 2: MAC Address Flipping via VPNs and Virtual Adapters
- **The Failure Mode:** Laptops and virtual machines frequently instantiate virtual network adapters (Cisco AnyConnect, GlobalProtect, Docker `veth`, VMware NAT adapters). Many of these software adapters share identical, hardcoded MAC addresses across thousands of end-user endpoints (e.g., `00:05:9A:3C:7A:00`).
- **The Consequence:** If an identifier entry matches solely on `mac_address`, the IRE encounters a collision: incoming laptop "Host-B" matches the existing CMDB record for "Host-A" because both share the same VPN adapter MAC address. The IRE updates Host-A with Host-B's name and IP, triggering a chaotic "CI flipping" loop.

### Root Cause 3: Inconsistent Name Matching Across Multi-Source Ingestion
- **Source A (ServiceNow Discovery):** Ingests fully qualified domain names (FQDN) in lowercase: `web-prod-01.corp.internal`.
- **Source B (Azure Cloud Discovery):** Ingests short computer names in uppercase: `WEB-PROD-01`.
- If identifier entries do not enforce case-insensitivity or strip DNS domains, the IRE fails to reconcile the records, instantiating twin CIs for the identical compute node.

---

## 3. Resolving Duplicate CIs: Remediator Workflow

When IRE detects multiple existing CIs matching a single payload's identifier attributes, it writes an entry into **De-Duplication Tasks** (`reconcile_duplicate_task`). Never manually delete duplicate CI records via list views; doing so orphans linked incident, change, problem, and metric records.

```mermaid
flowchart LR
    Task["reconcile_duplicate_task\n(System Generated)"] --> LaunchRemediator["Open CMDB Duplicate Remediator\n(UI Action / Workspace)"]
    LaunchRemediator --> SelectMaster["Select Master CI\n(Most complete, active discovery source)"]
    SelectMaster --> FieldReconcile["Reconcile Attributes\n(Choose values from duplicate candidates)"]
    FieldReconcile --> ReparentRel["Re-parent Relationships\n(Move cmdb_rel_ci links to Master)"]
    ReparentRel --> ReparentTasks["Re-parent Operational Tasks\n(Incidents, Changes, Problems move to Master)"]
    ReparentTasks --> RetireDuplicates["Retire / Archive Duplicate CIs\n(Set operational_status = Retired)"]

    classDef step fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#fff;
    classDef final fill:#065f46,stroke:#10b981,stroke-width:2px,color:#fff;
    class Task,LaunchRemediator,SelectMaster,FieldReconcile,ReparentRel,ReparentTasks step;
    class RetireDuplicates final;
```

### Step-by-Step Remediation via Duplicate Remediator
1. Navigate to **Configuration > CMDB Data Management > De-Duplication Tasks**.
2. Open a pending de-duplication task. Review the duplicate CI candidates in the **Duplicate CIs** related list.
3. Click the UI Action **Remediate**. The wizard guides you through four automated steps:
   - **Step 1: Choose Master CI:** Select the CI record with the most comprehensive relationship topology and recent discovery timestamp.
   - **Step 2: Merge Attributes:** If a duplicate record contains a critical field (e.g., `asset_tag` or `assigned_to`) missing on the Master, copy it over.
   - **Step 3: Relationship & Cascade Re-parenting:** The engine automatically re-parents all historical records (`task_ci`, `incident.cmdb_ci`, `change_request.cmdb_ci`) and relationship tree links (`cmdb_rel_ci`) to the Master CI's `sys_id`.
   - **Step 4: Action on Duplicates:** Choose **Archive and Retire** (sets `operational_status = Retired` and `install_status = 7`) or **Delete** (permanent removal). Best practice is always to archive and retain historical data integrity.

---

## 4. Tuning IRE Rules & Simulating Identifiers

### Adding Invalid Serial Number Exclusions
To stop dummy manufacturer strings from generating duplicate hardware CIs, add the string to the **Invalid Serial Numbers** table (`cmdb_serial_number_invalid`).

When the IRE parses `cmdb_serial_number`, it ignores any string matching this table (e.g., `None`, `To Be Filled By O.E.M.`, `Default string`, `Not Applicable`), safely forcing the engine down to the next identifier entry.

### Testing Payloads with Identification Simulation
Never modify identifier rules directly in production without running the IRE Simulation API. You can test payload resolution directly using **Scripts - Background**:

```javascript
// Test IRE Payload Resolution via Diagnostic Simulation
(function simulateIREPayload() {
    var payload = {
        items: [
            {
                className: "cmdb_ci_linux_server",
                values: {
                    name: "srv-db-prod-01",
                    ip_address: "10.50.20.100",
                    ram: "32768",
                    os: "Red Hat Enterprise Linux"
                },
                lookup: [],
                related: [
                    {
                        className: "cmdb_serial_number",
                        values: {
                            serial_number: "VMware-42 1a 8b c9",
                            serial_number_type: "bios"
                        }
                    }
                ]
            }
        ]
    };

    var inputJson = JSON.stringify(payload);
    // Execute IRE in Simulation Mode (Dry-Run: does not commit database changes)
    var output = SNC.IdentificationEngineScriptableApi.identifyCI(inputJson);
    var resultObj = JSON.parse(output);

    gs.info('=== IRE Simulation Result ===');
    gs.info('Action: ' + resultObj.items[0].operation); // 'INSERT', 'UPDATE', or 'NO_CHANGE'
    gs.info('Target CI sys_id: ' + resultObj.items[0].sysId);
    if (resultObj.items[0].errors) {
        gs.error('IRE Errors: ' + JSON.stringify(resultObj.items[0].errors));
    }
})();
```

---

## 5. Real-World Troubleshooting Scenario

### Incident Context
An enterprise financial institution deployed Microsoft Defender for Endpoint alongside an existing ServiceNow Discovery schedule. Over the course of three weeks, the CMDB logged 4,200 new de-duplication tasks. IT service managers noticed that incident records were frequently linked to stale duplicate CIs that had no discovery updates for weeks.

### Diagnostic Protocol
1. **Inspecting De-Duplication Tasks:**
   - Navigated to `reconcile_duplicate_task.list`.
   - Filtered by `short_description LIKE cmdb_ci_win_server`.
   - Opened task `DUP0014298`. It grouped two CIs: `SRV-APP-PROD-01` (sys_id A) and `srv-app-prod-01.corp.internal` (sys_id B).
2. **Reviewing IRE Identifier Entries:**
   - Navigated to **Configuration > Identification/Reconciliation > CI Identifiers**.
   - Inspected the identifier rule for **Hardware** (`cmdb_ci_hardware`).
   - Entry 1: Evaluated `cmdb_serial_number`. Both CIs had the serial number `"0000000000"`.
   - The virtual machine template used in the on-premises hypervisor had not been configured to generate unique SMBIOS UUIDs; all cloned VMs returned a dummy string of 10 zeros.
   - Because `"0000000000"` was not registered in `cmdb_serial_number_invalid`, the IRE matched the first VM discovered with that string and triggered a duplicate conflict for every subsequent server.
3. **Remediation:**
   - Added `"0000000000"` to the **Invalid Serial Numbers** table (`cmdb_serial_number_invalid`).
   - Updated the hypervisor deployment script to enforce unique virtual machine UUID generation (`uuid.action = "create"` in VMware VMX configurations).
   - Executed the CMDB Duplicate Remediator on all 4,200 tasks: merged attributes, reparented historical incident/change references, and retired the redundant duplicates.
   - Re-executed Discovery. The servers identified cleanly using their secondary identifier: `Name + Domain`.

---

## 6. Best Practices & Antipatterns

| Operational Area | Recommended Best Practice | High-Risk Antipattern |
| :--- | :--- | :--- |
| **Duplicate Remediation** | Use the **CMDB Duplicate Remediator** wizard to preserve relational integrity and operational history. | Running raw background delete scripts (`gr.deleteRecord()`) against duplicate CIs. |
| **Virtual Adapters** | Disable MAC address identification for virtual network adapters by filtering out VPN and hypervisor virtual MACs. | Permitting generic VPN MAC addresses (e.g. Cisco AnyConnect) to serve as primary hardware identifiers. |
| **Serial Numbers** | Keep `cmdb_serial_number_invalid` populated with vendor placeholder strings and dummy values. | Leaving dummy serial numbers active, allowing hundreds of distinct servers to collide on one entry. |
| **Rule Modification** | Inherit identification rules from parent classes (e.g., `cmdb_ci_hardware`) whenever possible. | Creating customized, competing identification rules on leaf classes without comprehensive testing. |
| **De-Duplication Governance** | Schedule weekly reviews of `reconcile_duplicate_task` records; establish operational SLAs for CMDB owners. | Ignoring de-duplication tasks, allowing duplicates to compound into tens of thousands of orphaned records. |
