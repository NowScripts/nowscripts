# Maintenance Schedules & Blackout Windows

Performing facilities maintenance at the wrong time can be catastrophic for business operations. Testing fire alarm strobes during an all-hands investor presentation, repainting executive offices during annual budget reviews, or shutting down water mains during peak lunch hours will disrupt hundreds of employees.

In ServiceNow Workplace Service Delivery (WSD), **Maintenance Schedules & Blackout Windows** orchestrate facilities operations around business rhythms—ensuring critical infrastructure receives routine care while protecting vital business operations from unnecessary disruption.

---

## 1. Maintenance Schedules vs. Blackout Windows

ServiceNow uses two complementary scheduling constructs to govern facility activities:

```mermaid
graph LR
    subgraph Maintenance_Window[Maintenance Window: Green Light]
        MW1[Friday 8:00 PM to Sunday 6:00 PM] --> MW2[Permitted for Heavy Noise, Painting, Power Tests]
    end

    subgraph Blackout_Window[Blackout Window: Red Light]
        BW1[Quarter-End Financial Close / VIP Summit] --> BW2[Strictly Prohibits Non-Emergency Maintenance]
    end
```

### Core Concepts:

| Dimension | Maintenance Window | Blackout Window |
| :--- | :--- | :--- |
| **Operational Intent** | Dedicated times set aside specifically for facilities servicing, loud repairs, and vendor access. | Protected business periods where **no non-emergency maintenance** is allowed. |
| **Typical Timing** | Weekends, late evenings, or designated building closure days. | Quarterly financial closes, board meetings, customer summits, audits. |
| **Enforcement** | Schedulers prioritize generating work orders within these boundaries. | Hard platform validation stops work order scheduling and issues warnings. |

---

## 2. Recurrence Rules & Business Calendars

Maintenance schedules (`sn_wsd_maint_schedule`) integrate with ServiceNow's platform schedule engine (`cmn_schedule`) to establish precise recurrence logic:

```mermaid
flowchart TD
    A[Schedule Definition] --> B{Recurrence Type}
    B -->|Time-Based Cadence| C[Daily / Weekly / Monthly / Annually]
    B -->|Offset Lead Time| D[Auto-Generate Work Order N Days Ahead]
    B -->|Working Hours Check| E[Filter out Holidays & Core Office Hours]
```

### Key Schedule Parameters:
1. **Recurrence Cadence:**
   - *Daily:* Kitchen grease trap cleanouts, high-touch sanitization.
   - *Monthly:* Emergency exit sign battery backup tests, fire sprinkler valve checks.
   - *Quarterly:* HVAC filter swaps, commercial refrigeration servicing.
   - *Annually:* Elevator safety certifications, building structural audits.
2. **Lead Time Generation:** Schedulers generate work orders **3 to 14 days before** the scheduled execution date, giving facilities supervisors time to order parts, stage tools, and coordinate with external contractors.
3. **Grace Periods:** Define acceptable completion windows (e.g., *"Must complete within 5 days of generation"* before flagging SLA breach).

---

## 3. WRM Space Synchronization & Auto-Blocking

One of the greatest benefits of having facilities maintenance on the same platform as workplace reservations is **automatic calendar synchronization**:

```mermaid
sequenceDiagram
    autonumber
    participant Sched as WSD Maintenance Schedule
    participant Maint as Maintenance Work Order
    participant WRM as Workplace Reservation Management
    actor Employee as Booked Employee

    Sched->>Maint: Generate Work Order: Carpet Sanitization (Room 401)
    Maint->>WRM: Submit Space Lockout Request (Sat 8 AM - 4 PM)
    WRM->>WRM: Set Room 401 Reservability to FALSE for target window
    alt Existing Reservation Exists
        WRM->>Employee: Push Alert: "Room 401 undergoing maintenance. Auto-rebooked to Room 405."
    else No Conflicting Bookings
        WRM-->>Maint: Lockout Confirmed
    end
```

When a maintenance schedule reserves a space for servicing, WSD automatically:
1. Changes the room's reservation status to **Under Maintenance**.
2. Blocks the space on interactive floor plans, displaying a visible wrench icon.
3. Re-routes or gracefully notifies any employees who held prior bookings for that space.

---

## 4. Technical Script: Enforcing Blackout Window Conflict Detection

This script validates whether a requested maintenance window conflicts with an active Blackout Window on the building or floor:

```javascript
var MaintenanceBlackoutValidator = Class.create();
MaintenanceBlackoutValidator.prototype = {
    initialize: function() {},

    hasBlackoutConflict: function(locationSysId, startDateTime, endDateTime) {
        if (!locationSysId || !startDateTime || !endDateTime) return false;

        var startGdt = new GlideDateTime(startDateTime);
        var endGdt = new GlideDateTime(endDateTime);

        var blackoutGr = new GlideRecord('sn_wsd_maint_blackout');
        blackoutGr.addQuery('active', true);
        blackoutGr.addQuery('location', locationSysId);
        // Check for date range overlap
        blackoutGr.addQuery('start_date', '<=', endGdt);
        blackoutGr.addQuery('end_date', '>=', startGdt);
        blackoutGr.query();

        if (blackoutGr.next()) {
            gs.warn('WSD Maintenance Conflict: Proposed window [' + startDateTime + ' to ' + endDateTime + 
                    '] conflicts with Blackout: ' + blackoutGr.getValue('name'));
            return {
                isBlocked: true,
                blackoutName: blackoutGr.getValue('name'),
                reason: blackoutGr.getValue('reason'),
                startDate: blackoutGr.getValue('start_date'),
                endDate: blackoutGr.getValue('end_date')
            };
        }

        return { isBlocked: false };
    },

    type: 'MaintenanceBlackoutValidator'
};
```

---

## 5. Real-World Scenario: The Semi-Annual Carpet Sanitization

### The Challenge
**Global FinServe HQ** operates an 8-story corporate tower with 2,400 employees. Deep carpet extraction requires chemical sanitizing agents and commercial extraction blowers that create strong odors and high noise levels.

### The Resolution Strategy in WSD:
1. **Schedule Configuration:** The Workplace Admin sets up an automated bi-annual Maintenance Plan linked to an **After-Hours Maintenance Schedule** (Friday 7:00 PM – Sunday 8:00 PM).
2. **Floor-by-Floor Staggering:** Rather than shutting down the whole building at once, WSD creates staggered schedules across three consecutive weekends:
   - *Weekend 1:* Floors 1, 2, 3
   - *Weekend 2:* Floors 4, 5, 6
   - *Weekend 3:* Floors 7, 8
3. **Blackout Window Protection:** The Admin flags the final week of September as a **Hard Blackout Window** due to quarterly SEC regulatory reporting and executive visits. WSD automatically bumps the schedule for Floors 7 & 8 to the following weekend.
4. **WRM Space Locking:** The moment the weekend work orders are generated, all 450 desks and 30 meeting rooms across the target floors are locked in WRM, preventing weekend employee check-ins.
5. **Outcome:** 100% of carpeting is sanitized on schedule, zero employees are exposed to chemical fumes or noise, and executive regulatory reviews proceed without disruption.

---

## Summary Checklist

| Concept | Explanation |
| :--- | :--- |
| **Maintenance Schedules** | Automate recurring work generation using platform calendars and intervals. |
| **Blackout Windows** | Freeze routine maintenance during sensitive business cycles (audits, quarter-end). |
| **WRM Lockout** | Automatically marks spaces unavailable to prevent employee bookings during maintenance. |
| **Lead Time Offset** | Automatically generates work orders days in advance to stage materials and labor. |
