# Request Management Overview & Lifecycle

## 1. Executive Summary & Purpose

In modern digital enterprise operations, employees and external partners interact with IT, HR, Facilities, and Corporate Security daily to obtain the tools, permissions, and hardware they require to perform their jobs. **ITSM Request Management** (governed under ITIL 4 as *Service Request Management*) provides an intuitive, standardized, repeatable, and automated pipeline for handling these routine user demands.

Without structured Request Management, enterprise service desks suffer from severe operational friction:
* Users send unstructured emails or walk up to IT desks demanding laptops or elevated permissions.
* Fulfillment activities fall into black holes with zero visibility, SLA tracking, or accountability.
* Inappropriate expenditures and regulatory violations occur due to unrecorded, unapproved access provisions.

ServiceNow Request Management solves this by transforming ad-hoc inquiries into structured, catalog-driven transactional workflows with auditable approval trails, automated provisioning hooks, and transparent self-service status tracking.

---

## 2. Request vs. Incident: The Fundamental Distinction

A foundational principle of IT Service Management is the conceptual and operational boundary between **Incidents** and **Service Requests**. Blurring these two concepts leads to corrupted metrics, broken SLA calculations, and misallocated engineering resources.

| Operational Dimension | Incident Management (`incident`) | Service Request Management (`sc_request` / `sc_req_item`) |
| :--- | :--- | :--- |
| **ITIL Definition** | An unplanned interruption to a service or reduction in the quality of a service. | A request from a user or user's authorized representative that initiates a service action agreed as a normal part of service delivery. |
| **Core Mantra** | *"Something is broken, degraded, or impaired."* | *"I need something new, standard, or pre-approved."* |
| **Example Scenario** | *"My VPN client disconnects every 2 minutes and throws Error 720."* | *"I need VPN access provisioned for my new contractor profile."* |
| **Urgency & Impact** | Restores degraded business operations; prioritized by business impact and urgency. | Standard business fulfillment; governed by agreed Fulfillment Target / Delivery SLAs. |
| **Approval Overhead** | Rare (Emergency Change or Major Incident escalations only). | Frequent (Financial approval, Manager sign-off, Security clearance). |
| **Cost Implication** | Operational restoration overhead (unplanned OPEX). | Standard procurement, licensing, or provisioning cost (planned budget). |
| **Underlying Lifecycle** | Identification $\rightarrow$ Triage $\rightarrow$ Workaround $\rightarrow$ Resolve $\rightarrow$ Close. | Submit $\rightarrow$ Validate $\rightarrow$ Approve $\rightarrow$ Fulfill $\rightarrow$ Notify $\rightarrow$ Close. |

```mermaid
flowchart TD
    A["User Contact / Demand"] --> B{"Is an existing service or device degraded, broken, or unavailable?"}
    B -- "YES (Unplanned Interruption)" --> C["Incident Management (incident)"]
    C --> C1["Target: Rapid Restoration / MTTR"]
    B -- "NO (Planned, Standard Need)" --> D{"Is it a request for standard access, hardware, software, or info?"}
    D -- "YES" --> E["Service Request Management (sc_request / sc_req_item)"]
    E --> E1["Target: Governed Fulfillment SLA / Automation"]
    D -- "NO" --> F["Demand / Project Management or Change Control"]
```

> [!IMPORTANT]
> **The "Access" Rule of Thumb:**
> * *"My existing access stopped working today without explanation"* $\rightarrow$ **Incident**.
> * *"I joined a new team and require access to Oracle Financials"* $\rightarrow$ **Service Request**.

---

## 3. The End-to-End Request Fulfillment Lifecycle

A robust Request Management lifecycle guarantees that every transaction adheres to organizational governance while delivering rapid time-to-value to the requester.

```mermaid
sequenceDiagram
    autonumber
    actor Requester as End User (Requester)
    participant Portal as Service Portal / Employee Center
    participant Engine as Flow Designer / Workflow Engine
    actor Approver as Line Manager / Cost Center Owner
    actor Fulfiller as Fulfillment Team (IT/Desktop/SecOps)
    participant System as Integration Hub / Spoke

    Requester->>Portal: Selects Item from Service Catalog, fills variables & submits
    Portal->>Engine: Generates REQ and RITM records
    Engine->>Approver: Dispatches Approval Request (Email / Push / Teams)
    Approver-->>Engine: Approves Request
    alt Fully Automated Item
        Engine->>System: Triggers Spokes (AD, Okta, Azure, ERP API)
        System-->>Engine: Provisioning Confirmed (Success)
    else Manual Fulfillment Item
        Engine->>Fulfiller: Generates SCTASK(s) assigned to fulfillment group
        Fulfiller-->>Engine: Completes SCTASK (Hardware imaged/shipped)
    end
    Engine->>Requester: Sends automated delivery notification & survey
    Engine->>Portal: RITM State = Closed Complete, REQ Closed
```

### Stage 1: Submit (Catalog Intake)
* Requester navigates the Service Portal or Employee Center (`/esc`).
* Catalogs organize services into intuitive taxonomies (e.g., *Hardware > Laptops*, *Software > Developer Tools*).
* Dynamic variables capture mandatory data (specifications, justification, delivery address, billing codes).
* Client scripts and UI policies enforce data hygiene before submission.

### Stage 2: Validate & Gatekeep
* The platform evaluates eligibility via **User Criteria** (location, department, roles, company).
* Automated sanity checks ensure request prerequisites are met (e.g., preventing duplicate license requests).
* System bundles items into a cart or immediate single-item checkout.

### Stage 3: Authorize & Approve
* Financial, operational, and data-security gates are triggered based on variable inputs and organizational matrices.
* Low-risk, zero-cost requests (e.g., standard Git repository creation) qualify for **Pre-approved Fast-tracking**.
* High-cost or security-sensitive items mandate multi-tier hierarchical approvals.

### Stage 4: Fulfill (Automated vs. Manual)
* **Automated Fulfillment**: Flow Designer utilizes ServiceNow IntegrationHub Spokes (Microsoft Active Directory, Entra ID, Workday, AWS, Jamf, Intune) to execute zero-touch provisioning.
* **Manual Fulfillment**: The system creates granular Catalog Tasks (`sc_task`), sequencing work across disparate teams (Procurement $\rightarrow$ Receiving $\rightarrow$ Desktop Engineering $\rightarrow$ Logistics).

### Stage 5: Notify & Verify
* Requesters receive push notifications, SMS alerts, or automated emails at key milestone state transitions.
* Self-service portal provides real-time stage widgets reflecting fulfillment progress.

### Stage 6: Close & Post-Fulfillment Review
* Once all child tasks and provisioning steps conclude successfully, the Catalog Item (`sc_req_item`) closes.
* If all child items within a Request bundle are resolved, the parent Request (`sc_request`) automatically transitions to `Closed Complete`.
* Optional CSAT / Customer Satisfaction Surveys fire to measure fulfillment speed and satisfaction.

---

## 4. Key Request Management Tables & Database Architecture

ServiceNow implements Request Management across a relational schema extending the core task architecture.

```mermaid
erDiagram
    task ||--|{ sc_request : extends
    task ||--|{ sc_req_item : extends
    task ||--|{ sc_task : extends
    sc_request ||--|{ sc_req_item : contains
    sc_req_item ||--|{ sc_task : spawns
    sc_req_item ||--|{ sc_item_option_mtom : references
    sc_item_option_mtom ||--|| sc_item_option : maps
```

| Table Name | Display Label | Extends | Core Responsibilities |
| :--- | :--- | :--- | :--- |
| `sc_request` | Request | `task` | Top-level container (The "Shopping Cart" or "Order Header"). Manages overall billing, aggregate price, requester profile, and high-level delivery state. |
| `sc_req_item` | Requested Item (RITM) | `task` | The discrete product or service ordered (The "Line Item"). Houses business logic, SLA engines, variables, approvals, and workflow executions. |
| `sc_task` | Catalog Task (SCTASK) | `task` | The discrete fulfillment work package assigned to a specific group or fulfiller agent (e.g., "Rack server", "License assignment"). |
| `sc_cat_item` | Catalog Item | N/A | Definition table storing catalog metadata, base pricing, fulfillment flows, and portal presentation parameters. |
| `sc_item_option` | Variable Value | N/A | Key-value store holding the actual answers and parameters supplied by the requester during checkout. |
| `sc_item_option_mtom` | Variable Mapping | N/A | Relational junction binding specific variable instances to specific RITM records. |

---

## 5. Standard State Models & Lifecycle Alignment

Request Management records leverage structured integer-based state choices. Maintaining alignment across parent and child states is essential for enterprise reporting.

### Request (`sc_request`) State Flow
```
[Pending Approval (-5)] ──> [Approved (1)] ──> [Work in Progress (2)] ──> [Closed Complete (3)]
           │                                                                    │
           └───> [Closed Rejected (4)]                                          └───> [Closed Incomplete (4)]
                                                                                └───> [Closed Cancelled (7)]
```

### Requested Item (`sc_req_item`) State Flow
```
[Draft (10)] ──> [Open (1)] ──> [Work in Progress (2)] ──> [Closed Complete (3)]
                      │                                          │
                      └───> [Closed Incomplete (4)]             └───> [Closed Skipped (7)]
```

> [!NOTE]
> The `stage` field on `sc_req_item` provides a visual progress indicator for end users on the Service Portal (e.g., `Waiting for Approval`, `Fulfillment`, `Delivery`, `Completed`), keeping technical state field transitions (`state`) decoupled from user-friendly milestones.

---

## 6. Real-World Enterprise Scenario: Executive Off-Cycle Laptop Replacement

### Business Context
A Vice President of Sales drops their enterprise laptop while traveling overseas. They need an emergency replacement provisioned and shipped overnight to a hotel in Frankfurt, Germany.

### Flow Execution Breakdown
1. **Intake**: The VP's executive assistant logs into the Enterprise Service Center, selects the *"Emergency Laptop Replacement"* catalog item, selects the VIP requester, inputs Frankfurt hotel delivery details, and selects the standard executive hardware profile (MacBook Pro 16", 32GB RAM).
2. **Dynamic Validation**: The system detects the requester has the `vip` flag set to `true`.
3. **Approval Routing**:
   * Standard manager approval is skipped due to VP executive level override policy.
   * A security posture check fires: cost-center billing approval goes to Finance Director ($3,200 hardware charge).
4. **Fulfillment Orchestration (Parallel SCTASKs)**:
   * **SCTASK001201 (EU IT Logistics)**: Pick hardware from Frankfurt regional depot.
   * **SCTASK001202 (Enterprise SecOps)**: Pre-provision Zero-Trust Device Certificate & Intune Enrolment profile.
5. **Logistics & Handshake**: Logistics inputs DHL tracking numbers into variables. The carrier API webhook updates the RITM when delivery confirmation is received.
6. **Closure**: `SCTASK` closes $\rightarrow$ `RITM` closes Complete $\rightarrow$ VP receives SMS confirmation with self-service initial onboarding PIN $\rightarrow$ `REQ` closes.

---

## 7. Common Implementation Anti-Patterns & Best Practices

| Anti-Pattern | Operational Risk | Enterprise Best Practice |
| :--- | :--- | :--- |
| **Routing simple requests as Incidents** | Distorts MTTR, floods Tier-1 triage queues, inflates incident volume metrics. | Enforce strict self-service catalog intake; configure inbound email actions to convert access requests to catalog items. |
| **Placing approval logic on `sc_request` for multi-item carts** | If one item is rejected, the entire cart halts, delaying independent items. | Enforce item-level approvals on `sc_req_item`. Leverage `sc_request` level approvals only for macro-budget checks. |
| **Hardcoding sys_ids in fulfillment scripts** | Workflows break across sub-production to production migrations. | Use System Properties (`gs.getProperty()`), User Criteria, and Dynamic Group Routing rules. |
| **Manual fulfillment for routine access** | High operational labor cost, slow turn-around times (days instead of seconds). | Implement IntegrationHub spokes to Active Directory, Microsoft Entra ID, or Okta for zero-touch provisioning. |

---

## 8. Certified Implementation Specialist (CIS) Exam & Interview Questions

### Q1: An organization wants approvals to occur independently for each item ordered in a single checkout. Which record should the approval engine be attached to?
* **Answer**: Approvals should be attached to the **Requested Item (`sc_req_item`)**. While `sc_request` represents the overall cart order, individual items often have distinct cost centers, management chains, and security requirements. Attaching approvals to the `sc_req_item` ensures independent lifecycle progression.

### Q2: How does the platform prevent unauthorized users from seeing confidential Catalog Items in the Service Portal?
* **Answer**: Via **User Criteria** records applied to the Catalog Item's `Not Available For` or `Available For` related lists. User Criteria evaluate attributes such as Roles, Department, Company, Location, or custom script evaluations. `Not Available For` always takes precedence over `Available For`.

### Q3: Why does ServiceNow separate the `state` field from the `stage` field on `sc_req_item`?
* **Answer**: The `state` field is an integer task-level status (e.g., Open, Work in Progress, Closed Complete) used by fulfillers, reporting engines, and SLAs. The `stage` field drives the graphical progress bar rendered on the Service Portal to provide the end user a simplified, human-readable summary of where their request stands in the pipeline.
