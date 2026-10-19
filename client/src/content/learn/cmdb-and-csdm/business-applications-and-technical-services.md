# Business Applications and Technical Services: Service Architecture, Ownership, and SLAs

In modern digital enterprises, IT organizations do not merely manage discrete servers or database clusters; they deliver integrated digital capabilities that generate revenue, support customer journeys, and sustain business operations. To bridge the divide between strategic business software portfolios and low-level technical infrastructure, ServiceNow introduces a structured architectural triumvirate within the Common Service Data Model (CSDM): **Business Applications**, **Application Services**, and **Technical Services & Offerings**.

Understanding the crisp operational boundaries between these entities is crucial for establishing clear incident ownership, accurate change risk scoring, and automated SLA enforcement.

---

## 1. Conceptual Distinction: Design vs. Operations vs. Support

```
+-------------------------------------------------------------------------------------------------+
|                                  THE SERVICE ENTITY MATRIX                                      |
+-------------------------------------------------------------------------------------------------+
|  ENTITY                 CSDM DOMAIN           TABLE                    OPERATIONAL PURPOSE      |
+-------------------------------------------------------------------------------------------------+
|  Business Application   Design                cmdb_ci_business_app     Portfolio asset (Design) |
|  Application Service    Manage Tech Services  cmdb_ci_service_auto     Live runtime environment |
|  Technical Service      Manage Tech Services  cmdb_ci_service_technical Internal IT capability   |
|  Service Offering       Manage / Sell-Consume service_offering         SLA & Commitment tier    |
+-------------------------------------------------------------------------------------------------+
```

### 1. Business Applications (`cmdb_ci_business_app`)
- **What It Represents:** The conceptual software capability that the business buys or builds (e.g., *SAP ERP*, *Salesforce CRM*, *Workday HCM*, *Epic EHR*).
- **Domain:** Design Domain (Enterprise Architecture / Application Portfolio Management).
- **Operational Reality:** A Business Application is **never** deployed directly. It has no IP address, no listening TCP port, and no physical CPU. Consequently, **incidents, change requests, and monitoring alerts must never be logged against a Business Application**.

### 2. Application Services (`cmdb_ci_service_auto`)
- **What It Represents:** A specific, operational, running instance of a Business Application deployed in a target environment (e.g., *SAP - Production*, *SAP - Staging*, *SAP - Disaster Recovery*, *SAP - EMEA Instance*).
- **Domain:** Manage Technical Services Domain.
- **Operational Reality:** This is the primary operational anchor in ITOM. It models the entry points, microservices, databases, and network connections discovered via Service Mapping. Alerts roll up to this entity to trigger PagerDuty/Major Incident workflows.

### 3. Technical Services (`cmdb_ci_service_technical`) & Offerings (`service_offering`)
- **What It Represents:** The internal capabilities published by technology teams to support applications and infrastructure (e.g., *Enterprise Database Hosting*, *Kubernetes Platform Engineering*, *Network Connectivity*, *Storage Provisioning*).
- **Service Offerings:** The concrete tiers of delivery and support commitments attached to a service (e.g., *Oracle RAC Hosting - Tier 1 Gold (24x7 Support, 15m Response, 99.99% Availability)* vs *Oracle Single Instance - Bronze (8x5 Support)*).

---

## 2. End-to-End Service Architecture Topology

The following diagram illustrates how strategic design models translate into operational runtime services and connect to internal support offerings:

```mermaid
flowchart TD
    subgraph DESIGN_DOMAIN["Design Domain (Architecture Portfolio)"]
        BA["Business Application\n(cmdb_ci_business_app)\n'SAP ERP'"]
    end

    subgraph RUNTIME_ENVIRONMENTS["Application Services (Operational Runtimes)"]
        AS_PROD["Application Service (Prod)\n(cmdb_ci_service_auto)\n'SAP ERP - Production'"]
        AS_QA["Application Service (QA)\n(cmdb_ci_service_auto)\n'SAP ERP - Staging / QA'"]
        AS_DEV["Application Service (Dev)\n(cmdb_ci_service_auto)\n'SAP ERP - Development'"]
    end

    subgraph TECH_SERVICES["Manage Technical Services Domain"]
        TS_DB["Technical Service\n(cmdb_ci_service_technical)\n'Enterprise Database Hosting'"]
        TSO_GOLD["Technical Service Offering\n(service_offering)\n'Oracle RAC Gold Tier (24x7)'"]
        TSO_SILVER["Technical Service Offering\n(service_offering)\n'Oracle Standard Tier (8x5)'"]
        
        TS_DB --> TSO_GOLD
        TS_DB --> TSO_SILVER
    end

    subgraph INFRA["Discovered Physical & Virtual Components"]
        DB_PROD["Oracle RAC Prod DB\n(cmdb_ci_db_ora_instance)"]
        DB_DEV["Oracle Dev DB\n(cmdb_ci_db_ora_instance)"]
        VM1["VM: sap-db-prod01\n(cmdb_ci_vm_instance)"]
        VM2["VM: sap-db-dev01\n(cmdb_ci_vm_instance)"]
    end

    subgraph SUPPORT_OWNERSHIP["Service Ownership & Governance"]
        APP_OWNER["Business App Owner\n(sys_user: VP Finance)"]
        SUPPORT_GRP["Incident Assignment Group\n(sys_user_group: Tier-3 ERP Support)"]
        DBA_GRP["Technical Support Group\n(sys_user_group: Database Operations)"]
    end

    BA -.->|"Architects / Deploys"| AS_PROD
    BA -.->|"Architects / Deploys"| AS_QA
    BA -.->|"Architects / Deploys"| AS_DEV
    
    AS_PROD -->|"Depends on"| DB_PROD
    AS_DEV -->|"Depends on"| DB_DEV
    
    DB_PROD -->|"Runs on"| VM1
    DB_DEV -->|"Runs on"| VM2
    
    TSO_GOLD -.->|"Supports / Manages"| DB_PROD
    TSO_SILVER -.->|"Supports / Manages"| DB_DEV

    BA --- APP_OWNER
    AS_PROD --- SUPPORT_GRP
    TSO_GOLD --- DBA_GRP

    classDef design fill:#1e293b,stroke:#818cf8,stroke-width:2px,color:#fff;
    classDef runtime fill:#064e3b,stroke:#059669,stroke-width:2px,color:#fff;
    classDef tech fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef infra fill:#334155,stroke:#f59e0b,stroke-width:1px,color:#fff;
    classDef owner fill:#475569,stroke:#94a3b8,stroke-width:1px,color:#fff;

    class BA design;
    class AS_PROD,AS_QA,AS_DEV runtime;
    class TS_DB,TSO_GOLD,TSO_SILVER tech;
    class DB_PROD,DB_DEV,VM1,VM2 infra;
    class APP_OWNER,SUPPORT_GRP,DBA_GRP owner;
```

---

## 3. Service Ownership, SLAs, and Routing Architecture

Establishing clean separation between Application Services and Technical Service Offerings solves the perennial challenge of IT incident ownership:

### Dual-Layer Ownership Model
1. **The Application Service Layer (Business Context):**
   - **Owned by:** Business Application Owner and Application Support Manager.
   - **Governs:** Functional user availability, business impact classification, and end-user communications during outages.
   - **Incident Routing:** If a business user reports: *"I cannot generate quarterly ledger reports"*, the incident routes to the **ERP Application Support** group via the Application Service.
2. **The Technical Service Offering Layer (Technology Context):**
   - **Owned by:** Infrastructure Engineering Lead (e.g., Lead Database Administrator).
   - **Governs:** Infrastructure health, patch cycles, hardware capacity, backup verification, and technical SLAs.
   - **Incident Routing:** If an automated ITOM alert triggers for `Oracle Tablespace Exhaustion on sap-db-prod01`, the alert automatically binds to the **Oracle RAC Gold Tier** offering, routing directly to the **Database Operations NOC** team without disturbing application functional analysts.

---

## 4. Architecture Reference Table

The following system tables underpin service definitions, offerings, and SLA commitments:

| Table Physical Name | Display Label | CSDM Domain | Key Foreign Keys & Attributes |
| :--- | :--- | :--- | :--- |
| `cmdb_ci_business_app` | Business Application | Design | `name`, `application_type`, `it_application_owner` |
| `cmdb_ci_service_auto` | Application Service | Manage Technical Services | `name`, `environment`, `bus_urgency`, `support_group` |
| `cmdb_ci_service_technical` | Technical Service | Manage Technical Services | `name`, `service_owner`, `portfolio` |
| `service_offering` | Service Offering | Manage Tech / Sell-Consume | `parent` (FK to Technical/Business Service), `sla_definition` |
| `service_subscribe_sys_user` | Offering Subscribers | Sell / Consume | `service_offering`, `sys_user` (subscribes users to alerts) |
| `sla` / `contract_sla` | Service Level Agreement | Platform Governance | `name`, `target`, `duration`, `schedule` |
| `cmdb_rel_ci` | CI Relationships | Relational Layer | `parent`, `child`, `type` (`Consumes::Consumed by`, `Depends on::Used by`) |

---

## 5. Practical Configuration Walkthrough: Modeling an Operational Service Stack

Follow this technical execution workflow to establish a production-grade service model in ServiceNow:

### Step 1: Create the Technical Service and Offering
1. Navigate to **CSDM > Manage Technical Services > Technical Services**.
2. Click **New**:
   - Name: `PostgreSQL Database Platform`
   - Service Owner: `Database Engineering Lead`
   - Support Group: `Database Administration Tier 3`
3. Click **Submit**.
4. Open the created Technical Service, navigate to the **Service Offerings** related list, and click **New**:
   - Name: `PostgreSQL HA - Mission Critical (Gold)`
   - Commitment / SLA: `24x7 99.99% Availability`
   - Support Group: `Database Operations On-Call`
5. Save the Offering.

### Step 2: Bind Infrastructure via Dynamic CI Group
1. In the Service Offering form, locate the **Dynamic CI Group** reference field.
2. Click the lookup icon and select **New**:
   - Name: `Dynamic Group - Production PostgreSQL Clusters`
   - CI Class: `PostgreSQL Database [cmdb_ci_db_postgresql_instance]`
   - Encoded Query: `operational_status=1^environment=production`
3. Save the Dynamic CI Group. All active production PostgreSQL databases are now automatically linked to this offering.

### Step 3: Link Application Service to Technical Service Offering
1. Open the target Application Service (e.g., `Billing Checkout - Production`).
2. Navigate to **Related Items (cmdb_rel_ci)**.
3. Establish a dependency:
   - Parent: `Billing Checkout - Production` (Application Service)
   - Relationship Type: `Depends on::Used by`
   - Child: `PostgreSQL HA - Mission Critical (Gold)` (Service Offering)

Now, any downtime originating from database infrastructure automatically impacts both the technical offering and the consumer-facing billing application service.

---

## 6. Real-World Enterprise Troubleshooting Scenario

### The Problem: Incident Ping-Pong and Missed Severity SLAs
**Symptom:** During an unplanned storage controller crash, the core eCommerce ordering portal collapses. An incident is automatically spawned via Event Management, but it bounces between the **eCommerce Web Dev Team** and the **Linux OS Team** for 75 minutes. Furthermore, the incident is assigned a Priority 4 (Low) instead of Priority 1 (Critical), resulting in a severe executive escalation.

### Diagnosis
1. Inspect the generated Incident record (`incident`):
   - **Configuration Item**: Logged against the top-level Business Application `cmdb_ci_business_app: Enterprise eCommerce Platform`.
   - **Priority**: Computed as P4 because `cmdb_ci_business_app` records do not contain operational urgency calculation fields.
2. Inspect the Application Service record (`cmdb_ci_service_auto`):
   - The application service `Enterprise eCommerce - Production` had its `environment` field set to **"Development / Testing"** by an engineer who cloned a sandbox template and forgot to promote the attribute to **"Production"**.
   - As a result, the platform's automatic impact calculation engine set `bus_urgency = 4` instead of `1`.
3. Inspect Service Offering bindings:
   - The storage volume supporting the database cluster had no parent `service_offering` record linking it to the **Enterprise SAN Tier 1 Offering**. 
   - Because no technical offering was bound, the automated routing engine could not identify the storage support group, falling back to the web development team.

### Resolution Protocol
1. **Remediation Script to Fix Application Service Urgency and Environment:**
   Run an automated sweep to audit and correct Application Service attributes:
   ```javascript
   (function auditAndFixAppServices() {
       var appSvcGr = new GlideRecord('cmdb_ci_service_auto');
       appSvcGr.addQuery('name', 'STARTSWITH', 'Enterprise eCommerce - Production');
       appSvcGr.query();
       
       if (appSvcGr.next()) {
           gs.warn('Repairing misconfigured Application Service: ' + appSvcGr.getValue('name'));
           appSvcGr.setValue('environment', 'Production');
           appSvcGr.setValue('bus_urgency', '1'); // 1 - Critical
           appSvcGr.setValue('support_group', 'e5a1b2c3d4e5f678901234567890abcd'); // Tier-3 On-Call
           appSvcGr.update();
           gs.info('Application Service restored to Production status.');
       }
   })();
   ```
2. **Re-align Incident Assignment Rules:**
   - Update platform incident creation rules: Enforce that the `cmdb_ci` field on operational incidents can only accept CIs extending `cmdb_ci_service_auto`, `service_offering`, or leaf infrastructure classes, explicitly blacklisting `cmdb_ci_business_app`.
3. **Bind Infrastructure to Technical Offerings:**
   - Execute an association job to attach all production SAN arrays to the **Enterprise Storage Offering (Gold)**. Incidents triggered by hardware failures on SAN volumes now bypass web developers and assign immediately to Storage Operations with Priority 1 SLA clocks running.

---

## 7. Best Practices and Antipatterns

### Best Practices
- **Strictly Enforce Environment Separation:** Always create dedicated Application Services for each operational environment (`Prod`, `QA`, `Dev`, `DR`). Never combine multiple environments into a single monolithic Application Service.
- **Utilize Dynamic CI Groups for Fleet Operations:** Avoid creating manual, static relationships for hundreds of ephemeral compute instances. Use **Dynamic CI Groups** driven by CMDB CMDB queries to auto-enroll infrastructure into Technical Service Offerings.
- **Maintain One Business Application per Software Architecture:** Avoid creating separate Business Applications for each environment (e.g., do not create `SAP ERP Dev` and `SAP ERP Prod` in `cmdb_ci_business_app`). The Business Application represents the overarching asset; environments belong exclusively in `cmdb_ci_service_auto`.

### Architectural Antipatterns
- **Logging Incidents on Business Applications:** Permitting users or monitoring tools to select `cmdb_ci_business_app` records on incident forms. This obscures which specific environment is broken and breaks SLA calculation.
- **Orphan Technical Services Without Offerings:** Defining high-level Technical Services (e.g., "Networking") without child Service Offerings. Without offerings, there are no support groups, no SLA commitments, and no actionable assignment targets.
- **Overcomplicating the Service Hierarchy:** Creating 8-layer deep service hierarchies before achieving CMDB baseline maturity. Follow standard CSDM guidance: Keep service depth to 3 levels: Business Service -> Service Offering -> Application Service -> Infrastructure.
