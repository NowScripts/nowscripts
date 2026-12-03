# Service Request Management

### Introduction

A new employee starts on Monday. On Friday, their manager sends an email to the IT team: "Can someone set up a laptop, an email account, and access to the finance system?"

The email sits in a shared inbox. On Monday morning, the employee arrives with no laptop. The manager sends a follow-up. Three people reply, each asking a different question.

Nothing is broken. No service has failed. The employee simply needs something that should be predictable.

That is the world of **service request management**. Requests are planned needs, and they deserve a planned process. When they are handled well, users know what to ask for, what information is required, when to expect delivery, and who is responsible.

In this lesson, you will learn how service requests work, how a service catalog makes them easier to fulfill, and how requests connect to approvals and SLAs.

---

### Lesson overview

This lesson covers:

- The purpose of service request management
- How requests differ from incidents
- What a service catalog is
- The request fulfillment lifecycle
- What a service portal is
- How requests use approvals and SLAs

---

### What is a service request?

A **service request** is a user's request for something the organization already offers.

Examples:

- I need a new laptop
- Please give me access to the finance system
- I need a software license
- Please create a new user account
- I need a desk phone moved to another office

A request is usually **planned and repeatable**. The organization has decided in advance that this thing can be requested, who can request it, what approvals are needed, and how it should be delivered.

Compare that with an incident:

| Situation | Incident or request? | Why |
| --- | --- | --- |
| My laptop will not turn on | Incident | Something that should work is broken |
| I need a new laptop | Request | A planned need for equipment |
| I cannot log in to the finance system | Incident | Access that should work is failing |
| I need access to the finance system | Request | A planned access need |
| The printer is jammed | Incident | The printer is not working |
| I need a new printer | Request | A planned equipment need |

The distinction matters because the processes are different. Incidents focus on restoring service. Requests focus on delivering a standard outcome.

> [!NOTE]
> A simple test: **Is something broken, or does someone need something?** Broken goes to incident management. Need goes to request management.

---

### What is a service catalog?

A **service catalog** is the list of services and items that users are allowed to request.

Think of it like an online store for internal services. Instead of browsing products, employees browse things like:

- Hardware
- Software
- Access
- Training
- Office services
- HR services

A well-designed catalog makes the request easy:

- Clear item names
- Short descriptions
- Required questions
- Expected delivery time
- Cost information, if relevant
- Approval requirements
- The fulfillment process behind the scenes

The catalog is not just a menu. It is a set of agreements between the user and the service team.

A **catalog item** is one requestable thing. For example:

- "Standard laptop"
- "Finance system read-only access"
- "New starter account setup"

A **category** groups related items, such as Hardware, Software, or Access.

A **variable** is a question the user must answer, such as "Which laptop model?" or "Which finance role?" Variables collect the information the fulfillment team needs before work begins.

---

### The request fulfillment lifecycle

In ServiceNow, requests often use a three-level structure:

```mermaid
flowchart TD
    REQ["Request (REQ)<br/>The overall request"] --> RITM1["Requested Item (RITM)<br/>Laptop"]
    REQ --> RITM2["Requested Item (RITM)<br/>Email account"]
    REQ --> RITM3["Requested Item (RITM)<br/>Finance access"]
    RITM1 --> T1["Fulfillment Task (SCTASK)<br/>Prepare hardware"]
    RITM1 --> T2["Fulfillment Task (SCTASK)<br/>Ship laptop"]
```

| Level | What it represents | Example |
| --- | --- | --- |
| **REQ** | The overall request | New starter equipment |
| **RITM** | One item in the request | A laptop |
| **SCTASK** | A task needed to fulfill the item | Prepare and ship the laptop |

This structure is useful because one request can contain several items, and each item can require several tasks.

A typical fulfillment flow looks like this:

1. The user opens the catalog and chooses an item.
2. The user answers the variables.
3. ServiceNow creates a requested item and, if needed, related tasks.
4. Approvals are requested from the right people.
5. Fulfillment tasks are assigned to the right groups.
6. The team completes the work and records what was done.
7. The user confirms receipt or the request closes after the agreed period.

> [!TIP]
> If a request is stuck, ask three questions: *Is it waiting for approval? Is it waiting for a task? Is it waiting for the user?* Most delays fall into one of those buckets.

---

### What is a service portal?

A **service portal** is the user-facing website where people browse the catalog, submit requests, check status, and read knowledge articles.

The portal should be simple. A user should not need to know which internal team fulfills the request. They should not need to learn ServiceNow terminology. They should be able to search for what they need, answer a few questions, and track progress.

A good portal includes:

- Search that uses everyday language
- Popular and recommended items
- Clear delivery expectations
- Request status and history
- A way to add comments or attachments
- Links to related knowledge articles

The portal is often the first impression users have of IT. A confusing portal creates more calls to the service desk, even if the backend process is well designed.

---

### Linking requests with SLAs and approvals

Requests often involve commitments.

**Approvals** make sure the right person agrees to the request. For example:

- A manager approves a new laptop
- An application owner approves access to a finance system
- Security approves a request for elevated access
- Finance approves a purchase

**SLAs** define the service commitment. For example:

- "Standard laptop requests are delivered within five business days."
- "Access requests are reviewed within one business day."
- "Urgent hardware requests are responded to within two hours."

A request can have an SLA for the overall item, for an approval step, or for an individual fulfillment task. The exact design depends on the organization.

The important idea is that the user should know what was promised, and the team should be able to see whether the promise was met.

> [!WARNING]
> Do not promise a delivery time unless the fulfillment team agrees to it. An SLA that cannot be met is worse than no SLA at all.

---

### A complete example

A hiring manager requests equipment for a new starter.

1. The manager opens the service portal and chooses the "New Starter Equipment" item.
2. The catalog asks for the start date, department, laptop model, and required software.
3. A request is created with three requested items: laptop, email account, and finance access.
4. The manager's approval is requested and approved.
5. The laptop item creates two tasks: prepare the hardware and ship it.
6. The email item is fulfilled automatically by a flow.
7. The finance access item waits for the application owner's approval.
8. The user can see each item's status in the portal.
9. The request closes when all items are delivered.

The manager does not need to send three emails or chase three teams. The process does that work.

---

### Try it yourself

Choose a common request at your workplace or school, such as a parking pass, a software license, or a library card.

Write down:

1. The name of the request
2. Three questions the user should answer
3. Who should approve it
4. Two fulfillment tasks
5. One service commitment, such as "delivered within three business days"

This is the beginning of a catalog item design.

---

### Knowledge check

<details>
<summary>1. What is the main difference between an incident and a service request?</summary>

An **incident** is an unplanned disruption to something that should work. A **service request** is a planned need for something the organization already offers. Incidents focus on restoration; requests focus on fulfillment.

</details>

<details>
<summary>2. What is a service catalog?</summary>

A service catalog is the organized list of items and services users are allowed to request. It defines what can be requested, what information is needed, who approves it, and how it is delivered.

</details>

<details>
<summary>3. What do REQ, RITM, and SCTASK represent?</summary>

**REQ** is the overall request. **RITM** is one requested item within the request. **SCTASK** is a fulfillment task needed to complete that item. A single request can contain multiple items, and each item can contain multiple tasks.

</details>

<details>
<summary>4. Why are approvals useful in a request process?</summary>

Approvals make sure the right person agrees to the request before work or cost is committed. They also create an audit trail and help enforce policies, such as manager approval for equipment or owner approval for access.

</details>

<details>
<summary>5. What is the purpose of a service portal?</summary>

The service portal gives users a simple place to browse the catalog, submit requests, check status, and find knowledge articles. It hides the complexity of the fulfillment process behind an easy user experience.

</details>

---

### Key takeaways

- Service requests are planned needs, not broken services.
- A service catalog defines what can be requested and how it will be delivered.
- Requests use a three-level structure: REQ, RITM, and SCTASK.
- Approvals protect the organization and create accountability.
- SLAs set expectations, but only when the fulfillment team can actually meet them.
- A good portal makes the right request easy to find and easy to track.

---

### What's next

In the next lesson, you will learn about the Configuration Management Database, or CMDB. It is the map of the servers, applications, and services that requests, incidents, and changes all depend on.

---

### Additional resources

- [ServiceNow documentation: Service Catalog](https://docs.servicenow.com/)
- [ServiceNow documentation: Request Management](https://docs.servicenow.com/)
- [ITIL 4: Service Request Management practice](https://www.axelos.com/certifications/itil-service-management)
