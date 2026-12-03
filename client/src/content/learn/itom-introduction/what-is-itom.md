# Introduction to ITOM & ServiceNow

### Introduction

Imagine it is 9:00 AM on a busy Monday. The company website is loading slowly. The checkout page sometimes fails. Customers are complaining on social media, and the support desk is receiving calls faster than agents can answer them.

The operations team has plenty of tools. One screen shows CPU usage. Another shows network traffic. A third shows database response times. But nobody can answer the two questions that matter most:

1. Which business service is actually affected?
2. What should we fix first?

That is the problem **IT Operations Management**, or **ITOM**, is designed to solve. ITOM gives operations teams a shared view of the infrastructure, the services that depend on it, and the signals that show when something is going wrong.

In this lesson, you will learn what ITOM is, how it differs from ITSM, and how ServiceNow connects monitoring data to the work of fixing and preventing outages.

---

### Lesson overview

This lesson covers:

- What ITOM means in plain English
- The difference between ITSM and ITOM
- The five main ITOM capabilities
- Why the CMDB is the foundation of ITOM
- How an event becomes an alert and then an incident
- How ServiceNow stores ITOM data
- The 10-lesson roadmap for this course

---

### Course roadmap

This module is a 10-lesson course. Each lesson is short enough to finish in one sitting, and each one builds on the last.

| Lesson | What you will learn |
| --- | --- |
| **1. Introduction to ITOM & ServiceNow** | What ITOM is, why operations teams need it, and how the pieces fit together |
| **2. CMDB & CSDM Foundations** | Configuration items, relationships, the IRE, and a standard service model |
| **3. Discovery Fundamentals** | How ServiceNow scans infrastructure and keeps the CMDB accurate |
| **4. MID Servers & Credentials** | How ServiceNow reaches private networks safely and authenticates to devices |
| **5. Service Mapping** | How top-down maps show which infrastructure supports each application |
| **6. Event Management & AIOps** | How raw events become useful alerts instead of endless noise |
| **7. Health & Performance Monitoring** | Metrics, logs, thresholds, dashboards, and service health |
| **8. Cloud Discovery & Operations** | How cloud resources are discovered, related, and monitored |
| **9. Automation & Orchestration** | How Flow Designer and MID Servers perform safe automated fixes |
| **10. Service Health & Troubleshooting** | Impact analysis, outage investigation, and a real-world project plan |

If you are brand new to ITOM, follow the course in order. Each lesson uses ideas from the lessons before it.

---

### What is ITOM?

**IT Operations Management (ITOM)** is the set of practices and tools used to keep an organization's technology services healthy, available, and performing well.

A simple way to think about it is:

> **ITSM manages the work. ITOM manages the health of the technology that makes the work possible.**

ITOM answers questions such as:

- What servers, networks, databases, and cloud resources do we have?
- Which business services depend on each of them?
- Is each component healthy right now?
- When something fails, what else is affected?
- Can we fix the problem automatically before users notice?
- How do we prevent the same failure from happening again?

Traditional monitoring tells you that a server is at 95% CPU. ITOM tells you that the server supports the checkout service, the checkout service supports online sales, and 4,000 customers are currently affected. That context is what turns raw data into an operational decision.

---

### ITSM vs ITOM

ITSM and ITOM are partners, not competitors. They share the same platform and the same data, but they focus on different questions.

| Question | ITSM | ITOM |
| --- | --- | --- |
| **Main focus** | Managing services and the work around them | Managing the health of the infrastructure and services |
| **Typical records** | Incidents, problems, changes, requests | CIs, discovery results, service maps, events, alerts |
| **Typical user** | Service desk agent, process manager | Operations engineer, platform owner, SRE |
| **Main goal** | Restore service and fulfill needs | Detect, diagnose, prevent, and automate |
| **Example** | "The checkout service is down. Open an incident." | "The checkout database is unhealthy. Create an alert and link it to the service." |

A useful way to remember the difference:

- **ITSM** asks, "Who is working on this, and how do we manage the work?"
- **ITOM** asks, "What is broken, what depends on it, and how do we keep it healthy?"

When the two work together, an alert can automatically create an incident, attach the affected configuration item, show the service impact, and suggest a fix. The agent does not have to gather that context by hand.

---

### The five main ITOM capabilities

ServiceNow ITOM is usually described as five connected capabilities. You do not need to memorize every product name, but you should understand what each one does.

#### 1. Discovery

Discovery scans the network and cloud accounts to find hardware, operating systems, software, and network devices. It then creates or updates records in the CMDB.

Think of Discovery as an automated inventory team. It walks the data center, writes down what it finds, and keeps the list current.

#### 2. Service Mapping

Discovery finds individual components. Service Mapping connects those components into a picture of how an application actually works.

It starts at an entry point, such as a website URL or load balancer, and follows the traffic down through web servers, application servers, queues, and databases. The result is a **service map** that shows what supports what.

Think of Discovery as listing every building in a city. Service Mapping draws the route from the customer's front door to the warehouse that fulfills the order.

#### 3. Event Management and AIOps

Monitoring tools constantly send signals: CPU high, disk full, service unavailable, response time slow. These signals are called **events**.

Event Management collects those events, removes duplicates, groups related signals, and turns the important ones into **alerts**. AIOps adds machine learning and correlation so teams can find the likely cause faster and ignore noise.

Think of it as a smart alarm system. A thousand sensors may fire, but the system tells you that one failed power supply is behind all of them.

#### 4. Cloud Operations

Most organizations now run workloads in public clouds, private clouds, and on-premises data centers. Cloud Operations discovers cloud resources through provider APIs, tracks their relationships, and helps teams monitor and govern them.

Think of it as Discovery that understands rented infrastructure, where servers can appear and disappear in minutes.

#### 5. Automation and Orchestration

Detection is only useful if something happens next. Orchestration uses workflows to run repeatable actions, such as restarting a service, clearing a disk, or opening a change request.

These actions often run through a **MID Server**, which is a trusted worker inside the company network. Automation can be fully automatic for safe tasks or gated by approvals for riskier ones.

Think of it as a runbook that executes itself, with guardrails.

---

### Why the CMDB is the foundation

Every ITOM capability depends on one shared source of truth: the **Configuration Management Database**, or **CMDB**.

The CMDB stores **configuration items**, or **CIs**. A CI can be a server, a database, a network switch, an application, a cloud resource, or a business service.

If the CMDB is wrong, everything built on top of it is wrong:

- Discovery may create duplicate servers.
- Service maps may leave out a critical database.
- An alert may point to the wrong support team.
- Impact analysis may underestimate how many users are affected.
- Automation may run on the wrong machine.

This is why the next lesson focuses on the CMDB and the Common Service Data Model. ITOM is not just monitoring. It is monitoring with accurate context.

---

### How a signal becomes an action

Here is a simplified path through the platform:

1. A monitoring tool detects that a database is responding slowly.
2. The tool sends an **event** to ServiceNow.
3. Event Management applies rules and creates an **alert**.
4. The alert is linked to the database CI in the CMDB.
5. Service Mapping shows that the database supports the checkout service.
6. Impact analysis shows that online orders are affected.
7. An **incident** is created automatically and assigned to the right team.
8. An automation workflow runs a safe diagnostic or remediation step.
9. The team documents the cause and updates the knowledge base.

Every step uses the same platform and the same data. That shared context is the real value of ITOM.

> [!NOTE]
> A useful mental model: **event → alert → incident → action**. Events are raw signals. Alerts are meaningful conditions. Incidents are tracked work. Actions restore or protect service.

---

### The ServiceNow tables you will hear about

You do not need to memorize table names on day one, but these appear constantly in ITOM work:

| Table | What it stores | Plain-English meaning |
| --- | --- | --- |
| `cmdb_ci` | Configuration items | The master list of things IT manages |
| `cmdb_rel_ci` | CI relationships | How those things depend on each other |
| `discovery_schedule` | Discovery schedules | When and where Discovery should scan |
| `ecc_queue` | MID Server messages | The mailbox between ServiceNow and the customer network |
| `em_event` | Raw events | Incoming monitoring signals |
| `em_alert` | Alerts | Grouped, meaningful conditions that need attention |
| `sa_discovered_service` | Discovered services | Services found by Service Mapping |

When you learn a new ITOM feature, ask: *Which table stores this? Which CI does it relate to? Which process uses it?*

---

### A real-world example

A retail company runs an online store. The store depends on a load balancer, three web servers, an application service, a payment API, and a database.

One Saturday, the payment database starts running out of disk space. Here is what happens with good ITOM in place:

1. **Discovery** already knows the database exists, which server hosts it, and which support group owns it.
2. **Service Mapping** shows that the database supports the payment service, which supports online checkout.
3. **Event Management** receives disk-space events from the monitoring tool. It suppresses 40 duplicate events and creates one critical alert.
4. **Impact analysis** shows that checkout is degraded and approximately 12,000 customers may be affected.
5. **Automation** runs an approved cleanup script through the MID Server and frees space.
6. **ITSM** creates an incident with the alert, the CI, and the service impact already attached.
7. The team reviews the cause and adds a disk-capacity check to prevent a repeat.

Without ITOM, the same incident might take an hour of manual investigation. With ITOM, the team knows where to look in minutes.

---

### Try it yourself

Think about a service you used today, such as email, online banking, or a food delivery app.

Write down:

1. The service as a user sees it
2. Three technical components that probably support it
3. One signal that would show the service is unhealthy
4. One action a support team might take to restore it

For example:

| Item | Example |
| --- | --- |
| Service | Online banking |
| Components | Web server, authentication service, customer database |
| Unhealthy signal | Login response time above five seconds |
| Restore action | Restart the authentication service or fail over to a healthy node |

This exercise practices the core ITOM skill: connecting a technical signal to a business outcome.

---

### Knowledge check

Try answering these questions before opening the answers.

<details>
<summary>1. What is the difference between ITSM and ITOM?</summary>

**ITSM** focuses on managing services and the work around them, such as incidents, problems, changes, and requests.

**ITOM** focuses on the health of the infrastructure and services: discovering components, mapping dependencies, monitoring events, and automating operational actions.

They work together. ITOM supplies the technical context that ITSM uses to manage and resolve work.

</details>

<details>
<summary>2. Why is the CMDB important to ITOM?</summary>

The CMDB is the shared source of truth for configuration items and their relationships. Discovery, Service Mapping, Event Management, impact analysis, and automation all depend on accurate CMDB data. If the CMDB is wrong, alerts, maps, and automated actions can target the wrong components.

</details>

<details>
<summary>3. What is the difference between an event and an alert?</summary>

An **event** is a raw signal from a monitoring tool or device, such as "CPU is at 95%."

An **alert** is a meaningful condition created after events are processed, deduplicated, and grouped. One alert may represent many related events, and it is the item an operations team investigates.

</details>

<details>
<summary>4. Name the five main ITOM capabilities.</summary>

1. Discovery
2. Service Mapping
3. Event Management and AIOps
4. Cloud Operations
5. Automation and Orchestration

</details>

<details>
<summary>5. What does a MID Server do?</summary>

A MID Server is a trusted worker that runs inside the customer's private network. It connects outbound to ServiceNow, receives work through the ECC queue, and performs tasks such as discovery scans or automation scripts against internal systems. It allows ServiceNow to reach private infrastructure without opening inbound firewall ports.

</details>

---

### Key takeaways

- ITOM keeps technology services healthy, available, and performing well.
- ITSM manages the work; ITOM provides the operational context and automation.
- The five core capabilities are Discovery, Service Mapping, Event Management and AIOps, Cloud Operations, and Automation.
- The CMDB is the foundation. Accurate CIs and relationships make every other capability more useful.
- The basic signal path is **event → alert → incident → action**.
- Start with the business service, then work backward to the technology.

---

### What's next

In the next lesson, you will look closely at the CMDB and the Common Service Data Model. You will learn what a configuration item is, how CI classes and relationships work, how the Identification and Reconciliation Engine prevents duplicates, and why a standard service model matters.

---

### Additional resources

- [ServiceNow documentation: IT Operations Management](https://docs.servicenow.com/)
- [ServiceNow Community: ITOM forums](https://www.servicenow.com/community/)
- [Now Learning: ServiceNow training](https://nowlearning.servicenow.com/)
