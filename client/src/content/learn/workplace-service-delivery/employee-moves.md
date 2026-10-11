# Employee Moves: Individual and Mass Relocations

Moving employees across an organization is rarely one-size-fits-all. A single software engineer requesting an ergonomic sit-stand desk on Floor 2 requires a completely different operational approach than moving an entire 300-person Customer Support division across campuses.

ServiceNow Workplace Move Management neatly divides employee relocations into two distinct operational paradigms:
1. **Individual Moves**: Fast, agile, single-person relocations typically initiated via self-service.
2. **Mass Moves (Group Relocations)**: Project-driven, phased relocations coordinated across weeks or months using parent move projects.

Let's explore how both approaches function, their underlying data structures, and how to execute them successfully.

---

## 1. Individual Moves

An **Individual Move** addresses the relocation of a single user from their current assigned space (or no space, in the case of a new hire) to a new target space.

### Common Triggers for Individual Moves
- **Internal transfers**: An employee changes teams and needs to sit with their new department.
- **Health & Ergonomic accommodations**: An employee requires an adjustable sit-stand desk, proximity to natural light, or wheelchair-accessible pathways.
- **Desk swap**: Two colleagues mutually agree to exchange desks.
- **Onboarding / Return to Office**: Assigning a permanent or primary desk to a new or returning team member.

### Individual Move Architecture

```mermaid
flowchart LR
    A[Employee / Manager] -->|Submits Request| B[Employee Center / Mobile]
    B -->|Generates| C[Move Case sn_wsd_move_request]
    C -->|Auto / Manual Check| D{Approvals & Conflict Check}
    D -->|Approved| E[Move Tasks Generated]
    E -->|Facilities & IT Complete| F[Space Assigned & Occupancy Updated]
```

When an individual move executes:
1. The requester selects their desired building, floor, and preferred space attributes (or a specific desk from an indoor map).
2. The system creates a single record on the **Workplace Move Request** table (`sn_wsd_move_request`).
3. Automated rules verify that the target desk is not already booked, reserved, or restricted by neighborhood rules.
4. Move tasks (`sn_wsd_move_task`) are triggered for IT (disconnect/reconnect hardware) and Facilities (keycard access, nameplate update).
5. Upon task completion, the primary occupant field on the target space record (`sn_wsd_core_space`) updates automatically, and the previous space is marked vacant.

---

## 2. Mass Moves (Group Relocations)

A **Mass Move** coordinates the relocation of multiple employees—often entire teams, departments, or entire facilities—under an overarching operational umbrella.

### Enterprise Drivers for Mass Moves
- **Company Reorganizations**: Merging business units or splitting product divisions.
- **Floor Renovations & Upgrades**: Vacating a wing for 6 months of construction.
- **Real Estate Consolidation**: Downsizing leased office space to optimize operating expenses.
- **Transitioning to Activity-Based Working**: Moving from 1:1 dedicated seating to team-based hybrid neighborhoods.

### The Move Project Container (`sn_wsd_move_project`)

Instead of managing 200 disconnected individual tickets, ServiceNow groups mass relocations under a **Workplace Move Project**.

```
                           [ Move Project: 2026 Campus Restack ]
                                              │
                   ┌──────────────────────────┴──────────────────────────┐
                   ▼                                                     ▼
           [ Wave 1: IT & DevOps ]                               [ Wave 2: Marketing & Sales ]
            Scheduled: Oct 12-13                                  Scheduled: Oct 19-20
        ┌──────────┴──────────┐                               ┌──────────┴──────────┐
        ▼                     ▼                               ▼                     ▼
   Move Case #101        Move Case #102                  Move Case #103        Move Case #104
   (Alice -> D-201)      (Bob -> D-202)                  (Carol -> D-310)      (Dan -> D-311)
```

Each **Move Project** defines:
- **Project Scope**: Source building/floors and target building/floors.
- **Project Schedule & Target Completion Date**: When the overall initiative starts and concludes.
- **Phased Waves (Batches)**: Breaking down hundreds of people into manageable weekend or evening groups.
- **Budget & Cost Center**: Allocating relocation expenses to specific business units.

---

## Individual vs. Mass Moves Comparison

| Feature | Individual Moves | Mass Moves |
| :--- | :--- | :--- |
| **Typical Initiator** | Employee or Direct Manager | Workplace Planner or Facilities Director |
| **Primary Record** | `sn_wsd_move_request` | `sn_wsd_move_project` containing child `sn_wsd_move_request` records |
| **Approval Flow** | Line Manager & Space Planner | Executive Sponsor, Dept Heads, and Real Estate Leadership |
| **Execution Window** | Single business day or off-hours | Multi-week, phased rollout across defined "Waves" |
| **Space Verification** | Point-in-time single space check | Global neighborhood capacity and stack-planning validation |
| **Tooling Used** | Employee Center / Workplace Portal | Workplace Central / Move Planning Canvas / Scenario Planning |

---

## Using the Visual Move Planning Canvas

ServiceNow equips Move Planners with an interactive graphical workspace that drastically speeds up mass moves:

1. **Side-by-Side Floor Plans**: Planners view the source floor plan on the left and the destination floor plan on the right.
2. **Bulk Roster Selection**: Planners can filter employees by department, cost center, or reporting hierarchy and select dozens of employees at once.
3. **Drag-and-Drop Allocation**: Drop selected rosters onto destination zones or individual workstations.
4. **Instant Visual Feedback**:
   - 🟢 **Green**: Seat successfully assigned with zero conflicts.
   - 🟡 **Yellow**: Seat assigned, but requires special asset relocation (e.g., dual monitors, sit-stand converter).
   - 🔴 **Red**: Seating conflict! Desk is already assigned, out of service, or violates neighborhood allocation quotas.

---

## Automating Move Task Creation with Scripting

When a Move Project wave transitions to the `Scheduled` state, subtasks can be audited or orchestrated via script. Here is an example of querying all pending move cases within a specific Move Project to ensure child tasks are spawned:

```javascript
// Server-side script: Validate and log tasks for a Move Project wave
(function verifyMoveProjectTasks(projectId) {
    var moveCaseGr = new GlideRecord('sn_wsd_move_request');
    moveCaseGr.addQuery('move_project', projectId);
    moveCaseGr.addQuery('state', '1'); // State 1: Awaiting Move / Approved
    moveCaseGr.query();

    var caseCount = 0;
    var missingTasksCount = 0;

    while (moveCaseGr.next()) {
        caseCount++;
        
        // Check if child fulfillment tasks exist
        var taskGr = new GlideRecord('sn_wsd_move_task');
        taskGr.addQuery('parent', moveCaseGr.getUniqueValue());
        taskGr.query();

        if (!taskGr.hasNext()) {
            missingTasksCount++;
            gs.warn('Move case ' + moveCaseGr.getValue('number') + ' for employee ' + 
                    moveCaseGr.getDisplayValue('user') + ' has no fulfillment tasks created.');
        }
    }

    gs.info('Move Project ' + projectId + ' audit: ' + caseCount + ' cases inspected, ' + 
            missingTasksCount + ' missing fulfillment tasks.');
})(current.sys_id);
```

---

## Real-World Case Study: 300-Engineer Campus Migration

**Company**: CloudScale Infrastructure Inc.  
**Challenge**: Consolidating 300 platform engineers across two satellite offices into a newly constructed flagship headquarters in Seattle over a single month.

### The Strategy:
- **Wave 1 (Weekend 1)**: Core Network & Database Engineers (50 people) moved to the 5th floor to ensure infrastructure operations remained 100% online.
- **Wave 2 (Weekend 2)**: Frontend & Mobile Engineering teams (125 people).
- **Wave 3 (Weekend 3)**: Product Management, Quality Assurance, and Security teams (125 people).

### Execution Details:
- The Move Planner imported the engineering roster into a single **Move Project**.
- Drag-and-drop mapping automatically paired existing hardware asset tags (monitors, docking stations) with target desk serial numbers.
- Automated Flow Designer actions generated 600 specific move tasks divided between the third-party moving crew (physical crates) and internal IT desktop support (hardware reconnection and power testing).
- **Outcome**: Zero lost hardware, zero double-booked desks, and 100% of employees logged in on Monday morning without submitting a single support ticket.

---

## Best Practices for Move Operations

> [!TIP]
> **Use Staging Spaces**: For large mass moves, always configure 5-10% of unassigned flex desks as "staging spaces" on target floors. If an unexpected hardware issue arises on move day, the affected employee can sit in a designated staging desk without delaying their workday.

> [!IMPORTANT]
> **Freeze Space Changes During Waves**: When planning a mass move project, enforce a space freeze on target floors in Workplace Space Management. This prevents everyday users from making ad-hoc desk reservations that could interfere with planned moves.

---

## Summary

Whether managing a single employee's desk change or orchestrating a 500-person multi-wave corporate relocation, ServiceNow Workplace Move Management provides the structure, automation, and visibility needed to eliminate chaos. 

In the next lesson, we will examine **Move Requests & Approvals** to see how self-service intake and automated governance protect enterprise space standards.
