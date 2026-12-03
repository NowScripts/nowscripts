# CMDB Concepts

### Introduction

A monitoring alert says a database server is down.

The database team checks the server and confirms it is offline. But the service desk needs to answer a more important question: **who is affected?**

Is it a test database that nobody uses? Or is it the database behind the customer login, the payment page, and the mobile app? Without a map, the team has to guess. While they guess, customers are locked out.

A **Configuration Management Database**, or **CMDB**, is that map. It records the components that support your services and, just as importantly, how those components depend on each other.

In this lesson, you will learn what a CMDB is, what a configuration item is, how relationships work, and why data accuracy matters more than having a lot of data.

---

### Lesson overview

This lesson covers:

- What a CMDB is and why it matters
- What a configuration item (CI) is
- CI classes and relationship types
- The logical structure of the CMDB in ServiceNow
- How data gets into the CMDB
- Why accuracy and governance are essential

---

### What is a CMDB?

A **CMDB** is a database that stores information about the components that make up your IT environment and the relationships between them.

Those components are called **configuration items**, or **CIs**.

A CI can be:

- A server
- A database
- An application
- A network device
- A cloud resource
- A service
- A laptop or other asset

The CMDB is not just an inventory list. An inventory tells you what you have. A CMDB tells you what you have, how it is configured, and what depends on what.

That difference is important. If a server fails, an inventory tells you the server exists. A CMDB tells you which business services, applications, and users are affected.

> [!NOTE]
> The CMDB is the difference between "a server is down" and "the customer checkout service is down." The second statement is what the business actually needs to know.

---

### Why the CMDB matters

The CMDB supports many ITSM processes.

| Process | How the CMDB helps |
| --- | --- |
| **Incident management** | Shows which services and users are affected by a failed CI |
| **Problem management** | Connects repeat incidents to the underlying component |
| **Change management** | Identifies dependencies and predicts the impact of a change |
| **Request management** | Helps teams understand what infrastructure is needed to fulfill a request |
| **Service mapping** | Shows how business services depend on applications and infrastructure |
| **Reporting** | Supports accurate reporting on service health and risk |

Without a reliable CMDB, teams rely on memory, spreadsheets, and luck. That works until the person who remembers leaves the company.

---

### What is a configuration item?

A **configuration item (CI)** is any component that needs to be managed in order to deliver a service.

Each CI has:

- A **name** and usually a unique identifier
- A **class** that describes what it is
- **Attributes** such as version, location, owner, and environment
- **Relationships** to other CIs
- A **lifecycle state**, such as installed, in stock, retired, or missing

Examples of CIs:

- `web-prod-01` (a Linux server)
- `Oracle Payroll DB` (a database)
- `Customer Portal` (an application)
- `Employee Email` (a business service)
- `Finance VLAN` (a network segment)

An asset and a CI are related but not identical. An **asset** is usually something with financial value, such as a laptop or a license. A **CI** is something that matters for service delivery. Servers, applications, and services are CIs, but they may not all be tracked as financial assets.

---

### CI classes and relationships

CIs are organized into **classes**. A class is a category of CI, and classes can inherit from one another just like tables do.

For example:

```mermaid
flowchart TD
    A["cmdb_ci<br/>Base configuration item"]
    B["cmdb_ci_server<br/>Server"]
    C["cmdb_ci_database<br/>Database"]
    D["cmdb_ci_appl<br/>Application"]
    A --> B
    A --> C
    A --> D
```

A server class can have its own fields, such as CPU count, operating system, and memory. A database class can have fields such as database type and version. All of them share the common fields from the base CI class.

Relationships describe how CIs connect. Common relationship types include:

- **Depends on:** one CI needs another to work. An application depends on a database.
- **Runs on:** one CI operates on another. An application runs on a server.
- **Hosted on:** a CI is hosted by another CI. A virtual machine is hosted on a hypervisor.
- **Contains:** one CI contains another. A rack contains servers.
- **Uses:** one CI uses another. A service uses an application.
- **Member of:** a CI belongs to a group or service.

Relationships are directional. "Application depends on database" is not the same as "database depends on application." Getting the direction right matters for impact analysis.

> [!TIP]
> When you add a CI, do not stop at the record. Ask: *What does this CI depend on, and what depends on it?* The relationships are what make the CMDB useful.

---

### The logical structure of the CMDB

A mature CMDB is usually organized in layers. ServiceNow's **Common Service Data Model (CSDM)** provides a standard way to do this.

A simplified view looks like this:

```mermaid
flowchart TD
    BS["Business Service<br/>Payroll"]
    AS["Application Service<br/>Payroll Web App"]
    APP["Application<br/>Payroll"]
    DB["Database<br/>Payroll DB"]
    SRV["Server<br/>payroll-db-01"]
    BS --> AS
    AS --> APP
    APP --> DB
    DB --> SRV
```

| Layer | Plain-English meaning | Example |
| --- | --- | --- |
| **Business service** | What the business consumes | Payroll |
| **Application service** | A technical service that supports the business service | Payroll web application |
| **Application** | The software that provides the function | Payroll software |
| **Infrastructure CI** | The servers, databases, and network that support the application | Payroll database server |

This layering lets the platform answer questions such as:

- If this server fails, which business service is affected?
- If we change this database, which applications should we test?
- Which services depend on this vendor integration?

A flat list of servers cannot answer those questions. Relationships can.

---

### How data gets into the CMDB

There are several ways to populate a CMDB.

| Method | How it works | Best for |
| --- | --- | --- |
| **Manual entry** | A person creates or updates the CI | Small environments, exceptions, early setup |
| **Discovery** | Automated tools scan the network and create CIs | Servers, network devices, installed software |
| **Service mapping** | Automated tools trace application dependencies | Understanding how services connect |
| **Import sets** | Data is loaded from spreadsheets or other systems | Bulk loads and migrations |
| **Integrations** | APIs or connectors sync data from other tools | Keeping data aligned with other systems |
| **Asset management** | Asset records feed the CMDB | Hardware and software assets |

Most organizations use a mix. Manual entry alone does not scale. Automated discovery alone can create duplicates and noise if it is not governed.

A common mistake is to turn on discovery and assume the CMDB is now accurate. Discovery tells you what it can see. It does not know which CIs are business-critical, who owns them, or how they should be grouped into services. Human governance is still required.

---

### Accuracy and data governance

A CMDB is only useful if people trust it. A wrong CMDB is often worse than no CMDB, because teams make decisions based on bad information.

Common data problems include:

- Duplicate CIs for the same server
- Missing relationships
- Outdated lifecycle states
- CIs with no owner
- Test systems mixed with production systems
- Discovery creating records faster than people can review them

Good governance includes:

1. **Clear ownership.** Every important CI or service has an owner.
2. **Defined standards.** Teams agree on naming, classes, and required fields.
3. **Regular reconciliation.** Compare the CMDB with discovery and asset data.
4. **Lifecycle management.** Retire or update CIs when they change.
5. **Access control.** Only the right people can change critical records.
6. **Health reporting.** Track completeness, duplicates, and stale records.

> [!WARNING]
> Do not measure CMDB success by counting records. Measure it by whether teams can answer impact questions quickly and correctly.

---

### A complete example

A monitoring tool reports that `payroll-db-01` is unavailable.

1. The incident is created automatically.
2. The CMDB shows that `payroll-db-01` hosts the `Payroll DB` CI.
3. The `Payroll DB` CI is used by the `Payroll` application.
4. The `Payroll` application supports the `Payroll` application service.
5. The `Payroll` application service supports the `Payroll` business service.
6. The business service is marked as critical and used by 2,500 employees.
7. The incident is automatically given a high impact and routed to the payroll support group.
8. The service desk can tell affected users which service is impacted and when to expect an update.

Without the CMDB, the same alert would be a server ticket with no business context.

---

### Try it yourself

Draw a simple dependency map for a service you use, such as online banking or a food delivery app.

Include:

1. One business service
2. One application service
3. One application
4. One database
5. One server or cloud resource
6. One relationship between each layer

Then answer: if the database fails, which business service is affected?

---

### Knowledge check

<details>
<summary>1. What is a configuration item (CI)?</summary>

A CI is a component that needs to be managed in order to deliver a service. Examples include servers, databases, applications, network devices, and services. A CI has attributes, a class, a lifecycle state, and relationships to other CIs.

</details>

<details>
<summary>2. How is a CMDB different from an inventory?</summary>

An inventory lists what you have. A CMDB records what you have and how the components depend on each other. That relationship data is what makes impact analysis possible.

</details>

<details>
<summary>3. What is the difference between "depends on" and "runs on"?</summary>

"Depends on" means one CI needs another to function. "Runs on" means one CI operates on another. An application depends on a database, and that application runs on a server.

</details>

<details>
<summary>4. Name three ways data can get into the CMDB.</summary>

Any three of: manual entry, discovery, service mapping, import sets, integrations, and asset management.

</details>

<details>
<summary>5. Why is CMDB accuracy more important than CMDB size?</summary>

A large but inaccurate CMDB leads to wrong impact assessments, missed dependencies, and bad change decisions. A smaller, trusted CMDB helps teams act with confidence. Quality matters more than record count.

</details>

---

### Key takeaways

- The CMDB maps CIs and their relationships.
- CIs are organized into classes that can inherit from one another.
- Relationships turn a list of components into a service map.
- The CSDM provides a standard layered structure from business services down to infrastructure.
- Data can come from manual entry, discovery, mapping, imports, and integrations.
- Accuracy, ownership, and regular reconciliation are what make the CMDB trustworthy.

---

### What's next

In the next lesson, you will learn how knowledge management captures solutions and known fixes so users can help themselves and agents can solve problems faster.

---

### Additional resources

- [ServiceNow documentation: Configuration Management Database](https://docs.servicenow.com/)
- [ServiceNow documentation: Common Service Data Model](https://docs.servicenow.com/)
- [ServiceNow Community: CMDB best practices](https://www.servicenow.com/community/)
