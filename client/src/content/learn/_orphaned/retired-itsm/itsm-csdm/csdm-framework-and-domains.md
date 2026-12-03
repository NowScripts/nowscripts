# Common Service Data Model (CSDM) Framework & Domains

The **Common Service Data Model (CSDM)** represents ServiceNow's prescriptive, standardized data model for connecting Configuration Management Database (CMDB) data, service definitions, business architecture, and IT operations. 

Historically, organizations implemented ServiceNow modules in departmental silos—ITSM used custom Service fields, ITOM discovered raw infrastructure CIs, APM tracked applications independently, and SPM (Strategic Portfolio Management) maintained separate business portfolios. CSDM solves this fragmentation by prescribing exact tables, relationships, and lifecycle rules across the digital product lifecycle.

---

## 1. What is CSDM and Why Does It Matter?

CSDM is not a purchasable SKU, plugin, or standalone product. It is a **best-practice framework and relational data schema** built natively into the ServiceNow platform.

```
       WITHOUT CSDM (Siloed & Fragmented)                WITH CSDM (Unified Service Graph)
 ┌───────────────┐     ┌────────────────┐         ┌─────────────────────────────────────────┐
 │ Incident Mgmt │     │ Change Mgmt    │         │          Digital Product Portfolio      │
 │ (Free-text CI)│     │ (Arbitrary CI) │         ├─────────────────────────────────────────┤
 └───────┬───────┘     └────────┬───────┘         │  Business Capabilities & Services       │
         │                      │                 ├─────────────────────────────────────────┤
         ▼                      ▼                 │  Application Services (Production/Dev)  │
 ┌───────────────┐     ┌────────────────┐         ├─────────────────────────────────────────┤
 │ Discovered DB │     │ Manual Excel   │         │  Infrastructure CIs (Hosts, DBs, Cloud) │
 │ (No Owner)    │     │ Service Map    │         └─────────────────────────────────────────┘
 └───────────────┘     └────────────────┘            ▲ All ITSM, ITOM, APM & SPM align!
```

### Business and Operational Value Drivers

| Value Driver | Without CSDM | With CSDM (v4.0 / v5.0) |
|---|---|---|
| **Incident Triage & Routing** | Incidents are logged against generic CIs (e.g., "Windows Server 01"). Assignment groups are guessed manually. | Incident references a specific **Service Offering** and **Application Service**. Assignment rules automatically route tickets to the precise operational tier. |
| **Change Impact Analysis** | Change Advisory Boards (CAB) struggle to understand what business capabilities are affected when a database is patched. | Dependency views map the DB to its Application Service (`Prod`), Service Offering (`Gold 99.9%`), and Parent Business Service (`Global Checkout`). Risk scoring is automated. |
| **Service Costing & Allocation** | Software licenses, cloud costs, and hardware maintenance are tracked on disparate spreadsheets. | Technology costs roll up through technical offerings; business costs roll up through consumer offerings to cost centers. |
| **Outage & SLA Calculation** | Outages are tracked subjectively; impossible to tie host downtime to contractual SLAs. | Outages recorded on Application Services cascade to Service Offerings, accurately reflecting SLA breaches. |

---

## 2. The Evolution: CSDM 1.0 to CSDM 4.0 / 5.0

CSDM has matured to support modern cloud-native architectures, DevOps product models, and microservices:

* **CSDM 1.0 & 2.0**: Focused on basic separation of Business vs. Technical Services and introducing Application Services.
* **CSDM 3.0**: Introduced the 4 distinct domains (Foundation, Design, Manage Technical Services, Sell/Consume) and clarified APM alignment.
* **CSDM 4.0**: Introduced **Digital Product** architecture, **SDLC Component**, and enhanced DevOps/Cloud deployment mapping.
* **CSDM 5.0+**: Expands into unified Service Graph architecture, AI-driven automation (ITSM Pro/Now Assist), enterprise observability, and dynamic microservice container topologies.

---

## 3. The 4 Core Domains of CSDM

The CSDM framework organizes enterprise data into four distinct domains plus foundational reference data:

```mermaid
flowchart TB
    subgraph FOUNDATION["1. Foundation Domain (Base Reference Data)"]
        F_LOC["Location [cmn_location]"]
        F_USR["User [sys_user] / Group [sys_user_group]"]
        F_CC["Cost Center [cmn_cost_center] / Dept [cmn_department]"]
        F_PROD["Product Model [cmdb_model]"]
    end

    subgraph DESIGN["2. Design Domain (Enterprise Architecture & Planning)"]
        D_CAP["Business Capability [cmdb_ci_business_app]"]
        D_APP["Business Application [cmdb_ci_appl]"]
        D_INFO["Information Object [cmdb_ci_information_object]"]
    end

    subgraph MANAGE_TECH["3. Manage Technical Services Domain (Operations)"]
        T_SVC["Technical Service [cmdb_ci_service_technical]"]
        T_OFF["Technical Service Offering [service_offering]"]
        T_DYN["Dynamic CI Group [cmdb_ci_query_based_service]"]
        T_INFRA["Infrastructure CIs (Servers, DBs, Cloud, Clusters)"]
    end

    subgraph SELL_CONSUME["4. Sell / Consume Domain (Customer Facing)"]
        B_PORT["Business Service Portfolio [sp_portfolio]"]
        B_SVC["Business Service [cmdb_ci_service_business]"]
        B_OFF["Business Service Offering [service_offering]"]
        B_CAT["Service Catalog Item [sc_cat_item]"]
    end

    subgraph APP_SVC["Shared Operational Pivot: Application Service"]
        A_SVC["Application Service [cmdb_ci_service_discovered]<br/>(Prod, Dev, Stage, DR Instances)"]
    end

    %% Relationships
    D_CAP -->|Provided by| D_APP
    D_APP -->|Consumes| D_INFO
    D_APP -->|Instantiated by| A_SVC

    B_PORT -->|Contains| B_SVC
    B_SVC -->|Contains| B_OFF
    B_OFF -->|Depends on| A_SVC
    B_OFF -.->|Exposed as| B_CAT

    T_SVC -->|Contains| T_OFF
    T_OFF -->|Manages / Supports| A_SVC
    T_OFF -->|Contains| T_DYN
    T_DYN -->|Populates| T_INFRA

    A_SVC -->|Runs on| T_INFRA
```

### Domain 1: Foundation Domain
The Foundation domain houses **non-CI master data** used as reference attributes across all CMDB classes:
* **Tables**:
  * `core_company`: Vendors, manufacturers, internal legal entities.
  * `sys_user` and `sys_user_group`: Individuals and support/assignment groups.
  * `cmn_location`: Physical sites, data centers, campuses, offices.
  * `cmn_department` and `cmn_cost_center`: Financial attribution hierarchy.
  * `cmdb_model` (and child classes): Hardware, software, and cloud service models.
* **Role in ITSM**: Guarantees that incidents, changes, and service records reference uniform location, cost, and ownership entities.

### Domain 2: Design Domain
Managed primarily by Enterprise Architects, Application Portfolio Managers (APM), and Solution Architects:
* **Key Tables**:
  * `cmdb_ci_business_app` (**Business Application**): A logical representation of software designed to perform a business capability (e.g., *SAP ERP*, *Workday Core HR*, *Salesforce CRM*). It is **not** a deployed instance and **never** takes direct incidents or changes.
  * `cmdb_ci_business_capability` (**Business Capability**): What the business does (e.g., *Payroll Processing*, *Order Fulfillment*).
  * `cmdb_ci_information_object`: Logical representation of data types (e.g., *PII Data*, *Payment Card Info (PCI)*).
* **Role in ITSM**: Serves as the upstream parent for disaster recovery, security classifications, and strategic modernization planning.

### Domain 3: Manage Technical Services Domain
Managed by Infrastructure & Cloud Engineering, Platform Teams, Database Administrators, and IT Operations (ITOM):
* **Key Tables**:
  * `cmdb_ci_service_technical` (**Technical Service**): Services published to IT teams to support applications and infrastructure (e.g., *Database Hosting*, *Kubernetes Cluster Management*, *Network Routing*).
  * `service_offering` (with `service_classification = 'Technical'`): Granular, SLA-bound technical commitments (e.g., *PostgreSQL Enterprise Support - 24/7*, *AWS EKS Prod Cluster Support*).
  * `cmdb_ci_query_based_service` (**Dynamic CI Group**): Dynamic groupings of CIs populated via CMDB queries/filters for batch maintenance and patching.
  * Infrastructure CIs: Base classes (`cmdb_ci_server`, `cmdb_ci_database`, `cmdb_ci_vm_instance`, etc.).

### Domain 4: Sell / Consume Domain
Managed by Business Relationship Managers (BRMs), Service Owners, and Product Managers:
* **Key Tables**:
  * `sp_portfolio`: Collections of business services.
  * `cmdb_ci_service_business` (**Business Service**): Services consumed by external customers or internal business end users (e.g., *Corporate Payroll*, *Online Banking*, *Employee Collaboration*).
  * `service_offering` (with `service_classification = 'Business'`): Specific service levels or regional variations (e.g., *Corporate Email - VIP Executive Tier*, *Online Banking - Retail Web*).
  * `sc_cat_item`: Service catalog items exposed via the Service Portal where end-users make requests.

### The Operational Pivot: Application Service (`cmdb_ci_service_discovered`)
The **Application Service** is the central anchor connecting all four domains:
* It represents a **deployed environment** of a Business Application (e.g., *SAP ERP - Production*, *SAP ERP - QA*, *SAP ERP - EMEA Instance*).
* It is the exact CI populated with infrastructure dependencies through Discovery, Service Mapping, or manual relationships.
* ITSM operations (Incidents, Changes, Problems, Releases) occur directly against the Application Service.

---

## 4. Simplified End-to-End Service Flow

Understanding how CSDM flows from strategic need to low-level hardware is vital for any ServiceNow architect:

```
[Business Need]
       │
       ▼
 1. Business Capability (e.g., "Digital Customer Payments")
       │
       ▼
 2. Business Application (e.g., "Global Payment Gateway")  <--- DESIGN DOMAIN
       │
       ▼
 3. Application Service (e.g., "Global Payment Gateway - Prod") <--- OPERATIONAL PIVOT
    ├── Runs on: Kubernetes Cluster, Cloud SQL DB, API Gateways
    │
 4. Consumed by: Business Service Offering ("Payment Gateway - Platinum") <--- SELL/CONSUME
       │
 5. Supported by: Technical Service Offering ("DBA PostgreSQL 24x7 Support") <--- MANAGE TECH
```

---

## 5. CSDM Core Tables, Classifications, and Relationships

### Primary CSDM Tables Reference

| Domain | Table Label | Table Name | Extends From | ITSM Interaction |
|---|---|---|---|---|
| **Foundation** | Company | `core_company` | None | Vendor / Manufacturer / Customer lookup |
| **Foundation** | User Group | `sys_user_group` | None | Support & Change Approval routing |
| **Design** | Business Capability | `cmdb_ci_business_capability` | `cmdb_ci` | Strategic planning; read-only for ITSM |
| **Design** | Business Application | `cmdb_ci_appl` | `cmdb_ci` | Major Incident correlation; APM roadmapping |
| **Operational**| Application Service | `cmdb_ci_service_discovered` | `cmdb_ci_service` | Direct target for Incidents, Problems, Changes |
| **Sell/Consume**| Business Service | `cmdb_ci_service_business` | `cmdb_ci_service` | Major incident executive reporting |
| **Sell/Consume**| Service Offering | `service_offering` | `cmdb_ci_service` | SLA tracking, catalog subscription, ticket tagging |
| **Manage Tech**| Technical Service | `cmdb_ci_service_technical` | `cmdb_ci_service` | Operational ownership, team cost attribution |
| **Manage Tech**| Dynamic CI Group | `cmdb_ci_query_based_service`| `cmdb_ci_service` | Bulk patching changes, infrastructure health |

### Standard CSDM Relationship Types

ServiceNow provides prescriptive relationship types defined in `cmdb_rel_type`. Deviating from these types breaks Dependency Views and Service Mapping:

| Parent Class | Relationship Type (Parent :: Child) | Child Class | Typical Meaning |
|---|---|---|---|
| `cmdb_ci_business_app` | **Consumes :: Consumed by** | `cmdb_ci_information_object` | App utilizes specific information type |
| `cmdb_ci_business_app` | **Instantiated by :: Instantiates** | `cmdb_ci_service_discovered` | App is deployed into an operational environment |
| `service_offering` (Business)| **Depends on :: Used by** | `cmdb_ci_service_discovered` | Business offering relies on running app instance |
| `service_offering` (Technical)| **Manages :: Managed by** | `cmdb_ci_service_discovered` | Technical team supports application instance |
| `cmdb_ci_service_discovered`| **Runs on :: Runs** | `cmdb_ci_server` / `cmdb_ci_vm` | Deployed code runs on virtual/physical host |
| `cmdb_ci_service_discovered`| **Depends on :: Used by** | `cmdb_ci_database` | Application service queries database |
| `cmdb_ci_query_based_service`| **Contains :: Contained by** | Any Infrastructure CI | Dynamic group includes host or device |

---

## 6. Real-World Enterprise Scenario: Global Retail Checkout Outage

### The Scenario
Global retailer "OmniStore" experiences an outage on its Black Friday checkout page.

### Without CSDM:
1. End-user calls Service Desk stating "Checkout button gives 500 error".
2. Service Desk agent logs Incident against CI `Web-Server-094` (the first host name found in CMDB search).
3. Assigned to "Windows Server Support".
4. Two hours lost while Windows team determines the OS is fine, but the PostgreSQL database is locking up.

### With CSDM 4.0:
1. Monitoring alert or Service Desk selects:
   * **Service Offering**: `OmniStore Online Checkout - Web Tier`
   * **Application Service**: `OmniStore Checkout - Production`
2. ServiceNow Dependency Map instantly shows:
   * **Business Impact**: Impacted Business Service is `OmniStore E-Commerce`, affecting $2.4M/hr gross merchandise value.
   * **Supported by**: Technical Service Offering `PostgreSQL DBA Level 3 Support` via assignment group `Database-Admins-SRE`.
3. Major Incident Management (MIM) auto-engages the PostgreSQL DBA team and notifies the Business Service Owner.
4. Outage record auto-attaches to `OmniStore Checkout - Production`, calculating an exact 28-minute SLA breach for executive review.

---

## 7. Step-by-Step Hands-On: Setting Up a CSDM-Compliant Service Hierarchy

### Step 1: Create the Business Application (Design Domain)
1. Navigate to **Application Portfolio Management > Application Portfolio > Business Applications** (or `cmdb_ci_appl.list`).
2. Click **New**.
3. Fill in:
   * **Name**: `Retail Order Management`
   * **Application Type**: `In-House Custom`
   * **Architecture Type**: `Microservice Cloud-Native`
   * **Criticality**: `1 - Mission Critical`
4. Click **Submit**.

### Step 2: Create the Application Service (Operational Domain)
1. Navigate to **Service Mapping > Application Services** (or `cmdb_ci_service_discovered.list`).
2. Click **New**.
3. Select creation method: **Manual** (or Discovery / Dynamic).
4. Fill in:
   * **Name**: `Retail Order Management - Prod`
   * **Environment**: `Production`
   * **Business Application**: Reference `Retail Order Management`.
5. Under Related Items, link infrastructure CIs:
   * Relationship: `Retail Order Management - Prod` **Runs on::Runs** `Host-Linux-Prod-01`.

### Step 3: Create the Technical Service & Technical Offering (Manage Tech Domain)
1. Navigate to **CSDM > Manage Technical Services > Technical Services** (`cmdb_ci_service_technical.list`).
2. Click **New**; Name: `Database Hosting & Operations`.
3. Save record. Go to the **Service Offerings** related list and click **New**.
4. Configure the Technical Offering:
   * **Name**: `PostgreSQL Production DBA Support - 24/7`
   * **Service Classification**: `Technical Service`
   * **Support Group**: `Postgres-DBA-SRE`
   * **Change Control**: `Postgres-DBA-CAB`
5. In the **Depends on / Manages** related list, establish relationship to `Retail Order Management - Prod`.

### Step 4: Create the Business Service & Business Offering (Sell/Consume Domain)
1. Navigate to **CSDM > Sell/Consume > Business Services** (`cmdb_ci_service_business.list`).
2. Click **New**; Name: `Customer Web Commerce`.
3. Save record. Go to **Service Offerings** related list and click **New**.
4. Configure the Business Offering:
   * **Name**: `Customer Web Commerce - North America`
   * **Service Classification**: `Business Service`
   * **Service Owner**: `Jane Doe (VP of E-Commerce)`
5. Establish relationship: `Customer Web Commerce - North America` **Depends on::Used by** `Retail Order Management - Prod`.

---

## 8. Best Practices vs. Common Anti-Patterns

### Best Practices
* **Keep Business Applications clean**: Never allow Business Applications (`cmdb_ci_appl`) to be selected as the operational CI in Incident or Change tickets. Enforce selection of Application Services (`cmdb_ci_service_discovered`).
* **Enforce Environment Distinction**: Maintain separate Application Services for each environment (`Prod`, `Stage`, `Dev`, `DR`).
* **Assign Support Groups at the Offering Level**: Set `support_group` and `change_control` on the **Service Offering**, not on raw infrastructure CIs. This provides single-point maintenance when support teams reorganize.

### Common Anti-Patterns
* **The "Flat CMDB" Syndrome**: Treating all services as a flat list in `cmdb_ci_service` with no parent/child offerings or operational layers.
* **Over-modeling Microservices**: Creating thousands of Application Services for each tiny API or Docker container rather than grouping them logically under a cohesive Application Service boundary.
* **Using Business Services for Routing**: Sending an incident directly to a Business Service owner instead of the Technical Support group attached to the underlying Technical Service Offering.

---

## 9. Frequently Asked Interview Questions

### Q1: What is the fundamental difference between a Business Application and an Application Service in CSDM?
> **Answer**: A **Business Application** (`cmdb_ci_appl`) lives in the **Design Domain** and represents a conceptual software stack or system architecture (e.g., *SAP ERP*). It has no IP address, runs no code directly, and is used for portfolio planning, application rationalization, and risk governance.  
> An **Application Service** (`cmdb_ci_service_discovered`) lives in the **Operational Domain** and represents a specific, deployed instance of that business application running in an explicit environment (e.g., *SAP ERP - Production US-East*). Incidents, changes, monitoring alerts, and SLAs attach directly to Application Services.

### Q2: Why did ServiceNow introduce the Service Offering class instead of putting attributes directly on the Service?
> **Answer**: A Service (e.g., *Corporate Email*) represents a high-level outcome, whereas **Service Offerings** represent specific commitments, service levels, pricing, or audiences (e.g., *Corporate Email - Standard 99.5%* vs. *Corporate Email - Executive VIP 99.99%*). Managing SLAs, support groups, and outage tracking at the offering level allows multiple tiers of service without duplicating the overarching business service definition.

### Q3: How does CSDM support ITIL Major Incident Management?
> **Answer**: When an infrastructure CI fails (e.g., an Oracle database server), CSDM relationship maps automatically trace upstream to the affected **Application Service**, then to the **Business Service Offering**, and finally to the impacted **Business Capabilities**. This allows Major Incident Managers to instantly determine customer impact, calculate financial risk, and identify both technical resolution teams (via Technical Offerings) and business stakeholders (via Business Offerings).
