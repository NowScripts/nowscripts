# CMDB & CSDM Foundations

### Introduction

Imagine a large library with no catalog. Books are stacked in rooms, some are duplicated, and nobody agrees on where a particular title belongs. Finding one book could take hours.

Now imagine the same library with a clean catalog. Every book has a unique ID, a category, a location, and a list of related editions. Staff can find, move, and repair books quickly because the catalog reflects reality.

The **Configuration Management Database**, or **CMDB**, is the catalog for everything IT manages. When it is accurate, discovery, monitoring, service mapping, and automation all become easier. When it is messy, every ITOM process inherits the mess.

In this lesson, you will learn what a configuration item is, how CI classes and relationships work, how ServiceNow prevents duplicate records, and why the Common Service Data Model gives everyone a shared language.

---

### Lesson overview

This lesson covers:

- What a configuration item is
- How CI classes organize the CMDB
- How relationships create dependency maps
- What the Identification and Reconciliation Engine does
- Why the Common Service Data Model matters
- How to judge CMDB data quality
- A simple payroll service example

---

### What is a configuration item?

A **configuration item**, or **CI**, is any component that is managed so that it can deliver or support a service.

Common examples include:

- Servers and virtual machines
- Laptops and mobile devices
- Network switches, routers, and firewalls
- Databases and storage systems
- Applications and business services
- Cloud resources such as virtual networks and managed databases
- Printers, monitors, and other hardware

A CI is not just a name. It has attributes that describe it, such as:

| Attribute | Example |
| --- | --- |
| Name | `payroll-db-01` |
| Class | Database instance |
| IP address | `10.20.4.15` |
| Operating system | Linux |
| Environment | Production |
| Support group | Payroll Platform Team |
| Lifecycle stage | In service |

The more accurate these attributes are, the more useful the CI becomes. An alert linked to a CI with the wrong support group will be assigned to the wrong team. A service map that uses a stale IP address may point to a machine that no longer exists.

> [!NOTE]
> A CI is not the same thing as an asset. An **asset** is usually a financial or contractual record, such as a laptop purchase or a software license. A **CI** is an operational record used to manage configuration and dependencies. The two are related, but they answer different questions.

---

### CI classes: the filing system

Every CI belongs to a **class**. A class defines which attributes and relationships a CI can have.

ServiceNow uses a class hierarchy. At the top is the base CI class, `cmdb_ci`. Below it are more specific classes:

```text
cmdb_ci (base configuration item)
├── cmdb_ci_hardware
│   ├── cmdb_ci_server
│   ├── cmdb_ci_computer
│   └── cmdb_ci_network_gear
├── cmdb_ci_appl
│   ├── cmdb_ci_app_server
│   └── cmdb_ci_db_instance
├── cmdb_ci_service
│   ├── cmdb_ci_service_business
│   └── cmdb_ci_service_technical
└── cmdb_ci_cloud_service
```

The exact class names vary by product version and installed applications, but the idea is always the same: **put a CI in the most specific class that fits**.

Why does this matter?

- A server needs fields for CPU, memory, and operating system.
- A database needs fields for version, instance name, and port.
- A business service needs fields for owner, criticality, and availability.

Using the right class means the right fields, the right relationships, and the right behavior in discovery and reporting.

A common beginner mistake is creating a custom class for something that already has a standard class. Custom classes are sometimes necessary, but they should be a deliberate choice, not a shortcut.

---

### Relationships: turning a list into a map

A list of CIs is useful. A map of how they connect is far more useful.

Relationships are stored in the `cmdb_rel_ci` table. Each relationship connects two CIs with a type, such as:

- **Depends on / Used by**
- **Runs on / Hosts**
- **Connects to**
- **Member of / Contains**
- **Owns / Owned by**

For example:

| Parent CI | Relationship | Child CI |
| --- | --- | --- |
| Payroll application | Runs on | Payroll application server |
| Payroll application server | Depends on | Payroll database |
| Payroll database | Runs on | Production database cluster |
| Payroll service | Depends on | Payroll application |

These relationships create a **dependency map**. When the database has a problem, the map shows which application and which business service are affected.

Relationship direction matters. "Server depends on database" is not the same as "database depends on server." Getting the direction wrong can produce confusing impact analysis and service maps.

> [!TIP]
> When you add a relationship, read it aloud as a sentence. "The payroll application **runs on** the payroll application server." If the sentence sounds wrong, the relationship direction is probably wrong.

---

### The Identification and Reconciliation Engine

A CMDB is only useful if each real-world thing has one CI. Duplicates destroy trust: two records for the same server, each with different attributes, each linked to different alerts.

The **Identification and Reconciliation Engine**, or **IRE**, is the ServiceNow service that decides whether an incoming record is a new CI or an update to an existing one.

The IRE follows three basic steps:

1. **Identify.** Use identification rules to find an existing CI. Rules might match on serial number, MAC address, IP address, name, or a combination of attributes.
2. **Reconcile.** Compare the incoming data with the existing record. Decide which source is authoritative for each attribute.
3. **Create or update.** If no match is found, create a new CI. If a match is found, update the existing CI according to the reconciliation rules.

A simple example:

- Discovery reports a server with serial number `ABC123`.
- The CMDB already has a server with serial number `ABC123`.
- The IRE treats them as the same CI and updates the existing record instead of creating a duplicate.

Now imagine a second data source, such as an asset import, reports the same serial number but a different hostname. The IRE uses **data source precedence** and **reconciliation rules** to decide which value wins. Maybe Discovery is authoritative for the hostname, while the asset system is authoritative for the warranty date.

The IRE is one of the most important ITOM concepts because every discovery source feeds it. If identification rules are weak, duplicates appear. If reconciliation rules are wrong, good data gets overwritten by bad data.

---

### What is the CSDM?

The **Common Service Data Model**, or **CSDM**, is ServiceNow's standard way of describing services and how they relate to the business.

Without a standard model, every company invents its own service names and relationships. One team calls something a "business service," another calls it an "application," and a third calls it a "system." Reports and maps become impossible to compare.

The CSDM provides shared definitions. At a beginner level, focus on these four ideas:

| Concept | Plain-English meaning | Example |
| --- | --- | --- |
| **Business service** | A service the business or customer experiences | Online banking |
| **Application service** | The application layer that delivers part of the service | Login service, payments service |
| **Technical service** | A shared technical capability | Database platform, network connectivity |
| **Configuration item** | A specific component that supports the service | `payments-db-01` |

The relationships between these layers are what make impact analysis possible:

```text
Business service: Online banking
        ↓ depends on
Application service: Payments
        ↓ depends on
Technical service: Production database platform
        ↓ depends on
CI: payments-db-01
```

When `payments-db-01` fails, ServiceNow can walk up the chain and show that online banking is affected.

The CSDM is not a one-time import. It is a model that the organization agrees to use consistently. Discovery, Service Mapping, reporting, and automation all become more valuable when they follow the same model.

---

### CMDB data quality

A CMDB is never "finished." It is a living record that changes as infrastructure changes. Teams usually measure data quality in three areas:

#### Completeness

Are the important fields filled in? A server with no owner, no support group, and no environment is hard to use.

#### Correctness

Do the values match reality? A server that was decommissioned six months ago should not still appear as active.

#### Compliance

Does the data follow the standard model? Are CIs in the right classes? Are required relationships present? Are duplicate records under control?

Useful practices include:

- Define which attributes are required for each important class.
- Assign clear owners and support groups.
- Run regular duplicate checks.
- Review stale or unclassified CIs.
- Use CMDB health dashboards to track trends.
- Fix the source of bad data, not just the individual record.

> [!NOTE]
> A small, accurate CMDB is more valuable than a huge, unreliable one. Start with the services and CIs that matter most, then expand.

---

### Example: the payroll service

Let us build a simple model for a payroll service.

**Business service:** Payroll

**Application services:**

- Payroll calculation
- Payslip delivery

**Technical services:**

- Production database platform
- Identity and access management

**Configuration items:**

- `payroll-app-01` and `payroll-app-02` (application servers)
- `payroll-db-01` (database server)
- `payroll-lb-01` (load balancer)
- `sso-prod-01` (authentication service)

**Relationships:**

- Payroll calculation runs on `payroll-app-01` and `payroll-app-02`.
- Payroll calculation depends on `payroll-db-01`.
- Payroll calculation depends on `sso-prod-01` for login.
- The load balancer sends traffic to both application servers.
- The Payroll business service depends on both application services.

Now an alert fires on `payroll-db-01`. With this model, ServiceNow can answer:

- Which application services are affected? Payroll calculation.
- Which business service is affected? Payroll.
- Who supports the database? The database platform team.
- Which users are affected? Everyone who needs payroll.

That is the payoff of a well-modeled CMDB.

---

### Try it yourself

Choose a service you use at work or school, such as email or a course portal.

Draw a simple model with four layers:

1. The business service
2. One or two application services
3. One technical service
4. Two or three configuration items

Then add relationships. Read each one as a sentence to check the direction. For example: "The email application **runs on** the mail server."

---

### Knowledge check

<details>
<summary>1. What is a configuration item?</summary>

A configuration item, or CI, is any component managed so that it can deliver or support a service. Examples include servers, databases, applications, network devices, cloud resources, and business services.

</details>

<details>
<summary>2. Why should a CI be placed in the most specific class?</summary>

The class determines which attributes, relationships, and behaviors are available. A database needs different fields from a server or a business service. Using the right class keeps the data meaningful and makes discovery, reporting, and automation work correctly.

</details>

<details>
<summary>3. What problem does the IRE solve?</summary>

The Identification and Reconciliation Engine prevents duplicate CIs and manages conflicting data from multiple sources. It identifies whether an incoming record matches an existing CI, reconciles attribute values using source precedence and rules, and then creates or updates the record.

</details>

<details>
<summary>4. What is the purpose of the CSDM?</summary>

The Common Service Data Model provides a standard way to describe business services, application services, technical services, and their relationships. It gives teams a shared language, making service maps, impact analysis, and reporting more consistent.

</details>

<details>
<summary>5. Why is a small, accurate CMDB better than a large, messy one?</summary>

Every ITOM capability depends on CMDB accuracy. Duplicates, stale records, and missing relationships cause wrong alerts, incomplete maps, and bad automation. A smaller CMDB focused on important services can be trusted and improved over time.

</details>

---

### Key takeaways

- The CMDB is the catalog of configuration items and their relationships.
- CI classes organize records and define which attributes they can hold.
- Relationships turn a flat list into a dependency map.
- The IRE identifies, reconciles, and updates CIs to prevent duplicates.
- The CSDM provides a standard service model: business service, application service, technical service, and CI.
- Data quality matters more than data volume.

---

### What's next

In the next lesson, you will learn how ServiceNow fills the CMDB automatically. You will follow a Discovery scan from IP range to CI record, understand probes, sensors, and patterns, and see how the ECC queue connects Discovery to a MID Server.

---

### Additional resources

- [ServiceNow documentation: CMDB](https://docs.servicenow.com/)
- [ServiceNow documentation: Common Service Data Model](https://docs.servicenow.com/)
- [ServiceNow Community: CMDB and CSDM](https://www.servicenow.com/community/)
