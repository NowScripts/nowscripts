# ITSM Implementation Phases and Modular Architecture

## Executive Overview: The Modular Architecture Framework

Enterprise ServiceNow implementations succeed or fail based on architectural structure and methodology discipline. An ad-hoc rollout where integrations are attempted before data models are stabilized, or where portal UI is polished before backend processes are agreed upon, leads to technical debt, scope creep, and failed user adoption.

To guarantee high scalability, maintainability, and out-of-the-box (OOTB) upgradability, enterprise architects implement the **7-Layer Modular Architecture Principle**:

```mermaid
flowchart TD
    L1["1. EXPERIENCE LAYER (Employee Center, Workspace, Mobile, Chat)"]
    L2["2. PROCESS LAYER (Incident, Problem, Change, Service Catalog, Knowledge)"]
    L3["3. DATA & MODEL LAYER (CSDM 4.0, CMDB CI Hierarchy, Foundation Data)"]
    L4["4. AUTOMATION LAYER (Flow Designer, Subflows, Business Rules, Actions)"]
    L5["5. INTEGRATION LAYER (Integration Hub, Spokes, REST/SOAP, MID Server)"]
    L6["6. REPORTING & ANALYTICS (Performance Analytics, Dashboards, Metrics)"]
    L7["7. GOVERNANCE & SECURITY (ACLs, Role RBAC, TDA, Instance Scan)"]

    L1 --> L2
    L2 --> L3
    L3 --> L4
    L4 --> L5
    L5 --> L6
    L6 --> L7
```

Each layer depends on the stability of the layers beneath it. For instance, automation cannot function reliably if the data model is corrupted; a seamless portal experience cannot mask an ill-defined change or incident approval process.

---

## The 7-Layer Modular Architecture Breakdown

```
+-------------------------------------------------------------------------------------------------------+
| LAYER                   | CORE OBJECTS / COMPONENTS             | ARCHITECTURAL PURPOSE               |
+-------------------------+---------------------------------------+-------------------------------------+
| 1. Experience Layer     | Employee Center, Service Operations   | Multi-channel persona engagement;   |
|                         | Workspace (SOW), Now Mobile           | hides backend complexity.           |
+-------------------------+---------------------------------------+-------------------------------------+
| 2. Process Layer        | `incident`, `problem`, `change_request| Enforces ITIL 4 state transitions,  |
|                         | `sc_request`, `sc_req_item`, `task`   | lifecycles, and SLA clocks.         |
+-------------------------+---------------------------------------+-------------------------------------+
| 3. Data & Model Layer   | CSDM 4.0, `cmdb_ci`, `sys_user`,      | Immutable enterprise taxonomy, CI   |
|                         | `core_company`, `cmn_location`        | relationships, single source truth. |
+-------------------------+---------------------------------------+-------------------------------------+
| 4. Automation Layer     | Flow Designer, Execution Plans,       | Eliminates human manual friction;   |
|                         | Subflows, Decision Tables, Script Incs| automated routing and fulfillment.  |
+-------------------------+---------------------------------------+-------------------------------------+
| 5. Integration Layer    | Integration Hub, REST/SOAP, MID Server| Secure bi-directional exchange with |
|                         | Azure AD, Jamf, Intune, Tenable       | external enterprise ecosystems.     |
+-------------------------+---------------------------------------+-------------------------------------+
| 6. Reporting & Insights | Performance Analytics, Metric Defs,   | Operational visibility, executive   |
|                         | Real-time Dashboards, SLA Gauges      | KPIs, continual improvement trends. |
+-------------------------+---------------------------------------+-------------------------------------+
| 7. Governance & Security| ACLs, Roles (`sys_user_role`), App    | Instance security, upgradeability,  |
|                         | Scopes, Instance Scan, TDA            | coding standard compliance.         |
+-------------------------+---------------------------------------+-------------------------------------+
```

---

## The 7-Phase Implementation Lifecycle

ServiceNow deployments adhere to an iterative hybrid Agile-Waterfall lifecycle designed to manage scope, minimize technical debt, and ensure operational readiness.

```mermaid
flowchart LR
    P1["1. DISCOVER<br/>(Scope & Align)"] --> P2["2. DESIGN<br/>(Blueprints & TDA)"]
    P2 --> P3["3. CONFIGURE<br/>(Agile Sprints)"]
    P3 --> P4["4. INTEGRATE<br/>(Systems & Data)"]
    P4 --> P5["5. TEST<br/>(ATF, SIT & UAT)"]
    P5 --> P6["6. GO-LIVE<br/>(Cutover & Release)"]
    P6 --> P7["7. IMPROVE<br/>(Hypercare & CIM)"]
```

---

### Phase 1: Discover (Scope, Assessment & Alignment)

The Discovery phase aligns enterprise business outcomes with platform capabilities, eliminating misassumptions before any code or configuration is committed.

#### Key Activities
1. **As-Is Process & Architecture Assessment:** Review legacy systems, spreadsheets, existing ticket schemas, and API documentation.
2. **Process Maturity Assessment (CMMI):** Assess organizational maturity across Incident, Problem, and Change (e.g., Level 1 Ad-hoc vs Level 3 Standardized).
3. **CSDM Alignment Workshop:** Map foundational entities (Companies, Departments, Locations, Cost Centers) to ServiceNow baseline schema.
4. **Scope Lock & Backlog Definition:** Transform stakeholder requirements into prioritized epics and user stories in the ServiceNow Project Portfolio Management (PPM) or Agile Development module.

#### Critical Deliverables
- **Project Charter & RACI Matrix**
- **Process Definition Documents (PDD)** for each ITSM module
- **Scope Baseline & Epics Backlog**

---

### Phase 2: Design (Architectural Blueprints & TDA)

The Design phase translates functional business requirements into technical blueprints, ensuring adherence to ServiceNow best practices.

#### Key Architectural Components
- **Data Model Architecture:** Mapping out table inheritance (`task` -> `incident`, `cmdb_ci` -> `cmdb_ci_server`).
- **Integration Architecture:** Network topology diagrams specifying MID Server deployment, firewall ports (443 outbound only), and authentication methods (OAuth 2.0 / Mutual TLS).
- **Technical Design Authority (TDA):** A governance board that reviews and approves any proposed schema alterations, custom tables, or deviations from out-of-the-box functionality.

```mermaid
sequenceDiagram
    autonumber
    participant Dev as ServiceNow Technical Lead
    participant TDA as Technical Design Authority (TDA)
    participant SEC as Security & Network Architect
    participant PO as Process Owner (Business)

    Dev->>TDA: Submit Technical Design Spec (TDS)
    TDA->>SEC: Validate Auth Protocol (OAuth 2.0 + MID Server)
    SEC-->>TDA: Approved with Security Controls
    TDA->>PO: Validate User Experience vs OOTB standard
    PO-->>TDA: Approved with Baseline Alignment
    TDA-->>Dev: Architectural Sign-off: Proceed to Build
```

#### Critical Deliverables
- **Solution Architecture Document (SAD)**
- **Technical Specification Document (TSD)**
- **Security & Network Architecture Topology**

---

### Phase 3: Configure (Sprint-Based Agile Build)

The Configure phase utilizes 2-week agile sprints to configure the Now Platform using modular development standards.

#### Development Environment & Tooling Strategy
1. **Instance Pipeline:** `dev` -> `test` / `qa` -> `stage` / `uat` -> `prod`.
2. **Update Sets & Scope Management:**
   - Global scope customizations are isolated into designated, naming-convention-enforced Update Sets (e.g., `AGL_ITSM_INC_Sprint1_v1.0_20261011`).
   - Catalog Items and Flow Designer automations built in scoped applications where possible to ensure zero collision.
3. **Core Platform Engine Configuration:**
   - **Form Design:** Clean form layouts adhering to 2-column standards with tabbed section views.
   - **Business Rules:** Asynchronous (`after` / `async`) processing for non-blocking database operations.
   - **Flow Designer:** Modular subflows for task routing and approvals.

#### Configuration Golden Rules

```
Rule 1: NEVER write a Business Rule when a Flow Designer action can achieve the outcome.
Rule 2: NEVER write a Client Script when a UI Policy satisfies the requirement.
Rule 3: NEVER use hardcoded sys_ids in scripts. Always use System Properties (gs.getProperty()).
Rule 4: NEVER use synchronous 'before' queries that make external REST calls.
```

---

### Phase 4: Integrate (Systems, Data & Identity)

ITSM cannot exist in isolation. This phase connects the platform to enterprise identity providers, endpoint management systems, and monitoring tools.

```mermaid
graph TD
    subgraph Enterprise On-Premises / Cloud
        IdP["Microsoft Entra ID<br/>(User & Group Auth)"]
        SCCM["SCCM / Jamf / Intune<br/>(Hardware CIs)"]
        Mon["Dynatrace / CloudWatch<br/>(Event Alerts)"]
    end

    subgraph Secure Demilitarized Zone (DMZ)
        MID["ServiceNow MID Server<br/>(Mutual TLS / Port 443 Outbound)"]
    end

    subgraph ServiceNow Cloud Instance
        IH["Integration Hub & Spokes"]
        IRE["Identification & Reconciliation Engine (IRE)"]
        CMDB[("CMDB Database Tables")]
    end

    IdP -->|SAML 2.0 SSO / SCIM| ServiceNow Cloud Instance
    SCCM -->|Internal Data Feed| MID
    MID -->|Encrypted HTTPS| IH
    Mon -->|REST Webhook / EM Spoke| IH
    IH --> IRE
    IRE --> CMDB
```

#### Identification & Reconciliation Engine (IRE)
To avoid CMDB duplication when receiving hardware data from multiple sources (e.g., Microsoft Intune and Tenable.io), all integrations route through the ServiceNow **IRE (`cmdb_reconciliation_definition`)**.

```javascript
// Example: Concept of IRE Payload passed via Scripted REST / Integration Hub
var payload = {
    items: [{
        className: 'cmdb_ci_win_server',
        values: {
            name: 'WPRD-SRV-001',
            ip_address: '10.240.12.84',
            serial_number: 'VMware-42-1a-8b',
            ram: '65536'
        }
    }]
};

// Calling native IRE engine
var output = SNC.IdentificationEngineScriptableApi.createOrUpdateCI('ServiceNow', JSON.stringify(payload));
```

The IRE evaluates Discovery Rules (e.g., Serial Number -> MAC Address -> Name) and updates existing CIs rather than creating duplicates.

---

### Phase 5: Test (Validation, ATF, SIT & UAT)

Comprehensive testing spans technical verification, integration stability, and end-user operational readiness.

```
+-------------------------------------------------------------------------------------------------------+
| TESTING TIER           | TOOL / METHODOLOGY         | OBJECTIVE / SCOPE                               |
+------------------------+----------------------------+-------------------------------------------------+
| 1. Unit Testing        | Automated Test Framework   | Validates individual form policies, client      |
|                        | (ATF) Test Suites          | scripts, business rules, and state validations. |
+------------------------+----------------------------+-------------------------------------------------+
| 2. System Integration  | Postman / Integration Hub  | Validates end-to-end payload exchanges, OAuth   |
|    Testing (SIT)       | Test Executions            | token refreshes, and MID Server queue latency.  |
+------------------------+----------------------------+-------------------------------------------------+
| 3. User Acceptance     | Test Management 2.0 / Jira | Real business users execute scripted end-to-end |
|    Testing (UAT)       | Real Stakeholder Scenarios | enterprise journeys (e.g., P1 Major Incident).  |
+------------------------+----------------------------+-------------------------------------------------+
| 4. Performance & Load  | Headless Browser Scripts / | Confirms sub-second transaction times under     |
|    Testing             | Jmeter API Emulation       | concurrent loads (e.g., 500 simultaneous users).|
+------------------------+----------------------------+-------------------------------------------------+
```

#### Automated Test Framework (ATF) in Upgradability
ATF suites are constructed for all critical ITSM workflows:
1. Open new incident form as an `itil` fulfiller.
2. Set Mandatory fields (Caller, CI, Short Description, Impact, Urgency).
3. Validate Priority calculation matches lookup matrix.
4. Save form and verify SLA record creation.

> [!NOTE]
> ATF tests run server-side and client-side without manual human intervention. Maintaining robust ATF suites reduces upgrade testing cycles from weeks to hours during bi-annual ServiceNow platform upgrades (e.g., Washington DC to Xanadu).

---

### Phase 6: Go-Live (Cutover, Release & Transition)

The Cutover phase involves transitioning users and data from legacy systems to production ServiceNow with zero unplanned downtime.

#### The 72-Hour Cutover Chronology
- **T-72 Hours:** Code Freeze. Final update sets and application scopes committed to `stage` instance. Final dry run executed.
- **T-24 Hours:** Legacy systems set to Read-Only mode. Delta data extract initiated (open tickets, active requests).
- **T-12 Hours:** Production instance deployment: Commit Update Sets in sequential order; activate plugins; configure System Properties.
- **T-6 Hours:** Delta data import via Import Sets and Transform Maps. Execute IRE for in-flight assets.
- **T-2 Hours:** Integration endpoint re-pointing (switching SSO and Azure AD sync to Production URLs).
- **T-0 Hours (Go-Live):** DNS switch for portal redirect. Notification to all enterprise employees. SOW queues open.

---

### Phase 7: Improve (Hypercare & Continual Improvement)

Go-Live is not the conclusion; it is the inception of operational maturity.

1. **Hypercare Command Center (Weeks 1 to 4):**
   - Daily standups between Technical Architects, Process Owners, and Tier 1 leads.
   - Priority 1 triage with under-30-minute SLA resolution targets.
   - Real-time logging of user feedback and rapid minor defect resolution.
2. **Continual Improvement Management (CIM):**
   - Utilization of the native `sn_cim_register` to log process bottlenecks.
   - Monthly review of Performance Analytics metrics (e.g., Change Success Rate, FCR, SLA Breaches).
   - Backlog grooming for Phase 2 capabilities (e.g., Predictive Intelligence, DevOps integrations).

---

## Technical Governance: Instance Scan & Upgradeability Guardrails

To prevent instance degradation and ensure clean future upgrades, enterprise projects execute automated **Instance Scan** rules before code promotion.

```mermaid
graph LR
    Dev[Developer Work] --> Scan{Automated Instance Scan}
    Scan -->|0 High/Critical Findings| Git[Promote to QA / Test]
    Scan -->|Linter Errors Detected| Reject[Reject Build & Remediate]
    
    subgraph Scan Checks
        C1[No synchronous GlideRecord in Client Scripts]
        C2[No hardcoded SysIDs]
        C3[No direct DOM manipulation in Service Portal]
        C4[CSDM Table Compliance]
    end
    
    Scan -.-> C1
    Scan -.-> C2
    Scan -.-> C3
    Scan -.-> C4
```

### Table & Metadata Reference Summary

| Technical Component | Target ServiceNow Artifact | Best Practice Rule |
| :--- | :--- | :--- |
| **User & Org Sync** | `sys_user`, `cmn_department`, `sys_user_group` | SCIM / Integration Hub only; do not create users manually. |
| **Business Logic** | Flow Designer (`sys_hub_flow`) | Favor flows over Business Rules for cross-table orchestrations. |
| **Client Scripts** | `sys_script_client` | Always utilize `g_scratchpad` or `GlideAjax` with `getXMLAnswer()`. |
| **CI Reconciliation** | `cmdb_reconciliation_definition` | Never write direct SQL/GlideRecord inserts into `cmdb_ci`. |
| **Testing** | `sys_atf_test_suite` | Build regression suites for 100% of P1/P2 critical business flows. |

---

## Review & Certification Preparation Questions

### Question 1
In the 7-Layer Modular Architecture Framework, why is it considered an architectural anti-pattern to design custom catalog workflow automations before establishing the CSDM and Data Model Layer?
- A) Flow Designer cannot execute actions if catalog items are created before the CMDB is discovered.
- B) Catalog items will fail to bind to business services, service offerings, and configuration items, leading to orphaned tasks, unmeasurable service costs, and rework.
- C) ServiceNow license restrictions prohibit creating catalog items without active Performance Analytics licenses.
- D) The client browser will fail to render UI policies on Service Portal forms without active CMDB tables.

**Correct Answer:** **B**  
**Explanation:** Without the Data & Model Layer (specifically CSDM Foundation and Technical Services), Catalog Items and Requested Items cannot link to authoritative Service Offerings or Technical Services. This makes automated assignment, CI dependency analysis, and financial cost-allocation impossible, necessitating costly retrofitting later.

### Question 2
During Phase 4 (Integrations), an organization wants to ingest 15,000 workstations from Microsoft Intune and 12,000 from Jamf Pro into the CMDB. What ServiceNow engine must be used to prevent duplicate configuration items from being created?
- A) Transform Map with simple coalesce on the `name` column.
- B) Automated Test Framework (ATF).
- C) Identification and Reconciliation Engine (IRE).
- D) Performance Analytics Data Collector.

**Correct Answer:** **C**  
**Explanation:** The Identification and Reconciliation Engine (IRE) provides centralized, rule-based CI identification across disparate data sources. It checks multiple identification rules (such as serial numbers, MAC addresses, and UUIDs) in priority sequence, ensuring that records from both Intune and Jamf update the single authoritative CI record rather than creating duplicate entries.
