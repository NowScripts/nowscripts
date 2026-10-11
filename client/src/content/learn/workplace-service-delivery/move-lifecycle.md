# The Workplace Move Lifecycle

Executing an office relocation is like orchestrating a symphony. If the moving crew delivers packing crates after IT has already disconnected all the monitors, or if an employee arrives at their new desk before security has granted them turnstile access to the floor, the move breaks down.

To ensure consistency, accountability, and predictable execution, ServiceNow Workplace Move Management enforces a standardized **Move Lifecycle**. Every move—whether a simple desk transfer or a multi-floor departmental migration—flows through discrete, auditable stages.

Let's trace the journey of a move from the initial idea to day-two post-move support.

---

## The End-to-End Move Lifecycle

The move process spans six clear operational phases:

```mermaid
stateDiagram-v2
    [*] --> Draft : Initiated by User / Planner
    Draft --> AwaitingApproval : Submitted for Review
    AwaitingApproval --> Approved : Governance Passed
    AwaitingApproval --> Rejected : Policy / Capacity Denial
    Rejected --> [*]
    
    Approved --> Scheduled : Space Locked & Window Set
    Scheduled --> InProgress : Move Window Begins
    
    state InProgress {
        [*] --> LogisticsTasks : Crate Delivery & Pack
        LogisticsTasks --> FacilitiesPrep : Space Prep & Cleaning
        FacilitiesPrep --> ITTasks : Hardware Disconnect / Reconnect
        ITTasks --> SecurityTasks : Keycard & Badge Update
        SecurityTasks --> [*]
    }
    
    InProgress --> Completed : Physical Move Verified
    Completed --> Closed : Occupancy Updated & Day-2 Feedback
    Closed --> [*]
    
    Scheduled --> Cancelled : Move Aborted
    InProgress --> Cancelled : Emergency Rollback
    Cancelled --> [*]
```

---

## Detailed Phase Breakdown

### Phase 1: Draft & Planning
- **What Happens**: The requester drafts a move request, or a Move Planner defines a batch of moves inside a Move Project.
- **Key Actions**:
  - Identifying the moving employees.
  - Selecting target spaces on interactive floor maps.
  - Specifying desired target dates and special equipment needs.
  - System runs preliminary conflict detection to confirm desk availability.

### Phase 2: Submission & Approval
- **What Happens**: The move case enters formal governance.
- **Key Actions**:
  - Manager approval is requested via Employee Center or Now Mobile.
  - Department head reviews budget or cross-charging if applicable.
  - Workplace Space Planner verifies adherence to neighborhood guidelines and fire-safety thresholds.

### Phase 3: Scheduled & Space Freeze
- **What Happens**: All approvals are secured, and the target move window is locked on the master facilities calendar.
- **Key Actions**:
  - The target space is placed on **Move Reservation Hold**, preventing ad-hoc bookings.
  - Automated calendar invites are sent to the employee and fulfillment teams.
  - Preparation notifications (packing tips, crate labeling instructions) are dispatched to the employee.

### Phase 4: Work in Progress (Task Orchestration)
- **What Happens**: The physical move execution takes place, typically during off-hours or over the weekend.
- **Key Actions**:
  - ServiceNow generates child **Move Tasks** (`sn_wsd_move_task`) assigned to specialized assignment groups.
  - Tasks execute in strict sequential dependency:
    1. *Logistics*: Deliver packing boxes and labels 48 hours prior.
    2. *Facilities*: Clean and prepare target desk surface.
    3. *Movers*: Transport personal belongings and specialized items.
    4. *IT Desktop Support*: Disconnect monitors, docks, and telephony at source; reconnect, cable-manage, and power-test at target.
    5. *Physical Security*: Push updated door access permissions to the building’s badge system.

### Phase 5: Verification & Completion
- **What Happens**: Technicians complete tasks, and the move case is marked `Completed`.
- **Key Actions**:
  - Quality assurance check by the Move Lead.
  - The employee arrives on move day, opens the Now Mobile app, and views their new desk location with turn-by-turn indoor wayfinding.
  - Employee confirms check-in via QR code scan at the new desk.

### Phase 6: Closed & Post-Move Support (Day-Two Experience)
- **What Happens**: Final administrative reconciliation and employee care.
- **Key Actions**:
  - The ServiceNow database automatically updates the `primary_user` field on the target `sn_wsd_core_space` record.
  - The former desk is marked `Vacant` and routed to janitorial staff for deep sanitization.
  - 24 hours later, the employee receives an automated pulse survey: *"Is your new workspace ready? Do your monitors and docking station work?"* If the employee flags an issue, an expedited workplace case is automatically opened.

---

## Anatomy of a Move Task (`sn_wsd_move_task`)

Child move tasks ensure that every department knows exactly what they need to execute and when:

| Field | Description | Example |
| :--- | :--- | :--- |
| `number` | Unique task ID | `MVT0012093` |
| `parent` | Reference to parent Move Case | `MVR0010482` |
| `short_description` | Actionable instruction | "IT Support: Move dual monitors and docking station" |
| `assignment_group` | Fulfiller team | "Workplace IT Field Services" |
| `assigned_to` | Individual technician | "Marcus Vance" |
| `sequence_order` | Execution order | `2` (Runs after Facilities cleaning task `1`) |
| `state` | Current progress | `Open`, `Work in Progress`, `Closed Complete` |

---

## Technical Automation: Syncing Space Occupancy upon Move Completion

When the parent move case transitions to `Completed`, a business rule or Flow Designer action updates the core space records automatically:

```javascript
// Business Rule: Update Space Occupancy on Move Case Completion
// Table: sn_wsd_move_request
// When: after, Update (Condition: State changes to Completed)
(function executeRule(current, previous /*null when async*/) {
    var employeeSysId = current.getValue('user');
    var oldSpaceSysId = current.getValue('current_space');
    var newSpaceSysId = current.getValue('target_space');

    // 1. Clear occupancy from the former space
    if (oldSpaceSysId) {
        var oldSpaceGr = new GlideRecord('sn_wsd_core_space');
        if (oldSpaceGr.get(oldSpaceSysId)) {
            oldSpaceGr.setValue('primary_user', '');
            oldSpaceGr.setValue('occupancy_status', 'vacant');
            oldSpaceGr.update();
            gs.info('Released former space: ' + oldSpaceGr.getValue('name'));
        }
    }

    // 2. Assign employee to the target space
    if (newSpaceSysId && employeeSysId) {
        var newSpaceGr = new GlideRecord('sn_wsd_core_space');
        if (newSpaceGr.get(newSpaceSysId)) {
            newSpaceGr.setValue('primary_user', employeeSysId);
            newSpaceGr.setValue('occupancy_status', 'occupied');
            newSpaceGr.update();
            gs.info('Assigned employee ' + current.getDisplayValue('user') + 
                    ' to target space: ' + newSpaceGr.getValue('name'));
        }
    }
})(current, previous);
```

---

## Managing Rollbacks & Cancellations

What happens if an unexpected event disrupts moving day (e.g., severe weather or a broken water pipe on the target floor)?

- **Before Execution (`Scheduled`)**: The Move Planner cancels the move with a single click. Target spaces are unreserved, automated task records are cancelled, and employees are notified immediately.
- **During Execution (`In Progress`)**: Planners can trigger an automated **Rollback Workflow**. IT and moving crews are instructed to return equipment to the origin desks, preserving business continuity.

---

## Summary

The Move Lifecycle replaces chaotic moving days with an automated, auditable, and repeatable process. By synchronizing approvals, logistics, IT setup, security permissions, and post-move follow-up, ServiceNow guarantees that employees experience zero friction when transitioning to their new workspace.

In the next lesson, we will examine **Real-World Move Scenarios** to walk through practical case studies of executive moves, emergency floor consolidations, and department reorganizations.
