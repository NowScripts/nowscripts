# Business Services and Application Services in CSDM

## 1. The CSDM Service Hierarchy: From Business Outcomes to Infrastructure

In modern enterprise architecture, confusion frequently arises between what the business consumes and what IT operations manages. If a customer cannot transfer funds using their smartphone app, they do not report that "PostgreSQL connection pool 4 is exhausted on host `db-node-09`." They report that **Online Banking is down**.

The **Common Service Data Model (CSDM 4.0)** resolves this disconnect by establishing a standardized, unambiguous taxonomy connecting business strategy, service commitments, operational applications, and underlying infrastructure components.

```
       [ Manage Portfolio Domain ]
       +---------------------------------------------+
       |   Business Service: Online Banking          |  <-- Table: cmdb_ci_service_business
       +----------------------+----------------------+
                              | Consists of / Parent
       [ Manage Technical Services Domain ]
       +----------------------+----------------------+
       | Service Offering: Online Banking - Gold     |  <-- Table: service_offering
       | (SLA: 99.99% Availability, Tier-1 Critical) |
       +----------------------+----------------------+
                              | Depends on / Runs on
       [ Manage Technical / Operational Domain ]
       +----------------------+----------------------+
       | Application Service:                        |  <-- Table: cmdb_ci_service_discovered
       | Online Banking - Production                 |
       +----------------------+----------------------+
                              | Traversed top-down via Service Mapping
       +----------------------+----------------------+
       | Discovered Operational Stack                |  <-- Tables: cmdb_ci_web_server,
       | (Load Balancers, Tomcat Apps, Oracle DBs)   |      cmdb_ci_database, cmdb_ci_server
       +---------------------------------------------+
```

### The CSDM Service Layers Explained

1. **Business Service (`cmdb_ci_service_business`):**
   Represents the top-level business capability or outcome delivered to external consumers or internal business units. It is technology-agnostic. Examples include *Commercial Lending*, *Employee Payroll*, and *Global Flight Ticketing*.
2. **Business Service Offering (`service_offering` with `service_classification = 'Business Service'`):**
   Defines the specific SLA, support hours, pricing, and consumer tier of a Business Service. For example, *Online Banking - VIP Executive (24x7, 15-minute MTTR)* vs. *Online Banking - Standard Retail (99.9% uptime, 4-hour MTTR)*.
3. **Technical Service & Offering (`cmdb_ci_service_technical` & `service_offering`):**
   Represents shared technology capabilities delivered by internal IT infrastructure teams to support application teams. Examples: *Enterprise Database Hosting (PostgreSQL Managed)*, *Kubernetes Container Orchestration*, or *Enterprise Network WAN Routing*.
4. **Application Service (`cmdb_ci_service_discovered` / `cmdb_ci_service_auto`):**
   The operational heartbeat of ITOM. An Application Service represents an instantiated logical stack of deployed software, microservices, cloud resources, and hardware collaborating to provide the functionality of a service offering in a specific environment.

---

## 2. CSDM 4.0 Service Architecture Relationships

The following Mermaid diagram visualizes the exact CSDM relationships between business portfolios, service offerings, operational application services, and physical infrastructure:

```mermaid
flowchart TD
    subgraph Business_Layer ["Enterprise Business Portfolio"]
        BS["Business Service: Core Retail Banking<br/>(cmdb_ci_service_business)"]
        BSO1["Business Service Offering: Retail Mobile Banking - Gold<br/>(service_offering)"]
        BSO2["Business Service Offering: Retail Web Portal - Silver<br/>(service_offering)"]
        BS -->|Contains / Delivers| BSO1
        BS -->|Contains / Delivers| BSO2
    end

    subgraph Operational_Layer ["IT Operations & Service Mapping Domain"]
        AS_PROD["Application Service: Retail Banking - PROD<br/>(cmdb_ci_service_discovered)"]
        AS_UAT["Application Service: Retail Banking - UAT<br/>(cmdb_ci_service_discovered)"]
        AS_DEV["Application Service: Retail Banking - DEV<br/>(cmdb_ci_service_discovered)"]
        BSO1 -->|Depends on / Consumed by| AS_PROD
        BSO2 -->|Depends on / Consumed by| AS_PROD
    end

    subgraph Infrastructure_Layer ["Discovered Physical & Virtual Components"]
        LB["AWS Application Load Balancer<br/>(cmdb_ci_lb_service)"]
        K8S["EKS Kubernetes Cluster<br/>(cmdb_ci_kubernetes_cluster)"]
        POD1["Payment Gateway Pod 01<br/>(cmdb_ci_kubernetes_pod)"]
        POD2["Payment Gateway Pod 02<br/>(cmdb_ci_kubernetes_pod)"]
        DB["Amazon RDS Aurora PostgreSQL<br/>(cmdb_ci_cloud_database)"]

        AS_PROD -->|Connects to / Encompasses| LB
        LB -->|Routes to| K8S
        K8S -->|Runs| POD1
        K8S -->|Runs| POD2
        POD1 -->|Connects to| DB
        POD2 -->|Connects to| DB
    end
```

---

## 3. Environments and Operational Segregation

A fatal architectural flaw in CMDB deployments is combining all environments into a single monolithic service map. A staging server crash must **never** trigger a P1 incident or distort production availability reporting.

Service Mapping mandates dedicated Application Service records for each operational environment:

| Application Service Name | Class | Environment (`environment`) | Discovery Mode | Operational SLA Monitoring |
| :--- | :--- | :--- | :--- | :--- |
| `Online Banking - Production` | `cmdb_ci_service_discovered` | `Production` | Top-Down Pattern Mapping | Enabled (24x7, P1 auto-escalation) |
| `Online Banking - Disaster Recovery` | `cmdb_ci_service_discovered` | `Disaster Recovery` | Periodic / Standby Discovery | Passive / Warm Standby |
| `Online Banking - Staging / UAT` | `cmdb_ci_service_discovered` | `Test / Staging` | Scheduled Weekly Discovery | Suppressed from Executive Availability |
| `Online Banking - Development` | `cmdb_ci_service_discovered` | `Development` | Tag-Based / Manual DCIG | Non-monitored |

### Environment-Based Operational Controls
- **Change Management:** A change request targeting an Application Service marked `Production` invokes rigorous Change Advisory Board (CAB) validation and automated blackout window collision checks. Changes against `Development` services bypass CAB approval via standard change templates.
- **Incident Prioritization:** Major Incident Management (MIM) engines check the `busines_criticality` and `environment` fields on the Application Service. Only `Production` services with `1 - Most Critical` rating qualify for automated P1 bridge creation.

---

## 4. Service Tiers and Business Criticality

ServiceNow provides out-of-the-box fields on Application Services to govern risk calculations, incident impact trees, and Disaster Recovery Tiering:

| Criticality Tier | Field Value (`busines_criticality`) | Target RTO / RPO | Typical Enterprise Stack | ITOM Action |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1: Mission Critical** | `1 - Most Critical` | RTO < 15 min<br/>RPO = 0 (Sync Mirror) | Online Banking, Flight Avionics, Emergency Dispatch | Immediate P1 generation; automated alert remediation; 5-min discovery validation |
| **Tier 2: Business Critical** | `2 - Somewhat Critical` | RTO < 2 hrs<br/>RPO < 15 min | Customer Billing, CRM, Enterprise ERP (SAP) | P2 incident creation; high-priority escalation; automated event correlation |
| **Tier 3: Business Operational** | `3 - Less Critical` | RTO < 8 hrs<br/>RPO < 4 hrs | Internal Intranet, Learning Management Systems | P3 routing; standard business hours triage |
| **Tier 4: Non-Critical** | `4 - Non-critical` | RTO > 24 hrs<br/>RPO > 24 hrs | Dev Sandbox, Archival Log Repositories | Alert logging without on-call paging |

---

## 5. ServiceNow Table Architecture

Understanding the physical database schema for service modeling is mandatory for ITOM engineers configuring CSDM alignments:

| Table Name | Display Label | Inheritance & Purpose |
| :--- | :--- | :--- |
| `cmdb_ci_service_business` | Business Service | Inherits from `cmdb_ci_service`. Represents the consumer-facing business capability. |
| `service_offering` | Service Offering | Inherits from `cmdb_ci_service`. Defines SLAs, pricing, commitment tiers, and contacts. |
| `cmdb_ci_service_discovered` | Discovered Application Service | Inherits from `cmdb_ci_service_auto`. Represents discovered operational stacks populated by Service Mapping. |
| `cmdb_ci_service_calculated` | Calculated Application Service | Legacy/Dynamic service table that unifies pattern-based, tag-based, and query-based maps. |
| `cmdb_rel_ci` | CI Relationship | Physical relationship store (`parent`, `child`, `type`). |
| `cmn_department` | Department | Identifies owning business unit for cost allocation. |
| `sys_user_group` | Assignment Group | Identifies primary operational support group for incident routing. |

### Essential Relationship Types in `cmdb_rel_ci`
- `Depends on::Used by` (Type: `60bc4e22c0a8010e01f074dbe49273e3`): Connects Business Service Offering to Application Service.
- `Consists of::Part of`: Connects Business Service to Business Service Offering.
- `Runs on::Runs` / `Connects to::Connected by`: Connects Application Service to infrastructure CIs.

---

## 6. Practical Configuration Walkthrough: Aligning an Application Service to CSDM

Here is the exact procedure to construct a fully CSDM-compliant service hierarchy in ServiceNow:

1. **Create the Business Service:**
   - Navigate to **CSDM > Manage Technical / Business Services > Business Services**.
   - Click **New**. Name: `Commercial Payments Platform`.
   - Set **Service Classification** to `Business Service`. Assign **Business Owner** and **Department**.
   - Click **Save**.

2. **Create the Service Offering:**
   - In the **Service Offerings** related list on the Business Service record, click **New**.
   - Name: `Commercial Payments - Platinum Tier`.
   - Set **Service Classification** to `Business Service Offering`.
   - Define SLA commitment: `99.99% Availability`, Support Hours: `24x7 Enterprise Support`.
   - Set **Parent Service** to `Commercial Payments Platform`.
   - Click **Save**.

3. **Link to the Discovered Application Service:**
   - Navigate to **Service Mapping > Home > Application Services**.
   - Open your discovered application service: `Commercial Payments - PROD`.
   - Verify that **Environment** is set to `Production` and **Business Criticality** is set to `1 - Most Critical`.
   - Scroll to the **Relationships** section (or CSDM Builder tab).
   - Add relationship: `Commercial Payments - Platinum Tier` **Depends on::Used by** `Commercial Payments - PROD`.

4. **Validate Alignment in CSDM Data Foundation Dashboard:**
   - Run the CSDM Data Foundation report.
   - Confirm that the Application Service has zero orphan warnings, has an active owning Assignment Group, and links to an operational Service Offering.

---

## 7. Real-World Troubleshooting Scenario

### Problem Statement
During a major network outage affecting an Oracle database cluster, the ServiceNow Event Management engine generated 14 critical alerts. However, the system failed to trigger a Major Incident, and the Service Operations Workspace displayed no impacted Business Services. The executive bridge was delayed by 45 minutes because on-call engineers assumed the alerts belonged to an isolated test database.

### Diagnostic Investigation
1. **Inspecting the CI Relationship Tree:**
   Navigated to the affected Oracle CI (`ora-prod-cluster-01`) and opened the **Dependency View**.
   - The database correctly linked to Application Service `Enterprise Billing - PROD`.
   - However, clicking on `Enterprise Billing - PROD` revealed **zero parent relationships**.
2. **Reviewing `service_offering` and `cmdb_rel_ci`:**
   Ran a background script query against `cmdb_rel_ci`:
   ```javascript
   var rel = new GlideRecord('cmdb_rel_ci');
   rel.addQuery('child', '4f923b71c0a8010e012e88a8f498c12b'); // Enterprise Billing - PROD sys_id
   rel.query();
   gs.info("Total parent relationships found: " + rel.getRowCount());
   ```
   Output: `Total parent relationships found: 0`.
3. **Root Cause:**
   The Service Mapping team had successfully discovered the application stack top-down, but had never established the CSDM linkage connecting the Application Service to the Business Service Offering (`Billing Management - Gold Tier`). Because Event Management evaluates impact upward through the CSDM chain, it halted at the application service level, failing to trigger the business-tier Major Incident notification threshold.

### Resolution Procedure
1. Created the missing relationship in `cmdb_rel_ci`:
   - **Parent:** `Billing Management - Gold Tier` (`service_offering`)
   - **Type:** `Depends on::Used by`
   - **Child:** `Enterprise Billing - PROD` (`cmdb_ci_service_discovered`)
2. In **Event Management > Impact Rules**, validated that the rule **Roll up alert severity from Application Service to Service Offering** was set to `Most Severe Alert`.
3. Simulated a warning event on the database. The Service Operations Workspace immediately painted the Business Service Offering red, confirmed critical business impact, and initiated automated on-call incident paging.

---

## 8. Best Practices and Antipatterns

### Best Practices
- **Strictly Follow CSDM 4.0 Standard Relationships:** Always link `Business Service` -> `Service Offering` -> `Application Service` -> `Discovered Infrastructure`. Never link Business Services directly to physical servers.
- **Maintain Clear Environment Partitioning:** Never mix non-production nodes (QA, Test, Dev) into a production application service map. Keep separate maps with matching environment designations.
- **Enforce Operational Ownership:** Every Application Service must have an assigned `Support Group` (for incident routing) and `Approval Group` (for change management).
- **Automate Criticality Inheritance:** Use Business Rules to ensure that any child Application Service supporting a `Tier-1` Business Service Offering automatically inherits `1 - Most Critical` rating.

### Antipatterns to Avoid
- **The "Everything is a Business Service" Trap:** Modeling internal software instances (e.g., "Apache Tomcat 9.0.41") as Business Services. Tomcat is a software CI, not a business outcome.
- **Direct Infrastructure Links to Business Services:** Manually linking 400 virtual machines directly to a Business Service in `cmdb_rel_ci`. This destroys impact isolation and makes root-cause analysis impossible.
- **Static Documentation Maps:** Creating manual, static application services that are never refreshed or validated by Service Mapping. Infrastructure drifts rapidly; unvalidated maps become inaccurate technical debt within weeks.
