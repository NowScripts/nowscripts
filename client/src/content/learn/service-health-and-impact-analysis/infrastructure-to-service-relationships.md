# Infrastructure-to-Service Relationships

## Executive Overview & Architectural Purpose

Modern enterprise architectures are complex webs of interconnected physical hardware, virtualized compute, containerized microservices, software middleware, and third-party APIs. A single enterprise business service—such as an Online Core Banking Platform or Global ERP System—can comprise several hundred underlying Configuration Items (CIs).

When an infrastructure failure occurs—such as a failed host bus adapter (HBA) on a SAN storage array, a memory leak on a web application server, or a routing loop on a top-of-rack switch—the impact on the overlying business service is entirely determined by **how those components are related**.

```
+-------------------------------------------------------------------------+
|                  The Suspension Bridge Analogy                          |
|                                                                         |
|  Consider a modern suspension bridge carrying vehicular traffic:       |
|                                                                         |
|  - The Main Steel Towers & Anchorages: These are Single Points of       |
|    Failure (Critical Dependencies). If an anchorage fails, the entire   |
|    bridge collapses immediately. Traffic stops. Total Outage.           |
|                                                                         |
|  - The Vertical Suspenders & Multi-Lane Roadway: These are Redundant    |
|    Dependencies. If one suspender cable snaps or two lanes are closed   |
|    for paving, traffic flow continues at a slower speed. Service is     |
|    DEGRADED, but operational.                                           |
|                                                                         |
|  In ServiceNow ITOM, accurately modeling these structural distinctions  |
|  dictates whether an alert triggers a catastrophic P1 outage or a       |
|  controlled degraded-capacity maintenance ticket.                       |
+-------------------------------------------------------------------------+
```

---

## Critical Dependencies (SPOF) vs. Redundant Dependencies

In ServiceNow ITOM and Service Mapping, configuration dependencies fall into two architectural categories:

### 1. Critical Dependencies (Single Points of Failure - SPOF)
A Critical Dependency exists when the parent CI or service cannot function without the direct, uninterrupted operation of the child CI. If the child CI goes down, the parent CI immediately and completely fails.

- **Enterprise Examples:**
  - An application relying on a standalone Oracle Database instance without replication.
  - An edge API Gateway routing 100% of external traffic through a single VIP on an unclustered proxy.
  - A SAN Volume (`cmdb_ci_san_lun`) hosting the transaction log files for an enterprise database.
- **Service Mapping Behavior:**
  - Modeled using strict parent-child relationships such as `Depends on::Used by` or `Runs on::Runs`.
  - The impact propagation rule is **100% severity passthrough**: A Severity 1 (Critical) alert on the child immediately causes the parent Application Service to register Severity 1 (Critical / Down).

### 2. Redundant Dependencies (Clustered & Load-Balanced Pools)
A Redundant Dependency exists when multiple child CIs perform identical or partitioned workloads under a cluster coordinator, load balancer, or failover daemon.

- **Enterprise Examples:**
  - **Load-Balanced Web Pools:** A pool of 8 Tomcat application servers behind an F5 BIG-IP Local Traffic Manager (LTM) or AWS Application Load Balancer.
  - **Active-Passive Database Clusters:** A primary Microsoft SQL Server AlwaysOn Availability Group node with an automated secondary replica.
  - **Container Pod Replicas:** A Kubernetes deployment maintaining 12 replica pods across diverse worker nodes.
- **Service Mapping Behavior:**
  - Modeled using intermediate Cluster or Pool CIs (`cmdb_ci_cluster`, `cmdb_ci_lb_pool`) and relationship types like `Members of::Contains`.
  - Impact calculation rules evaluate quorum, healthy node percentages, or active node role status: A single node failure causes **Degradation (Warning / Minor)** on the service, not an Outage.

---

## Topological Impact Propagation Flow

The following diagram illustrates how the ServiceNow Impact Engine evaluates failures across redundant vs. non-redundant paths within an Application Service:

```mermaid
flowchart TD
    subgraph Service_Tier ["Business Service Layer"]
        AppSvc["sa_discovered_service: Customer Billing Portal\nHealth: Warning (Degraded Redundancy)"]
    end

    subgraph LB_Tier ["Load Balancing & Ingress"]
        F5["F5 Big-IP VIP: billing.corp.com\nHealth: Green (Operational)"]
        Pool["cmdb_ci_lb_pool: Billing_Web_Pool\nHealth: Warning (3 of 4 Healthy)"]
    end

    subgraph Web_Tier ["Redundant Web Servers (Cluster)"]
        Web1["Web-01: Apache\nHealth: Green"]
        Web2["Web-02: Apache\nHealth: Green"]
        Web3["Web-03: Apache\nHealth: Green"]
        Web4["Web-04: Apache\nAlert: CPU 100% / App Hanging (Sev 1 - Critical)"]
    end

    subgraph Data_Tier ["Critical Data Layer (SPOF)"]
        DB["Standalone PostgreSQL DB\nHealth: Green"]
        SAN["SAN LUN /dev/mapper/dbdata\nHealth: Green"]
    end

    AppSvc --> F5
    F5 --> Pool
    Pool --> Web1
    Pool --> Web2
    Pool --> Web3
    Pool --> Web4

    AppSvc --> DB
    DB --> SAN

    style AppSvc fill:#faad14,stroke:#333,stroke-width:2px,color:#000
    style F5 fill:#52c41a,stroke:#333,stroke-width:2px,color:#fff
    style Pool fill:#faad14,stroke:#333,stroke-width:2px,color:#000
    style Web1 fill:#52c41a,stroke:#333,stroke-width:2px,color:#fff
    style Web2 fill:#52c41a,stroke:#333,stroke-width:2px,color:#fff
    style Web3 fill:#52c41a,stroke:#333,stroke-width:2px,color:#fff
    style Web4 fill:#ff4d4f,stroke:#333,stroke-width:2px,color:#fff
    style DB fill:#52c41a,stroke:#333,stroke-width:2px,color:#fff
    style SAN fill:#52c41a,stroke:#333,stroke-width:2px,color:#fff
```

In the topology above, even though `Web-04` has a Critical (Red) alert, the parent `Billing_Web_Pool` applies a redundant quorum rule: 75% of nodes remain operational. Therefore, the pool propagates only a **Warning** to `Customer Billing Portal`, preventing an incorrect Major Incident declaration.

---

## Architecture Tables for Relationships and Impact Rules

The configuration, relationship semantics, and impact rules reside across several foundational tables in the ServiceNow schema:

| Table Name | Schema Identifier | Architectural Function |
| :--- | :--- | :--- |
| `cmdb_rel_ci` | CI Relationship | Stores the directional dependency graph. Attributes: `parent` (Sys ID of dependent CI), `child` (Sys ID of provider CI), `type` (Sys ID of relationship type descriptor). |
| `cmdb_rel_type` | Relationship Type | Stores relationship semantics (`Depends on::Used by`, `Runs on::Runs`, `Hosts::Hosted on`, `Connects to::Connected by`, `Members of::Contains`). |
| `em_impact_rule` | Impact Rule | Defines mathematical propagation logic for specific CI classes and relationship types (e.g. Cluster Quorum vs. Direct Dependency). |
| `sa_discovered_service` | Discovered Service | Represents mapped Application Services. Contains calculated health status and links to the service topology model. |
| `svc_model_node` | Service Model Node | Maintains cached service model graph nodes, enabling sub-second graph traversal during high-frequency alert ingestion. |
| `cmdb_ci_lb_pool` | Load Balancer Pool | Represents logical clustering of application nodes behind a load balancer, critical for redundant impact calculations. |
| `cmdb_ci_cluster` | Cluster | Represents high-availability clusters (e.g., Windows Failover Cluster, Veritas, Kubernetes Cluster). |

---

## Relationship Properties and Impact Calculation Mechanics

When Service Mapping discovers an application service via entry points (e.g., HTTP endpoint, TCP port), it inspects process connections (`netstat`, `lsof`, TCP connection tables) and configuration files. It constructs the relationship graph and applies impact logic based on three primary factors:

### 1. Inbound vs. Outbound Directionality
In ServiceNow CMDB convention:
- **Parent:** The CI that consumes the service or relies on the other component.
- **Child:** The CI that provides the underlying functionality or resource.
- *Rule of Impact:* Operational health propagates from **Child to Parent** (bottom-up). Alerts on a child affect the parent; alerts on a parent do **not** propagate down to unaffected children.

### 2. Relationship Type Semantics
- **Hierarchical Hosting (`Runs on::Runs`):** When a virtual machine host hardware (`cmdb_ci_esx_server`) fails, all virtual machines (`cmdb_ci_vm_instance`) running on it fail unless protected by vSphere High Availability.
- **Functional Dependency (`Depends on::Used by`):** If an application process cannot complete transactions without querying a microservice, this represents a hard functional dependency.
- **Containment (`Contains::Contained by`):** Used for logical grouping, such as an AWS Availability Zone containing multiple subnets.

### 3. Impact Rule Evaluation Logic
The Impact Engine evaluates rules in the following order of precedence:
1. **Specific CI Impact Rule:** A rule explicitly created for a unique CI Sys ID.
2. **Specific Relationship Type Rule:** A rule configured for a specific CI class and relationship type (e.g., `cmdb_ci_lb_pool` -> `Members of::Contains`).
3. **Global Class Rule:** Default rules defined for the CI class.
4. **Global System Fallback:** The system-wide property `evt_mgmt.default_impact_rule` (defaults to 100% passthrough).

---

## Visualizing Dependencies: Dependency Views vs. Service Operations Workspace

ServiceNow provides two primary user interfaces for inspecting and analyzing infrastructure-to-service relationships:

### 1. Dependency Views (Legacy D3 / BSM Map)
- **Technology:** Graph visualization built on HTML5 Canvas / D3 SVG.
- **Features:** Allows collapsing and expanding nodes up to 5 levels deep, filtering by CI class, viewing active incidents, changes, and problems directly on node badges.
- **Operational Use Case:** Deep-dive architectural exploration by configuration managers and enterprise architects.

### 2. Service Operations Workspace (SOW) - Service Map
- **Technology:** Modern Next Experience workspace framework.
- **Features:**
  - **Root Cause Analysis (RCA) Engine:** Automatically highlights the probable root cause CI with an amber/red pulsing aura.
  - **Time Travel Slider:** Allows operators to rewind the service topology map to view its exact health state 2 hours, 12 hours, or 3 days prior.
  - **Integrated Telemetry Overlay:** Real-time metrics (CPU, Memory, Latency) graphed alongside topology nodes.
  - **Operational Use Case:** Rapid incident triage and war-room resolution by NOC engineers and Site Reliability Engineers (SREs).

---

## Step-by-Step Practical Configuration Walkthrough

### Configuring a Custom Cluster Quorum Impact Rule

In this walkthrough, we will create a custom impact rule in ServiceNow for a Kubernetes Worker Pool so that a single pod or worker failure does not trigger a false service outage.

#### Step 1: Open Impact Rules Console
1. Log in as an administrator or `evt_mgmt_admin`.
2. Navigate to **All > Event Management > Rules > Impact Rules**.
3. Click **New**.

#### Step 2: Define Rule Metadata and Scope
1. **Name:** `Kubernetes Worker Pool Quorum Rule`
2. **CI Class:** `Kubernetes Cluster` (`cmdb_ci_kubernetes_cluster`)
3. **Relationship Type:** `Members of::Contains`
4. **Active:** `true`

#### Step 3: Configure Threshold Calculations
1. Set **Calculation Type** to `Percentage`.
2. Define the degradation rules:
   - **Minor Threshold:** `25%` (If 25% to 49% of child worker nodes have Critical/Major alerts, set Parent Health to **Minor / Warning**).
   - **Major Threshold:** `50%` (If 50% to 74% of nodes fail, set Parent Health to **Major / Degraded**).
   - **Critical Threshold:** `75%` (If 75% or more fail, quorum is lost; set Parent Health to **Critical / Down**).

```javascript
// Verification Script: Test Impact Propagation logic via Script Background
var serviceId = '9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e'; // Target sa_discovered_service sys_id
var impactCalculator = new sn_em_arm.ImpactEngine();

// Simulate alert calculation
var serviceGr = new GlideRecord('sa_discovered_service');
if (serviceGr.get(serviceId)) {
    var calculatedHealth = impactCalculator.calculateServiceHealth(serviceGr);
    gs.info('Simulated Service Health for ' + serviceGr.name + ': ' + calculatedHealth.severity);
}
```

---

## Real-World Enterprise Troubleshooting Scenario

### Problem Statement
A multinational logistics corporation experienced an issue where every time their VMware vCenter performed automated vMotion (migrating an active database VM from `ESX-Host-A` to `ESX-Host-B` for host patching), the **Global Freight Dispatch** service flashed **Critical (Red)** for approximately 18 minutes. This triggered automated on-call pages to executive management during every routine maintenance cycle.

### Diagnostic Matrix

| Inspection Stage | Finding | Underlying Architectural Issue |
| :--- | :--- | :--- |
| **Alert Analysis (`em_alert`)** | Alert fired on `ESX-Host-A` for "Host Entering Maintenance Mode" (Severity: Critical). | Monitoring agent treated host maintenance mode as a critical system failure. |
| **CMDB Relationship Analysis (`cmdb_rel_ci`)** | `VM-Freight-DB` had static `Runs on::Hosts` relationships pointing to **both** `ESX-Host-A` and `ESX-Host-B` simultaneously. | Discovery had not updated relationship timestamps; the VM appeared to be actively running on the host under maintenance. |
| **Service Mapping Configuration** | The Application Service map did not include the vCenter Cluster CI; it linked the database directly to physical hardware. | Missing logical cluster layer (`cmdb_ci_esx_cluster`) that provides VMware DRS/vMotion abstraction. |

### Resolution Procedure

1. **Model the Virtualization Cluster Layer:**
   - In the CMDB, create the parent cluster CI (`cmdb_ci_esx_cluster`) representing `VMware Cluster East-01`.
   - Reconfigure relationships so both `ESX-Host-A` and `ESX-Host-B` are children of `VMware Cluster East-01` via `Members of::Contains`.
   - Map `VM-Freight-DB` as running on the **Cluster**, rather than binding directly to individual hypervisor hosts.
2. **Enable Dynamic vCenter Event Synchronization:**
   - Activate the ServiceNow **VMware vCenter Event Collector** in Event Management.
   - When vMotion occurs, the collector updates the current host pointer within seconds, eliminating stale multi-host relationships.
3. **Configure Alert Maintenance Filtering:**
   - Create an Event Rule that inspects the incoming event text: If message contains `Entering Maintenance Mode`, set Severity to `5 (Info)` and set `Operational State = In Maintenance`.
   - The Impact Engine automatically ignores CIs in maintenance mode, preserving green service health during live vMotion migrations.

---

## Best Practices & Antipatterns

### Best Architectural Practices
- **Insert Logical Cluster Abstractions:** Always model clusters, load balancers, and availability groups as intermediate CIs between application tiers and host infrastructure.
- **Maintain Regular Discovery Schedules:** Run virtualized infrastructure and cloud discovery frequently (or use real-time webhook push) so relationship models reflect live vMotion and cloud auto-scaling events.
- **Review Orphaned Relationships:** Regularly execute CMDB health queries to prune relationships where the child CI has been retired or deleted (`operational_status = 6`).

### High-Risk Antipatterns to Avoid
- **Hardcoding Physical Host Dependencies:** Mapping software services directly to physical blades or hypervisors in a virtualized or cloud environment destroys operational resilience and creates constant false alarms.
- **Circular Relationships:** Creating circular dependency loops (`CI-A depends on CI-B, which depends on CI-A`) traps the Impact Engine in recursive evaluation loops, degrading instance performance.
- **Overlooking Unmonitored Network Devices:** Failing to discover intermediate switches and firewalls creates "blind spots" where network outages sever service communication without showing any impacted CI on the service map.
