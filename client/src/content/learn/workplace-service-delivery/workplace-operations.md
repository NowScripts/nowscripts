# Workplace Operations

While real estate planning and lease management address the long-term horizons of a company's physical footprint, **Workplace Operations** is where strategy meets the daily reality of employee experience. Every morning, hundreds or thousands of workers arrive at corporate campuses expecting desks to be clean, conference room display screens to function, catered lunches to arrive on schedule, and visitors to be greeted professionally.

Inside **Workplace Central**, the **Workplace Operations** workspace serves as the operational mission control. It equips on-site workplace managers, facilities coordinators, and hospitality staff with real-time operational views, rapid incident dispatch tools, dynamic sanitization triggers, and centralized workplace case triage.

---

## The Daily Pulse: Real-Time Operational Views

Rather than checking separate queues for reservations, tickets, visitors, and deliveries, Workplace Central aggregates daily floor activity onto a unified, real-time canvas:

```mermaid
flowchart TD
    CentralOps[Workplace Central: Live Operations View]
    
    CentralOps --> Roster[1. Daily Reservation Roster<br/>Checked-In | Pending | No-Show]
    CentralOps --> Visitor[2. Visitor Arrival Queue<br/>Expected | Checked-In | Host Notified]
    CentralOps --> Triage[3. Workplace Service Cases<br/>Urgent Spill | AC Hot/Cold | Ergo Setup]
    CentralOps --> Sanitation[4. Dynamic Cleaning Dispatch<br/>Threshold-Based & Checkout Triggers]
```

### 1. The Daily Reservation Roster
Provides floor managers with a live grid and interactive floor plan showing every workstation and room:
- **Green (Available):** Desk is open for immediate walk-up booking.
- **Blue (Checked-In):** Employee has arrived and validated their presence via mobile app, QR code, or badge swipe.
- **Amber (Reserved - Pending Check-In):** Reservation has begun, but check-in has not occurred within the grace period window.
- **Gray (Blocked / Out of Service):** Space is undergoing repair or reserved for specialized maintenance.

### 2. Live Check-In & Auto-Release Automation
To prevent "desk hoarding" and "meeting room ghosting," Workplace Operations relies on automated check-in enforcement:
- **Check-in Methods:** QR code sticker scan on the desk, tap on an NFC puck, automated check-in via badge swipe at the turnstiles, or passive Bluetooth beacon detection.
- **Auto-Release Policy:** If check-in does not occur within 15 minutes of reservation start time, ServiceNow automatically cancels the reservation, updates the desk to Available, and sends a push notification to the user.

### 3. Integrated Visitor Management
Ensures seamless hospitality and building security:
- Reception staff view expected guests, VIP visitors, and interview candidates in real time.
- Automated kiosk integration checks visitors in, prints access badges, and triggers a mobile alert to the employee host: *"Your guest, Sarah Jenkins, has arrived at the Main Lobby."*

---

## Dynamic Sanitation & On-Demand Janitorial Scheduling

In traditional offices, janitorial cleaning was static: cleaning crews vacuumed and emptied trash bins once every 24 hours at 9:00 PM, regardless of whether a desk was used for 5 minutes or 10 hours.

Workplace Operations introduces **Dynamic, Usage-Based Sanitation**:

```mermaid
sequenceDiagram
    autonumber
    participant Emp as Employee
    participant Central as Workplace Central
    participant Maint as Maintenance Engine
    participant Custodian as Day Porter / Custodian

    Emp->>Central: Checks out of Conference Room via Portal/App
    Central->>Maint: Trigger "Clean on Checkout" Policy
    Maint->>Custodian: Dispatch Urgent Sanitation Task to Mobile App
    Custodian->>Custodian: Wipes table, restocks markers, sanitizes microphones
    Custodian->>Central: Marks Task Complete
    Central->>Central: Changes Room Status from "Needs Cleaning" to "Available"
```

### Two Operational Sanitation Models:
1. **Event-Driven Cleaning (Clean on Checkout):** When a high-profile boardroom or executive training room reservation ends, the system automatically schedules a 15-minute cleaning buffer, dispatching a work order to the day porter's mobile device before the next meeting begins.
2. **Threshold-Based Utilization Cleaning:** In flexible desk neighborhoods, ServiceNow tracks cumulative check-in cycles. Once a cluster of desks registers 5 cumulative bookings or reaches 8 hours of continuous occupancy, a routine sanitization task is automatically generated.

---

## Workplace Case Management & Self-Service Triage

When employees experience issues in the office, they don't want to figure out whether to email IT, call the building landlord, or submit a facilities ticket. They submit a single request via the **Employee Center** or **Now Assist Virtual Agent** (e.g., *"My monitor won't turn on"* or *"Conference Room 3B is freezing"*).

In Workplace Central, operations coordinators triage these **Workplace Cases (`sn_wsd_core_case`)**:

| Case Category | Example Request | Automated Operational Action |
| :--- | :--- | :--- |
| **Workplace Environment** | *"Room 204 temperature is uncomfortably hot."* | Checks lease service matrix; if landlord-managed, routes case to Landlord Portal; if tenant-managed, dispatches internal HVAC tech. |
| **Ergonomic Assistance** | *"Requesting sit-stand converter and ergonomic chair evaluation."* | Assigns case to Workplace Ergonomics team; schedules 20-minute on-site assessment. |
| **Catering & Hospitality** | *"Beverage and sandwich setup for Board Meeting at 12:30 PM."* | Creates child tasks for catering vendor delivery and hospitality room setup. |
| **Audio-Visual Support** | *"Video bar in Boardroom A is throwing HDMI handshake error."* | Escalates as high priority to on-site Workplace AV technician with 15-minute SLA. |

---

## Real-World Scenario: Emergency Pipe Burst & Dynamic Evacuation

### The Crisis
On a Tuesday morning at 10:15 AM, a domestic water pipe ruptures above the ceiling grid in Building 2, Floor 3 (South Wing). Water is pouring onto workstations 301 through 345, affecting 45 occupied desks and two active meeting rooms.

### The 10-Minute Response in Workplace Central:

```mermaid
flowchart TD
    Alert[Water Leak Reported in Room 310] --> Central[Workplace Coordinator Opens Floor Plan in Workplace Central]
    Central --> MultiSelect[Lasso-Select South Wing Desks 301 to 345]
    MultiSelect --> BulkAction1[Action 1: Mark 45 Spaces Out-of-Service]
    MultiSelect --> BulkAction2[Action 2: Auto-Reallocate Employees to Floor 4 Available Desks]
    MultiSelect --> BulkAction3[Action 3: Dispatch P1 Emergency Facilities Work Order]
    BulkAction2 --> PushNotify[Employees receive instant Teams/App notification with new desk location]
    BulkAction3 --> Plumber[Building plumbing crew arrives on site with extraction gear]
```

### Step-by-Step Execution:
1. **Visual Space Isolation:** The Workplace Coordinator opens the interactive floor plan for Floor 3 South.
2. **Lasso Selection & Block:** Using the polygonal multi-select tool, the coordinator selects all 45 affected desks and clicks **Mark Out of Service**.
3. **Automated Employee Re-Accommodation:** ServiceNow checks live inventory on Floor 4 (which has 60 vacant flexible desks). The system automatically reassigns the 45 affected employees to adjacent desks on Floor 4.
4. **Instant Employee Broadcast:** Affected employees receive an emergency notification on their phones:
   > *"Alert: Due to an active maintenance issue in Floor 3 South, your reservation has been moved to Floor 4 (Desk 412). Facilities staff are on site."*
5. **Emergency Work Order Dispatch:** A P1 emergency work order is dispatched to the building restoration crew with immediate SMS escalation.
6. **Result:** Zero injuries, zero lost productivity, and complete containment of the incident in under 10 minutes.

---

## Developer / Administrator Flow: Emergency Desk Reallocation Script

The following server-side script can be triggered via a UI Action or Flow Designer Action in Workplace Central to evacuate and reallocate a zone during an operational emergency:

```javascript
var WSDEmergencyOpsHelper = Class.create();
WSDEmergencyOpsHelper.prototype = {
    initialize: function() {},

    /**
     * Evacuates an impacted space and moves active reservations to an alternative target floor
     * @param {string} sourceFloorSysId - The damaged floor sys_id
     * @param {string} targetFloorSysId - The safe backup floor sys_id
     * @param {string} reason - Incident reason e.g. "Water Pipe Rupture"
     */
    evacuateAndReallocateFloor: function(sourceFloorSysId, targetFloorSysId, reason) {
        var today = new GlideDateTime().getDate();
        var reallocatedCount = 0;

        // 1. Find all active reservations on the damaged floor for today
        var rsvGr = new GlideRecord('sn_wsd_rsv_reservation');
        rsvGr.addQuery('space.floor', sourceFloorSysId);
        rsvGr.addQuery('date', today);
        rsvGr.addQuery('state', 'IN', 'active,checked_in,confirmed');
        rsvGr.query();

        // 2. Query available flexible desks on the target safe floor
        var targetDeskGr = new GlideRecord('sn_wsd_core_space');
        targetDeskGr.addQuery('floor', targetFloorSysId);
        targetDeskGr.addQuery('space_type.name', 'Workstation');
        targetDeskGr.addQuery('status', 'in_service');
        targetDeskGr.addQuery('reservable', true);
        targetDeskGr.query();

        while (rsvGr.next() && targetDeskGr.next()) {
            var originalSpaceName = rsvGr.space.getDisplayValue();
            var newSpaceId = targetDeskGr.getUniqueValue();
            var newSpaceName = targetDeskGr.getDisplayValue();
            var employee = rsvGr.user.getRefRecord();

            // Move reservation to new space
            rsvGr.setValue('space', newSpaceId);
            rsvGr.setValue('special_instructions', 'RELOCATED DUE TO EMERGENCY: ' + reason + ' (Original: ' + originalSpaceName + ')');
            rsvGr.update();

            // Fire notification to employee
            gs.eventQueue('sn_wsd_rsv.emergency_relocation', rsvGr, employee.getValue('email'), newSpaceName);
            reallocatedCount++;
        }

        // 3. Mark all spaces on the damaged floor Out of Service
        var lockSpacesGr = new GlideRecord('sn_wsd_core_space');
        lockSpacesGr.addQuery('floor', sourceFloorSysId);
        lockSpacesGr.query();
        lockSpacesGr.setValue('status', 'out_of_service');
        lockSpacesGr.setValue('status_reason', reason);
        lockSpacesGr.updateMultiple();

        gs.info('[WSD Emergency Ops] Evacuated {0} reservations from Floor {1} to Floor {2}. Spaces locked.',
            reallocatedCount, sourceFloorSysId, targetFloorSysId
        );

        return reallocatedCount;
    },

    type: 'WSDEmergencyOpsHelper'
};
```

---

## Summary and Next Steps

Workplace Operations in Workplace Central converts chaotic daily building management into a structured, proactive discipline. By combining live floor plan tracking, dynamic janitorial dispatch, automated check-in enforcement, and rapid emergency reallocations, workplace teams deliver seamless, hospitality-grade employee experiences.

In the next lesson, we will explore **Facilities, Asset, & Maintenance Visibility**, uncovering how Workplace Central integrates hard building systems, asset lifecycles, and third-party CAFM maintenance workflows.
