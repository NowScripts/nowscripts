# Tasks & Approvals in Workplace Case Management

Not every workplace request is as straightforward as changing a lightbulb or refilling hand sanitizer. Consider what happens when a department head submits a request to: *"Onboard 15 new contract engineers into the East Wing research lab next Monday."*

Can a single technician fulfill that entire request alone? Absolutely not.
* The **Space Planner** must verify desk availability and allocate seats.
* The **IT Operations** team must deploy dual monitors and dock stations.
* The **Security & Badging** team must encode RFID access cards with lab clearance.
* The **Janitorial Team** must perform a deep sanitization of the area.
* And before any of this work begins, the **Department Cost Center Manager** must approve the equipment budget!

This is where **Workplace Tasks** and **Approvals** come into play. In this lesson, we will explore how complex cases are broken down into actionable sub-tasks, how task dependencies are sequenced, and how Flow Designer orchestrates approval gates.

---

## The Architecture of Workplace Tasks

When a Workplace Case (`sn_wsd_case_workplace_case`) requires work across multiple departments or phases, it spawns one or more child records on the **Workplace Task** table: `sn_wsd_case_workplace_task`.

```
                    [ Workplace Case: WPC0010850 ]
              "Relocate Design Team to Floor 4 West Wing"
                                  │
         ┌────────────────────────┼────────────────────────┐
         ▼                        ▼                        ▼
[ Workplace Task 1 ]     [ Workplace Task 2 ]     [ Workplace Task 3 ]
IT: Disconnect Monitors  Facilities: Move Desks   IT: Reconnect Hardware
Assigned: IT Desktop     Assigned: Movers Vendor  Assigned: IT Desktop
```

### Table Structure & Relationships

| Field Name | Type | Reference Table | Description |
| :--- | :--- | :--- | :--- |
| `parent` | Reference | `sn_wsd_case_workplace_case` | Links the child task to the overarching case record. |
| `number` | String | Auto-numbered (`WPT0010001`) | Unique identifier for the individual work item. |
| `assigned_group` | Reference | `sys_user_group` | The specific team responsible (e.g., *IT Hardware*, *Movers*). |
| `state` | Choice | Inherited from `task` | Open, Work in Progress, Closed Complete, Closed Incomplete. |
| `order` / `sequence`| Integer | None | Dictates the chronological sequence of execution. |

---

## Task Sequencing: Sequential vs. Parallel Execution

When orchestrating multiple tasks, order matters. In WSD, tasks are organized into two primary execution models:

```mermaid
flowchart TD
    subgraph Parallel Execution
        P1[Task A: Order Special Ergonomic Chair] 
        P2[Task B: Order Monitor Arm]
        P3[Task C: Verify Desk Height Clearance]
    end

    subgraph Sequential Execution
        S1[Task 1: Disconnect & Pack IT Equipment] --> S2[Task 2: Disassemble & Physically Move Furniture]
        S2 --> S3[Task 3: Re-assemble & Reconnect IT Gear]
        S3 --> S4[Task 4: Sanitize & Handover Desk to Employee]
    end
```

### 1. Parallel Tasks
Tasks that can occur simultaneously without blocking each other.
* *Example*: Preparing for a company all-hands meeting. Task A (Set up stage microphones) and Task B (Deliver boxed lunches to the lobby) can happen at the exact same time by two different vendors.

### 2. Sequential (Dependent) Tasks
Tasks where Step B *cannot* begin until Step A is marked **Closed Complete**.
* If the furniture movers attempt to transport a desk while the computer monitors are still wired into the wall outlet, equipment gets damaged. Flow Designer enforces this dependency: Task 2 remains in **Draft** or **Pending** state until Task 1 reaches **Closed Complete**.

---

## Approval Workflows in Workplace Management

Before facilities crews drill into concrete or purchase expensive sit-stand desks, enterprise governance requires formal sign-offs.

There are three common categories of workplace approvals:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Financial / Cost Center Approvals                        │
│    - Trigger: Request item cost > $250                      │
│    - Approver: Requester's Department Manager / Cost Center │
└──────────────────────────────┬──────────────────────────────┘
                               │ (Approved)
┌──────────────────────────────▼──────────────────────────────┐
│ 2. Security & Compliance Approvals                          │
│    - Trigger: After-hours access, server room, lab entry    │
│    - Approver: Physical Security Director / Area Owner      │
└──────────────────────────────┬──────────────────────────────┘
                               │ (Approved)
┌──────────────────────────────▼──────────────────────────────┐
│ 3. Facilities Engineering Sign-off                          │
│    - Trigger: Structural modifications, wall mounting       │
│    - Approver: Building Lead Engineer                       │
└─────────────────────────────────────────────────────────────┘
```

---

## Building an Approval and Task Flow in Flow Designer

ServiceNow's no-code **Flow Designer** is the recommended engine for orchestrating approvals and tasks in WSD.

Here is an architectural walkthrough of a standard Flow Designer workflow for an **Ergonomic Furniture Request**:

```mermaid
sequenceDiagram
    autonumber
    actor User as Employee
    participant Flow as Flow Designer (WSD Flow)
    actor Mgr as Cost Center Manager
    participant Task1 as Task: Procurement
    participant Task2 as Task: Facilities Installation

    User->>Flow: Submits "Ergonomic Desk Request" ($750 cost)
    Flow->>Flow: Evaluates Trigger: Cost > $500? (Yes)
    Flow->>Mgr: Sends "Ask for Approval" (Email & Teams Card)
    
    alt Manager Rejects
        Mgr->>Flow: Rejects with comment: "Budget frozen"
        Flow->>User: Sends rejection notification
        Flow->>Flow: Sets Case State = Cancelled
    else Manager Approves
        Mgr->>Flow: Approves Request
        Flow->>Flow: Sets Case State = Work in Progress
        Flow->>Task1: Creates Task: "Order motorized sit-stand base"
        Task1-->>Flow: Procurement marks Task1 "Closed Complete"
        Flow->>Task2: Creates Task: "Assemble & install desk on Floor 3"
        Task2-->>Flow: Facilities marks Task2 "Closed Complete"
        Flow->>Flow: Sets Parent Case State = Resolved
        Flow->>User: Sends Resolution Notice & CSAT Survey
    end
```

### Flow Designer Action Summary
1. **Trigger**: Record Created on `sn_wsd_case_workplace_case` where `category == 'ergonomics'` AND `urgency == 2`.
2. **Action 1: Ask For Approval**:
   * Approver: `Trigger -> Workplace Case -> opened_for -> manager`.
   * Due Date: 3 Business Days.
3. **If Approved**:
   * **Action 2: Create Record** in `sn_wsd_case_workplace_task` assigned to *Workplace Procurement*.
   * **Action 3: Wait For Condition**: Wait until Task 1 `state == Closed Complete`.
   * **Action 4: Create Record** in `sn_wsd_case_workplace_task` assigned to *On-Site Facilities Handymen*.
   * **Action 5: Wait For Condition**: Wait until Task 2 `state == Closed Complete`.
   * **Action 6: Update Record**: Set Parent Case `state = 6 (Resolved)`.
4. **If Rejected**:
   * **Action 7: Update Record**: Set Parent Case `state = 8 (Cancelled)`.
   * **Action 8: Send Notification**: Inform employee of the manager's rejection reason.

---

## Scripting Dynamic Task Generation

In advanced scenarios, the exact tasks needed depend on dynamically selected checkboxes in the catalog item (e.g., the employee requested: [X] Dual Monitors, [X] Standing Desk, [X] Whiteboard).

Here is an example of generating dynamic tasks in a server-side Script Include or Flow Action:

```javascript
/**
 * Dynamic Task Generator for Workplace Cases
 * @param {string} caseSysId - Sys ID of the parent workplace case
 * @param {Array<string>} requestedItems - List of services requested
 */
function generateDynamicTasks(caseSysId, requestedItems) {
    if (!caseSysId || !requestedItems || requestedItems.length === 0) return;
    
    var taskDefinitions = {
        'dual_monitors': {
            short_desc: 'Deploy and cable dual 27-inch monitors',
            group_name: 'IT Desktop Support',
            order: 20
        },
        'standing_desk': {
            short_desc: 'Assemble and calibrate electric standing desk',
            group_name: 'Facilities Ergonomics Team',
            order: 10
        },
        'whiteboard': {
            short_desc: 'Mount 4x6 magnetic whiteboard on partition',
            group_name: 'Building Carpentry Crew',
            order: 15
        }
    };
    
    for (var i = 0; i < requestedItems.length; i++) {
        var itemKey = requestedItems[i];
        if (taskDefinitions[itemKey]) {
            var def = taskDefinitions[itemKey];
            
            var grTask = new GlideRecord('sn_wsd_case_workplace_task');
            grTask.initialize();
            grTask.setValue('parent', caseSysId);
            grTask.setValue('short_description', def.short_desc);
            grTask.setValue('order', def.order);
            
            // Lookup assignment group sys_id
            var grGroup = new GlideRecord('sys_user_group');
            if (grGroup.get('name', def.group_name)) {
                grTask.setValue('assigned_group', grGroup.getUniqueValue());
            }
            
            grTask.setValue('state', '1'); // Open
            grTask.insert();
        }
    }
}
```

---

## Best Practices for Tasks and Approvals

> [!IMPORTANT]
> **Avoid Approval Fatigue**: Never mandate manager approvals for simple, low-cost consumables (e.g., replacement dry-erase markers or extra trash cans). Approvals should be reserved for items with financial thresholds (>$250), physical space alterations, or security impacts.

1. **Auto-Approve Low-Risk Requests**: Use Decision Tables in Flow Designer. If cost is below $100 and stock is available, bypass approval and generate the fulfillment task directly.
2. **Set Approval Expirations / Escalations**: If a manager ignores an approval for 5 business days, trigger an escalation reminder or auto-delegate to the department director.
3. **Roll Up Task Progress**: Ensure technicians updating child tasks keep the parent case in sync. If one task encounters a block, the parent case status should reflect *Work in Progress (Blocked by Part Delivery)* so the employee stays informed.

---

## Next Steps

When an employee logs a high-priority heating failure or an executive boardroom repair, how do you hold facilities teams and external contractors accountable to completion deadlines? In the next lesson, we will explore **Service Level Agreements (SLAs)**.
