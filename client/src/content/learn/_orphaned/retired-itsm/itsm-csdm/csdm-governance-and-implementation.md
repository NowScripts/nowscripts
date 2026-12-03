# CSDM Governance, Lifecycle Standards & Implementation Roadmap

Implementing ServiceNow's Common Service Data Model (CSDM) is 20% technical configuration and 80% organizational governance. Without strict naming rules, standardized lifecycle stages, and clear data stewardship policies, enterprise CMDBs quickly degrade into inaccurate "data swamps".

This guide establishes the end-to-end framework for governing, implementing, and sustaining CSDM across an enterprise.

---

## 1. CSDM Governance Framework & RACI Matrix

Sustainable CSDM requires clear role definitions separating **business accountability**, **architectural compliance**, and **operational maintenance**.

```mermaid
flowchart TD
    SC["CSDM / CMDB Steering Committee<br/>(CIO, EA Leads, ITOM/ITSM Process Owners)"]
    --> EA["Enterprise Architecture<br/>(Business Capability & Business Apps)"]
    SC --> SO["Service Portfolio Owners<br/>(Business & Technical Services & Offerings)"]
    SC --> ENG["Platform & Cloud Engineering<br/>(Application Services & Dynamic CI Groups)"]
    SC --> DATA["Data Stewards / CMDB Managers<br/>(Data Certification, Audits, Lifecycle Rules)"]
```

### Governance RACI Matrix

| CSDM Artifact / Class | Enterprise Architect | Service Portfolio Owner | System Support Lead | CMDB Data Steward |
|---|---|---|---|---|
| **Business Capability** (`cmdb_ci_business_capability`) | **Accountable (A)** | Consulted (C) | Informed (I) | Responsible (R) |
| **Business Application** (`cmdb_ci_appl`) | **Accountable (A)** | Consulted (C) | Informed (I) | Responsible (R) |
| **Business Service & Offering** (`cmdb_ci_service_business`) | Consulted (C) | **Accountable (A)** | Informed (I) | Responsible (R) |
| **Application Service** (`cmdb_ci_service_discovered`) | Consulted (C) | Consulted (C) | **Accountable (A)** | Responsible (R) |
| **Technical Service & Offering** (`cmdb_ci_service_technical`) | Consulted (C) | **Accountable (A)** | Responsible (R) | Informed (I) |
| **Dynamic CI Groups** (`cmdb_ci_query_based_service`) | Informed (I) | Informed (I) | **Accountable (A)** | Responsible (R) |
| **Lifecycle State Transitions & Audits** | Consulted (C) | Consulted (C) | Responsible (R) | **Accountable (A)** |

---

## 2. Standardized Naming Conventions

Consistent naming rules ensure that IT agents, automated discovery jobs, and executive dashboards instantly identify the role, environment, and tier of any service artifact.

| CI Class | Standard Naming Pattern | Good Enterprise Example | Anti-Pattern to Avoid |
|---|---|---|---|
| **Business Application** | `[System Name] [Function/Architecture]` | `Workday HCM`, `Salesforce CRM`, `SAP S/4HANA ERP` | `Workday Prod Server`, `SAP Box` |
| **Application Service** | `[Business App Name] - [Environment] [Region/Cluster]` | `SAP S/4HANA - Production NA`, `Salesforce CRM - QA Sandbox` | `SAP Prod`, `test-env`, `AppSvc_12` |
| **Business Service** | `[Business Outcome / Service Line]` | `Global Employee Payroll`, `Customer Digital Banking` | `Oracle HR Database`, `Tomcat Web` |
| **Business Service Offering** | `[Business Service] - [Audience / SLA Tier]` | `Employee Payroll - Executive Gold 24x7`, `Digital Banking - Retail Mobile` | `Payroll Offering 1`, `VIP Service` |
| **Technical Service** | `[Platform / Technology Domain] [Management/Hosting]` | `Relational Database Hosting`, `Kubernetes Container Platform` | `SQL Server DBA Team`, `Tech Svc` |
| **Technical Service Offering** | `[Tech Service] - [Engine/Tier] [SLA Commitment]` | `PostgreSQL DB Hosting - High Availability 24x7`, `Kubernetes Hosting - Dev Tier` | `Postgres Offering`, `Tier 1 DBA` |
| **Dynamic CI Group** | `DCG - [Platform/OS] - [Environment] - [Location]` | `DCG - Linux RHEL 9 - Production - US-East`, `DCG - Windows Web - Staging - EMEA` | `All Servers`, `Patching Group` |

---

## 3. CSDM Standard Lifecycle Stages and Statuses

Legacy ServiceNow instances tracked lifecycle through disconnected fields: `install_status` (CMDB), `operational_status` (ITOM), and custom state dropdowns. 

CSDM standardizes lifecycle across the entire platform via two synchronized fields:
1. `life_cycle_stage` (`cmdb_life_cycle_stage`)
2. `life_cycle_stage_status` (`cmdb_life_cycle_stage_status`)

```mermaid
stateDiagram-v2
    [*] --> Plan
    Plan --> Build: Project Approved
    Build --> Operate: Deployed to Prod
    Operate --> Retire: Sunset Initiated
    Retire --> EndOfLife: Decommission Complete
    EndOfLife --> [*]

    state Plan {
        Pipeline --> Requirements
    }
    state Build {
        Development --> Testing
    }
    state Operate {
        In_Service --> Degraded
        Degraded --> Maintenance
        Maintenance --> In_Service
    }
    state Retire {
        Retiring --> Decommissioning
    }
    state EndOfLife {
        Disposed --> Archived
    }
```

### CSDM Lifecycle Mapping Matrix

| Life Cycle Stage (`life_cycle_stage`) | Life Cycle Stage Status (`life_cycle_stage_status`) | Permitted ITSM Actions | Permitted ITOM Monitoring |
|---|---|---|---|
| **Plan** | `Pipeline`, `Requirements`, `Design` | No Incidents. Strategic Changes only (e.g., Architecture Design Reviews). | Alerts Ignored |
| **Build** | `Development`, `Testing`, `Pre-Release` | Non-Production Changes allowed. Standard incidents disabled. | Synthetic Testing alerts only |
| **Operate** | `In Service` (Production operational) | Full Incidents, Standard/Normal Changes, Problems enabled. | Full Event Alerting active |
| **Operate** | `Maintenance` | Changes active. Incident creation suppressed or marked under scheduled downtime. | Maintenance window active |
| **Retire** | `Retiring`, `Decommissioning` | Decommission Changes only. Incidents restricted to data extraction/audit. | De-provision alerts enabled |
| **End of Life** | `Disposed`, `Archived` | Read-only historical record. No new tickets or CI modifications. | Monitored status: Inactive |

> [!NOTE]
> ServiceNow provides the **Life Cycle Stage Mapping Engine** (via table `life_cycle_stage_mapping`) to automatically keep legacy `install_status` and `operational_status` in sync with CSDM `life_cycle_stage`.

---

## 4. Implementation Maturity Journey: Crawl, Walk, Run, Fly

Attempting to implement all four CSDM domains simultaneously is the #1 cause of project failure. Follow ServiceNow's phased maturity roadmap:

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  PHASE 1: CRAWL │ ──► │  PHASE 2: WALK  │ ──► │   PHASE 3: RUN  │ ──► │  PHASE 4: FLY   │
└─────────────────┘     └─────────────────┘     └─────────────────┘     └─────────────────┘
 • Foundation Data       • Business Apps         • Tech Services         • Full Service
 • Core Locations        • Application           • Tech Offerings          Portfolio Mgmt
 • Support Groups          Services (Manual      • Dynamic CI Groups     • Chargeback &
 • Product Models          or Discovered)        • Dynamic Event           TCO Financials
 • Basic CMDB            • Incident & Change       Clustering            • AI AIOps /
   Identification          Routing to App Svcs   • CAB Automation          Service Graph
```

### Phase Breakdown

#### Phase 1: Crawl (Foundation & Base CMDB)
* Clean up Foundation data: deduplicate `sys_user_group`, normalize `cmn_location`, clean company records.
* Activate Identification and Reconciliation Engine (IRE) rules to prevent duplicate hardware records.
* Ensure all discovered servers, network devices, and cloud accounts populate base CMDB tables accurately.

#### Phase 2: Walk (Design & Application Services)
* Populate **Business Applications** (`cmdb_ci_appl`) from application inventory spreadsheets or APM.
* Create **Application Services** (`cmdb_ci_service_discovered`) for critical systems (at minimum `Production` instances).
* Link Business Applications to Application Services (`Instantiated by::Instantiates`).
* Configure Incident and Change forms: replace free-text CI fields with references to Application Services.

#### Phase 3: Run (Manage Technical Services & ITOM)
* Stand up **Technical Services** and **Technical Service Offerings** for infrastructure tiers (e.g., DBA, CloudOps, Storage, Network).
* Define **Dynamic CI Groups** based on CMDB queries for mass server patching.
* Link Technical Service Offerings to Application Services (`Manages::Managed by`).
* Route infrastructure alerts (ITOM Event Management) to dynamic groups and technical offerings.

#### Phase 4: Fly (Sell/Consume & Full Digital Products)
* Define **Business Services** and **Business Service Offerings** with formal SLAs and commitments.
* Publish offerings to the Service Portal catalog.
* Automate Chargeback / TCO modeling using ServiceNow Financial Management.
* Leverage CSDM 4.0 / 5.0 Digital Product Models and AIOps predictive incident intelligence.

---

## 5. Automated Data Stewardship & CMDB Health Dashboards

CSDM data health must be monitored systematically through automation:

### 1. CSDM Data Foundation Dashboard
Available via the ServiceNow Store, this dashboard scores your instance across the four domains:
* **Foundation Metrics**: Groups without managers, missing cost centers, unassigned company domains.
* **Design Metrics**: Business Applications lacking owners, missing application type or criticality.
* **Operational Metrics**: Application Services missing underlying infrastructure CIs, or lacking relationships to Business Applications.
* **Sell/Consume Metrics**: Service Offerings without designated Support Groups or SLAs.

### 2. CMDB Data Manager Lifecycle Policies
Use the **CMDB Data Manager** to automate CI retirement:
* Create retirement policies: Any virtual machine or cloud instance not seen by Discovery for > 30 days is automatically transitioned:
  * `life_cycle_stage` -> `Retire`
  * `life_cycle_stage_status` -> `Decommissioning`
* If untouched for another 30 days -> transitioned to `End of Life` -> `Archived`.

---

## 6. Audit Script: Validating CSDM Compliance

Administrators and technical leads can execute this server-side script in **Scripts - Background** to check for orphaned or invalid Application Services:

```javascript
(function validateCSDMApplicationServices() {
    var orphanedCount = 0;
    var missingEnvCount = 0;
    var missingOwnerCount = 0;

    var appServiceGr = new GlideRecord('cmdb_ci_service_discovered');
    appServiceGr.addQuery('life_cycle_stage', '!=', 'End of Life');
    appServiceGr.query();

    gs.print('--- STARTING CSDM APPLICATION SERVICE AUDIT ---');

    while (appServiceGr.next()) {
        var appServiceSysId = appServiceGr.getUniqueValue();
        var appServiceName = appServiceGr.getValue('name');

        // 1. Check for upstream Business Application relationship
        var relGr = new GlideRecord('cmdb_rel_ci');
        relGr.addQuery('child', appServiceSysId);
        relGr.addQuery('type.name', 'Instantiated by::Instantiates');
        relGr.query();

        if (!relGr.hasNext()) {
            gs.print('[ORPHANED] App Service has no parent Business Application: ' + appServiceName);
            orphanedCount++;
        }

        // 2. Check for missing Environment attribute
        if (!appServiceGr.getValue('environment')) {
            gs.print('[MISSING ENV] App Service has blank environment: ' + appServiceName);
            missingEnvCount++;
        }

        // 3. Check for missing Managed By or Support Group
        if (!appServiceGr.getValue('support_group') && !appServiceGr.getValue('managed_by_group')) {
            gs.print('[MISSING SUPPORT] App Service has no support group: ' + appServiceName);
            missingOwnerCount++;
        }
    }

    gs.print('--- AUDIT SUMMARY ---');
    gs.print('Orphaned App Services: ' + orphanedCount);
    gs.print('Missing Environment: ' + missingEnvCount);
    gs.print('Missing Support Groups: ' + missingOwnerCount);
})();
```

---

## 7. Common Implementation Pitfalls & How to Avoid Them

| Pitfall | Consequence | Governance Solution |
|---|---|---|
| **Boiling the Ocean** | Trying to model all 10,000 legacy applications on Day 1 leads to project burnout and abandoned data. | Start with the **Top 20 Mission-Critical Applications** during the Walk phase. Prove value, build momentum, and expand incrementally. |
| **Skipping Service Offerings** | Directly attaching SLAs and assignment groups to the top-level Business Service. | Enforce policy: The parent Service is purely an organizing container. SLAs and support teams must reside on the **Service Offering**. |
| **Treating Business Apps as Operational CIs** | Service Desk selects "SAP" (`cmdb_ci_appl`) on an incident ticket; change tickets link to "Workday". | Restrict incident/change field lookups using reference qualifiers (`sys_class_name=cmdb_ci_service_discovered`). |
| **Manual Data Maintenance** | Expecting engineers to update spreadsheets or CI relationships manually. | Automate using Service Mapping, Cloud Discovery, Tag-Based Discovery, and CMDB Query Builder. |

---

## 8. Frequently Asked Interview Questions

### Q1: What is the purpose of the CSDM Data Foundation Dashboard, and which 4 areas does it assess?
> **Answer**: The CSDM Data Foundation Dashboard is a ServiceNow store tool that measures an instance's alignment with CSDM data standards. It evaluates data quality across the four CSDM domains: **Foundation** (core reference tables like users, groups, locations), **Design** (Business Applications and Business Capabilities), **Manage Technical Services** (Technical Services, Technical Offerings, Dynamic CI Groups), and **Sell/Consume** (Business Services, Business Offerings, Portfolios).

### Q2: Why did ServiceNow introduce `life_cycle_stage` and `life_cycle_stage_status` to replace `install_status`?
> **Answer**: Historically, different ServiceNow products used different fields to track status—Asset used `install_status`, ITOM used `operational_status`, and APM used custom lifecycle dates. This caused severe data synchronization issues and conflicting reports. CSDM unified lifecycle across all IT, Asset, and Business classes using a single two-tiered model (`life_cycle_stage` such as Plan, Build, Operate, Retire, End of Life; and `life_cycle_stage_status` such as In Service, Degraded, Decommissioning) mapped via the Lifecycle Mapping Engine.

### Q3: What is the recommended strategy when transitioning legacy CMDB data into CSDM?
> **Answer**: The recommended approach follows the **Crawl-Walk-Run-Fly** methodology:
> 1. Clean Foundation data (Locations, Companies, Groups).
> 2. Classify existing services in `cmdb_ci_service` into either `cmdb_ci_service_business` or `cmdb_ci_service_technical`.
> 3. Create Service Offerings under each Service.
> 4. Convert operational production services into Application Services (`cmdb_ci_service_discovered`).
> 5. Create Business Applications (`cmdb_ci_appl`) for the logical architecture and establish `Instantiated by` relationships down to Application Services.
