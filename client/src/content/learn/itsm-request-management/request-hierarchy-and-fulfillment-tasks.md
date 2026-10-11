# Request Hierarchy & Fulfillment Tasks

## 1. The Three-Tier Request Architecture

ServiceNow structures Service Request fulfillment using a proven **Three-Tier Relational Model**. This structure separates the commercial order envelope, the requested goods or services, and the operational technical tasks required to fulfill them.

```mermaid
graph TD
    subgraph Tier 1: Order Envelope
        REQ["REQ0010042 (sc_request)<br/>Requested by: Sarah Jenkins<br/>Total Cost: $2,450.00 | Overall Order Status"]
    end

    subgraph Tier 2: Line Items / Service Offerings
        RITM1["RITM0010081 (sc_req_item)<br/>Item: Developer MacBook Pro 16<br/>Assigned Flow: Hardware Lifecycle Flow"]
        RITM2["RITM0010082 (sc_req_item)<br/>Item: GitHub Enterprise Seat<br/>Assigned Flow: Automated Cloud Identity Flow"]
    end

    subgraph Tier 3: Operational Fulfillment Tasks
        TASK1["SCTASK0010101 (sc_task)<br/>Procurement: Purchase Asset"]
        TASK2["SCTASK0010102 (sc_task)<br/>Desktop Eng: Image & Enrol MDM"]
        TASK3["SCTASK0010103 (sc_task)<br/>Logistics: Dispatch to Desk / Home"]
        AUTO1["IntegrationHub Flow Action<br/>Direct API Call to GitHub Org SCIM API"]
    end

    REQ --> RITM1
    REQ --> RITM2
    RITM1 --> TASK1
    TASK1 --> TASK2
    TASK2 --> TASK3
    RITM2 --> AUTO1
```

---

## 2. Deep Dive: Tier Responsibilities & Schema Mapping

### Tier 1: Request (`sc_request`) — "The Shopping Cart"
* **Primary Key**: `sys_id` | **Number Prefix**: `REQ`
* **Role in Architecture**: Acts as the customer's macro-transaction or digital order summary. A single `sc_request` can contain one or dozens of items ordered simultaneously.
* **Key Fields**:
  * `requested_for`: The identity of the actual beneficiary of the services.
  * `opened_by`: The identity of the person submitting the order (can differ from `requested_for` when delegates or executive assistants order on behalf of others).
  * `price` / `total_price`: Currency field aggregating line item costs.
  * `approval`: State of macro-order approval (`not requested`, `requested`, `approved`, `rejected`).
  * `request_state`: Engine-level processing state (`in_process`, `closed_complete`, etc.).

### Tier 2: Requested Item (`sc_req_item`) — "The Product / Service"
* **Primary Key**: `sys_id` | **Number Prefix**: `RITM`
* **Role in Architecture**: The atomic unit of fulfillment and SLA management. Each item in the catalog triggers its own isolated execution engine (Flow Designer or Legacy Workflow).
* **Key Fields**:
  * `request`: Reference field pointing back to the parent `sc_request`.
  * `cat_item`: Reference to the catalog definition (`sc_cat_item`).
  * `stage`: Visual stage indicator exposed to the user on portals.
  * `state`: Technical task state (`Open`, `Work in Progress`, `Closed Complete`).
  * `price` & `recurring_price`: Cost specific to this catalog item and chosen options.
  * `estimated_delivery`: Calculated target delivery timestamp.

### Tier 3: Catalog Task (`sc_task`) — "The Work Order"
* **Primary Key**: `sys_id` | **Number Prefix**: `SCTASK`
* **Role in Architecture**: Granular, single-team assignments created to execute an action. Agents work in their standard task views, updating work notes and transitioning task states.
* **Key Fields**:
  * `request_item`: Reference field binding the task to the parent `sc_req_item`.
  * `assignment_group`: The team accountable for completing the step.
  * `assigned_to`: The individual technician executing the work.
  * `short_description` & `description`: Clear instructions detailing what must be done.
  * `state`: Open (1), Work in Progress (2), Closed Complete (3), Closed Incomplete (4), Closed Skipped (7).

---

## 3. Parent-Child State Synchronization & Cascade Engines

Maintaining synchronous integrity across the three tiers is vital. If a fulfiller completes an `SCTASK`, the parent `RITM` must evaluate if further work remains. If all `RITMs` complete, the parent `REQ` must automatically close to release financial records and stop fulfillment timers.

```mermaid
flowchart TD
    subgraph SCTASK Level
        T1["SCTASK Closes Complete (State = 3)"]
    end

    subgraph RITM Level
        T1 --> CheckTasks{"Are there open sibling SCTASKs for this RITM?"}
        CheckTasks -- "YES" --> KeepRITM["RITM remains in Work in Progress"]
        CheckTasks -- "NO (All Completed)" --> CheckFlow{"Flow waiting on task activity?"}
        CheckFlow --> AdvanceFlow["Flow proceeds to next step or closes RITM"]
        AdvanceFlow --> CloseRITM["Set RITM State = Closed Complete"]
    end

    subgraph REQ Level
        CloseRITM --> CheckSiblings{"Are there open sibling RITMs under parent REQ?"}
        CheckSiblings -- "YES" --> KeepREQ["REQ remains Work in Progress"]
        CheckSiblings -- "NO (All RITMs Closed)" --> CloseREQ["System updates REQ State = Closed Complete"]
    end
```

### Out-of-the-Box (OOTB) Synchronization Logic
ServiceNow provides standard Business Rules to maintain this hierarchy:
1. **Cascade Closure on REQ**: When all children (`sc_req_item`) associated with an `sc_request` transition to a closed state (`state IN 3, 4, 7`), the OOTB business rule on `sc_req_item` triggers an update to the parent `sc_request`, marking `request_state = 'closed_complete'`.
2. **Cancellation Propagation**: If an administrator or user cancels an `sc_req_item`, any active, uncompleted child `sc_task` records are updated to `state = 4` (*Closed Incomplete*) or `7` (*Closed Skipped*), preventing orphaned fulfillment tasks.

### Advanced Scripting Pattern: Cascade State Check in Flow or Script Include
```javascript
var RequestHierarchyUtil = Class.create();
RequestHierarchyUtil.prototype = {
    initialize: function() {},

    /**
     * Evaluates if all sibling items for a given REQ are closed.
     * @param {string} requestId - sys_id of sc_request
     * @return {boolean}
     */
    areAllItemsClosed: function(requestId) {
        if (!requestId) return false;

        var grRitm = new GlideRecord('sc_req_item');
        grRitm.addQuery('request', requestId);
        grRitm.addQuery('active', true); // Active true indicates unresolved
        grRitm.query();

        return !grRitm.hasNext(); // Returns true if no active RITMs exist
    },

    /**
     * Closes the parent REQ cleanly if all items are closed.
     */
    syncParentRequestState: function(requestId) {
        if (this.areAllItemsClosed(requestId)) {
            var grReq = new GlideRecord('sc_request');
            if (grReq.get(requestId)) {
                grReq.setValue('request_state', 'closed_complete');
                grReq.setValue('stage', 'closed_complete');
                grReq.update();
                gs.info('RequestHierarchyUtil: Closed parent REQ ' + grReq.getValue('number'));
            }
        }
    },

    type: 'RequestHierarchyUtil'
};
```

---

## 4. Task Routing Patterns in Flow Designer

Modern fulfillment architectures avoid spaghetti scripts in favor of clear Flow Designer routing patterns. Depending on the operational nature of the request, catalog items follow one of three primary task patterns:

```mermaid
flowchart TD
    subgraph Pattern 1: Sequential Routing
        S1["Task 1: Procurement"] --> S2["Task 2: Build & Image"] --> S3["Task 3: Handover"]
    end

    subgraph Pattern 2: Parallel Routing
        P0["Approval Passed"] --> P1["Task A: Security Badge Provisioning"]
        P0 --> P2["Task B: Parking Pass Assignment"]
        P0 --> P3["Task C: Desk Ergonomics Setup"]
        P1 & P2 & P3 --> P4["Join / Gate: Onboarding Ready"]
    end

    subgraph Pattern 3: Dynamic / Conditional Routing
        C0["Evaluate Request Variables"]
        C0 -->|"Hardware = Laptop"| C1["Task: Warehouse Hardware Pick"]
        C0 -->|"Hardware = Virtual Cloud PC"| C2["Automation: Spin up AWS WorkSpace"]
    end
```

### Pattern 1: Sequential Task Routing (Waterfall Fulfillment)
* **When to Use**: When step $N+1$ strictly depends on physical outputs from step $N$.
* **Example**: Server Build $\rightarrow$ Task 1: Hardware Racking (Datacenter Team) $\rightarrow$ Task 2: OS Installation (System Admin) $\rightarrow$ Task 3: IP Allocation & Firewall Openings (Network Ops).
* **Flow Designer Configuration**: Use standard sequential **Create Catalog Task** actions. Each task block waits for completion (`Wait for Completion = true`) before the execution thread moves to the next block.

### Pattern 2: Parallel Task Routing (Concurrent Fork & Join)
* **When to Use**: When disparate groups can complete independent operational tasks simultaneously, reducing overall cycle time and improving SLA performance.
* **Example**: New Hire Day 1 Preparations. Facilities prepares desk space, Telecom assigns phone extension, SecOps issues building badge.
* **Flow Designer Configuration**:
  1. Use the **Parallel** logic construct (or fire consecutive tasks with `Wait for Completion = false`).
  2. Implement a join condition using Flow Designer's built-in branch coordination or wait conditions before triggering the final delivery notification.

### Pattern 3: Dynamic / Conditional Routing (Branching Logic)
* **When to Use**: When task generation varies dynamically based on requester location, asset type, or answers to variable questions.
* **Example**:
  * If `Location == 'EMEA'`, assign to `Frankfurt IT Support`.
  * If `Location == 'APAC'`, assign to `Singapore IT Support`.
  * If `Device Type == 'BYOD'`, skip hardware tasks and generate only Mobile Device Management (MDM) enrollment tasks.

---

## 5. Variable Scoping & SCTASK Visibility

By default, variables collected during portal checkout reside on the `sc_req_item`. Fulfillers working on `sc_task` records need immediate visibility into those answers without clicking away into parent records.

```
Service Catalog Item Variables (Definition)
                │
                ▼
        sc_req_item (Instance Values)
                │
                ├───> Passed down selectively to SCTASK 1 (e.g., RAM, Shipping Address)
                └───> Passed down selectively to SCTASK 2 (e.g., Billing Code, Asset Tag)
```

### Flow Designer Variable Formatter Configuration
In Flow Designer's **Create Catalog Task** action:
1. Under **Catalog Variables**, click the `+` icon.
2. Select the parent catalog item.
3. Check only the relevant variables that the specific assigned team must see or modify.
4. **Benefit**: Keeps fulfillment clean. Procurement sees cost and vendor fields; desktop engineering sees OS version and user profile; logistics sees recipient address and shipping priority.

---

## 6. Corporate Scenario: Global Employee Onboarding Hierarchy

### Enterprise Setup
* Company: Global FinTech with 15,000 employees.
* Transaction: HR submits *New Employee Technology Onboarding* for a Senior Quantitative Analyst in London.

### Three-Tier Execution Trace

```mermaid
sequenceDiagram
    participant HR as HR Portal Submission
    participant REQ as REQ009210 (Shopping Cart)
    participant R1 as RITM001501 (Dev Laptop)
    participant R2 as RITM001502 (Bloomberg Terminal Access)
    participant T1 as SCTASK00311 (Warehouse Pick)
    participant T2 as SCTASK00312 (Config & Sec Baseline)
    participant T3 as SCTASK00313 (Bloomberg Procurement)

    HR->>REQ: Checkout Onboarding Bundle ($5,800)
    REQ->>R1: Spawn Item 1 (Hardware: High-Spec Laptop)
    REQ->>R2: Spawn Item 2 (Financial Software License)

    Note over R1,T2: Sequential Hardware Tasks
    R1->>T1: Create SCTASK00311 (Assigned: London Logistics)
    T1-->>R1: Closed Complete (Asset Picked from Stock)
    R1->>T2: Create SCTASK00312 (Assigned: Desktop SecOps)
    T2-->>R1: Closed Complete (Gold Image Loaded)
    Note over R1: RITM001501 State = Closed Complete

    Note over R2,T3: License Tasks & Commercial Verification
    R2->>T3: Create SCTASK00313 (Assigned: FinTech Licensing)
    T3-->>R2: Closed Complete (License Key Provisioned)
    Note over R2: RITM001502 State = Closed Complete

    Note over REQ: Both RITMs Complete -> REQ009210 Closes Complete
```

---

## 7. Best Practices & Governance Rules

1. **Never Let Fulfillers Work Directly on `sc_request`**: The `sc_request` record is an order envelope. Fulfillers must work on `sc_task` (or `sc_req_item` if zero tasks are needed). Routing work to queues at the `sc_request` level breaks reporting and assignment SLAs.
2. **Enforce `Close Notes` on `sc_task`**: Ensure field rules mandate work notes and closure reason codes so historical audits can trace exactly how an asset was provisioned or why a step was aborted.
3. **Avoid Orphaned SCTASKs**: Always ensure flow execution branches terminate or cancel running sibling tasks if a user aborts an order mid-fulfillment.
4. **Use Catalog UI Policies on Task Level**: UI Policies can be set to run on `Catalog Task` forms (`Applies on Catalog Tasks = true`), dynamically displaying or hiding variables depending on fulfillment stage.

---

## 8. CIS & Technical Architect Interview Questions

### Q1: What happens to child `sc_task` records if the parent `sc_req_item` is deleted or cancelled?
* **Answer**: If an `sc_req_item` is cancelled via workflow or Flow Designer, good design dictates updating remaining open child `sc_task` records to `Closed Incomplete` or `Closed Skipped`. If deleted at the database level, reference cascade rules (`cascade_rule`) determine behavior, but deleting transactional task data directly in production violates ITIL auditability and SOX compliance standards.

### Q2: Can an `sc_task` exist without an `sc_req_item`?
* **Answer**: Technically, the `sc_task.request_item` field is a reference field that can be left null if created via script without validation, but architecturally and operationally in ServiceNow ITSM, an `sc_task` is designed strictly as a child of `sc_req_item`. Creating orphaned tasks breaks stage tracking, variable resolution, and standard fulfillment reports.

### Q3: How do you pass data modified by a fulfiller in an `sc_task` back up to the parent `sc_req_item`?
* **Answer**: Because catalog variables point to the shared `sc_item_option` records associated with the RITM, modifying variable values on an `sc_task` form updates the shared variable instance visible on the parent `sc_req_item`. Alternatively, in Flow Designer, outputs from the `Create Catalog Task` action can be read into subsequent actions to update `sc_req_item` fields directly.
