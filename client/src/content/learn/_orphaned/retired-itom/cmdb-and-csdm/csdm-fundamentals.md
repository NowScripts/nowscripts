# Common Service Data Model (CSDM) Fundamentals: Architecture, Domains, and Service Modeling

In complex enterprise environments, different IT units often speak entirely different operational dialects. Enterprise Architects model long-term business capabilities; Application Developers build microservice pipelines; Infrastructure Engineers manage virtual machines and Kubernetes nodes; and Service Desk agents support business users experiencing outages. Without a unified conceptual blueprint, these perspectives clash, creating disconnected tables, redundant service definitions, and uncoordinated incident triage.

The **Common Service Data Model (CSDM)** is ServiceNow's prescriptive, standardized data model that defines the exact tables, relationship types, and lifecycle attributes required to connect business strategy, technical operations, and customer consumption.

---

## 1. The 4 CSDM Domains

CSDM organizes the entire enterprise IT landscape into four distinct, interconnected domains:

```
+-------------------------------------------------------------------------------------------------+
|                                    THE 4 CSDM DOMAINS                                           |
+-------------------------------------------------------------------------------------------------+
|  1. FOUNDATION DOMAIN                                                                           |
|     Organizational metadata: Users, Groups, Companies, Locations, Cost Centers, Departments    |
+-------------------------------------------------------------------------------------------------+
|  2. DESIGN DOMAIN                                                                               |
|     Enterprise Architecture: Business Capabilities, Business Applications                       |
|     "What the organization builds or buys to enable business outcomes"                          |
+-------------------------------------------------------------------------------------------------+
|  3. MANAGE TECHNICAL SERVICES DOMAIN                                                            |
|     Operational Technology: Technical Services, Technical Service Offerings, Dynamic CI Groups  |
|     "The internal technology infrastructure and platforms supporting the organization"         |
+-------------------------------------------------------------------------------------------------+
|  4. SELL / CONSUME DOMAIN                                                                       |
|     Business & Customer Facing: Business Services, Business Service Offerings, Catalog Items     |
|     "The consumer-facing value delivered to employees, external customers, and business units"  |
+-------------------------------------------------------------------------------------------------+
```

---

## 2. Comprehensive CSDM Domain Mapping Architecture

The power of CSDM is realized when these four domains connect to form an end-to-end service graph:

```mermaid
flowchart TD
    subgraph DESIGN["Design Domain (Enterprise Architecture)"]
        CAP["Business Capability\n(cmdb_ci_business_capability)"]
        BA["Business Application\n(cmdb_ci_business_app)\ne.g., SAP S/4HANA ERP"]
        CAP -->|"Provided by"| BA
    end

    subgraph SELL_CONSUME["Sell / Consume Domain (Customer & Business Value)"]
        BS["Business Service\n(cmdb_ci_service_business)\ne.g., Financial Ledger Services"]
        BSO["Business Service Offering\n(service_offering)\ne.g., Gold - SAP General Ledger"]
        CAT["Service Catalog Item\n(sc_cat_item)\ne.g., Request General Ledger Access"]
        
        BS -->|"Contains"| BSO
        CAT -->|"Fulfills"| BSO
    end

    subgraph MANAGE_TECH["Manage Technical Services Domain (Operations & ITOM)"]
        AS["Application Service\n(cmdb_ci_service_auto)\ne.g., SAP Production Instance (US-East)"]
        
        TS["Technical Service\n(cmdb_ci_service_technical)\ne.g., Enterprise Database Hosting"]
        TSO["Technical Service Offering\n(service_offering)\ne.g., Oracle RAC Gold Tier"]
        
        TS -->|"Contains"| TSO
    end

    subgraph INFRA["Discovered Technical Infrastructure (Physical / Virtual / Cloud)"]
        DB["Oracle DB Instance\n(cmdb_ci_db_ora_instance)"]
        VM["Virtual Machines\n(cmdb_ci_vm_instance)"]
        HW["ESXi Host Cluster\n(cmdb_ci_esx_server)"]
        
        DB -->|"Runs on"| VM
        VM -->|"Hosted on"| HW
    end

    subgraph FOUNDATION["Foundation Domain (Universal Context)"]
        GRP["Support Group / Owner\n(sys_user_group)"]
        LOC["Physical Location\n(cmn_location)"]
        CC["Cost Center\n(cmn_cost_center)"]
    end

    BA -.->|"Architects / Consumes"| AS
    BSO -->|"Depends on"| AS
    AS -->|"Depends on"| DB
    TSO -.->|"Manages / Supports"| DB
    
    FOUNDATION -.->|"Governs"| BA
    FOUNDATION -.->|"Governs"| BSO
    FOUNDATION -.->|"Governs"| AS
    FOUNDATION -.->|"Governs"| TSO

    classDef design fill:#1e293b,stroke:#818cf8,stroke-width:2px,color:#fff;
    classDef consume fill:#064e3b,stroke:#059669,stroke-width:2px,color:#fff;
    classDef tech fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef infra fill:#334155,stroke:#f59e0b,stroke-width:1px,color:#fff;
    classDef found fill:#475569,stroke:#94a3b8,stroke-width:1px,color:#fff;

    class CAP,BA design;
    class BS,BSO,CAT consume;
    class AS,TS,TSO tech;
    class DB,VM,HW infra;
    class GRP,LOC,CC found;
```

---

## 3. Deep Dive into the 4 Domains

### 1. Foundation Domain
The Foundation domain houses authoritative reference data shared across every application in the ServiceNow ecosystem. It does not contain CIs; rather, it provides context for ownership, financial allocation, and routing:
- **`sys_user` / `sys_user_group`:** Defines who owns the CI, who responds to incident alerts (`support_group`), and who approves change requests (`change_control`).
- **`cmn_location`:** Models datacenters, office buildings, racks, and geolocations.
- **`cmn_cost_center` / `core_company`:** Dictates general ledger charging and vendor relationships.

### 2. Design Domain
Governed by Enterprise Architects and Portfolio Managers, this domain focuses on conceptual planning rather than active runtimes:
- **Business Capability (`cmdb_ci_business_capability`):** High-level capabilities an organization requires to compete (e.g., *Billing Management*, *Order Fulfillment*).
- **Business Application (`cmdb_ci_business_app`):** Represents software purchased or developed as an intellectual asset (e.g., *Salesforce Sales Cloud*, *Workday HCM*, *SAP ERP*).
- **Rule of Thumb:** Incidents and operational changes are **never** logged directly against a Business Application. A Business Application represents software in the abstract; you cannot "ping" or "reboot" a Business Application.

### 3. Manage Technical Services Domain
This is the heart of ITOM, Infrastructure, and DevOps teams:
- **Application Service (`cmdb_ci_service_auto`):** Represents a distinct operational deployment of a Business Application in an environment (e.g., *SAP Production*, *SAP Staging*, *SAP QA*). This is the critical anchor CI where Service Mapping and Event Management converge.
- **Technical Service (`cmdb_ci_service_technical`):** A technology service published to internal IT teams (e.g., *Enterprise Linux Administration*, *Database Management*, *Storage Provisioning*).
- **Technical Service Offering (`service_offering`):** The specific SLA or delivery tier of a technical service (e.g., *PostgreSQL Hosting - High Availability (Gold)*).
- **Dynamic CI Group (`cmdb_ci_query_based_service`):** A dynamic collection of CIs grouped automatically via CMDB queries (e.g., "All Production Linux Servers in US-East") used for bulk alerting and patch changes.

### 4. Sell / Consume Domain
Governed by Business Relationship Managers and Service Owners, this domain defines how value is exposed to end consumers:
- **Business Service (`cmdb_ci_service_business`):** High-level services consumed by business units (e.g., *Corporate Payroll Services*, *Employee Travel Booking*).
- **Business Service Offering (`service_offering`):** Specific tiers of service offered to users, defining availability commitments, pricing, and business support hours.
- **Catalog Items (`sc_cat_item`):** The actionable items presented in the Service Portal enabling users to order services.

---

## 4. Architecture Reference Table

The following system tables represent the structural backbone of CSDM:

| Table Physical Name | Display Label | CSDM Domain | Primary Function |
| :--- | :--- | :--- | :--- |
| `cmdb_ci_business_capability` | Business Capability | Design | Maps strategic corporate capabilities. |
| `cmdb_ci_business_app` | Business Application | Design | Tracks software applications in design/portfolio phase. |
| `cmdb_ci_service_business` | Business Service | Sell / Consume | Consumer-facing business portfolio entry. |
| `service_offering` | Service Offering | Sell / Consume & Manage Tech | Concrete service level tier (links to Business or Tech Service). |
| `cmdb_ci_service_auto` | Application Service | Manage Technical Services | Deployed operational environment (monitored by ITOM). |
| `cmdb_ci_service_technical` | Technical Service | Manage Technical Services | Internal technology capabilities delivered by IT. |
| `cmdb_ci_query_based_service` | Dynamic CI Group | Manage Technical Services | Group of CIs populated via CMDB Encoded Query. |
| `sc_cat_item` | Catalog Item | Sell / Consume | Orderable portal item linked to a Service Offering. |

---

## 5. Practical Configuration Walkthrough: Building a Complete CSDM Service Chain

### Step 1: Create the Business Application
1. Navigate to **Application Portfolio Management > Business Applications** (`cmdb_ci_business_app`).
2. Click **New**:
   - Name: `Customer Identity Portal`
   - Application Type: `In-house`
   - Platform Host: `Cloud Platform`
3. Click **Submit**.

### Step 2: Instantiate the Operational Application Service
1. Navigate to **CSDM > Manage Technical Services > Application Services** (`cmdb_ci_service_auto`).
2. Click **New**:
   - Name: `Customer Identity Portal - Production`
   - Environment: `Production`
   - Criticality: `1 - Most Critical`
3. Under **Related Items**, establish the relationship:
   - Parent: `Customer Identity Portal` (Business App)
   - Relationship Type: `Consumes::Consumed by`
   - Child: `Customer Identity Portal - Production` (Application Service)

### Step 3: Link to the Sell/Consume Business Service Offering
1. Open the existing Business Service Offering for `Customer Identity Management - Gold`.
2. In the **Depends on** related list, add `Customer Identity Portal - Production`.
3. Now, whenever an alert impacts the production application service or underlying database, the health status automatically ripples up to the Business Service Offering on the Service Portal.

---

## 6. Real-World Enterprise Troubleshooting Scenario

### The Problem: Invisible Business Outage on the Service Portal
**Symptom:** The corporate e-Commerce checkout engine goes down for 45 minutes during a flash sale. Network operations is inundated with critical alerts on database cluster `db-rac-01`. However, the executive Service Portal and status dashboard continue to display a green checkmark for **"Online Customer Checkout"**, preventing timely incident escalation and leadership communication.

### Diagnosis
1. Inspect the alert generated in Event Management:
   - Target CI: `db-rac-01` (`cmdb_ci_db_ora_instance`).
   - Impacted Service displayed: None.
2. Open the **Dependency Views** map for `db-rac-01`:
   - The database correctly has relationships downwards to its host virtual machines and SAN storage.
   - However, traversing upwards reveals no relationship linking `db-rac-01` to an **Application Service** (`cmdb_ci_service_auto`).
3. Inspect the Business Service record `Online Customer Checkout`:
   - The Business Service Offering `Checkout Services - Platinum` links directly to a dummy manual CI created three years ago that is no longer updated.
4. **Root Cause Analysis:** The operational infrastructure discovered by Discovery/Service Mapping had no CSDM linkage to the Sell/Consume domain. The database cluster existed as an isolated operational island. Because the link between the Application Service and the Technical/Business Offerings was absent, the automated impact propagation engine (`sa_service_calculator`) could not cascade alert severity up to the business portal.

### Resolution Protocol
1. **Execute Diagnostic Linkage Script:** Check for unmapped Application Services and establish missing operational relationships:
   ```javascript
   (function linkInfrastructureToAppService() {
       var appServiceSysId = '9b671a50a9fe19810014b2d56d7870e4'; // Customer Checkout - Production
       var dbCiSysId = '3c882b70a9fe19810014b2d56d787099';       // db-rac-01
       
       var relGr = new GlideRecord('cmdb_rel_ci');
       relGr.addQuery('parent', appServiceSysId);
       relGr.addQuery('child', dbCiSysId);
       relGr.addQuery('type.name', 'Depends on::Used by');
       relGr.query();
       
       if (!relGr.hasNext()) {
           gs.warn('Creating missing CSDM relationship between App Service and DB...');
           var newRel = new GlideRecord('cmdb_rel_ci');
           newRel.initialize();
           newRel.setValue('parent', appServiceSysId);
           newRel.setValue('child', dbCiSysId);
           
           // Query for Depends on::Used by sys_id
           var typeGr = new GlideRecord('cmdb_rel_type');
           if (typeGr.get('name', 'Depends on::Used by')) {
               newRel.setValue('type', typeGr.getValue('sys_id'));
               newRel.insert();
               gs.info('CSDM link successfully established.');
           }
       }
   })();
   ```
2. **Bind Application Service to Business Service Offering:**
   Establish the relationship: `Checkout Services - Platinum` (Parent) -> `Depends on::Used by` -> `Customer Checkout - Production` (Child).
3. **Verify Alert Propagation:** Retest using the Event Management impact simulator. The critical alert on `db-rac-01` now propagates instantly to turn the Service Portal widget red.

---

## 7. Best Practices and Antipatterns

### Best Practices
- **Strictly Differentiate Business Apps from Application Services:** Business Applications exist in the Design domain (Enterprise Portfolio); Application Services exist in the Manage Technical Services domain (Operations). Never attach monitoring alerts or incident tickets to a Business Application.
- **Leverage Dynamic CI Groups for Non-Service Infrastructure:** For infrastructure that does not fit into a single discrete business service (e.g., 500 edge print servers or shared ESXi clusters), group them using Dynamic CI Groups (`cmdb_ci_query_based_service`) bound to a Technical Service Offering.
- **Implement CSDM in Phased Waves:** Follow the ServiceNow CSDM Implementation Whitepaper: Start with Foundation (Crawling), progress to Manage Technical Services and Design (Walking), and finalize with Sell/Consume and APM (Running/Flying).

### Architectural Antipatterns
- **Logging Incidents on Business Services:** Forcing service desk agents to pick top-level Business Services on incident tickets instead of the specific operational Application Service or child infrastructure CI.
- **Creating Flat Custom Service Tables:** Building custom tables for service definitions (e.g., `u_my_services`) instead of using `cmdb_ci_service_auto` and `service_offering`. This disables all native ITOM impact engines and CMDB Health dashboards.
- **Skipping the Service Offering Layer:** Directly connecting Business Applications to Business Services while bypassing Service Offerings and Application Services. This eliminates granular SLA tracking and multi-tier environment modeling.
