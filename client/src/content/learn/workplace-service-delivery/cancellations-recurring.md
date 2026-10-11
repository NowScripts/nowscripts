# Cancellations and Recurring Reservations

In the real world of hybrid office scheduling, plans are never static. 
* A project manager needs to book a weekly team standup every Tuesday morning for the next twelve weeks.
* A marketing director plans an all-day client pitch next Thursday, only for the client to reschedule at the last minute.
* A facilities maintenance crew suddenly needs to close the entire 3rd-floor conference wing for emergency ceiling pipe repairs, impacting thirty scheduled meetings.

How does ServiceNow Workplace Reservation Management handle complex recurring booking patterns, partial calendar conflicts, user cancellations, and emergency administrative space pre-emptions?

In this lesson, we will explore the architecture of **Recurring Reservations**, review conflict handling, dissect cancellation rules, and understand how attached services are safely de-provisioned.

---

## The Recurring Reservation Architecture

Booking a recurring space is not a single giant database entry with multiple dates. If it were, modifying a single instance (e.g., cancelling just one holiday week) would be impossible.

Instead, ServiceNow WSD utilizes a robust **Parent-Child Recurring Schedule Model**:

```
                 [ Recurring Schedule Header ]
          "Weekly Sprint Retrospective - Every Thu 2 PM"
                               │
       ┌───────────────────────┼───────────────────────┐
       ▼                       ▼                       ▼
 [ Child RSV 1 ]         [ Child RSV 2 ]         [ Child RSV 3 ]
   Week 1 (Oct 5)          Week 2 (Oct 12)         Week 3 (Oct 19)
 State: Confirmed        State: Confirmed        State: Cancelled (Holiday)
```

### Table Relationships:

| Table Name | Display Label | Purpose |
| :--- | :--- | :--- |
| `sn_wsd_rsv_recurring_schedule` | Recurring Schedule | Stores recurrence rules (recurrence pattern, start date, end date, frequency). |
| `sn_wsd_rsv_reservation` | Workplace Reservation | Stores the individual occurrence for each specific date, pointing back to the parent schedule. |

### Supported Recurrence Patterns:
1. **Daily**: Every weekday (Monday–Friday) or every $N$ days.
2. **Weekly**: Every week on specified days (e.g., every Tuesday and Thursday).
3. **Bi-Weekly**: Every 2 weeks on specific days.
4. **Monthly**: Day $X$ of each month, or relative days (e.g., the *first Monday* of every month).

---

## Handling Partial Recurrence Conflicts

What happens if an employee wants to reserve Conference Room 201 for **six consecutive Thursdays**, but the room is already booked on Week 4 by someone else?

In poorly designed systems, the entire six-week booking request fails with an unhelpful error. ServiceNow WSD solves this gracefully through **Intelligent Partial Conflict Resolution**:

```mermaid
flowchart TD
    User[User requests Room 201:\n6 Consecutive Thursdays 2-3 PM] --> Engine[WSD Recurrence Engine]
    Engine --> Check{Conflict on Week 4?}
    
    Check -->|No| Success[All 6 Instances Confirmed in Room 201]
    Check -->|Yes: Week 4 Booked| ConflictDialog[Conflict Detection Dialog]
    
    ConflictDialog --> Choice1[Option 1: Book Available 5 Instances\nSkip Week 4]
    ConflictDialog --> Choice2[Option 2: Book 5 in Room 201\nAuto-suggest Room 203 for Week 4]
    ConflictDialog --> Choice3[Option 3: Choose Alternate Room for ALL 6 Weeks]
```

### The Conflict Resolution Modal
The employee is presented with a clear visual breakdown:
* Instances 1, 2, 3, 5, and 6 show green checkmarks (Confirmed).
* Instance 4 shows an amber conflict icon with a dropdown displaying nearby comparable rooms (e.g., Room 203 on the same floor) that *are* available during that specific hour.

---

## Cancellation Workflows: User vs. Administrative

Reservations can be terminated through two distinct paths:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User-Initiated Cancellations                             │
│    - Host cancels because meeting is rescheduled or moved   │
│    - Options: "Cancel this instance" vs "Cancel all series" │
└─────────────────────────────────────────────────────────────┘
                               │
┌─────────────────────────────────────────────────────────────┐
│ 2. Administrative Space Bumps (Emergency Pre-emption)       │
│    - Facilities closes room for emergency repair            │
│    - Executive VIP pre-empts standard booking               │
│    - System automatically reallocates or assists rebooking  │
└─────────────────────────────────────────────────────────────┘
```

### 1. User-Initiated Cancellation
When an employee opens a recurring reservation on their mobile app or Employee Center and taps **Cancel Reservation**, they are prompted:
* **Cancel only this occurrence**: Cancels the single selected date (e.g., Thanksgiving Thursday) while leaving all other future weeks intact.
* **Cancel all future occurrences**: Sets all remaining child reservations in the series to `state = Cancelled (8)` and marks the parent recurring schedule inactive.

### 2. Administrative Space Pre-emption (Emergency Facility Closure)
Imagine a water leak erupts above Conference Room 102, forcing facilities to close the room for 72 hours.
* The Workplace Coordinator opens **Workplace Central**.
* They select Room 102 and set its operational status to **Out of Service** for the next 3 days.
* **The Platform Reaction**:
  1. The system queries all active reservations for Room 102 during the outage window.
  2. For each displaced reservation, WSD executes an automated **Reallocation Flow**.
  3. If an identical room exists on the same floor, the reservation is automatically migrated to the new room, and the host is notified: *"Your meeting has been moved to Room 105 due to emergency room maintenance."*
  4. If no alternative space is free, the reservation is cancelled with an urgent notification to the host to switch the meeting to a virtual Microsoft Teams bridge.

---

## De-provisioning Attached Services Upon Cancellation

Cancelling a room is easy; managing the downstream operational ripple effects is where many workplace systems fail.

Consider what happens if an executive conference room with **catered lunch for 20 people** and **special furniture setup** is cancelled:

```mermaid
sequenceDiagram
    autonumber
    actor Host as Meeting Host
    participant WSD as Reservation Engine
    participant Cat as Catering Kitchen
    participant Fac as Facilities Crew

    Host->>WSD: Clicks "Cancel Meeting" (24 hours prior)
    WSD->>WSD: Checks Service Cut-off Policies
    WSD->>Cat: Automatically Cancels Catering Order
    WSD->>Fac: Cancels Furniture Layout Task
    Cat-->>WSD: Confirms: Food prep aborted, Cost Center NOT billed
    WSD->>Host: "Reservation & Catering successfully cancelled with full refund."
```

### The Cut-Off Window Policy
To protect catering providers from food waste and expense, services define strict cancellation windows:
* **If cancelled before the cut-off** (e.g., > 12 hours before): The service order is cancelled automatically, and the department cost center is not billed.
* **If cancelled after the cut-off** (e.g., 30 minutes before the meeting): The space reservation is cancelled, but a warning informs the host: *"Notice: Because catering was cancelled with less than 12 hours notice, your cost center may still be charged for prepared food items."*

---

## Code Example: Scripted Mass Cancellation During Facility Outage

Here is an example of an administrative script used by workplace operations to cancel reservations and notify hosts during an unscheduled facility closure:

```javascript
/**
 * Unscheduled Space Outage Handler
 * Cancels all active reservations for a given space during a maintenance window
 */
function handleSpaceEmergencyOutage(spaceSysId, outageStartGDT, outageEndGDT, outageReason) {
    var grRsv = new GlideRecord('sn_wsd_rsv_reservation');
    grRsv.addQuery('space', spaceSysId);
    grRsv.addQuery('state', 'IN', '1,2'); // Awaiting Approval, Confirmed
    grRsv.addQuery('start_time', '<=', outageEndGDT);
    grRsv.addQuery('end_time', '>=', outageStartGDT);
    grRsv.query();

    var cancelledCount = 0;

    while (grRsv.next()) {
        grRsv.setValue('state', '8'); // Cancelled
        grRsv.setValue('cancellation_reason', 'Facility Emergency: ' + outageReason);
        grRsv.update();

        // Trigger email notification to host with alternative booking link
        gs.eventQueue('sn_wsd_rsv.admin_cancelled_outage', grRsv, 
                      grRsv.getValue('reserved_for'), outageReason);
        
        cancelledCount++;
    }

    gs.info('Emergency outage processed. Cancelled ' + cancelledCount + ' reservations for space: ' + spaceSysId);
    return cancelledCount;
}
```

---

## Best Practices for Recurrence and Cancellations

> [!WARNING]
> **Cap Maximum Recurrences**: Never allow employees to book an infinite daily recurrence without an end date. Limit recurring desk bookings to **30 days** or a **quarter** (12 weeks). This prevents employees from permanently hoarding desks while working from home.

1. **Send Mid-Series Affirmation Reminders**: For long recurring series (e.g., 12-week bookings), send an automated email at Week 6 asking: *"Are you still using this weekly recurring room? Tap here to confirm or release future dates."*
2. **Sync Cancellations to Microsoft 365**: When an employee cancels in ServiceNow, ensure the calendar integration immediately removes the room from the Outlook calendar invite.
3. **Capture Cancellation Reasons**: Provide simple dropdowns (*Meeting moved online, Meeting rescheduled, Sick/Away, Room too small*) when users cancel. This data helps real estate planners understand why spaces are underutilized.

---

## Next Steps

How does ServiceNow keep in sync with Microsoft Exchange, Office 365, and Microsoft Places so that booking a room in Outlook reflects in ServiceNow, and vice versa? In the next lesson, we will explore **Calendar Integration: Outlook, Exchange & Places**.
