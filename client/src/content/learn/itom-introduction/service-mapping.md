# Service Mapping

### Introduction

Discovery can tell you that a company has 400 servers, 40 databases, and 25 network devices. That is useful, but it does not answer the question an operations team asks during an outage: **Which of these pieces support the service that is down?**

A server can be healthy while the application it supports is failing. A database can be online while the website that depends on it cannot connect. Without a map, engineers spend precious time guessing which components matter.

**Service Mapping** builds that map. It starts at an application entry point and follows the dependencies downward, creating a picture of the service from the user's front door to the back-end systems.

In this lesson, you will learn how Service Mapping works, what entry points and traffic-based discovery are, how service maps are used, and how to keep them accurate.

---

### Lesson overview

This lesson covers:

- What Service Mapping is and why it matters
- Top-down mapping versus horizontal discovery
- Business services, application services, and technical services
- Entry points and traffic-based discovery
- How a service map is built
- How maps support impact analysis and incident response
- Common mapping problems and maintenance practices

---

### What is Service Mapping?

**Service Mapping** is the process of discovering and documenting how an application or business service is constructed from underlying infrastructure.

The result is a **service map**: a visual and relational model that shows which components support a service and how they connect.

A service map can answer:

- Which servers host this application?
- Which database does it use?
- Which load balancer sends traffic to it?
- Which services depend on this shared component?
- If this server fails, what else is affected?

Discovery finds the pieces. Service Mapping explains how those pieces work together for a specific service.

> [!NOTE]
> A helpful analogy: Discovery lists every building in a city. Service Mapping draws the delivery route from the customer's door to the warehouse, including every road, bridge, and checkpoint along the way.

---

### Top-down versus horizontal discovery

Horizontal discovery scans across the environment at the same level. It finds servers, operating systems, and network devices in a range.

Top-down service mapping starts with the service and works downward:

```text
Entry point (website or load balancer)
        ↓
Web server
        ↓
Application server
        ↓
Message queue
        ↓
Database
```

The two approaches complement each other:

| Approach | Starts with | Best for |
| --- | --- | --- |
| **Horizontal discovery** | IP ranges and cloud accounts | Building a complete inventory |
| **Top-down service mapping** | A service entry point | Understanding application dependencies |

Horizontal discovery gives you the components. Top-down mapping gives you the context.

---

### The service model

Service Mapping uses the same service layers described in the CSDM lesson:

| Layer | What it represents | Example |
| --- | --- | --- |
| **Business service** | What the customer or business experiences | Online banking |
| **Application service** | The application capability that delivers part of the service | Payments |
| **Technical service** | A shared technical capability | Production database platform |
| **Configuration item** | A specific component | `payments-db-01` |

A service map connects these layers. The business service depends on application services, which depend on technical services and CIs.

This model is what makes impact analysis possible. When a CI fails, ServiceNow can walk up the relationships and show which application and business services are affected.

---

### Entry points

Every service map starts with an **entry point**.

An entry point is the place where traffic enters the application. Examples include:

- A public website URL
- A load balancer virtual IP address
- A DNS name
- A specific TCP port on a server
- An API gateway endpoint

The entry point tells Service Mapping where to begin. From there, the mapping process follows the traffic and configuration data to discover what the application depends on.

Choosing the right entry point matters. If you start at the wrong URL or port, the map may miss important components or include unrelated systems.

---

### Traffic-based discovery

Service Mapping can use **traffic-based discovery** to follow live connections between components.

The basic idea is:

1. Connect to the entry point.
2. Observe which systems the application talks to.
3. Follow those connections to the next layer.
4. Repeat until the map reaches the end of the dependency chain.

For example, a mapping run might find:

- The load balancer forwards traffic to two web servers.
- The web servers call an application server on port 8080.
- The application server connects to a message queue.
- The application server connects to a database on port 1521.

Traffic-based discovery is powerful because it reflects how the application actually behaves, not just how someone documented it in a spreadsheet.

Some environments also use **pattern-based mapping**, where a predefined pattern describes the expected components and connections for a type of application. Many implementations combine both approaches.

---

### How a service map is built

A typical mapping process looks like this:

```text
1. Define the service and entry point
        ↓
2. Choose the mapping method
        ↓
3. Connect through a MID Server
        ↓
4. Discover the first layer
        ↓
5. Follow dependencies downward
        ↓
6. Create CIs and relationships
        ↓
7. Review and publish the map
```

#### Step 1: Define the service and entry point

Name the service clearly and identify where traffic enters it. For example: "Payments service, entry point `payments.example.com:443`."

#### Step 2: Choose the mapping method

Decide whether to use traffic-based discovery, pattern-based mapping, or a combination. The choice depends on the application type and the access available.

#### Step 3: Connect through a MID Server

Service Mapping uses a MID Server to reach the application inside the private network. The MID Server needs network access to the entry point and the components it will discover.

#### Step 4: Discover the first layer

The mapping process connects to the entry point and identifies the first component, such as a load balancer or web server.

#### Step 5: Follow dependencies downward

The process follows connections to application servers, queues, databases, and other dependencies.

#### Step 6: Create CIs and relationships

Discovered components are matched to existing CIs through the IRE. Relationships are created or updated to reflect the dependency chain.

#### Step 7: Review and publish the map

A map should be reviewed before it is trusted. Check for missing components, incorrect relationships, and components that do not belong to the service.

---

### What a good service map looks like

A useful service map is:

- **Accurate:** it reflects the real dependencies.
- **Complete:** it includes the important components in the chain.
- **Understandable:** names and relationships make sense to an engineer.
- **Maintained:** it is refreshed when the application changes.
- **Connected to the CMDB:** it uses the same CIs and relationships as the rest of ITOM.

A map with every possible component can be as confusing as no map at all. Focus on the components that matter for availability and impact.

---

### How service maps support operations

#### Impact analysis

When an alert fires on a CI, the map shows which application services and business services depend on it. This helps the team understand the blast radius quickly.

#### Incident context

An incident can include the affected service, the related CIs, and the dependency path. The agent does not have to gather this information manually.

#### Change risk

Before a change, the map shows what might be affected. A change to a shared database is riskier than a change to a single web server, and the map makes that visible.

#### Root cause investigation

When several alerts fire at once, the map can show a common dependency. Instead of treating each alert separately, the team can investigate the shared component.

#### Reporting

Service maps support reporting on service health, dependency coverage, and unmanaged components.

---

### Common service mapping problems

| Symptom | Likely cause | What to check |
| --- | --- | --- |
| Map is empty | Wrong entry point or no network access | Entry point, MID Server connectivity, mapping logs |
| Map stops at the first layer | Credentials or protocol access missing | Credentials, firewall rules, target configuration |
| Components are missing | Discovery data incomplete or pattern mismatch | CMDB coverage, mapping pattern, application changes |
| Unrelated components appear | Entry point is too broad or traffic is shared | Entry point scope, shared infrastructure |
| Map changes unexpectedly | Application or network changed | Recent changes, load balancer rules, DNS |
| Duplicate CIs appear | IRE identification rules are weak | Identification rules, data source precedence |

Service Mapping depends on good Discovery data. If the CMDB is incomplete or duplicates are common, fix those problems before expecting perfect maps.

---

### Maintaining service maps

Applications change. Servers are replaced, databases move, and load balancers are reconfigured. A map that was accurate last quarter may be wrong today.

Maintenance practices include:

- Schedule regular mapping runs.
- Review maps after major application changes.
- Compare maps with Discovery results.
- Investigate components that disappear or appear unexpectedly.
- Assign an owner for each important service map.
- Track map coverage and accuracy as operational metrics.

> [!TIP]
> Treat a service map like documentation that must earn trust. If engineers stop believing the map, they will go back to guessing during incidents.

---

### A real-world example

A company runs an online ordering service. The service map shows:

```text
Online ordering (business service)
        ↓
Order intake (application service)
        ↓
Load balancer → two web servers → order application → message queue → order database
```

One Friday, the message queue becomes slow. Monitoring sends an alert, and ServiceNow links it to the queue CI. The map shows that the queue supports order intake, which supports online ordering. Impact analysis identifies that customers can browse but cannot complete purchases.

The team restarts the queue consumer, restores service, and creates a problem record to investigate why the consumer stalled. The map gave them the context to act quickly and communicate accurately.

---

### Try it yourself

Choose an application you use, such as a course portal or an internal tool.

Draw a simple service map:

1. The business service
2. One or two application services
3. The entry point
4. The main components in the dependency chain
5. One shared component that could affect other services

Then answer: if the shared component failed, which services would be affected?

---

### Knowledge check

<details>
<summary>1. What is the difference between Discovery and Service Mapping?</summary>

Discovery finds individual components across the environment and populates the CMDB. Service Mapping starts at a service entry point and follows dependencies downward to show how those components support a specific application or business service.

</details>

<details>
<summary>2. What is an entry point?</summary>

An entry point is where traffic enters an application, such as a website URL, load balancer VIP, DNS name, or API gateway endpoint. Service Mapping uses it as the starting point for discovery.

</details>

<details>
<summary>3. Why is Service Mapping described as top-down?</summary>

It starts at the top, with the business or application entry point, and works downward through the dependency chain to the underlying infrastructure. Horizontal discovery, by contrast, scans across the environment at the same level.

</details>

<details>
<summary>4. How do service maps help during an incident?</summary>

They show which application and business services depend on the affected CI, so the team can understand impact quickly. They also provide context for incident records and help identify a common dependency behind multiple alerts.

</details>

<details>
<summary>5. Why does Service Mapping depend on good CMDB data?</summary>

Service maps use CIs and relationships from the CMDB. If records are missing, duplicated, or incorrectly related, the map will be incomplete or misleading. The IRE and Discovery must be working well for maps to be trustworthy.

</details>

---

### Key takeaways

- Service Mapping shows how infrastructure supports an application or business service.
- It starts at an entry point and follows dependencies downward.
- Horizontal discovery finds components; top-down mapping explains how they connect.
- The CSDM provides the service layers that maps use.
- Good maps support impact analysis, incident context, change risk, and root cause investigation.
- Maps must be maintained as applications and infrastructure change.

---

### What's next

In the next lesson, you will learn how monitoring signals become useful alerts. You will see how Event Management collects events, applies rules, reduces noise, groups related signals, and hands the important ones to ITSM and automation.

---

### Additional resources

- [ServiceNow documentation: Service Mapping](https://docs.servicenow.com/)
- [ServiceNow documentation: CSDM and service modeling](https://docs.servicenow.com/)
- [ServiceNow Community: Service Mapping](https://www.servicenow.com/community/)
