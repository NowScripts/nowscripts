# Building ITSM Flows and Subflows

## Overview

In enterprise IT Service Management, automated workflows eliminate human delays, enforce governance, and maintain data hygiene across the ITIL lifecycle. This lesson delivers end-to-end design patterns and technical implementations for core ITSM processes using ServiceNow Flow Designer:

1. **Dynamic Incident Routing & Triage**
2. **Service Catalog Request Fulfillment (`sc_req_item` & `sc_task`)**
3. **Change Management Approval & Notification Chains**
4. **Parameterized Subflows for Reusable Task Generation**
5. **Flow Error Handler Architecture & Recovery**

```mermaid
flowchart TD
    A[ITSM Inbound Event / Record] --> B{Process Type}
    B -->|Incident| C[Incident Routing Flow]
    B -->|Catalog Request| D[RITM Fulfillment Flow]
    B -->|Change Request| E[Change Approval & CAB Flow]
    
    C --> S1[Subflow: Generate Standard Tasks]
    D --> S1
    E --> S1
    
    C -.-> ERR[Flow Error Handler]
    D -.-> ERR
    E -.-> ERR
    
    ERR --> LOG[Log Diagnostics & Notify Admin]
    
    style A fill:#2563eb,stroke:#1d4ed8,color:#fff
    style B fill:#f59e0b,stroke:#d97706,color:#fff
    style C fill:#10b981,stroke:#059669,color:#fff
    style D fill:#8b5cf6,stroke:#7c3aed,color:#fff
    style E fill:#06b6d4,stroke:#0891b2,color:#fff
    style S1 fill:#ec4899,stroke:#db2777,color:#fff
    style ERR fill:#ef4444,stroke:#dc2626,color:#fff
```

---

## 1. Dynamic Incident Routing & Triage

### Architectural Objectives
- Eliminate the bottleneck of manual Service Desk triage.
- Route tickets based on Configuration Item (CI) support groups, category rules, and caller VIP status.
- Automatically link Related CI Owners and apply service level expectations.

### Trigger Specification
- **Trigger Type:** Record > Created
- **Table:** `Incident [incident]`
- **Condition:** `[Assignment Group] [is empty]` **AND** `[Active] [is] [true]`

### Implementation Steps

```mermaid
sequenceDiagram
    autonumber
    participant INC as Incident Record
    participant FD as Flow Designer
    participant CMDB as CMDB CI Record
    participant GRP as sys_user_group
    
    INC->>FD: Trigger: Incident Created without Assignment Group
    FD->>INC: Check Caller VIP Status & Category
    alt Configuration Item is populated
        FD->>CMDB: Lookup CI Support Group
        CMDB-->>FD: Return Support Group sys_id
        FD->>INC: Set Assignment Group = CI Support Group
    else CI is empty, evaluate Category
        FD->>GRP: Lookup Default Group for Category (Matrix)
        GRP-->>FD: Return Matrix Assignment Group
        FD->>INC: Set Assignment Group = Matrix Group
    end
    FD->>INC: Add Work Note detailing automated routing rationale
```

#### Detailed Action Configuration
1. **Action 1: Flow Logic - If CI Populated**
   - Condition: `{{Trigger -> Incident Record -> Configuration Item}} [is not empty]`
2. **Action 2: Lookup Record (CMDB)**
   - Table: `Configuration Item [cmdb_ci]`
   - Condition: `[Sys ID] [is] [{{Trigger -> Incident Record -> Configuration Item}}]`
3. **Action 3: If CI Support Group Defined**
   - Condition: `{{Action 2 -> CI Record -> Support Group}} [is not empty]`
   - **Update Record:**
     - Target: `{{Trigger -> Incident Record}}`
     - Fields:
       - `Assignment Group` = `{{Action 2 -> CI Record -> Support Group}}`
       - `Work notes` = `Auto-routed to CI Support Group: {{Action 2 -> CI Record -> Support Group -> Name}} based on CI {{Action 2 -> CI Record -> Name}}.`
4. **Action 4: Flow Logic - Else**
   - **Action 4.1: Lookup Assignment Rule / Matrix Table**
     - Table: `Routing Matrix [u_incident_routing_rule]`
     - Condition: `[Category] [is] [{{Trigger -> Incident Record -> Category}}]` **AND** `[Subcategory] [is] [{{Trigger -> Incident Record -> Subcategory}}]`
   - **Action 4.2: Update Record**
     - Target: `{{Trigger -> Incident Record}}`
     - Fields:
       - `Assignment Group` = `{{Action 4.1 -> Routing Record -> Assignment Group}}`
       - `Work notes` = `Auto-routed via Service Desk Category Matrix to {{Action 4.1 -> Routing Record -> Assignment Group -> Name}}.`

---

## 2. Request Fulfillment: Catalog Item (`sc_req_item` & `sc_task`)

### Understanding the Request Architecture
The Service Catalog hierarchy operates on three levels:
1. **Request (`sc_request`):** The financial shopping cart container.
2. **Requested Item (`sc_req_item`):** The individual ordered deliverable (e.g., "Developer Laptop", "Cloud VM Access").
3. **Catalog Task (`sc_task`):** Granular work units assigned to technical fulfillment teams.

```mermaid
flowchart TD
    REQ[Request: sc_request] --> RITM[Requested Item: sc_req_item]
    RITM --> APP{Manager Approval?}
    APP -- Approved --> T1[Catalog Task 1: Hardware Provisioning]
    APP -- Rejected --> REJ[Set RITM Closed Incomplete]
    T1 --> T2[Catalog Task 2: Asset Tagging & Shipping]
    T2 --> FIN[Close RITM Complete]
```

### Flow Configuration: Laptop Provisioning Flow

#### Trigger
- **Trigger Type:** Service Catalog
- *Note:* The Service Catalog trigger exposes catalog variables directly as Data Pills in the data selector panel.

#### Step-by-Step Flow Logic:
1. **Get Catalog Variables Action:**
   - **Submitted Record:** `{{Trigger -> Requested Item Record}}`
   - **Template Catalog Item:** `Corporate Laptop Request`
   - **Variables Exposed:** `ram_size`, `delivery_location`, `cost_center`, `asset_type`
2. **Ask For Approval Action:**
   - **Record:** `{{Trigger -> Requested Item Record}}`
   - **Rules:** `Approve when: Anyone approves from: {{Trigger -> Requested Item Record -> Request -> Requested For -> Manager}}`
   - **Reject when:** `Anyone rejects`
3. **Flow Logic: If Approved**
   - Condition: `{{Step 2 - Ask For Approval -> Approval State}} [is] [Approved]`
   - **Action: Update Record (`sc_req_item`)**
     - `Stage` = `Fulfillment`
     - `State` = `Work in Progress`
   - **Action: Create Catalog Task (`sc_task`)**
     - `Requested Item` = `{{Trigger -> Requested Item Record}}`
     - `Short Description` = `Configure and deploy laptop for {{Trigger -> Requested Item Record -> Request -> Requested For -> Name}}`
     - `Assignment Group` = `Hardware Deployment Team`
     - `Priority` = `3 - Moderate`
     - Catalog Variables Attached: `delivery_location`, `ram_size`
   - **Action: Wait for Condition**
     - Table: `Catalog Task [sc_task]`
     - Condition: `[Sys ID] [is] [{{Previous Step -> Catalog Task Record -> Sys ID}}]` **AND** `[State] [is one of] [Closed Complete, Closed Incomplete]`
   - **Action: Close RITM**
     - `Stage` = `Completed`
     - `State` = `Closed Complete`
4. **Flow Logic: Else (Rejected)**
   - **Update Record (`sc_req_item`)**:
     - `Stage` = `Request Cancelled`
     - `State` = `Closed Incomplete`
     - `Work notes` = `Fulfillment aborted: Rejected by manager {{Trigger -> Requested Item Record -> Request -> Requested For -> Manager -> Name}}.`

---

## 3. Change Management Approval & Notification Chains

Standard, Normal, and Emergency Changes require distinct automation paths. Normal Changes demand sequential manager, technical, and CAB approvals.

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Assess: Submit for Assessment
    Assess --> Authorize: Peer Technical Approval Granted
    Authorize --> Scheduled: CAB Approval Granted
    Scheduled --> Implement: Implementation Window Reached
    Implement --> Review: PIR Initiated
    Review --> Closed: Change Complete
```

### Flow Blueprint: Normal Change Approval Engine

#### Trigger
- **Trigger Type:** Record > Updated
- **Table:** `Change Request [change_request]`
- **Condition:** `[Type] [is] [Normal]` **AND** `[State] [changes to] [Assess]`

#### Action Steps:
1. **Create Change Tasks for Assessment:**
   - Generates peer review change task (`change_task` type = `Planning`).
2. **Ask For Approval (Peer Review):**
   - Approval Rule: Assignment Group Manager of the Change Request.
3. **Branching Condition:**
   - If Approved:
     - Update Change Request `State` = `Authorize`.
     - Trigger **Subflow: Request CAB Approval** (details below).
   - If Rejected:
     - Update Change Request `State` = `New`.
     - Post Work Note: `Assessment rejected by {{Approver}}. Reason logged in approval record.`

---

## 4. Subflows for Reusable Task Generation

Subflows encapsulate business logic into callable building blocks with typed inputs and outputs.

### Use Case: Reusable ITSM Task Generator
Instead of manually configuring task generation actions across 30 different catalog items or change models, build a single reusable Subflow: `ITSM - Generate Standard Task Chain`.

```mermaid
graph LR
    subgraph Subflow Inputs
        I1[Parent Record]
        I2[Task Definition List]
        I3[Default Group]
    end

    subgraph Subflow Engine
        P1[For Each Task Template]
        P2[Calculate Due Date]
        P3[Create Task Record]
        P4[Wait for Completion?]
    end

    subgraph Subflow Outputs
        O1[Task Count Created]
        O2[Execution Status]
    end

    I1 & I2 & I3 --> P1
    P1 --> P2 --> P3 --> P4
    P4 --> O1 & O2
```

### Subflow Specification

#### Inputs Definition:
| Input Name | Label | Type | Mandatory |
| :--- | :--- | :--- | :--- |
| `parent_record` | Parent Record | Reference (`task`) | Yes |
| `assignment_group`| Assignment Group | Reference (`sys_user_group`) | Yes |
| `task_descriptions`| Task Descriptions | Array.String | Yes |
| `enforce_sequence` | Enforce Sequential Completion | True/False | No (Default: False) |

#### Outputs Definition:
| Output Name | Label | Type |
| :--- | :--- | :--- |
| `tasks_created_count` | Number of Tasks Created | Integer |
| `completion_status` | Status | String (`Success` / `Failed`) |

#### Implementation Flow Inside Subflow:
1. **Flow Logic: For Each**
   - Items: `{{Subflow Inputs -> task_descriptions}}`
2. **Action: Create Record**
   - Table: `Task [task]` (or specific child table based on Parent table)
   - Fields:
     - `Parent` = `{{Subflow Inputs -> parent_record}}`
     - `Assignment Group` = `{{Subflow Inputs -> assignment_group}}`
     - `Short Description` = `{{For Each -> Item}}`
     - `State` = `Open`
3. **Flow Logic: If Enforce Sequential is True**
   - **Wait for Condition:** Current Task `State` is `Closed Complete`.
4. **Assign Subflow Outputs:**
   - `tasks_created_count` = Count of created tasks.
   - `completion_status` = `Success`.

---

## 5. Flow Error Handler Configuration

Unhandled runtime errors leave records stuck in transient states (e.g., RITM stuck in `Work in Progress` while the downstream external integration threw a 500 error). Flow Designer includes a dedicated **Error Handler** section.

```mermaid
flowchart TD
    subgraph Main Flow Area
        T[Trigger] --> A1[Step 1: Create Record]
        A1 --> A2[Step 2: External REST Spoke Call]
        A2 --> A3[Step 3: Update State to Complete]
    end

    subgraph Error Handler Container
        EH_T[Error Trapped: Step 2 Failed]
        EH_1[Log Error Details to Flow Log]
        EH_2[Update Incident / RITM Worknotes with Incident #]
        EH_3[Create High-Priority IT Admin Incident]
    end

    A2 -- Error Encountered / Timeout --> EH_T
    EH_T --> EH_1 --> EH_2 --> EH_3
    
    style EH_T fill:#ef4444,stroke:#dc2626,color:#fff
    style EH_1 fill:#f59e0b,stroke:#d97706,color:#fff
    style EH_2 fill:#f59e0b,stroke:#d97706,color:#fff
    style EH_3 fill:#b91c1c,stroke:#991b1b,color:#fff
```

### Enabling and Configuring Error Handler
1. In the Flow Designer canvas, toggle the switch at the bottom: **Error Handler: ON**.
2. When activated, Flow Designer automatically provides two special Data Pills inside the Error Handler scope:
   - `{{Flow Runtime Info -> Error -> Code}}`
   - `{{Flow Runtime Info -> Error -> Message}}`
   - `{{Flow Runtime Info -> Error -> Step Number}}`

### Standard Error Handling Pattern:
```text
Error Handler Steps:
├── 1. Action: Log (Level: Error)
│      Message: "Flow failed at step {{Step Number}} with error {{Message}}"
├── 2. Action: Update Record
│      Record: {{Trigger -> Requested Item Record}}
│      State: Closed Incomplete
│      Work Notes: "[AUTOMATION FAILURE] Fulfillment halted at step {{Step Number}}. IT Operations alerted."
└── 3. Action: Create Incident
       Caller: System Administrator
       Short Description: "Flow Failure in Laptop Fulfillment: {{Message}}"
       Priority: 2 - High
```

---

## Real-World Enterprise Scenario

### Use Case: Cross-Departmental Employee Offboarding
When an HR Offboarding request is submitted:
1. Revoke access across Okta and Active Directory.
2. If the user owns active Incidents or Changes, reassign them to their manager.
3. Generate hardware reclamation tasks.
4. If the asset return task is not closed within 5 business days, trigger automated reminder notifications and escalate to HR.

```mermaid
flowchart TD
    A[HR Offboarding Triggered] --> B[Disable User Account in sys_user]
    B --> C[Subflow: Reassign Open Assigned Tasks to Manager]
    C --> D[Create Asset Return Task]
    D --> E{Wait for Task Completion or 5 Days}
    E -- Completed in Time --> F[Mark Request Complete]
    E -- 5 Days Expired --> G[Send Escalation to HR & Line Manager]
    G --> H[Wait for Final Closure]
    H --> F
```

---

## Best Practices & Pitfalls

> [!TIP]
> **Use Subflows as Safety Boundaries:** If an external integration (e.g., Jira, Azure DevOps, SAP) is prone to transient network downtime, wrap the integration steps inside a dedicated Subflow with its own retry logic. This prevents the parent ITSM flow from terminating unexpectedly.

> [!WARNING]
> **Never Update Triggers Without Condition Filters:** An action that updates the triggering record inside a flow will trigger downstream Business Rules and potentially re-trigger other flows unless strictly scoped.

---

## Enterprise Interview Scenarios

### Question 1: How do you access catalog item variables within Flow Designer when building a Service Catalog flow?
**Answer:**  
In Flow Designer, there are two primary methods:
1. If using the **Service Catalog Trigger**, add the **Get Catalog Variables** core action. Select the submitted record (`Trigger -> Requested Item Record`) and select the Catalog Item definition. This exposes all selected variables as individual Data Pills in the Data panel.
2. In newer ServiceNow releases (Tokyo/Utah/Vancouver/Washington), catalog variables are also directly accessible in the Data panel under the Trigger record under `Variables` when the trigger is bound to a specific catalog item.

### Question 2: What is the behavior of the Error Handler block when an action within a flow fails?
**Answer:**  
When an action fails:
1. Normal sequential execution stops immediately at the failing step.
2. Control transfers immediately to the **Error Handler** block at the bottom of the flow.
3. The flow context captures error diagnostics into `{{Flow Runtime Info -> Error}}` pills.
4. After executing all actions within the Error Handler block, the flow context finishes with a final status of **Completed (Error Handler Executed)** rather than leaving the flow in an unmonitored dangling state.
