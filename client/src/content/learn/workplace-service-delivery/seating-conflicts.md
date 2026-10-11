# Managing and Resolving Seating Conflicts

Imagine this scenario: It is 8:45 AM on a Monday morning. Sarah arrives at Desk 4-102, unpacks her laptop, and plugs into the dock. Ten minutes later, David walks up with a moving crate, looking puzzled, and says, *"Excuse me, but facilities just assigned me this desk over the weekend."*

Seating conflicts are among the most stressful, productivity-killing friction points in any workplace. When physical spaces are double-allocated or improperly planned, employees feel disrespected, facilities teams look disorganized, and immediate operational downtime ensues.

ServiceNow Workplace Move Management provides a built-in **Conflict Detection and Resolution Engine** that catches, flags, and resolves seating collisions long before moving day arrives.

---

## What Causes Seating Conflicts?

A seating conflict occurs whenever a proposed desk assignment violates physical, contractual, operational, or policy constraints. 

```
                                [ Candidate Move Request ]
                                            │
                                            ▼
                           ┌────────────────────────────────┐
                           │   Conflict Detection Engine    │
                           └────────────────┬───────────────┘
                 ┌──────────────────────────┼──────────────────────────┐
                 ▼                          ▼                          ▼
      [ Direct Occupancy ]          [ Active Booking ]        [ Policy / Zoning ]
      Desk already has a            Desk is reserved by a     Desk belongs to a
      permanent resident            hybrid flex worker        different department
```

### The Six Common Types of Seating Conflicts

| Conflict Category | Description | Real-World Example |
| :--- | :--- | :--- |
| **1. Direct Double-Booking** | Two separate move requests target the exact same permanent desk at overlapping dates. | Two move planners independently allocate Desk 3-10 to two new hires starting the same week. |
| **2. Reservation Overlap** | A permanent move assignment targets a desk that already has active hot-desk or recurring reservations. | An employee is assigned to a desk that a visiting executive already booked for the next two months. |
| **3. Neighborhood Zoning Breach** | Assigning an employee to a space zoned exclusively for another department or clearance level. | Seating a Marketing intern inside the Legal & Compliance locked neighborhood. |
| **4. Capacity Threshold Breach** | Adding an employee pushes the neighborhood or floor beyond its fire-code safety limit or allocated desk ratio. | A floor designed for 100 people reaches 102 active occupants, breaching fire regulations. |
| **5. Equipment / Accessibility Incompatibility** | Target desk does not support the employee's mandatory ergonomic or medical accommodations. | A user requiring a motorized height-adjustable desk is assigned a fixed-height cubicle. |
| **6. Maintenance & Out-of-Service Hold** | The target desk or surrounding zone is flagged for refurbishment, electrical repair, or deep cleaning. | An employee is assigned to a desk directly under a leaking HVAC duct under active repair. |

---

## How the Conflict Detection Engine Works

ServiceNow monitors seating validity across three critical stages:

1. **Intake Validation**: As soon as a user selects a desk on the interactive indoor map in Employee Center, the system evaluates availability in real time. If conflicts exist, the desk appears disabled or displays a warning banner.
2. **Planning Verification**: When a Move Planner groups cases into a Move Project, the system continuously audits the batch. If a desk status changes between draft planning and scheduled execution, a visual conflict flag is triggered.
3. **Pre-Execution Check**: Before automated move tasks are dispatched to technicians, an automated script runs a final reconciliation against live reservation records.

---

## Visualizing Conflicts on the Planning Canvas

ServiceNow **Workplace Central** and **Workplace Indoor Mapping** visually represent conflicts so planners never have to cross-reference spreadsheets:

```
[ Floor 4 East Wing Plan ]
┌────────────────────────────────────────────────────────┐
│  [ Desk 401 ] 🟢 Available                             │
│  [ Desk 402 ] 🔴 CONFLICT: Double-Booked (Sarah / Dave)│
│  [ Desk 403 ] 🟡 WARNING: Flex Reservation Exists      │
│  [ Desk 404 ] ⚪ Out of Service (Maintenance Case #88) │
└────────────────────────────────────────────────────────┘
```

- 🟢 **Available (Green)**: Verified vacant, no pending reservations, matches zoning rules.
- 🔴 **Conflict (Red)**: Hard block. Two permanent occupants assigned, or space is out of service.
- 🟡 **Warning (Yellow)**: Soft conflict. An ad-hoc reservation exists that can be bumped or rescheduled.

---

## Conflict Resolution Strategies

When a conflict is detected, Move Planners can resolve it using several automated and manual strategies:

```mermaid
flowchart TD
    Detect[Seating Conflict Detected] --> Assess{Type of Conflict}
    Assess -->|Flex Reservation Clash| Preempt[Preempt / Bump Reservation\nNotify Flex User & Auto-Rebook]
    Assess -->|Two Permanent Moves| Reassign[Planner Reassignment\nor Otto AI Recommendation]
    Assess -->|Zoning Breach| Exception{Request Zoning Exception?}
    Exception -->|Yes| DeptAppr[Get Dept Head Approval]
    Exception -->|No| Reroute[Re-route to Correct Neighborhood]
    Assess -->|Maintenance Hold| Staging[Assign Temporary Staging Desk]
```

### 1. Preempting (Bumping) Flex Reservations
Permanent seating takes precedence over temporary hot-desk bookings. When a permanent move is scheduled:
- Flow Designer automatically cancels overlapping future flex reservations for that desk.
- The displaced flex worker receives an automated notification offering an equivalent adjacent desk.

### 2. AI-Powered Alternative Suggestions (Now Assist / Otto AI)
With ServiceNow Xanadu and Otto AI:
- The system evaluates the employee's team roster, proximity requirements, and ergonomic attributes.
- Otto AI recommends the top 3 alternative vacant desks within the same neighborhood with a single-click "Accept & Reassign" button.

### 3. Using Temporary Staging Desks
If a space conflict cannot be resolved before move day (e.g., unexpected electrical failure), the Move Planner assigns the employee to a pre-configured **Staging Desk** on the same floor, ensuring business continuity while the primary desk is prepared.

---

## Technical Implementation: Scripting Conflict Detection

Here is a server-side GlideRecord check that validates whether a proposed target space has active occupancy or overlapping reservations:

```javascript
// Script Include / Business Rule: Check Target Space Availability
var WorkplaceMoveConflictChecker = Class.create();
WorkplaceMoveConflictChecker.prototype = {
    initialize: function() {},

    /**
     * Checks if a space has conflicting permanent occupancy or active reservations
     * @param {string} spaceSysId - sys_id of sn_wsd_core_space
     * @param {string} moveDate - Target move date (YYYY-MM-DD)
     * @returns {Object} result - status and conflict details
     */
    checkConflict: function(spaceSysId, moveDate) {
        var result = {
            hasConflict: false,
            conflictType: '',
            message: ''
        };

        // 1. Check permanent occupancy
        var spaceGr = new GlideRecord('sn_wsd_core_space');
        if (spaceGr.get(spaceSysId)) {
            if (spaceGr.getValue('occupancy_status') === 'occupied') {
                result.hasConflict = true;
                result.conflictType = 'PERMANENT_OCCUPANT';
                result.message = 'Space is already occupied by ' + spaceGr.getDisplayValue('primary_user');
                return result;
            }

            if (spaceGr.getValue('status') === 'maintenance') {
                result.hasConflict = true;
                result.conflictType = 'UNDER_MAINTENANCE';
                result.message = 'Space is currently out of service for maintenance.';
                return result;
            }
        }

        // 2. Check conflicting workplace reservations
        var resGr = new GlideRecord('sn_wsd_rsv_reservation');
        resGr.addQuery('space', spaceSysId);
        resGr.addQuery('state', 'IN', 'confirmed,checked_in');
        resGr.addQuery('start_time', '<=', moveDate + ' 23:59:59');
        resGr.addQuery('end_time', '>=', moveDate + ' 00:00:00');
        resGr.query();

        if (resGr.hasNext()) {
            result.hasConflict = true;
            result.conflictType = 'ACTIVE_RESERVATION';
            result.message = 'Active reservation found on requested move date.';
            return result;
        }

        return result;
    },

    type: 'WorkplaceMoveConflictChecker'
};
```

---

## Real-World Case Study: Resolving a Merger Seating Collision

**Context**: Global Logistics merged its North American and European dispatch teams, requiring 40 dispatchers to sit together on Floor 2 of the Chicago regional center.

**The Problem**:
During bulk allocation, 6 target workstations in the North Wing were already booked on recurring 30-day reservations by visiting field auditors. Furthermore, 2 desks lacked the specialized quad-monitor mounts required for live logistics tracking.

**How ServiceNow Resolved It**:
1. **Automated Conflict Identification**: The Move Planning Canvas immediately flagged the 6 desks with yellow warnings (reservation conflicts) and the 2 desks with red warnings (hardware mismatch).
2. **Automated Bumping & Re-housing**: The system sent polite automated notifications to the 6 field auditors, reassigning their reservations to the South Wing Executive Suite with upgraded amenities.
3. **Targeted Maintenance Work Order**: For the 2 desks lacking quad-monitor mounts, Flow Designer automatically spawned a prerequisite facilities work order (`sn_wsd_maint_task`) to install the brackets 48 hours prior to move execution.
4. **Result**: On Monday morning, all 40 dispatchers sat in a unified row with complete equipment setups and zero day-one disruptions.

---

## Summary

Seating conflicts are an inevitable reality of dynamic corporate real estate, but they do not have to cause operational chaos. By utilizing automated conflict detection, proactive preemption rules, and visual indoor mapping tools, ServiceNow ensures that every employee lands smoothly in a verified, ready-to-use workspace.

In the next lesson, we will explore **Space Changes** to understand how physical space attributes, zoning, and room functions are reconfigured in ServiceNow WSD.
