# Business Services vs. Technical Services in CSDM

In ServiceNow's Common Service Data Model (CSDM), clarifying the boundary between **Business Services**, **Technical Services**, **Service Offerings**, **Application Services**, and **Dynamic CI Groups** is the single most critical factor for successfully operationalizing ITSM and ITOM.

Confusing these concepts leads to inaccurate incident routing, meaningless change impact assessments, and unworkable SLA reports. This guide provides a detailed architectural breakdown, configuration walkthrough, and real-world implementation standard.

---

## 1. Architectural Overview & Comparison

The service hierarchy splits operational accountability into two distinct vantage points: **Customer-facing value (Business)** and **Provider-facing infrastructure (Technical)**.

```mermaid
flowchart TD
    subgraph SELL_CONSUME["Customer / Business Domain (Sell / Consume)"]
        BS["Business Service [cmdb_ci_service_business]<br/>'Enterprise Financial Accounting'"]
        BSO["Business Service Offering [service_offering]<br/>'SAP FI - North America Operations'"]
    end

    subgraph OPERATIONAL["Operational Pivot"]
        AS["Application Service [cmdb_ci_service_discovered]<br/>'SAP Financials - Production'"]
    end

    subgraph MANAGE_TECH["Technical / Operational Domain (Manage Technical Services)"]
        TS["Technical Service [cmdb_ci_service_technical]<br/>'Enterprise Database Hosting'"]
        TSO["Technical Service Offering [service_offering]<br/>'Oracle Exadata Prod DB Tier 1'"]
        DCG["Dynamic CI Group [cmdb_ci_query_based_service]<br/>'All Oracle Prod Hosts (US-East)'"]
    end

    subgraph INFRA["Physical & Virtual Infrastructure CIs"]
        CI1["Database Server: oradb-01"]
        CI2["Database Server: oradb-02"]
        CI3["SAN Storage Array: emc-lun-99"]
    end

    BS -->|Contains| BSO
    BSO -->|Depends on| AS
    TS -->|Contains| TSO
    TSO -->|Manages| AS
    TSO -->|Contains| DCG
    DCG -->|Populates via Query| CI1
    DCG -->|Populates via Query| CI2
    DCG -->|Populates via Query| CI3
    AS -->|Runs on| CI1
    AS -->|Runs on| CI2
```

### Side-by-Side Comparison Matrix

| Attribute / Criteria | Business Service (`cmdb_ci_service_business`) | Technical Service (`cmdb_ci_service_technical`) |
|---|---|---|
| **CSDM Domain** | Sell / Consume | Manage Technical Services |
| **Primary Audience** | End users, employees, external customers, business units | Internal IT teams, DevOps, infrastructure engineers, sysadmins |
| **Typical Owner** | Business Relationship Manager (BRM), VP of Line of Business, Product Owner | Infrastructure Director, SRE Manager, Lead Database Administrator |
| **Primary Purpose** | Defines business capabilities delivered to consumers (e.g., *Online Banking*, *Global Payroll*) | Defines technology platforms and capabilities that enable applications to run (e.g., *Database Hosting*, *Storage Management*) |
| **Appears In** | Service Portal, Business Impact Assessments, Executive Dashboards | Technical Assignment rules, Infrastructure Change Requests, ITOM Event Alert Rules |
| **Child Elements** | Business Service Offerings (`service_offering`) | Technical Service Offerings (`service_offering`) & Dynamic CI Groups |
| **Table Name** | `cmdb_ci_service_business` (extends `cmdb_ci_service`) | `cmdb_ci_service_technical` (extends `cmdb_ci_service`) |

---

## 2. Deep Dive: Service Offerings (`service_offering`)

The `service_offering` table is one of the most powerful tables in ServiceNow. It represents **the exact level of service delivered to a consumer or managed by an IT team**.

> [!IMPORTANT]
> In CSDM, Incidents, Changes, and Service Catalog items should reference a **Service Offering** rather than the parent Service directly. The Service Offering holds the Service Level Agreement (SLA), Support Group, Change Control Group, and Criticality.

### Business Service Offering vs. Technical Service Offering

Both records reside in the `service_offering` table, differentiated primarily by the `service_classification` field:

```
                               ┌───────────────────────────────────┐
                               │     service_offering Table        │
                               └─────────────────┬─────────────────┘
                                                 │
                   ┌─────────────────────────────┴─────────────────────────────┐
                   ▼                                                           ▼
    ┌──────────────────────────────┐                            ┌──────────────────────────────┐
    │  Business Service Offering   │                            │  Technical Service Offering  │
    ├──────────────────────────────┤                            ├──────────────────────────────┤
    │ classification: 'Business'   │                            │ classification: 'Technical'  │
    │ Audience: End Consumers      │                            │ Audience: IT Support / App Dev│
    │ Examples:                    │                            │ Examples:                    │
    │ - Email - VIP 24x7 Support   │                            │ - Oracle DB - Prod 24x7 Gold │
    │ - Workday Self-Service - NA  │                            │ - AWS EKS Platform Support   │
    │ Driven by Business SLAs      │                            │ Driven by OLAs / Underpinning│
    └──────────────────────────────┘                            └──────────────────────────────┘
```

#### Key Fields on `service_offering`:
* `parent`: Reference to the parent `cmdb_ci_service_business` or `cmdb_ci_service_technical`.
* `service_classification`: `Business Service`, `Technical Service`, or `Infrastructure Service`.
* `support_group` (`sys_user_group`): The default group handling incidents for this offering.
* `change_control` (`sys_user_group`): The approval/oversight group responsible for approving changes to this offering.
* `service_sla`: Associated Service Commitments defining Availability, Response Time, or Resolution Time.
* `price_model` and `cost`: Unit cost or subscription chargeback rate.

---

## 3. Deep Dive: Application Services (`cmdb_ci_service_discovered`)

An **Application Service** is the logical representation of a deployed, running instance of software in a specific environment.

```mermaid
flowchart LR
    BA["Business Application<br/>'Salesforce CRM' (Design)"] 
    -->|Instantiated by| AS_PROD["App Service: Production<br/>(cmdb_ci_service_discovered)"]
    BA -->|Instantiated by| AS_STAGE["App Service: Staging"]
    BA -->|Instantiated by| AS_DEV["App Service: Development"]
    
    AS_PROD -->|Consists of| K8S["EKS Cluster"]
    AS_PROD -->|Consists of| RDS["AWS Aurora DB"]
```

### Types of Application Services in ServiceNow

ServiceNow provides four primary methods for populating and maintaining Application Services:

| Method | Best For | How It Works |
|---|---|---|
| **1. Discovered (Top-Down)** | Complex enterprise web applications, SOA, microservices | Service Mapping starts from an entry point URL/port and follows network traffic to build the dependency map automatically. |
| **2. Dynamic CI Group** | Infrastructure clusters, auto-scaling groups, cloud regions | Grouping of CIs determined by a saved CMDB query or filter condition (e.g., all hosts matching tag `env:production`). |
| **3. Tag-Based (Cloud)** | AWS, Azure, Google Cloud environments with strict tagging policies | ServiceNow builds service maps dynamically by matching cloud tags (`ApplicationName=Billing`, `Environment=Production`). |
| **4. Manual / Scripted** | Legacy systems, unmapped monoliths, air-gapped systems | Administrators manually link CIs using relationship types (`Runs on`, `Depends on`) via the Dependency Views map. |

---

## 4. Deep Dive: Dynamic CI Groups (`cmdb_ci_query_based_service`)

A **Dynamic CI Group** is a special CI class that enables automatic membership calculation based on CMDB queries.

### Why Dynamic CI Groups are Essential:
1. **Infrastructure Patching**: When patching 500 Linux web servers, change managers don't link 500 individual CIs to a Change ticket. Instead, they link one Dynamic CI Group: `Prod-RHEL-Web-Tier-US`.
2. **Alert Clustering (ITOM)**: Correlates monitoring events across thousands of dynamic cloud instances without manual topology updates.
3. **Bridge between Technical Offerings and CIs**: Directly links a Technical Service Offering to its managed infrastructure pool.

```mermaid
flowchart TD
    QUERY["CMDB Query Definition<br/>Class = 'Linux Server' AND Environment = 'Production' AND OS = 'RHEL 9'"]
    -->|Executes Nightly / On-Demand| SYNC["ServiceNow Dynamic Sync Engine"]
    -->|Populates| DCG["Dynamic CI Group: 'Production RHEL 9 Servers'"]
    DCG -->|Contains::Contained by| S1["srv-linux-001"]
    DCG -->|Contains::Contained by| S2["srv-linux-002"]
    DCG -->|Contains::Contained by| S3["srv-linux-003"]
```

---

## 5. End-to-End Enterprise Scenario: Hospital Patient Record System (Epic EHR)

Let's model "St. Jude Health System" and their critical Epic EHR (Electronic Health Record) system:

```
[Sell / Consume Domain]
  Business Service: "Clinical Patient Care Services"
    └── Business Offering: "Electronic Health Records (EHR) - Inpatient"
          └── DEPENDS ON ──┐
                           ▼
                 [Operational Domain]
                   Application Service: "Epic EHR System - Production"
                           ▲             ├── Runs on: 12 Web App Servers
                           │             ├── Connects to: Epic Interconnect API
                           │             └── Queries: Epic Clarity DB
                           │
  [Manage Technical Services Domain]
    Technical Service: "Database Platform Management"
      └── Technical Offering: "Epic Cache / IRIS DB Operations - 24x7"
            ├── MANAGES: "Epic EHR System - Production"
            └── CONTAINS: Dynamic CI Group: "Epic Prod Database Cluster"
                  └── CONTAINS: `db-epic-prod-01`, `db-epic-prod-02`
```

### Operational Incident & Change Flow:
1. **During an Incident**:
   * Nurse logs ticket: "Cannot open patient vitals chart".
   * Service Desk tags Service Offering: `Electronic Health Records (EHR) - Inpatient`.
   * Affected CI: `Epic EHR System - Production`.
   * Because `Epic Cache / IRIS DB Operations - 24x7` is marked as the Technical Offering with Support Group `Epic-DBA-Tier3`, incident tasks route instantly to the database team if database latency is detected.
2. **During a Change Request**:
   * Infrastructure team plans OS security patch for `db-epic-prod-01`.
   * CAB views Dependency Map: Instantly shows that `db-epic-prod-01` impacts `Epic EHR System - Production`, which impacts `Clinical Patient Care Services`.
   * CAB sets Change window to off-peak hours (02:00 AM) and requires Hospital Operations sign-off.

---

## 6. Hands-On Configuration Walkthrough

### Step 1: Create a Dynamic CI Group for Infrastructure
1. Navigate to **CMDB Query Builder > Saved Queries**.
2. Create a query:
   * Target Class: `cmdb_ci_linux_server`
   * Filter: `Environment = 'Production'` AND `Location = 'US-East Data Center'`.
3. Save query as `US-East Prod Linux Servers`.
4. Navigate to **CSDM > Manage Technical Services > Dynamic CI Groups** (`cmdb_ci_query_based_service.list`).
5. Click **New**:
   * **Name**: `Dynamic Group - US East Linux Prod`
   * **CMDB Query**: Reference `US-East Prod Linux Servers`
6. Click **Save**. Click **Refresh Members** in Related Links to populate members.

### Step 2: Create Technical Service & Offering
1. Navigate to **CSDM > Manage Technical Services > Technical Services**.
2. Click **New**:
   * **Name**: `Linux Server OS Management`
   * **Owned by**: `Director of Infrastructure`
3. Click **Submit**, then open the record and scroll to **Service Offerings**.
4. Click **New**:
   * **Name**: `Linux OS Patching & Support - 24/7 Gold Tier`
   * **Service Classification**: `Technical Service`
   * **Support Group**: `Linux-SysAdmin-L3`
   * **Change Control**: `Linux-CAB`
5. Link the Dynamic CI Group: In the Related List **Dynamic CI Groups**, add `Dynamic Group - US East Linux Prod`.

### Step 3: Link Application Service to Technical Offering
1. Open the existing Application Service: `Epic EHR System - Production` (`cmdb_ci_service_discovered`).
2. In the Related Items list, create a relationship:
   * **Parent**: `Linux OS Patching & Support - 24/7 Gold Tier`
   * **Type**: `Manages::Managed by`
   * **Child**: `Epic EHR System - Production`

### Step 4: Validate via Dependency Views
1. On the `Epic EHR System - Production` form, click the **Dependency View** icon (graph icon next to Name).
2. Verify that:
   * Upstream shows the Business Offering (`Electronic Health Records - Inpatient`).
   * Supporting node shows Technical Offering (`Linux OS Patching & Support`).
   * Underlying nodes show the servers dynamically pulled from the Dynamic CI Group.

---

## 7. Common Pitfalls & Anti-Patterns

| Anti-Pattern | Root Cause | CSDM Solution |
|---|---|---|
| **Logging Incidents against Technical Services directly** | Service Desk selects "Database Hosting" instead of the affected application. | Enforce that end-user tickets reference **Business Offerings** or **Application Services**. Technical services are assigned as secondary or child task owners. |
| **Duplicate Service Offerings** | Creating offerings like "Windows Support - Prod", "Windows Support - QA", "Windows Support - Dev" under different names without standards. | Establish standardized naming: `[Service Name] - [Tier/Audience] - [SLA Level]`. |
| **Static CI Manual Association** | Manually linking 1,000 servers to a Technical Service. | Use **Dynamic CI Groups** driven by CMDB Query Builder. When new servers are discovered, they join the service automatically. |
| **Confusing Support Group vs Assignment Group** | Hardcoding routing rules in business rules or script includes. | Populate the `support_group` on the Service Offering. Configure incident assignment rules to inherit `support_group` from `current.service_offering.support_group`. |

---

## 8. Frequently Asked Interview Questions

### Q1: When should an engineer use a Dynamic CI Group instead of an Application Service?
> **Answer**: An **Application Service** represents a discrete functional software deployment serving a specific business capability (e.g., *Online Store Web Tier*). A **Dynamic CI Group** is a query-driven cluster of similar infrastructure components used by infrastructure teams for bulk operations, monitoring, or patching (e.g., *All RHEL 8 Servers in AWS-East*). Application Services connect to Dynamic CI Groups via Technical Service Offerings.

### Q2: Why is the `service_classification` field critical on the `service_offering` table?
> **Answer**: The `service_classification` field (`Business Service`, `Technical Service`, `Infrastructure Service`) controls form layout, security ACLs, reporting filters, and portal visibility. Business offerings are surfaced on the Service Portal for end-user subscription, while Technical offerings are surfaced in ITSM agent workspaces for routing and change approval tracking.

### Q3: How do Service Offerings enable Multi-Tier SLA management in ServiceNow?
> **Answer**: By creating multiple offerings under a single Business Service (e.g., *Gold Tier (99.99% uptime, 15m P1 response)* and *Silver Tier (99.5% uptime, 1hr P1 response)*), ServiceNow's SLA engine dynamically triggers different SLA definitions depending on the specific offering selected on the incident ticket.
