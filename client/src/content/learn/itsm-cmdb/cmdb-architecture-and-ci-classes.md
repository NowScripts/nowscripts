# CMDB Architecture & CI Classes

## Overview & Executive Summary

The **Configuration Management Database (CMDB)** is the foundational data repository of the entire ServiceNow platform. Unlike a static asset inventory spreadsheet that records what the organization purchased and how much it cost, the CMDB captures **Configuration Items (CIs)** and the **dynamic operational relationships** connecting them. It answers mission-critical questions during outages, changes, and security incidents: *What hardware and software deliver this customer-facing digital service? Who is the system owner? If this database cluster fails, which business capabilities degrade?*

When properly designed and governed, the CMDB transforms chaotic IT environments into transparent, service-aware ecosystems. This lesson breaks down the CMDB's underlying database architecture, class inheritance hierarchy, fundamental tables, data modeling paradigms centered on operational questions, and enterprise-grade design principles.

---

## 1. What is a CMDB?

A **Configuration Management Database** is a purpose-built database that stores records of Configuration Items (CIs) and maps the dependencies between them throughout their operational lifecycles.

```
       ITSM (Incidents, Changes, Problems, Releases)
                         │
                         ▼
        ┌──────────────────────────────────┐
        │     ServiceNow CMDB Engine       │
        │  ┌────────────┐  ┌─────────────┐ │
        │  │ CI Records │  │Relationship │ │
        │  │ (Hardware, │◄─┤ Definitions │ │
        │  │  Apps, DB) │  │  (cmdb_rel) │ │
        │  └────────────┘  └─────────────┘ │
        └──────────────────────────────────┘
                         ▲
                         │ Fed by
        ┌────────────────┴─────────────────┐
        │ IRE (Identification & Reconcile) │
        │ Discovery | Integrations | SG-C  │
        └──────────────────────────────────┘
```

### CMDB vs. Asset Management: The Critical Distinction

A common enterprise anti-pattern is confusing **Asset Management (HAM/SAM)** with **Configuration Management (CMDB)**. They represent two distinct lenses on the same physical or virtual entities:

| Feature / Dimension | Asset Management (`alm_asset`) | Configuration Management (`cmdb_ci`) |
| :--- | :--- | :--- |
| **Primary Focus** | Financial, contractual, lifecycle ownership | Operational state, runtime dependencies, service delivery |
| **Key Questions** | How much did it cost? Is the warranty active? Who holds the lease? | Is the daemon running? What upstream service breaks if this reboots? |
| **Lifecycle States** | In Stock, In Transit, Retired, Disposed | Installed, In Maintenance, Operational, Retired |
| **Core Identifiers** | Purchase Order #, Asset Tag, Serial #, Cost Center | IP Address, Hostname, FQDN, MAC Address, Process PID |
| **Relationship Model** | Hierarchical financial rollups (parent asset, contract) | Multidimensional dependency topology (Runs on, Connects to, Depends on) |

ServiceNow synchronizes these two tables bi-directionally via the **Asset-CI Mapping** engine:
- Creating a physical server CI can automatically generate a corresponding `alm_hardware` asset.
- Updating asset operational status cascades to the CI install status, and vice versa.

---

## 2. Core CMDB Data Model & Inheritance Hierarchy

ServiceNow implements the CMDB using **Object-Oriented Table Inheritance**. A root table provides universal fields, and child tables extend it to inherit base attributes while introducing specialized characteristics.

```mermaid
classDiagram
    direction TB
    class cmdb {
        +sys_id: GUID
        +name: String
        +sys_created_on: GlideDateTime
    }
    class cmdb_ci {
        +name: String
        +asset: Reference
        +install_status: Choice
        +operational_status: Choice
        +owned_by: Reference(sys_user)
        +support_group: Reference(sys_user_group)
        +change_control: Reference(sys_user_group)
        +ip_address: String
        +mac_address: String
    }
    class cmdb_ci_hardware {
        +serial_number: String
        +chassis_type: Choice
        +model_id: Reference(cmdb_model)
        +default_gateway: IP
    }
    class cmdb_ci_computer {
        +os: String
        +os_version: String
        +cpu_count: Integer
        +ram: Integer
        +disk_space: Float
    }
    class cmdb_ci_server {
        +host_name: String
        +is_virtual: Boolean
        +used_for: Choice (Production, Non-Prod)
    }
    class cmdb_ci_win_server {
        +os_service_pack: String
        +domain: String
    }
    class cmdb_ci_linux_server {
        +kernel_release: String
        +distribution: String
    }
    class cmdb_ci_appl {
        +version: String
        +install_directory: String
        +edition: String
        +running_process: String
    }
    class cmdb_rel_ci {
        +parent: Reference(cmdb_ci)
        +child: Reference(cmdb_ci)
        +type: Reference(cmdb_rel_type)
        +connection_strength: Choice
    }

    cmdb <|-- cmdb_ci
    cmdb_ci <|-- cmdb_ci_hardware
    cmdb_ci <|-- cmdb_ci_appl
    cmdb_ci_hardware <|-- cmdb_ci_computer
    cmdb_ci_computer <|-- cmdb_ci_server
    cmdb_ci_server <|-- cmdb_ci_win_server
    cmdb_ci_server <|-- cmdb_ci_linux_server
    cmdb_ci .. cmdb_rel_ci : Parent/Child Links
```

### Table Structure Breakdown

#### 1. Root Base: `cmdb`
- The absolute base class for all configuration data.
- Defines basic system attributes (`sys_id`, `name`, tracking timestamps).
- Rarely accessed directly by administrators.

#### 2. Base Configuration Item: `cmdb_ci`
- The foundational table for any operational item that can be impacted by a ticket or change.
- **Universal Fields**:
  - `name`: Display name of the CI.
  - `install_status` / `operational_status`: Current lifecycle phase.
  - `owned_by`: Primary business owner (`sys_user`).
  - `support_group`: The L2/L3 support team responsible for break-fix incidents (`sys_user_group`).
  - `change_control`: The CAB or engineering team governing modifications (`sys_user_group`).
  - `asset`: 1-to-1 link to `alm_asset`.

#### 3. Physical & Virtual Devices: `cmdb_ci_hardware`
- Extends `cmdb_ci`.
- Adds physical infrastructure attributes: `serial_number`, `model_id`, `chassis_type`, `default_gateway`.
- Shared ancestor for network gear, storage filers, power units, and computing nodes.

#### 4. Compute Platforms: `cmdb_ci_computer` & `cmdb_ci_server`
- `cmdb_ci_computer` extends `cmdb_ci_hardware`: Adds operating system metrics (`os`, `os_version`, `cpu_count`, `ram`, `disk_space`).
- `cmdb_ci_server` extends `cmdb_ci_computer`:
  - `is_virtual`: Distinguishes bare metal from ESXi or cloud instances.
  - `used_for`: Operational environment tier (`Production`, `Test`, `Development`, `DR`).
  - Child tables branch out: `cmdb_ci_win_server`, `cmdb_ci_linux_server`, `cmdb_ci_solaris_server`, `cmdb_ci_esx_server`.

#### 5. Software & Applications: `cmdb_ci_appl`
- Extends `cmdb_ci` directly (NOT hardware).
- Represents running software installations (e.g., Apache Tomcat, Oracle RDBMS, Microsoft IIS).
- Key fields: `version`, `edition`, `install_directory`, `port`, `running_process_command`.

#### 6. Relationships: `cmdb_rel_ci`
- Decoupled association table connecting any two `cmdb_ci` records.
- Schema:
  - `parent`: Reference to upstream CI (`cmdb_ci`).
  - `child`: Reference to downstream CI (`cmdb_ci`).
  - `type`: Reference to relationship descriptor (`cmdb_rel_type`).

---

## 3. Modeling Around Operational Questions

A critical architectural failure in CMDB implementations is **over-collecting trivial data** while failing to answer core operational questions. Every class and attribute added to your CMDB should directly support incident triaging, problem root cause analysis, or change collision detection.

### The Operational Question Framework

```mermaid
flowchart TD
    Q1["What is breaking?"] --> A1["Identity & Telemetry<br/>• FQDN / IP Address<br/>• Health State / Alerts"]
    Q2["Who owns it?"] --> A2["Governance & Support<br/>• Support Group (Incident assignment)<br/>• Change Control Group (CAB approval)<br/>• Business Owner (Escalation)"]
    Q3["What depends on it?"] --> A3["Service Topology<br/>• Upstream Business Service<br/>• Downstream Shared Infrastructure<br/>• Customer Impact Threshold"]
    Q4["What changed recently?"] --> A4["Audit & Change Corroboration<br/>• Linked Closed Changes in last 48h<br/>• Unauthorized file/config drifts"]
```

### Concrete Enterprise Example: Modeling a Web Payment Service

Consider an online checkout platform: **Payment Gateway Service**.

```
             [cmdb_ci_service_discovered]
              Global E-Commerce Checkout
                         │
                    Depends on
                         ▼
             [cmdb_ci_appl]
              Node.js API Microservice
                         │
                      Runs on
                         ▼
             [cmdb_ci_linux_server]
              prd-app-srv01.corp.internal
                         │
                     Hosted on
                         ▼
             [cmdb_ci_vm_instance]
              AWS EC2 i-09a8b7c6d5e4f3
```

When an alert triggers stating *EC2 instance `i-09a8b7c6d5e4f3` CPU utilization is 100%*, an engineer can instantly deduce:
1. **Target**: Hardware instance `i-09a8b7c6d5e4f3` running Linux server `prd-app-srv01`.
2. **Impact**: `Node.js API Microservice` is stalling, causing outages for `Global E-Commerce Checkout`.
3. **Routing**: Immediately route the Major Incident to the **Payment Core Platform Support Group**, not the generic cloud ops team.

---

## 4. Class Inheritance: Flattened Tables vs. TPP/TPC

In the ServiceNow relational database (MariaDB/MySQL engine under the hood), the table storage architecture for CMDB classes utilizes **Table Per Partition (TPP)** or **Table Per Class (TPC)**:

1. **Table Per Hierarchy (TPH) / Flattened Table (`cmdb$par1`)**:
   - Starting in the Geneva and Helsinki releases, ServiceNow transitioned the CMDB to a flattened model.
   - All extended classes of `cmdb_ci` physically share large database partitions with sparse columns.
   - **Performance Benefit**: Querying across all servers (`SELECT * FROM cmdb_ci_server`) does not require multi-table relational SQL JOINs across `cmdb`, `cmdb_ci`, `cmdb_ci_hardware`, and `cmdb_ci_computer`. The query hits an optimized indexed partition.

> [!NOTE]
> Because of this flattened engine, custom attributes created on a low-level child class consume column space on the shared partition. Always follow Common Service Data Model (CSDM) standards before introducing custom fields.

---

## 5. Hands-on Configuration: Extending a CI Class

When enterprise requirements dictate storing a new category of technology not covered out-of-the-box (e.g., specialized IoT Gateway devices), follow standard CI class extension procedures.

### Step-by-Step: Creating a Custom CI Class

1. Navigate to **Configuration > CI Class Manager**.
2. Click **Hierarchy** and expand `Configuration Item` > `Hardware` > `Computer`.
3. Click **Add Child Class**:
   - **Label**: `IoT Edge Gateway`
   - **Name**: `u_cmdb_ci_iot_gateway`
   - **Extends Table**: `cmdb_ci_computer` (or `cmdb_ci_hardware` if it does not run a standard OS)
4. Define Class Attributes:
   - `u_firmware_version` (String, 40)
   - `u_edge_protocol` (Choice: MQTT, CoAP, OPC-UA)
   - `u_cellular_imei` (String, 30)
5. Configure Identification Rules (IRE):
   - Choose Criterion: `Serial Number` or `MAC Address`.
6. Configure Suggested Relationships:
   - `IoT Edge Gateway` **Connects to::Connected by** `cmdb_ci_ip_router`.

```
Nav Path: System Definition > Tables (or CI Class Manager)
Best Practice: ALWAYS use CI Class Manager instead of sys_db_object to ensure IRE rules,
iconography, and health metrics are registered simultaneously.
```

---

## 6. Real-World Scenario: The Over-Engineered CMDB Failure

### The Enterprise Pitfall
A multinational bank attempted to populate every software package, Windows registry key, browser plugin, and USB peripheral into their CMDB via an unconstrained agent discovery sweep. Within 6 months:
- The `cmdb_ci` table exploded from 120,000 to 18,000,000 records.
- 94% of records had no support group, no change control, and no relationships.
- Incident forms lagged by 4.2 seconds when opening the Configuration Item lookup modal.
- Service desk technicians gave up on selecting CIs, defaulting to selecting generic placeholder records like "Other CI".

### The Remediation Strategy
1. **Prune Non-Actionable Data**:
   - Transition desktop software products to Software Asset Management (`cmdb_sam_sw_install`) rather than standalone `cmdb_ci_appl` records.
   - Set purge jobs for stale endpoints not checked in for > 90 days.
2. **Apply the "Ticketability Rule"**:
   - If a CI cannot independently be the root cause of a P1/P2 incident or the target of an RFC, it should **not** exist as a standalone CI record in `cmdb_ci`. Store it as a child component attribute or inventory asset instead.
3. **Enforce Ownership Gates**:
   - Automated scripts flagged any CI lacking a valid `support_group`. Unassigned CIs were quarantined in a non-operational queue.

---

## 7. Best Practices & Common Anti-Patterns

### Best Practices
- **Adhere to the Common Service Data Model (CSDM)**: Model applications in `cmdb_ci_appl`, application services in `cmdb_ci_service_auto` / `cmdb_ci_service_discovered`, and business services in `cmdb_ci_service_business`.
- **Inherit Rather Than Duplicate**: Never create a custom field `u_ip_address` on `cmdb_ci_server` when `ip_address` already exists on the ancestor `cmdb_ci`.
- **Use CI Class Manager**: Perform all class creations, identification rule tuning, and relationship suggestions inside CI Class Manager to preserve schema consistency.
- **Normalize Names via IRE**: Ensure hostnames and FQDNs are normalized (e.g., lowercased, stripped of trailing domains) before saving records.

### Anti-Patterns to Avoid
> [!WARNING]
> - **Modifying OOTB Base Columns**: Modifying label or type definitions on core fields like `cmdb_ci.install_status` breaks automated Discovery, CSDM, and ITOM health dashboards.
> - **Flattening into One Class**: Dumping network firewalls, virtual machines, and cloud buckets into `cmdb_ci` with freeform text descriptions destroys reporting fidelity and dependency mapping.
> - **Manual CI Population at Scale**: Never allow administrators to manually import CSVs into core CI classes without running them through the Identification and Reconciliation Engine (IRE).

---

## 8. Troubleshooting Scenarios

| Issue Symptom | Root Cause | Remediation Procedure |
| :--- | :--- | :--- |
| Lookups on `incident.cmdb_ci` are taking > 5 seconds to load. | Unindexed custom search fields or excessive table fragmentation on `cmdb_ci`. | Create a composite database index on the most frequently searched attributes (e.g., `name`, `ip_address`, `serial_number`). |
| Duplicate CIs appear for the same virtual server after every cloud sync. | Misconfigured IRE Identification Rules or missing Serial Number / BIOS UUID. | Navigate to **CI Class Manager > CI Class > Identification Rule**. Add a secondary identifier rule incorporating MAC address or Cloud Resource ID. |
| Fields visible on `cmdb_ci_server` are missing from `cmdb_ci_linux_server`. | Form view layouts differ between parent and child table. | Configure Form Layout on `cmdb_ci_linux_server` and check "Inherit form layout from parent" or explicitly add the inherited fields. |

---

## 9. Interview Questions & Detailed Model Answers

### Q1: What is the architectural difference between `cmdb_ci` and `cmdb_rel_ci`?
**Model Answer:**
`cmdb_ci` is an entity-table storing individual Configuration Items and their discrete attributes (e.g., hostname, RAM, IP address, operational status). `cmdb_rel_ci` is an associative relationship table implementing a directed graph between CIs. It contains three primary fields: `parent` (upstream CI), `child` (downstream CI), and `type` (the semantic relationship descriptor, such as "Runs on::Runs"). This decoupling enables an $M:N$ (many-to-many) graph topology without cluttering CI table schemas with relational foreign keys.

### Q2: Why does ServiceNow recommend against creating new base tables for technical components?
**Model Answer:**
Creating standalone custom tables (e.g., `u_cloud_database`) instead of extending the `cmdb_ci` hierarchy breaks native platform features. Extending `cmdb_ci` ensures automatic access to:
1. Core ITSM reference fields (`support_group`, `change_control`).
2. IRE (Identification & Reconciliation Engine).
3. Dependency Views and BSM Maps.
4. Out-of-the-box Change Risk Assessment and Impact Analysis algorithms.
5. CSDM compliance and out-of-the-box ITOM Discovery patterns.

### Q3: Explain how CI class inheritance affects table querying and reporting.
**Model Answer:**
Because ServiceNow uses table inheritance, querying a parent class (such as `cmdb_ci_server`) automatically returns all records from its child classes (`cmdb_ci_win_server`, `cmdb_ci_linux_server`, `cmdb_ci_solaris_server`). However, querying a child class (`cmdb_ci_win_server`) only returns records belonging to that specific class. When reporting on broad IT assets, reporting on `cmdb_ci_hardware` provides an aggregate view, while operational teams filter by the leaf class to access platform-specific attributes like `os_service_pack`.
