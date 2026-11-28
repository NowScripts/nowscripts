# IT Services vs. Technical Infrastructure

### Introduction

Imagine you run an airline. On your runways, you have Boeing 787 airliners, jet fuel tankers, baggage conveyor belts, high-bandwidth radar towers, and hundreds of flight computers. All of those physical machines represent your **infrastructure**. But when a family opens their phone to book tickets for a holiday, they do not care about the titanium alloy in the landing gear or the octane rating of the jet fuel. They care about one thing: *getting safely from London to Tokyo on time, with their luggage arriving at the same carousel*.

In corporate Information Technology, organizations make the exact same mistake every single day. Teams spend tens of millions of dollars building fault-tolerant Kubernetes clusters, multi-region database replicas, and redundant fiber-optic networks. Yet, when an executive asks why the sales team was unable to process purchase orders during the final 48 hours of the quarter, the engineering teams reply: *"Well, all our servers had 99.99% uptime and CPU was under 30%!"*

This disconnect is the **infrastructure-versus-service divide**. 

Treating IT solely as physical or virtual infrastructure leads to "inside-out" thinking: measuring technical telemetry while remaining blind to whether the business is actually functioning. In this lesson, we will dissect the critical differences between technical infrastructure and business-facing IT services, examine how they relate through ServiceNow's Common Service Data Model (CSDM), and learn how to construct service architectures that translate technical health into business outcomes.

---

### Lesson overview

This section contains a general overview of topics that you will learn in this lesson.

- Clearly define **Technical Infrastructure** and identify its core characteristics, operational metrics, and personas.
- Define an **IT Service** and analyze how it bundles people, processes, and technology to facilitate business outcomes.
- Contrast infrastructure metrics (MTBF, CPU %, IOPS) against service metrics (availability %, SLA compliance, CSAT, transaction velocity).
- Explore the relationship hierarchy: how infrastructure configuration items (CIs) roll up into Application Services and Business Services.
- Understand the distinct responsibilities of a **Service Owner** versus a **System Administrator**.
- Analyze "The Database Uptime Fallacy" through a real-world enterprise outage case study.
- Configure and trace service-to-infrastructure dependencies using ServiceNow tables and CSDM 4.0 architecture.

---

### What is Technical Infrastructure?

**Technical Infrastructure** comprises the physical, virtual, and architectural building blocks that compute, store, route, and safeguard digital information. It is the plumbing and foundation of the enterprise.

Infrastructure components are typically divided into several foundational pillars:
- **Compute:** Bare-metal rack servers, blade chassis, virtual machines (VMware ESXi, Hyper-V), public cloud instances (AWS EC2, Azure VMs, Google Cloud Compute Engine).
- **Storage:** Storage Area Networks (SAN), Network-Attached Storage (NAS), NVMe arrays, cloud object stores (Amazon S3).
- **Networking:** Core switches, edge routers, firewall appliances, load balancers (F5 BIG-IP), VPN gateways, DNS servers, fiber optic cabling.
- **Platform Software & Middleware:** Operating systems (Red Hat Enterprise Linux, Windows Server), container runtimes (Docker, Kubernetes), web servers (Nginx, Apache), and relational database engines (PostgreSQL, Oracle RAC, Microsoft SQL Server).

```mermaid
flowchart TD
    subgraph Infra["Technical Infrastructure (The Components)"]
        Compute["Compute<br/><i>(srv-app-01, VMware Cluster)</i>"]
        Storage["Storage<br/><i>(PureStorage FlashArray, SAN)</i>"]
        Network["Network<br/><i>(Cisco Nexus Core, F5 VIP)</i>"]
        Database["Database<br/><i>(Oracle 19c RAC, PostgreSQL)</i>"]
    end

    Telemetry["Operational Telemetry<br/><i>(Ping, CPU %, Memory Paging, IOPS, Packet Drops)</i>"]
    Infra --> Telemetry
    Telemetry --> Eng["Infrastructure Engineers & DBAs<br/><i>(Component-level maintenance)</i>"]
```

#### Key Characteristics of Technical Infrastructure:
1. **Component-Centric:** Managed as discrete, addressable units called **Configuration Items (CIs)** in ServiceNow (e.g., `cmdb_ci_server`, `cmdb_ci_database`, `cmdb_ci_ip_router`).
2. **Internal Focus:** Infrastructure details are meaningful only to technical specialists. A chief marketing officer has no reason to know whether an application uses Apache Cassandra or CockroachDB.
3. **Low Business Context:** A component failure does not inherently tell you what business process is broken. If server `srv-lnx-8402` fails, does it impact payroll, human resources, or an unused staging testbed? Without service mapping, nobody knows.

---

### What is an IT Service?

An **IT Service** is a coherent, end-to-end capability delivered to customers or employees that enables them to achieve specific business outcomes without needing to manage the underlying technical infrastructure, operational risks, or hosting costs.

When an employee opens a browser to submit an expense report using the corporate financial portal, they are consuming an **IT Service**. They do not need to know which physical blade server executed their query, what SAN storage array holds their receipt images, or what database indexes speed up their search. The complexity is abstracted away behind a dependable, governed service layer.

```mermaid
flowchart TD
    subgraph Business_User["Business User View"]
        Outcome["Business Outcome:<br/><b>'Process Monthly Employee Payroll'</b>"]
    end

    subgraph Service["IT Service Layer (The Bundle)"]
        BS["Business Service: <b>Corporate Financials</b>"]
        SO["Service Offering: <b>Global Payroll Processing</b>"]
        People["People: <i>Payroll Ops, Level-2 ERP Support Team</i>"]
        Process["Process: <i>Incident Escalation, SLA: 99.95%, Change Windows</i>"]
        Technology["Technology: <i>SAP S/4HANA Application Service</i>"]
        BS --> SO
        SO --> People
        SO --> Process
        SO --> Technology
    end

    subgraph Under_The_Hood["Under the Hood (Abstracted Infrastructure)"]
        DB["Oracle DB Cluster"]
        VM["Red Hat Enterprise VMs"]
        SAN["EMC Storage Array"]
        Technology --> DB
        Technology --> VM
        Technology --> SAN
    end

    Business_User --> Service
```

#### The Three Pillars of a True Service:
1. **People:** A service is never just software. It includes the human support structure: the service desk agents trained to answer questions, the on-call escalation roster, and the designated **Service Owner**.
2. **Process:** Formal governing rules: Service Level Agreements (SLAs), maintenance windows, security compliance standards (SOX, GDPR), and pre-approved standard change procedures.
3. **Technology:** The underlying web services, middleware, database clusters, and network routes configured to function as a unified system.

---

### Head-to-Head Comparison

Understanding this contrast is a core requirement for passing the **ServiceNow Certified System Administrator (CSA)** and **Certified Implementation Specialist (CIS-ITSM)** exams.

| Parameter | Technical Infrastructure (Component View) | IT Service (Outcome View) |
| :--- | :--- | :--- |
| **Primary Definition** | Physical, virtual, and software building blocks. | Bundled capability enabling business outcomes. |
| **Typical Names** | `srv-sql-prod01.corp.local`, `cisco-core-sw02`, `10.140.22.4` | *Corporate Payroll*, *Customer Mobile Banking*, *Workplace Collaboration* |
| **Target Audience** | Systems administrators, network engineers, DBAs, site reliability engineers (SREs). | Line-of-business leaders, employees, external paying customers. |
| **Incident Trigger** | "Disk utilization on `/var/log` on host `db-02` exceeds 92%." | "North American retail stores cannot authorize customer returns." |
| **Key Performance Indicators** | CPU utilization, IOPS, ping latency, memory paging, MTBF (Mean Time Between Failures). | Service Availability (99.9%), SLA breach percentage, CSAT, Transaction throughput. |
| **Ownership** | Component Administrators (e.g., Lead Linux SysAdmin). | **Service Owner** (accountable for the service's budget, quality, and lifecycle). |
| **ServiceNow Table** | `cmdb_ci_server`, `cmdb_ci_database`, `cmdb_ci_network_adapter` | `cmdb_ci_service_business`, `cmdb_ci_service_technical`, `service_offering` |
| **Financial Model** | Hardware Capital Expenditure (CapEx), rack space, power, licensing. | Total Cost of Ownership (TCO) per user, per employee, or per transaction. |

---

### The Database Uptime Fallacy: A Real-World Case Study

To see why this distinction matters in enterprise environments, let us examine an infamous operational failure common in unmanaged IT organizations: **The Database Uptime Fallacy**.

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Hospital Doctor
    participant App as Medical Records Portal
    participant VIP as Load Balancer (F5)
    participant DB as Patient DB Cluster
    actor DBA as Database Admin

    Note over DB,DBA: DB CPU is 12%, Uptime is 140 days
    VIP->>VIP: SSL Certificate expires at midnight
    Customer->>App: Attempts to load patient emergency record
    App->>VIP: Encrypted HTTPS Handshake
    VIP-->>App: Handshake Failed: Certificate Expired (ERR_SSL_EXPIRED)
    App-->>Customer: Screen: "Connection Terminated (Error 500)"
    Customer->>DBA: Calls frantic: "The patient database is down!"
    DBA->>DBA: Checks Oracle terminal: "Instances active, memory green, CPU 12%."
    DBA-->>Customer: "Database has 99.999% uptime! The problem is on your end."
```

#### What went wrong?
1. The **Database Administrator** was measuring **Technical Infrastructure**. From the perspective of Oracle server processes, the database was operating with 100% health.
2. The **Doctor** was consuming an **IT Service** ("Electronic Patient Health Records"). From the doctor's perspective, the service was at 0% availability because an expired SSL certificate on an intermediate edge proxy blocked the connection.
3. Because the organization lacked an overarching **Service Definition**, there was no single Service Owner accountable for the end-to-end user outcome. The DBA went back to sleep, while patient care was severely disrupted.

#### How ServiceNow CSDM Solves This
In ServiceNow, an **Application Service** (`cmdb_ci_service_auto`) connects the expired certificate (`cmdb_ci_certificate`), the load balancer (`cmdb_ci_lb_service`), the application servers, and the database cluster into a single **Dependency Map**. When the SSL certificate fails health validation:
- The entire Business Service (*Clinical Health Records*) displays an amber/red degradation badge.
- An alert is automatically routed to the identity and web-security team, with downstream impact to medical staff clearly quantified.
- The DBA, network engineer, and clinical desk are united under a single Incident record rather than arguing over isolated component logs.

---

### Service Ownership vs. System Administration

In mature enterprise organizations, managing infrastructure and managing services require completely different roles, skill sets, and accountabilities.

```mermaid
flowchart LR
    subgraph SysAdmin["System / Component Administrator"]
        SA1["Focus: <b>How</b> the component runs"]
        SA2["Manages patch baselines, BIOS updates & OS kernels"]
        SA3["Maintains individual table indexes & storage pools"]
        SA4["Reports on component capacity & technical health"]
    end

    subgraph ServiceOwner["Service Owner (ITSM Accountability)"]
        SO1["Focus: <b>What</b> outcome the business receives"]
        SO2["Owns the service lifecycle from Strategy to Retirement"]
        SO3["Defines SLAs, OLAs & Underpinning Contracts (UCs)"]
        SO4["Accountable for service budget, CSAT & business value"]
    end

    SysAdmin <-->|Collaborate via CSDM| ServiceOwner
```

#### The System Administrator
- **Domain:** Individual CIs (Linux servers, VMware hypervisors, firewalls).
- **Core Question:** *"Is this machine operational, secure, patched, and performing according to hardware specifications?"*
- **Primary Tooling:** SSH terminals, vCenter, AWS CloudWatch, ServiceNow Server forms (`cmdb_ci_linux_server`).

#### The Service Owner
- **Domain:** The end-to-end service offering (e.g., *Enterprise Unified Communications*).
- **Core Question:** *"Does this service meet our agreed business commitments? Is the cost per employee justified? How can we improve usability and lower ticket volumes?"*
- **Primary Tooling:** Service Portfolio Management, SLA reports, Customer Satisfaction (CSAT) analytics, Service Operations Workspace.

---

### Mapping Infrastructure to Services in ServiceNow (CSDM 4.0)

How does ServiceNow connect a physical blade server in Chicago to an executive viewing a dashboard in Frankfurt? It uses **CI Relationships** stored in the **`cmdb_rel_ci`** table.

```mermaid
flowchart TD
    BS["Business Service<br/><b>Global Employee Collaboration</b><br/><i>(cmdb_ci_service_business)</i>"]
    SO["Service Offering<br/><b>Enterprise Video & Messaging (Tier 1)</b><br/><i>(service_offering)</i>"]
    AS["Application Service<br/><b>Zoom / Teams Hybrid Architecture (Prod)</b><br/><i>(cmdb_ci_service_auto)</i>"]

    VIP["F5 Load Balancer VIP<br/><i>(cmdb_ci_lb_service)</i>"]
    Web1["Node.js Web Front-End 01<br/><i>(cmdb_ci_server)</i>"]
    Web2["Node.js Web Front-End 02<br/><i>(cmdb_ci_server)</i>"]
    DBCluster["Redis Session Cache<br/><i>(cmdb_ci_database)</i>"]

    BS -->|Contains::Contained by| SO
    SO -->|Depends on::Used by| AS
    AS -->|Depends on::Used by| VIP
    VIP -->|Routes traffic to::Receives traffic from| Web1
    VIP -->|Routes traffic to::Receives traffic from| Web2
    Web1 -->|Connects to::Connected by| DBCluster
    Web2 -->|Connects to::Connected by| DBCluster
```

#### The Relationship Mechanics:
1. **The `cmdb_rel_ci` table:** Every connection in ServiceNow consists of a **Parent CI**, a **Child CI**, and a **Relationship Type** (`cmdb_rel_type`).
   - Example: `[Parent: Application Service] -- Depends on::Used by --> [Child: Virtual Server]`.
2. **Impact Calculation:** When server `Web1` throws an unexpected hardware panic, ServiceNow’s **BSM (Business Service Management)** calculation engine traverses the relationship tree upwards. It sees that `Web1` serves the `Zoom / Teams Hybrid Architecture` Application Service, which underpins the `Enterprise Video & Messaging` Service Offering.
3. **Automated Priority Calculation:** Because the parent service is classified as **Business Criticality 1 - Most Critical**, the platform automatically escalates the incident from low priority to high priority, alerting the Incident Commander immediately.

---

### Assignment

Put these principles into practice by modeling a simple service architecture inside your **ServiceNow Personal Developer Instance (PDI)**:

1. **Inspect an Existing Business Service:**
   - In the filter navigator, enter `cmdb_ci_service_business.list` and press Enter.
   - Open any demo record, such as **"SAP Enterprise Services"**.
   - Review the fields: notice **Service classification**, **Business criticality**, and **Service owner**.
2. **Explore Dependency Views:**
   - On the service form, click the small tree-shaped icon next to the **Name** field or under **Related Links > View Dependency Views**.
   - Zoom in and out of the map. Notice how child infrastructure components (Windows servers, MS SQL databases, IIS Web Servers) connect upward into the parent Business Service.
3. **Simulate an Infrastructure Failure:**
   - Navigate to **Incidents > Create New**.
   - In the **Configuration Item** field, select an infrastructure CI you saw in the map (e.g., an individual server).
   - In the **Business Service** field, select the parent Business Service.
   - Notice how selecting the Business Service automatically sets the **Impact** and populates SLA targets, illustrating how ServiceNow links infrastructure work directly to service accountability.

---

### Knowledge check

This section contains questions for you to check your understanding of this lesson on your own. If you’re having trouble answering a question, click it and review the material above.

- <details><summary><strong>1. Why is component uptime (e.g., server uptime) an inadequate measure of IT success?</strong></summary><p>Component uptime only measures whether an isolated hardware box or software process is running; it does not measure whether the complete, end-to-end service is functioning properly for the user. As illustrated in the database uptime fallacy, a database server can have 100% uptime, but if an upstream firewall rule, DNS record, or expired SSL certificate prevents users from accessing the application, the business outcome is completely broken.</p></details>

- <details><summary><strong>2. What three pillars comprise a complete IT Service?</strong></summary><p>An IT Service is a holistic bundle consisting of: <strong>1. People</strong> (Service Desk agents, support teams, Service Owner), <strong>2. Processes</strong> (SLAs, incident response workflows, change windows), and <strong>3. Technology</strong> (the underlying servers, networks, databases, and application code).</p></details>

- <details><summary><strong>3. In ServiceNow's Common Service Data Model (CSDM), what is the difference between a Business Service and an Application Service?</strong></summary><p>A <strong>Business Service</strong> (<code>cmdb_ci_service_business</code>) represents a high-level capability that business leaders and consumers understand (e.g., <em>Global Payroll</em>). An <strong>Application Service</strong> (<code>cmdb_ci_service_auto</code>) represents the specific logical deployment of software and infrastructure in an environment (e.g., <em>SAP Payroll - Production</em>) and serves as the operational bridge connecting physical/virtual servers to the Business Service.</p></details>

- <details><summary><strong>4. How do the responsibilities of a Service Owner differ from those of a System Administrator?</strong></summary><p>A System Administrator focuses on <em>how</em> specific infrastructure components run (patching operating systems, managing storage pools, optimizing database indexes). A Service Owner is accountable for <em>what</em> value and outcome the business receives, managing the service's total cost of ownership (TCO), customer satisfaction (CSAT), SLA compliance, and future roadmap.</p></details>

- <details><summary><strong>5. Which ServiceNow table stores the directional relationships between infrastructure CIs and enterprise services?</strong></summary><p>The <strong><code>cmdb_rel_ci</code></strong> (CI Relationships) table stores every parent-child connection, defined by relationship types like <em>Depends on::Used by</em>, <em>Contains::Contained by</em>, and <em>Runs on::Hosts</em>.</p></details>

---

### Additional resources

This section contains helpful links to related content. It isn’t required, so consider it a bonus for if you want to dive deeper.

- [ServiceNow Docs: Service Portfolio Management](https://docs.servicenow.com/bundle/xanadu-it-service-management/page/product/service-portfolio-management/concept/spm-landing-page.html) — How to define, organize, and track service offerings and pricing models.
- [ServiceNow Community: CSDM Data Modeling Guide](https://www.servicenow.com/community/developer-articles/csdm-data-model-relationships-and-examples/ta-p/2312015) — Visual examples of mapping infrastructure to Technical and Business Services.
- [ITIL 4: Service Value System and Service Relationships](https://www.axelos.com/for-organizations/itil) — Deep dive into the nature of service consumption and co-creation.
