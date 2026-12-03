# CI Relationships & Dependency Mapping

## Overview & Executive Summary

A Configuration Management Database populated solely with isolated Configuration Items (CIs) is nothing more than a glorified inventory list. The true operational intelligence of ServiceNow ITSM emerges from **CI Relationships**—the directed graph that links physical hardware, virtual infrastructure, software engines, and business services together.

When a database storage array experiences an I/O freeze, relationship mapping enables ServiceNow to automatically trace dependencies upward:
- Identifying which application servers mount that disk volume.
- Identifying which business services (e.g., SAP ERP, Retail Mobile App) suffer degradation.
- Identifying which incident tickets should be correlated as children.
- Alerting the Change Advisory Board (CAB) to pending changes that threaten critical business workflows.

This lesson explores relationship architecture, standard relationship types, the upstream/downstream semantic model, Dependency Views (BSM Maps), the canonical Service-to-Infrastructure dependency chain, and automated impact calculation in Incident and Change Management.

---

## 1. CMDB Relationship Architecture

CI relationships are stored in the associative table **`cmdb_rel_ci`**. Rather than embedding foreign key pointers inside individual CI tables, this decoupled relationship schema allows complex, multi-tiered topologies.

```mermaid
erDiagram
    cmdb_rel_type ||--o{ cmdb_rel_ci : defines_nature
    cmdb_ci ||--o{ cmdb_rel_ci : "parent (upstream)"
    cmdb_ci ||--o{ cmdb_rel_ci : "child (downstream)"

    cmdb_rel_type {
        string parent_descriptor
        string child_descriptor
        string name
    }

    cmdb_rel_ci {
        sys_id sys_id
        reference parent
        reference child
        reference type
        string connection_strength
    }

    cmdb_ci {
        sys_id sys_id
        string name
        string sys_class_name
    }
```

### Table Schema Breakdown

#### `cmdb_rel_type` (Relationship Types)
Stores semantic definitions for relationships. Every record contains two directional descriptors:
- **Parent Descriptor**: How the parent views the child (e.g., `Runs on`, `Contains`, `Sends data to`).
- **Child Descriptor**: How the child views the parent (e.g., `Runs`, `Contained by`, `Receives data from`).
- **Name**: Display label combining both descriptors (e.g., `Runs on::Runs`).

#### `cmdb_rel_ci` (CI Relationships)
The physical junction table connecting two records:
- `parent`: Reference to upstream or hosting CI (`cmdb_ci`).
- `child`: Reference to downstream or dependent CI (`cmdb_ci`).
- `type`: Reference to `cmdb_rel_type`.

---

## 2. Standard Relationship Types & Directionality

A fundamental rule of ServiceNow relationship modeling is **Directional Semantics**:
- **Parent (Upstream)** $\rightarrow$ **Child (Downstream)**: The directional flow of dependency or hosting.
- In ServiceNow standard conventions, the **Parent** is typically the *consuming / dependent* or *container* entity, and the **Child** is the *providing / underlying* infrastructure or dependency.

```
       [Parent CI]                 (Relationship Type)                [Child CI]
   Tomcat Web Service   ─── Parent Descriptor: "Runs on" ───►   Linux App Server
   Tomcat Web Service   ◄─── Child Descriptor: "Runs"    ───   Linux App Server
```

### Common Out-of-the-Box Relationship Pairs

| Relationship Type Name | Parent Descriptor | Child Descriptor | Typical Use Case |
| :--- | :--- | :--- | :--- |
| **`Runs on::Runs`** | Runs on | Runs | Software/Application running on a Server, VM, or Container (`Tomcat` *Runs on* `Linux Server`). |
| **`Depends on::Used by`** | Depends on | Used by | Logical dependency where one component requires another (`Order Service` *Depends on* `Payment Gateway`). |
| **`Contains::Contained by`** | Contains | Contained by | Enclosing hardware or logical cluster (`Cluster` *Contains* `ESXi Node`; `Rack` *Contains* `Blade Server`). |
| **`Connects to::Connected by`** | Connects to | Connected by | Network connectivity or network interface connections (`Router` *Connects to* `Switch`). |
| **`Hosted on::Hosts`** | Hosted on | Hosts | Cloud resource relationships (`VM Instance` *Hosted on* `AWS Availability Zone`). |
| **`Members::Member of`** | Member of | Members | Server belonging to an Active Directory domain or load balancing pool. |

> [!IMPORTANT]
> Consistency in parent-child direction is paramount. Reversing the parent and child (e.g., setting the Linux Server as the Parent that "Runs on" the Application) breaks the Dependency View map rendering and inverts automated Change Impact calculations!

---

## 3. The Simplified CMDB Relationship Chain

To maintain high data quality and avoid spaghetti topologies, modern ServiceNow architecture adheres to the **CSDM (Common Service Data Model) Simplified Relationship Chain**:

```
 [Business Service]       (e.g., Customer Online Banking)
        │
     Consumes
        ▼
 [Application Service]    (e.g., Online Banking - Prod)
        │
     Depends on
        ▼
 [Application / Software] (e.g., Tomcat, Oracle DB Instance)
        │
     Runs on
        ▼
 [Host / Server]          (e.g., Linux OS Host, Windows Server)
        │
    Virtualized by
        ▼
 [Compute / Hypervisor]   (e.g., VMware ESXi, AWS EC2, Nutanix)
        │
    Physically in
        ▼
 [Data Center / Cloud AZ] (e.g., us-east-1, Ashburn DC Floor)
```

### Step-by-Step Dependency Walkthrough: E-Commerce Web Store

```mermaid
flowchart TD
    BS["Business Service: Global E-Commerce Store"]
    AS["Application Service: E-Commerce Store (Production)"]
    WEB_APP["Web App: NGINX Reverse Proxy"]
    API_APP["App Engine: Spring Boot Order API"]
    DB_APP["Database: PostgreSQL Cluster"]
    VM1["Virtual Server: prd-web-01"]
    VM2["Virtual Server: prd-api-01"]
    VM3["Virtual Server: prd-db-01"]
    ESX["Hypervisor: esx-cluster-alpha"]
    SAN["SAN Storage: PureStorage-FlashArray-01"]

    BS -->|"Consumes"| AS
    AS -->|"Depends on"| WEB_APP
    AS -->|"Depends on"| API_APP
    AS -->|"Depends on"| DB_APP

    WEB_APP -->|"Connects to"| API_APP
    API_APP -->|"Connects to"| DB_APP

    WEB_APP -->|"Runs on"| VM1
    API_APP -->|"Runs on"| VM2
    DB_APP -->|"Runs on"| VM3

    VM1 -->|"Hosted on"| ESX
    VM2 -->|"Hosted on"| ESX
    VM3 -->|"Hosted on"| ESX

    ESX -->|"Depends on"| SAN
```

---

## 4. BSM Maps & Dependency Views

ServiceNow provides interactive visual graph rendering engines: **Dependency Views** (historically known as **Business Service Management / BSM Maps**).

### Features of Dependency Views
1. **Upstream & Downstream Traversal**:
   - Focus on any CI in the enterprise.
   - Expand levels ($1$ to $5+$ tiers) upstream toward Business Services or downstream toward hardware.
2. **Operational Telemetry Overlays**:
   - Active Incidents (badge icons indicating P1/P2 tickets).
   - Scheduled Changes (calendar badges flagging maintenance windows).
   - ITOM Alert status (color-coded red/amber/green health halos).
3. **Filtering by Relationship Type**:
   - Filter to display only network paths, only virtualization layers, or only application dependencies.

```
+--------------------------------------------------------------------------+
| DEPENDENCY VIEW: prd-db-01 (Linux Server)                                |
+--------------------------------------------------------------------------+
|  [Business Service: E-Commerce]                                          |
|         ▲                                                                |
|         │ Depends on                                                     |
|  [App Service: Checkout API]                                             |
|         ▲                                                                |
|         │ Connects to                                                    |
|  [PostgreSQL DB Instance]  <--- [!] Active P1 Incident: Disk Full        |
|         │                                                                |
|         ▼ Runs on                                                        |
|  [★ prd-db-01 (Target CI)] <--- [P] Pending Change: Kernel Patch 22:00    |
|         │                                                                |
|         ▼ Hosted on                                                      |
|  [ESXi Cluster Node 4]                                                   |
+--------------------------------------------------------------------------+
```

---

## 5. Impact Analysis During Incidents and Changes

Dependency mapping bridges the gap between raw infrastructure and business value through **Impact Analysis**.

### 1. Incident Management: Blast Radius & Triage
When an incident is logged against a server:
- ServiceNow triggers the **Impacted Services** calculation script.
- The platform traverses upward through all `cmdb_rel_ci` links until it encounters records of class `cmdb_ci_service`.
- It populates the related list: **Impacted Services / CIs** on the incident record.
- **Priority Calculation**: If an impacted service is classified as `Business Criticality: 1 - Most Critical`, business rules can automatically escalate Incident Urgency/Impact to trigger a **Major Incident (MIM)** workflow.

### 2. Change Management: Collision Detection & Risk Assessment
Prior to approving a Change Request (RFC):
- An engineer plans maintenance on a core database router.
- Clicking **Calculate Impact** queries `cmdb_rel_ci` to populate all downstream and upstream services into the **Affected CIs** list.
- **Conflict Detection Engine**:
  - Compares planned maintenance windows of all impacted CIs.
  - Detects if another change request is concurrently modifying the same upstream Application Service.
  - Identifies blackout windows associated with any dependent business service.

---

## 6. Hands-on Configuration: Suggested Relationships & Manual Linking

To prevent users from creating illogical relationships (e.g., stating that a Windows Server "Runs on" an Oracle Database), ServiceNow provides **Suggested Relationships**.

### Step 1: Configuring Suggested Relationships in CI Class Manager
1. Navigate to **Configuration > CI Class Manager**.
2. Expand the hierarchy to **Configuration Item > Hardware > Server > Linux Server**.
3. Under the **Class Info** pane, click **Suggested Relationships**.
4. Click **Add**:
   - **Relationship**: `Runs on::Runs`
   - **Direction**: `Child` (The Linux Server is the Child that *Runs* the parent).
   - **Target Class**: `Application` (`cmdb_ci_appl`).
5. Save the configuration.

### Step 2: Manually Adding Relationships via the CI Form
1. Open an existing record in `cmdb_ci_linux_server`.
2. Scroll to the **Related Items** section or click the **Dependency Views** icon.
3. In the Related Items formatter, click the **+ (Add CI Relationship)** button.
4. Select the relationship type (e.g., `Runs on::Runs`).
5. Filter available CIs: Because Suggested Relationships were configured, the modal defaults to showing compatible `Application` records.
6. Check the target CI and click **Save**.

---

## 7. Real-World Scenario: The Blind Cloud Migration Disaster

### The Challenge
A financial enterprise migrated 450 on-premise virtual machines to AWS over a high-velocity weekend sprint. However, the CMDB team did not run post-migration dependency discovery or update `cmdb_rel_ci`. The old on-premise relationships remained pointing to retired VMware ESXi nodes.

### The Outage
Two weeks later, the Storage Operations team decommissioned the old on-premise SAN arrays. Suddenly, the core Wire Transfer platform went down worldwide. 
- During the change risk assessment for decommissioning the SAN, engineers checked the CMDB.
- Because the CMDB still listed the SAN as connected to *decommissioned test servers*, the Change was approved with "Low Risk".
- In reality, an undocumented legacy NFS file share on that SAN was still actively mounted by the newly migrated cloud-based Wire Transfer servers.

### The Lessons Learned
1. **Automated Discovery Synchronization**: Manual relationship spreadsheets fail during agile cloud migrations. Discovery or Service Graph Connectors must be integrated into CI/CD and cloud orchestration pipelines.
2. **Service Mapping Validation**: Critical Business Services must undergo automated Service Mapping (via pattern-based discovery or TCP connection analysis) to verify live dependencies before infrastructure teardown.

---

## 8. Best Practices & Common Anti-Patterns

### Best Practices
- **Standardize on CSDM 4.0 Relationships**: Use `Depends on::Used by` between Services and Applications, and `Runs on::Runs` between Applications and Infrastructure hosts.
- **Leverage Automated Discovery**: Use ServiceNow Service Mapping or Service Graph Connectors rather than manual entry to discover dynamic network links.
- **Enforce Suggested Relationships**: Constrain the Form Relationship Editor using Suggested Relationships to prevent erroneous relationship combinations.
- **Maintain Bidirectional Consistency**: Always remember that relationships are directional graphs. Ensure your teams understand that `Runs on` flows from Application to Server.

### Anti-Patterns to Avoid
> [!WARNING]
> - **Circular Dependencies**: Creating loops where CI A depends on CI B, and CI B depends on CI A. This causes recursion traps in impact calculation scripts.
> - **Skipping Tiers**: Linking a physical rack directly to a Business Service, bypassing the servers, operating systems, and application layers.
> - **Stale Orphan Relationships**: Deleting a server CI without cleaning up its entries in `cmdb_rel_ci` leaves ghost dependencies in BSM maps. (Always use cascading cascade-delete rules or the CMDB Health deduplication/remediation tools).

---

## 9. Troubleshooting Scenarios

| Issue Symptom | Root Cause | Remediation Procedure |
| :--- | :--- | :--- |
| Dependency Views map displays inverted arrows (e.g., Host server depends on web app). | Inverted parent and child entries in `cmdb_rel_ci`. | Execute a background script or use CI Class Manager to swap the `parent` and `child` sys_ids on the affected relationship records. |
| Clicking "Calculate Impact" on Change Request takes > 60 seconds or times out. | Deep circular relationship loops or excessive dependency depth (> 10 levels). | Review the system property `glide.cmdb.impact.max_depth` (default is typically 5). Inspect the CMDB for circular relationships using the CMDB Health Dashboard. |
| Users can choose any arbitrary relationship type regardless of CI class. | Suggested Relationships not configured or relationship editor filter bypassed. | Configure Suggested Relationships in CI Class Manager and enforce client scripts/policies on `cmdb_rel_ci` creation. |

---

## 10. Interview Questions & Detailed Model Answers

### Q1: In a `Runs on::Runs` relationship between an Apache Web Server and a Linux Server, which CI is the parent and which is the child?
**Model Answer:**
In ServiceNow convention, the **Apache Web Server** (`cmdb_ci_appl`) is the **Parent**, and the **Linux Server** (`cmdb_ci_linux_server`) is the **Child**. 
- The Parent descriptor is `Runs on` (The Apache Web Server *Runs on* the Linux Server).
- The Child descriptor is `Runs` (The Linux Server *Runs* the Apache Web Server).
When viewing upstream dependencies, an issue on the Linux Server (Child) propagates impact upward to the Apache Web Server (Parent) and onward to the consuming Application Service.

### Q2: What is the purpose of the Impacted Services / CIs related list on an Incident, and how is it populated?
**Model Answer:**
The **Impacted Services / CIs** related list identifies all high-level business and application services that are operationally degraded or threatened by an issue with the CI selected in the incident's `cmdb_ci` field. It is populated by the platform's relationship traversal engine (`CIUtils` or the `ImpactedServices` script include), which navigates the directed graph in `cmdb_rel_ci` from the target CI upstream to identify all connected service records. This automated calculation enables accurate incident prioritization, SLA assignment, and stakeholder communication.

### Q3: How do Suggested Relationships improve CMDB data integrity?
**Model Answer:**
Suggested Relationships define valid, architecturally approved relationship pairs between specific CI classes. When an engineer or IT agent manually connects CIs via the Dependency Views map or the Related Items editor, ServiceNow restricts the selectable relationship types and filter options to only those combinations permitted by the Suggested Relationships model. This prevents inaccurate configurations (such as an IP switch "Running on" a desktop computer) and ensures consistency across enterprise teams.
