# Project 4: Employee Office Move Management

Relocating employees across a corporate campus is one of the most operationally intricate challenges in workplace management. A failed move—where an employee arrives at their new desk to find no monitors, an unpatched network jack, or missing access credentials—results in immediate lost productivity and employee frustration.

In this project, you will build an end-to-end **Office Move Management System** in ServiceNow **Workplace Service Delivery (WSD)**, handling both single-person seat transfers and large-scale bulk departmental relocations.

---

## 1. Project Overview & Business Scenario

### The Client Scenario
**Hyperion Tech Systems** is consolidating 320 software engineers and product managers from two aging satellite buildings into a newly renovated high-tech wing (Floors 3 & 4 of the Innovation Tower).

### Key Business Requirements
1. **Bulk Move Planning:** Enable space planners to model the relocation visually in **Workplace Central** before committing changes to live tables.
2. **Multi-Stage Approvals:** Enforce approval workflows where Department Heads approve seating layouts, and Corporate Real Estate (CRE) signs off on spatial density.
3. **Orchestrated Parallel Work Orders:** When a move executes on Friday evening, automatically trigger parallel tasks for:
   - **Facilities:** Deliver moving crates; relocate personal items; update desk signage.
   - **IT Desktop Support:** Move docking stations, dual 4K monitors, and patch specific switch ports.
   - **Physical Security:** Provision badge access readers for secure engineering lab doors on the new floor.
4. **Automated Employee Communication:** Send automated move notices, packing deadlines, and an interactive "Welcome to your new desk" map on Monday morning.

---

## 2. Technical Architecture & Lifecycle Flow

```mermaid
flowchart TD
    A["Move Request Initiated\n(Individual or Bulk Project)"] --> B["Visual Scenario Planning\n(Draft Seating Map in Workplace Central)"]
    B --> C["Manager & Facilities Approval"]
    C --> D["Scheduled Move Execution Date\n(e.g., Friday 19:00)"]
    
    subgraph Parallel Work Tasks
        D --> E1["Facilities Task:\nCrates & Physical Transfer"]
        D --> E2["IT Task:\nHardware Relocation & Port Patch"]
        D --> E3["Security Task:\nBadge Access Card Updates"]
    end
    
    E1 --> F["All Tasks Complete"]
    E2 --> F
    E3 --> F
    F --> G["Commit Space Record Updates\n(sn_wsd_core_space.assigned_to)"]
    G --> H["Monday Morning Welcome Email\n+ Interactive Wayfinding Link"]
```

### Core WSD Move Management Tables
- **`sn_wsd_move_request`**: The master move ticket initiated by a manager or space planner.
- **`sn_wsd_move_scenario`**: Digital sandbox where planners test layout assignments without impacting production desk availability.
- **`sn_wsd_move_line_item`**: Individual employee-to-desk relocation pairings within a bulk project.
- **`sn_wsd_oper_workplace_task`**: Sub-tasks dispatched to IT, Facilities, and Security fulfillment teams.

---

## 3. Step-by-Step Implementation Guide

```mermaid
flowchart TD
    S1["Step 1: Configure Move Policies\n& Move Types"] --> S2["Step 2: Create Bulk Move Project\nin Workplace Central"]
    S2 --> S3["Step 3: Map Employees to Target Desks"]
    S3 --> S4["Step 4: Configure Flow Designer\nParallel Work Tasks"]
    S4 --> S5["Step 5: Setup Employee Journey\nNotifications & Wayfinding"]
```

### Step 1: Configure Move Policies & Reasons
1. Navigate to **Workplace Move Management > Administration > Move Configuration**.
2. Define Move Types:
   - `Individual Seat Transfer` (Lead time: 3 business days; requires Manager approval).
   - `Departmental Bulk Relocation` (Lead time: 14 business days; requires VP & Facilities sign-off).
3. Define Move Reasons: `Team Consolidation`, `New Hire Rebalancing`, `Disability / Ergonomic Accommodation`.

### Step 2: Establish a Bulk Move Project
1. Navigate to **Workplace Move Management > Move Projects > Create New**.
   - **Project Name:** `Hyperion Innovation Wing Relocation`
   - **Scheduled Move Window:** `October 16, 2026 18:00 - October 18, 2026 22:00`
   - **Source Location:** `Old Satellite Tower (Floors 1 & 2)`
   - **Target Location:** `Innovation Tower (Floors 3 & 4)`
   - **Target Headcount:** `320 Personnel`

### Step 3: Visual Space Allocation in Workplace Central
1. Open **Workplace Central > Space Allocation & Move Planner**.
2. Select target floor: `Innovation Tower - Floor 03`.
3. Open the pending employee pool (Engineering group).
4. Drag and drop engineers into designated team neighborhoods:
   - Core Platform Team $\rightarrow$ Desk Cluster 301–340.
   - Cloud Infrastructure Team $\rightarrow$ Desk Cluster 341–380.
5. Click **Validate Layout**: The system checks for space collisions, accessibility compliance, and amenity mismatches (e.g., ensuring engineers needing 32A power get designated lab benches).

### Step 4: Build the Parallel Orchestration Flow in Flow Designer
Create a Flow in Flow Designer:
- **Trigger:** `sn_wsd_move_request` state changes to `Approved`.
- **Logic:**
  1. For each `sn_wsd_move_line_item`:
     - **Create Task 1 (Facilities):**
       - Short Description: *"Deliver moving crates and labels to ${current_desk}"*
       - Due Date: 48 hours prior to move.
     - **Create Task 2 (IT Support):**
       - Short Description: *"Relocate monitors and dock for ${employee.name} to ${target_desk}"*
       - Due Date: Scheduled move weekend.
     - **Create Task 3 (Security Badging):**
       - Short Description: *"Add Lab Access group to ${employee.name} badge"*
  2. Wait for all 3 tasks to reach `Closed Complete`.
  3. **Execute Space Commit:**
     - Update `sn_wsd_core_space` record for target desk: set `assigned_to = employee.sys_id`.
     - Free old desk record: clear `assigned_to`.

```javascript
// Commit Move Action Script
(function commitDeskMove(lineItemSysId) {
    var itemGR = new GlideRecord('sn_wsd_move_line_item');
    if (itemGR.get(lineItemSysId)) {
        var empSysId = itemGR.getValue('employee');
        var oldSpace = itemGR.getValue('source_space');
        var newSpace = itemGR.getValue('target_space');

        // Clear old space
        if (oldSpace) {
            var oldGR = new GlideRecord('sn_wsd_core_space');
            if (oldGR.get(oldSpace)) {
                oldGR.setValue('assigned_to', '');
                oldGR.update();
            }
        }

        // Assign new space
        if (newSpace) {
            var newGR = new GlideRecord('sn_wsd_core_space');
            if (newGR.get(newSpace)) {
                newGR.setValue('assigned_to', empSysId);
                newGR.update();
            }
        }

        itemGR.setValue('state', 'completed');
        itemGR.update();
        gs.info('[WSD Move] Completed relocation for employee: ' + empSysId + ' to space: ' + newSpace);
    }
})(fd_data.line_item.sys_id);
```

### Step 5: Configure Welcome Notification with Indoor Wayfinding
Configure an automated notification dispatched at 07:00 AM on Monday morning:
- **Recipient:** Relocated employees.
- **Subject:** `Welcome to your new desk at Innovation Tower!`
- **Content:**
  - Dynamic link opening **Workplace Indoor Mapping** on the Now Mobile app, highlighting their specific new desk and the path from the elevator lobby.
  - Quick-action button: *"Report a Move Issue"* (links directly to an urgent IT/Facilities move punch-list form).

---

## 4. Testing & Verification Checklist

| Test Phase | Action | Expected Output | Status |
| :--- | :--- | :--- | :--- |
| **Move Request Intake** | Manager submits seat change for single employee. | Approvals generated for Department Head and Space Planner. | [ ] |
| **Collision Prevention** | Attempt to assign two employees to the same desk in Move Planner. | System throws validation error; blocks duplicate assignment. | [ ] |
| **Task Dispatch** | Approve Move Project. | Generates distinct sub-tasks for IT, Facilities, and Badging with correct dependencies. | [ ] |
| **Database Commit** | Close complete all operational tasks. | Old desk becomes vacant in WSD; new desk reflects employee assignment in CMDB and WSD. | [ ] |
| **Punch-List Intake** | Test submitting "Missing monitor cable" via move punch-list. | Creates Priority-2 workplace task routed directly to on-floor IT rapid response squad. | [ ] |

---

## 5. Move Governance Best Practices

> [!TIP]
> **Establish "Move Freezes":** Configure system blackout periods during fiscal quarter ends, major product launches, or holidays where move requests are automatically blocked unless granted VP exception approval.

- **Pre-Move Asset Audit:** Have IT verify serial numbers of docking stations and monitors 5 days before the move to avoid moving defective equipment.
- **Day-1 Floor Ambassadors:** Station facilities coordinators at the elevator lobbies on Monday morning equipped with tablets to guide employees and triage immediate inquiries.
