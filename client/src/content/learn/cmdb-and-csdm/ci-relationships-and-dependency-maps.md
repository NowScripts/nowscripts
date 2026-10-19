# CI Relationships and Dependency Maps: Topology, Impact Analysis, and BSM Architecture

A Configuration Item stored in isolation provides limited operational value. The true power of the ServiceNow CMDB emerges from the connective tissue joining individual components into comprehensive architectural graphs: the **CI Relationship Model** (`cmdb_rel_ci`). By tracking dynamic technical dependencies, ServiceNow transforms disparate servers, databases, and microservices into cohesive operational maps that drive incident triage, automated change impact assessment, and business continuity.

---

## 1. The CI Relationships Architecture (`cmdb_rel_ci`)

Every dependency in ServiceNow is stored as a directional triple in the `cmdb_rel_ci` table:
1. **Parent (`parent`):** The upstream or consuming CI that relies upon or hosts another component.
2. **Type (`type`):** A reference to `cmdb_rel_type` defining the semantic nature of the link.
3. **Child (`child`):** The downstream or provider CI that supplies functionality, compute, or connectivity.

```
+-------------------------------------------------------------------------------------------------+
|                                 RELATIONSHIP DIRECTIONALITY                                     |
+-------------------------------------------------------------------------------------------------+
|                                                                                                 |
|   [ Parent CI: Web Application ]  ----( Parent Descriptor: "Depends on" )----> [ Child CI: DB ] |
|                                   <---( Child Descriptor: "Used by" )--------                   |
|                                                                                                 |
+-------------------------------------------------------------------------------------------------+
```

### Standard Relationship Types and Semantics (`cmdb_rel_type`)

In `cmdb_rel_type`, each record defines two complementary string descriptors: **Parent Descriptor** (how the parent views the child) and **Child Descriptor** (how the child views the parent).

| Relationship Type Name | Parent Descriptor | Child Descriptor | Typical Enterprise Use Case |
| :--- | :--- | :--- | :--- |
| **Runs on::Runs** | Runs on | Runs | Software process (`cmdb_ci_appl`) running on a Host OS (`cmdb_ci_server`). |
| **Depends on::Used by** | Depends on | Used by | Application Service depending on an Oracle DB or Redis Cache. |
| **Connects to::Connected by** | Connects to | Connected by | Microservice API connecting over TCP port to a payment gateway. |
| **Hosted on::Hosts** | Hosted on | Hosts | Virtual Machine (`cmdb_ci_vm_instance`) hosted on an ESXi Hypervisor (`cmdb_ci_esx_server`). |
| **Contains::Contained by** | Contains | Contained by | Storage Area Network director containing storage pools or physical disks. |
| **Members of::Member** | Members of | Member | Virtual server belonging to an F5 Load Balancer Pool. |

---

## 2. Multi-Tier Infrastructure Topology

To visualize how these relationships construct enterprise services, consider a mission-critical Customer Portal environment.

```mermaid
flowchart TD
    APP["App Service: Customer Portal\n(cmdb_ci_service_auto)"]
    
    WEB["Apache Web Server\n(cmdb_ci_web_server)"]
    TC["Tomcat Application Cluster\n(cmdb_ci_app_server)"]
    ORA["Oracle RAC Database\n(cmdb_ci_db_ora_instance)"]
    
    VM1["VM: web-prod-01\n(cmdb_ci_vm_instance)"]
    VM2["VM: app-prod-01\n(cmdb_ci_vm_instance)"]
    VM3["VM: db-prod-01\n(cmdb_ci_vm_instance)"]
    
    ESX["ESXi Host Cluster: vm-cluster-alpha\n(cmdb_ci_esx_server)"]
    SAN["SAN Array: pure-storage-tier1\n(cmdb_ci_storage_device)"]

    APP -->|"Depends on"| WEB
    APP -->|"Depends on"| TC
    APP -->|"Depends on"| ORA
    
    TC -->|"Connects to"| ORA
    
    WEB -->|"Runs on"| VM1
    TC -->|"Runs on"| VM2
    ORA -->|"Runs on"| VM3
    
    VM1 -->|"Hosted on"| ESX
    VM2 -->|"Hosted on"| ESX
    VM3 -->|"Hosted on"| ESX
    
    ESX -->|"Depends on"| SAN

    classDef service fill:#064e3b,stroke:#059669,stroke-width:2px,color:#fff;
    classDef runtime fill:#1e293b,stroke:#0284c7,stroke-width:1px,color:#fff;
    classDef compute fill:#0f172a,stroke:#38bdf8,stroke-width:1px,color:#e2e8f0;
    classDef storage fill:#334155,stroke:#f59e0b,stroke-width:2px,color:#fff;

    class APP service;
    class WEB,TC,ORA runtime;
    class VM1,VM2,VM3,ESX compute;
    class SAN storage;
```

When an alert triggers against `pure-storage-tier1`, the topology graph instantly propagates downstream degradation up through the hypervisors, virtual compute, database runtimes, and directly flags the customer-facing business service as impacted.

---

## 3. Dependency Views (BSM Maps) and Impact Analysis

### Navigating Dependency Views
ServiceNow's **Dependency Views** interface renders dynamic graph structures directly from `cmdb_rel_ci`. Engineers can:
- **Expand Upstream Impact:** Identify all Business Applications and Services that will experience downtime if a target component fails.
- **Trace Downstream Root Causes:** Starting from an impaired Application Service, isolate which low-level network interface, database tablespace, or virtual switch is failing.
- **Filter by Depth and Level:** Constrain traversal depth (e.g., 3 levels up, 2 levels down) to maintain performance across enterprise topologies exceeding 50,000 nodes.

### Automated Change Risk and Impact Calculation
During ITSM Change Management, proposed changes require rigorous impact analysis. When a technician links a CI (e.g., `SAN Array: pure-storage-tier1`) to a Change Request:
1. The platform executes the **Change Impact Assessment Engine** (`ChangeImpactCalculation`).
2. The engine traverses `cmdb_rel_ci` recursively upwards to find all dependent CIs.
3. Every traversed node is populated into the **Impacted Services / CIs** related list (`task_ci` and `change_request_impa_ci`).
4. The system calculates the **Change Risk Score**: if the affected leaf connects to high-criticality services (`cmdb_ci_service.bus_urgency = 1 - Critical`), the Change Request risk elevates automatically from "Moderate" to "High" or "Very High", enforcing mandatory CAB review.

---

## 4. Architecture Reference Table

The following system tables govern relationships, suggested connections, and task impact analysis:

| Table Physical Name | Display Label | Purpose | Key Attributes |
| :--- | :--- | :--- | :--- |
| `cmdb_rel_ci` | CI Relationships | Primary relational graph storage. | `parent`, `child`, `type`, `sys_id` |
| `cmdb_rel_type` | CI Relationship Types | Semantic descriptors for forward and reverse relationships. | `name`, `parent_descriptor`, `child_descriptor` |
| `cmdb_rel_type_suggest` | Suggested Relationships | Validation rules defining allowed relationships between class pairs. | `base_class`, `dependent_class`, `cmdb_rel_type` |
| `task_ci` | Task CIs | Associates CIs directly with Tasks (Incidents, Changes, Problems). | `task`, `ci_item` |
| `task_rel_ci` | Impacted CIs | Stores upstream impacted CIs identified via relationship traversal. | `task`, `ci_item`, `applied` |

---

## 5. Practical Configuration Walkthrough: Defining Suggested Relationships

To prevent technicians or legacy import scripts from establishing nonsensical relationships (e.g., linking a physical rack as "Running on" a web browser), ServiceNow uses **Suggested Relationships**.

### Step 1: Open CI Class Manager
1. Navigate to **Configuration > CI Class Manager**.
2. Expand the hierarchy tree and select **PostgreSQL Database** (`cmdb_ci_db_postgresql_instance`).

### Step 2: Navigate to Suggested Relationships
1. Under the class configuration menu, select **Suggested Relationships**.
2. Click **Add**.
3. Configure the suggestion rules:
   - **Relationship**: Select `Runs on::Runs`
   - **Target Class**: Select `Linux Server [cmdb_ci_linux_server]`
4. Add a second rule:
   - **Relationship**: Select `Connects to::Connected by`
   - **Target Class**: Select `Web Server [cmdb_ci_web_server]`
5. Click **Save**.

Now, when users click the **Relationships** editor on a PostgreSQL form, only valid parent-child pairings appear in the relationship assistant, eliminating data corruption.

---

## 6. Real-World Enterprise Troubleshooting Scenario

### The Problem: Circular Dependency Freezes Change Risk Engine
**Symptom:** Whenever infrastructure teams submit a Change Request targeting core network switches, the Change form hangs for over 60 seconds and throws an unhandled transaction timeout error: `Transaction cancelled: maximum execution time exceeded in ChangeImpactCalculation`.

### Diagnosis
1. An administrator runs an inspection query against `cmdb_rel_ci` filtered on the target switch:
   ```javascript
   // Diagnostic snippet to detect circular dependency
   var targetCi = 'a123f4bca9fe19810014b2d56d7870f2'; // Core Switch A
   var visited = {};
   
   function detectCycle(ciId, path) {
       if (visited[ciId]) {
           gs.error('CIRCULAR LOOP DETECTED at CI: ' + ciId + ' Path: ' + path.join(' -> '));
           return;
       }
       visited[ciId] = true;
       path.push(ciId);
       
       var rel = new GlideRecord('cmdb_rel_ci');
       rel.addQuery('child', ciId); // Traverse upstream
       rel.query();
       while (rel.next()) {
           detectCycle(rel.getValue('parent'), [].concat(path));
       }
   }
   detectCycle(targetCi, []);
   ```
2. The log prints:
   ```
   CIRCULAR LOOP DETECTED at CI: Core-SW-01 Path: Core-SW-01 -> Router-01 -> Firewall-Cluster -> Core-SW-01
   ```
3. **Root Cause Analysis:** A poorly written third-party discovery integration script imported bi-directional relationships: it created `Core-SW-01 -> Depends on -> Router-01` and simultaneously inserted `Router-01 -> Depends on -> Core-SW-01`. When the platform's Change Impact script attempted recursive graph traversal without cycle protection, it entered an infinite loop, exhausting memory and terminating the thread.

### Resolution Protocol
1. **Purge the Cyclic Link:** Execute a targeted script to delete the inverted relationship:
   ```javascript
   var badRel = new GlideRecord('cmdb_rel_ci');
   badRel.addQuery('parent', 'sys_id_of_router_01');
   badRel.addQuery('child', 'sys_id_of_core_sw_01');
   badRel.addQuery('type.name', 'Depends on::Used by');
   badRel.query();
   if (badRel.next()) {
       gs.warn('Deleting invalid inverted dependency link: ' + badRel.getValue('sys_id'));
       badRel.deleteRecord();
   }
   ```
2. **Configure IRE Relationship Rules:** Enforce Identification & Reconciliation Engine (IRE) validation on all incoming integration payloads so reverse dependencies are rejected automatically.
3. **Set Traversal Recursion Limit:** Verify platform system property `glide.cmdb.impact.max_depth` is set to a finite ceiling (recommended: `5` to `7`) to guard against unhandled network loops.

---

## 7. Best Practices and Antipatterns

### Best Practices
- **Adhere to Relationship Directionality Standards:** Always enforce `Parent = Consumer / Host` and `Child = Provider / Component`. For example:
  - *Correct:* Apache (Parent) `Runs on` Linux Server (Child).
  - *Incorrect:* Linux Server (Parent) `Runs on` Apache (Child).
- **Automate via Pattern Discovery & Service Mapping:** Manual relationship authoring degrades rapidly in dynamic cloud environments. Use ServiceNow Pattern Discovery and Service Mapping to auto-populate `cmdb_rel_ci` directly from TCP connections (`cmdb_rel_type: Connects to::Connected by`).
- **Prune Stale Relationships:** When CIs are retired (`operational_status = 6`), ensure automated cleanup cascades to delete or archive associated `cmdb_rel_ci` records.

### Architectural Antipatterns
- **Creating Redundant Direct Relationships:** Adding an explicit relationship between an Application Service and a low-level physical disk when intermediate relationships already exist (Service -> App -> VM -> Host -> Array -> Disk). This pollutes the dependency graph and inflates impact calculations.
- **Using Generic Relationship Types:** Overusing `Contains::Contained by` for every scenario instead of semantically accurate types like `Hosted on::Hosts` or `Runs on::Runs`. This breaks Service Mapping parsing logic.
- **Bi-Directional Insertion:** Manually inserting two records into `cmdb_rel_ci` for the same link (one parent->child and one child->parent). ServiceNow automatically calculates the inverse descriptor; creating dual records results in devastating graph cycles.
