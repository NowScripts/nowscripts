# Flow Designer Mental Model & Architecture

## Overview & Conceptual Foundations

Flow Designer is ServiceNow’s modern, low-code/no-code workflow automation framework. It enables system administrators and process owners to automate multi-step business logic across tasks, approvals, integrations, and notifications without writing complex JavaScript or managing legacy Workflow Editor workflows.

To design robust automations in an enterprise ServiceNow ITSM ecosystem, an architect or developer must master the core **Flow Designer Mental Model**:

$$\text{Trigger} \longrightarrow \text{Condition Evaluator} \longrightarrow \text{Actions / Approvals} \longrightarrow \text{Subflows} \longrightarrow \text{Terminal Outcome}$$

```mermaid
flowchart LR
    A[Trigger Event] --> B{Condition Satisfied?}
    B -- No --> C[Ignore / Stop]
    B -- Yes --> D[Execute Step 1: Action/Subflow]
    D --> E[Execute Step 2: Approvals]
    E --> F[Execute Step 3: Record Updates]
    F --> G[Terminal Outcome / Completed]
    
    style A fill:#2563eb,stroke:#1d4ed8,color:#fff
    style B fill:#f59e0b,stroke:#d97706,color:#fff
    style D fill:#10b981,stroke:#059669,color:#fff
    style E fill:#8b5cf6,stroke:#7c3aed,color:#fff
    style F fill:#06b6d4,stroke:#0891b2,color:#fff
    style G fill:#10b981,stroke:#059669,color:#fff
```

### The Golden Rule: Automate Stable Processes First

Before opening Flow Designer, assess process maturity. Automating an ambiguous, frequently modified, or broken human process only accelerates chaos.

> [!IMPORTANT]
> **The Law of Automation Stability:**  
> 1. **Stabilize before Automating:** If a manual procedure lacks agreed-upon inputs, well-defined decision boundaries, or definitive SLAs, do not automate it.  
> 2. **Standardize Inputs:** Forms, Catalog Variables, and upstream triggers must have rigorous validation to guarantee predictable payloads for the flow engine.  
> 3. **Avoid Premature Optimization:** Start with the "happy path" flow, then add branching logic and error handlers only for documented edge cases.

---

## The Flow Designer Component Hierarchy

Flow Designer breaks automated operations into modular, reusable components:

| Component | Technical Artifact | Purpose & Role |
| :--- | :--- | :--- |
| **Flow** | `sys_hub_flow` | The top-level sequence of automated steps initiated by a trigger (Record, Scheduled, Inbound, or API). |
| **Trigger** | `sys_hub_trigger_instance` | The initiator that monitors database events (`sys_rw_action`), calendar intervals, or external hooks to spawn execution. |
| **Action** | `sys_hub_action_type_definition` | A discrete, reusable unit of work (e.g., *Create Task*, *Send Email*, *Lookup Records*, *Run PowerShell*). |
| **Step** | `sys_hub_step_instance` | An internal granular building block within an Action (e.g., Script Step, REST Step, Record Lookup Step). |
| **Subflow** | `sys_hub_flow` (Type = Subflow) | A modular sequence of actions with explicit inputs and outputs, callable from parent flows or script. |
| **Flow Logic** | Flow Logic construct | Controls execution sequencing: `If / Else`, `For Each`, `Do the following in Parallel`, `Wait for Condition`. |
| **Data Pill** | Expression syntax `{{...}}` | Dynamic reference to runtime values (variables, record fields, step results) passed across steps. |

```mermaid
classDiagram
    class SysHubFlow {
        +String name
        +String sys_id
        +String internal_name
        +Boolean active
        +trigger_type
        +execute()
    }
    class SysHubTrigger {
        +String table
        +String condition
        +String run_mode
    }
    class SysHubActionTypeDefinition {
        +List inputs
        +List steps
        +List outputs
    }
    class SysHubStepInstance {
        +Integer order
        +String step_definition
    }
    class FlowContext {
        +sys_id context_id
        +String status
        +DateTime started
        +DateTime ended
    }

    SysHubFlow "1" *-- "1" SysHubTrigger : defines
    SysHubFlow "1" *-- "many" SysHubActionTypeDefinition : executes
    SysHubActionTypeDefinition "1" *-- "many" SysHubStepInstance : encapsulates
    SysHubFlow "1" ..> "many" FlowContext : instantiates at runtime
```

---

## Triggers & Data Flow Pipeline

Flows initiate through four primary trigger categories:

```mermaid
graph TD
    T[Trigger Types]
    T --> T1[Record Triggers]
    T --> T2[Scheduled Triggers]
    T --> T3[Application / Inbound Triggers]
    T --> T4[REST / API Triggers]

    T1 --> R1[Created: Run once on insert]
    T1 --> R2[Updated: Run when criteria match]
    T1 --> R3[Created or Updated: Dual-mode]

    T2 --> S1[Daily / Weekly / Monthly intervals]
    T2 --> S2[Cron expression / SLA milestones]

    T3 --> A1[Inbound Email received]
    T3 --> A2[Service Catalog item ordered]

    T4 --> P1[Inbound REST Webhook execution]
```

### How Data Pills Pass State
When a trigger fires, Flow Designer instantiates a execution context in `sys_flow_context`. Runtime state is preserved in memory and written to audit tables. Data Pills allow downstream actions to read output from upstream nodes without temporary scratchpad tables:

```
Trigger (Created on Incident)
   └── [Data Pill: Trigger -> Incident Record -> sys_id]
   └── [Data Pill: Trigger -> Incident Record -> Assignment Group]
       │
       ▼
Action 1: Lookup Group Manager (sys_user_group)
   └── [Input: Group = Trigger -> Incident Record -> Assignment Group]
   └── [Output Pill: Action 1 -> Manager -> Email]
       │
       ▼
Action 2: Send Email Notification
   └── [To: Action 1 -> Manager -> Email]
   └── [Subject: "Incident Assigned to Your Team: " + Trigger -> Incident Record -> Number]
```

---

## Core Flow Logic Constructs

Flow Designer replaces nested JavaScript control statements with visual flow logic blocks:

### 1. `If`, `Else If`, and `Else`
Evaluates conditions against record state or previous action outputs. 
- **Short-circuiting:** Conditions evaluate sequentially until a branch matches.
- **Scope Isolation:** Variables declared inside a block can be referenced outside only if mapped to action or subflow outputs.

### 2. `For Each`
Iterates over a list or array of records (e.g., results from a *Lookup Records* action).
- Essential for processing collections (e.g., updating multiple child Incident Tasks or notifying multiple CI Owners).
- Safeguard against runaway iterations: always verify query limit caps (default limit: 1000 items).

### 3. `Do the following in Parallel`
Spawns non-blocking concurrent branches.
- Use case: Initiating parallel approval requests to both the Security Architect and Network Lead during a Normal Change Request.
- The parent flow blocks at the end of the parallel container until **all** branches have completed.

### 4. `Wait for Condition`
Suspends flow execution until an asynchronous database update satisfies specified criteria.
- Persists context in `sys_flow_context` with status `Waiting`.
- The platform's Business Rule engine (`sys_trigger` / event dispatcher) wakes the flow context when a matching update occurs on the observed record.

---

## Architectural Comparison: Flow Designer vs. Legacy Workflow

| Capability / Dimension | Legacy Workflow Engine (`wf_workflow`) | Flow Designer (`sys_hub_flow`) |
| :--- | :--- | :--- |
| **Engine Architecture** | Monolithic, script-heavy (`workflow.scratchpad`), tightly coupled to `sys_domain`. | Micro-action based, decoupled step definitions, REST/IntegrationHub native. |
| **Execution Model** | Synchronous or asynchronous via Workflow Worker thread queue. | Modern execution engine leveraging optimized GlideFlow engine and worker pools. |
| **Maintainability** | Requires pro-code JavaScript inside custom activities; difficult to unit test. | Low-code/No-code, componentized actions, testable with mock data and execution previews. |
| **Integration Support** | Orchestration activities (`Run Script`, `SOAP/REST Message`). | IntegrationHub spokes with OpenAPI support, connection credentials, and data streaming. |
| **Catalog Item Support** | Service Catalog workflow with direct Catalog Task activities. | Flow Designer Trigger: *Service Catalog*, dynamic catalog variable pills. |
| **Version Control & Publishing** | Checked out per-user; check-in conflicts common in update sets. | Standard scope application integration, robust draft/publish lifecycle, atomic rollback. |
| **Audit & Troubleshooting** | `wf_context`, `wf_history` (cumbersome log parsing). | Rich Execution History, step-by-step inputs/outputs inspection, runtime variable snapshot. |

---

## Step-by-Step Hands-On: Designing an ITSM Flow

### Goal
Automate P1/P2 Critical Incident handling: When an Incident is created or updated with Priority 1 or 2, automatically post an alert in work notes, generate an incident communication plan, look up the On-Call rotation group manager, and send an urgent notification.

### Step 1: Create and Configure Trigger
1. Navigate to **Process Automation > Flow Designer**.
2. Click **New > Flow**.
   - **Flow Name:** `ITSM - High Priority Incident Escalation`
   - **Application:** `Global` (or your scoped ITSM application)
   - **Run As:** `System User` (guarantees execution even if the caller has restricted ACLs).
3. In the **Trigger** section, select **Record > Created or Updated**.
   - **Table:** `Incident [incident]`
   - **Condition:** `[Priority] [is one of] [1 - Critical, 2 - High]` **AND** `[Active] [is] [true]`
   - **Run Trigger:** `For every update` (or `Only if not currently running`).

```mermaid
flowchart TD
    Start([Trigger: Incident Created/Updated P1 or P2]) --> LogStep[Action 1: Update Incident Work Notes]
    LogStep --> LookupMgr[Action 2: Lookup Assignment Group Manager]
    LookupMgr --> CheckMgr{Manager Found?}
    CheckMgr -- Yes --> SendDirect[Action 3: Send Urgent Email & SMS]
    CheckMgr -- No --> FallbackNotice[Action 4: Post Work Note 'No Manager Found']
    SendDirect --> End([Flow Complete])
    FallbackNotice --> End
```

### Step 2: Add Actions
1. **Action 1: Update Record**
   - Click **Add an Action, Flow Logic, or Subflow > Action**.
   - Select **ServiceNow Core > Update Record**.
   - **Record:** Drag Data Pill `{{Trigger -> Incident Record}}`.
   - **Fields:** 
     - `Work notes` = `[AUTO-ESCALATION] Flow Designer detected Priority {{Trigger -> Incident Record -> Priority}}. Triggering VIP emergency protocol.`
2. **Action 2: Lookup Record**
   - Select **ServiceNow Core > Lookup Record**.
   - **Table:** `User Group [sys_user_group]`
   - **Conditions:** `[Sys ID] [is] [{{Trigger -> Incident Record -> Assignment Group}}]`
3. **Action 3: Flow Logic - If / Else**
   - Add **Flow Logic > If**.
   - **Condition:** `{{Action 2 - Lookup Record -> Group Record -> Manager}} [is not empty]`
   - Inside the `If` block:
     - Add Action: **ServiceNow Core > Send Email**.
     - **To:** `{{Action 2 - Lookup Record -> Group Record -> Manager -> Email}}`
     - **Subject:** `CRITICAL ALERT: {{Trigger -> Incident Record -> Number}} - {{Trigger -> Incident Record -> Short Description}}`
     - **Body:** `Urgent escalation: Incident {{Trigger -> Incident Record -> Number}} was escalated to Priority {{Trigger -> Incident Record -> Priority}}. Please engage on-call resources immediately.`
   - In the `Else` block:
     - Add Action: **Update Record** to flag Incident Work Notes: `Warning: Assignment group manager undefined. Manual escalation required.`

### Step 3: Test and Activate
1. Click **Test** on the top action bar.
2. Select an existing P1 Incident record from the picker.
3. Click **Run Test**, then click **Flow has completed - view execution details**.
4. Inspect the input and output pills at each step to verify value propagation.
5. Click **Activate** to publish the flow to production runtime.

---

## Anti-Patterns and Common Pitfalls

```mermaid
graph TD
    subgraph AntiPatterns["Flow Designer Anti-Patterns"]
        AP1["Trigger Loop Cascades<br>(Flow updates record triggering itself)"]
        AP2["Infinite Wait-for-Condition<br>(Waiting on field that never updates)"]
        AP3["Missing Lookup Guardrails<br>(Lookup returns null -> crash downstream)"]
        AP4["Massive In-Line Scripts<br>(Recreating legacy scripts inside Flow)"]
    end
    
    subgraph Solutions["Architectural Remedies"]
        S1["Set Run Trigger to 'Once' or filter updated fields"]
        S2["Add timeout branches or Subflow escalation limits"]
        S3["Always validate 'is not empty' before using pills"]
        S4["Encapsulate logic in reusable Script Includes & Subflows"]
    end

    AP1 -.-> S1
    AP2 -.-> S2
    AP3 -.-> S3
    AP4 -.-> S4
```

1. **Self-Triggering Recursive Loops:**  
   If a flow triggers on `Incident Updated` and contains an *Update Record* action modifying the same Incident, it risks triggering an endless loop. Always scope update trigger conditions to specific field changes (e.g., `Priority changes to 1 - Critical` or `State changes`) rather than general record updates.
2. **Unvalidated Record Lookups:**  
   Assuming an upstream Lookup action will always return a record causes downstream actions referencing `{{Record -> sys_id}}` to fail with null pointer exceptions. Always check `Status is Success` or `Record is not empty` before proceeding.
3. **Overusing Large Inline Script Steps:**  
   Flow Designer is built for declarative clarity. Re-implementing 200 lines of JavaScript inside a custom action step defeats observability and maintainability. Delegate heavy data manipulation to a well-tested Script Include.

---

## Architectural Best Practice Checklist

- [x] **Run As Context:** Default to *System User* for background automations to bypass role/ACL barriers; use *Initiating User* when user permissions must be strictly enforced.
- [x] **Scoped Isolation:** Group related flows, actions, and subflows inside a dedicated Scoped Application to manage release lifecycles.
- [x] **Descriptive Step Labels:** Annotate actions with clear business descriptions (e.g., `Update Incident Worknotes with P1 Notice` instead of `Update Record 1`).
- [x] **Subflow Reusability:** Extract patterns that appear more than twice (e.g., On-Call pager notifications, Teams/Slack webhooks) into reusable Subflows.
- [x] **Error Handling:** Every flow must contain error handling logic to gracefully handle service timeouts or missing records.

---

## Enterprise Interview Scenarios

### Question 1: How does Flow Designer prevent infinite trigger loops when a Flow updates the record that triggered it?
**Answer:**  
Flow Designer includes built-in loop prevention mechanisms:
1. Under the **Trigger Conditions**, developers can select **Run Trigger: Only if not currently running** or **For unique changes**.
2. Developers can use specific field condition operators like `changes to` or `changes from` rather than `is`, preventing re-evaluation on identical updates.
3. The Flow engine tracks execution call stacks via `sys_flow_context`. If an execution loop is detected exceeding the platform safety threshold (configured via system properties `com.glide.hub.flow.max_iterations`), the transaction aborts with an error state.

### Question 2: In what scenarios must a developer choose a Subflow over a standard Flow?
**Answer:**  
Subflows should be chosen when:
1. **Reusability across triggers:** The automated logic needs to be invoked from multiple flows, Catalog Items, REST APIs, or script (via `sn_fd.FlowAPI`).
2. **Dynamic inputs/outputs:** The logic requires explicit parameterized inputs (e.g., `user_id`, `urgency_level`) and returns calculated outputs back to a parent caller.
3. **Iteration and batching:** Logic needs to be executed within a `For Each` loop across a list of child records.
4. **Encapsulated error boundaries:** A specific subsystem (such as an external API sync) requires its own dedicated error handler without aborting the parent flow.
