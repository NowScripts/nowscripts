# What is Workplace Move Management?

Welcome to **Module 9: Workplace Move Management**! If you have ever been through an office move at work, you probably know the drill: chaotic emails, spreadsheet checklists that go out of date within minutes, lost monitors, and the dreaded Monday morning when employees show up only to discover someone else sitting at their new desk. 

In today's dynamic, hybrid workplace, relocating people, teams, and departments cannot rely on sticky notes and spreadsheets. ServiceNow **Workplace Move Management** (`sn_wsd_move`) turns move logistics into an orchestrated, automated, and conflict-free workflow.

Let's explore how Move Management works, why modern enterprises rely on it, and how it integrates across the ServiceNow Workplace Service Delivery (WSD) suite.

---

## Why Move Management Matters

Moving employees isn't just about hauling chairs across hallways; it is a multi-disciplinary effort that touches:
- **Facilities & Real Estate**: Reconfiguring floor plans, verifying capacity, adjusting HVAC, and issuing physical access keys.
- **IT & Telecommunications**: Patching network ports, moving docking stations and dual monitors, and updating desk phone routing.
- **Human Resources & Business Units**: Keeping teams seated near their functional collaborators, supporting ergonomic or medical accommodations, and maintaining neighborhood integrity.
- **Employee Experience**: Minimizing workplace downtime so employees arrive on move day and get straight to productive work.

```
       [ Business Reorg / Expansion / New Hires ]
                          │
                          ▼
            Workplace Move Management
       ┌──────────────────┼──────────────────┐
       ▼                  ▼                  ▼
Facilities Setup      IT Hardware        Employee Center
(Access, Ergonomics) (Ports, Displays)   (Wayfinding, Notifications)
```

Without an automated system, communication breakdowns lead to costly delays, double-booked desks, and frustrated employees. ServiceNow bridges these silos with a single unified data model.

---

## Core Objectives of ServiceNow Move Management

The **Workplace Move Management** application provides end-to-end tooling to:

1. **Standardize Move Requests**: Enable employees or managers to submit move requests with pre-defined criteria through Employee Center.
2. **Automate Approvals**: Route requests through managerial and facilities approval chains before any physical relocations take place.
3. **Prevent Seating Conflicts**: Automatically validate desk availability, department neighborhood rules, and space constraints before confirming target locations.
4. **Coordinate Multi-Team Tasks**: Automatically generate and dispatch sequenced work tasks to Facilities, IT, Security, and Logistics teams.
5. **Manage Both Small and Enterprise-Scale Relocations**: Seamlessly handle single-person desk swaps as well as multi-phase corporate restacks involving hundreds of employees.

---

## Key Personas & Roles

Understanding who does what in Move Management helps clarify how permissions and workspaces are divided:

| Persona | Role Name | Primary Responsibilities |
| :--- | :--- | :--- |
| **Workplace Move Planner** | `sn_wsd_move.move_planner` | Plans, schedules, reviews, and executes move cases and move projects. Resolves seating conflicts and monitors move tasks. |
| **Workplace Space Manager** | `sn_wsd_core.space_manager` | Defines space capacities, allocates neighborhoods, and ensures moves adhere to departmental spatial guidelines. |
| **Move Technician (IT / Facilities)** | `sn_wsd_move.move_fulfiller` | Fulfills assigned move tasks, such as disconnecting workstations, delivering crates, and setting up peripherals. |
| **Employee / Requestor** | Requester (Standard User) | Submits personal or team move requests, selects preferences, and receives status updates via Now Mobile or Employee Center. |

> [!NOTE]
> In enterprise environments, the **Move Planner** works closely with the **Space Planner** to verify that target seats belong to the correct department allocation before signing off on move executions.

---

## Architecture & Integration with WSD Suite

Workplace Move Management sits at the center of several core WSD applications:

```mermaid
flowchart TD
    WCM[Workplace Case Management] -->|Triggers Move Case| WMM[Workplace Move Management\nsn_wsd_move]
    WSM[Workplace Space Management] <-->|Checks Capacity & Neighborhoods| WMM
    WIM[Workplace Indoor Mapping] <-->|Visual Floor Plans & Conflict Flags| WMM
    WAM[Workplace Asset Management] <-->|Updates Asset-to-Space Bindings| WMM
    WMM -->|Dispatches Subtasks| Tasks[IT, Facilities, & Security Tasks]
```

### 1. Workplace Space Management (`sn_wsd_core`)
Every move targets a space record (`sn_wsd_core_space`). The move engine validates target spaces against neighborhood policies, space types (e.g., dedicated vs. hot desk), and current occupancy records.

### 2. Workplace Indoor Mapping
Visual floor maps allow Move Planners to drag-and-drop employees onto target desks, preview seating adjacencies, and immediately spot visual warning flags when two people are slotted into the same workspace.

### 3. Workplace Asset Management
When an employee moves from Desk 204 to Desk 412, do their dual 4K monitors and motorized sit-stand desk move with them, or are those assets stationary fixtures of the space? Move Management synchronizes asset-to-space and asset-to-user links.

---

## Modern Capabilities in the 2026 Releases (Xanadu & Otto AI)

Recent ServiceNow innovations have transformed Move Management from manual coordination into an intelligent, proactive operation:

- **Now Assist & Otto AI for Workplace**:
  - Automatically assesses incoming move requests and recommends the best available desk based on the requester’s team proximity, badge swipe habits, and ergonomic requirements.
  - Automatically flags policy violations (e.g., attempting to seat an external contractor inside a high-security defense engineering zone).
- **Interactive Move Planning Canvas**:
  - Real-time multi-user collaboration canvas allowing facilities planners to model complex "what-if" seating waves without affecting live production allocations until final sign-off.
- **Autonomous Subtask Dispatching**:
  - Dynamically calculates task schedules. If an IT cable routing task gets delayed, downstream cleaning and welcome pack tasks automatically adjust their deadlines.

---

## Real-World Example: A Growing FinTech Firm

**Scenario**: Apex Global Financial is merging two product teams into an agile development unit on the 4th floor of their London campus. 

1. **Submission**: The engineering director submits a group move request for 18 developers via the Employee Center.
2. **Validation**: ServiceNow verifies that the target 4th Floor "FinTech Neighborhood" has 22 open seats matching the required dual-monitor tech profile.
3. **Approval**: Department budget approval is granted automatically via Flow Designer since the move is internal and within allocated quotas.
4. **Task Orchestration**:
   - *Task 1 (Facilities)*: Reconfigure desk dividers on Friday at 6:00 PM.
   - *Task 2 (IT Support)*: Relocate docks, keyboards, and network patches on Saturday morning.
   - *Task 3 (Security)*: Update access control permissions for the 4th-floor biometric turnstiles on Sunday night.
5. **Welcome & Confirmation**: On Monday at 8:00 AM, each employee receives an automated Now Mobile push notification with an interactive indoor map guiding them straight to their new assigned seat.

---

## Summary & What's Next

Workplace Move Management provides the enterprise backbone needed to execute seamless workplace transitions. Rather than wrestling with disparate spreadsheets, organizations gain complete operational visibility, auditability, and minimal employee downtime.

In the next lesson, we will dive deep into **Employee Moves (Individual vs. Mass Moves)** to understand how move projects are constructed, scheduled, and executed in batches.
