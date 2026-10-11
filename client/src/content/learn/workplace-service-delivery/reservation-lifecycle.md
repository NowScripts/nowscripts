# The Reservation Lifecycle: From Request to Completion

A workplace reservation is much more than a static timestamp on a calendar. It is a live operational entity that interacts with building security systems, digital door panels, cleaning schedules, and employee presence detection.

From the second a booking is initialized until the meeting concludes and the room is released for the next group, the reservation moves through a structured state lifecycle inside the `sn_wsd_rsv_reservation` table.

In this lesson, we will explore the **Workplace Reservation Lifecycle**, dissect each state transition, examine approval gates for high-profile spaces, and understand how the system manages completed versus abandoned bookings.

---

## The Reservation State Machine

The lifecycle of a reservation in ServiceNow Workplace Service Delivery follows a defined state transition model:

```mermaid
stateDiagram-v2
    [*] --> Draft: User begins booking
    Draft --> AwaitingApproval: Requires moderation / manager sign-off
    Draft --> Confirmed: Auto-approved / Instant booking
    
    AwaitingApproval --> Confirmed: Approver accepts
    AwaitingApproval --> Rejected: Approver denies
    
    Confirmed --> InProgress: User checks in (QR, Mobile, Sensor)
    Confirmed --> Cancelled: User cancels
    Confirmed --> NoShow: Auto-cancelled (Failed to check in)
    
    InProgress --> Completed: Meeting ends or user checks out early
    InProgress --> Cancelled: Emergency bump
    
    Rejected --> [*]
    NoShow --> [*]
    Cancelled --> [*]
    Completed --> Closed: Background job archive
    Closed --> [*]
```

---

## Deep Dive into Lifecycle States

Let's examine what happens within the platform and across physical office systems during each phase:

### 1. Draft (State 0)
* **What happens**: The user selects a time and space in the portal or mobile app. The record is created in a temporary draft state.
* **System Action**: A soft lock is placed on the space to prevent another user from booking the identical time slot during checkout. If the user abandons the form for more than 15 minutes, the draft record is cleared and the lock released.

### 2. Awaiting Approval (State 1)
* **When is it triggered?**
  * The space is flagged as **Moderated** (e.g., the 100-person auditorium or the CEO's boardroom).
  * The reservation spans outside standard operating hours (e.g., weekend access).
  * The booking includes expensive catering services exceeding monetary approval limits.
* **System Action**: An approval task is routed to the Workplace Coordinator or Room Owner. The space is temporarily held in a pending state. If approved, it moves to **Confirmed**; if rejected, the hold is removed and the user is notified with the rejection reason.

### 3. Confirmed / Reserved (State 2)
* **What happens**: The reservation is officially locked in.
* **System Action**:
  * The reservation appears on the user's schedule in the ServiceNow Indoors app.
  * An `iCalendar (.ics)` invite is dispatched to the user's Microsoft Exchange / Outlook calendar.
  * The physical touchscreen display outside the meeting room turns red or shows the meeting title and host name.
  * Any attached catering or room layout fulfillment tasks are scheduled.

---

### 4. In Progress / Checked In (State 3)
* **How it triggers**: The user physically arrives and checks in via:
  * Scanning the desk or room door QR code using the ServiceNow Indoors mobile app.
  * Tapping **Start Meeting** on the Crestron / Neat touchscreen panel outside the door.
  * Tapping their RFID security badge at the floor turnstile.
  * Automatic detection by an IoT ceiling occupancy sensor.
* **System Action**:
  * State transitions to **In Progress**.
  * The auto-cancellation timer is immediately disarmed.
  * The physical room panel illuminates solid red with an indicator: *"Meeting In Session"*.

---

### 5. Completed (State 4) & Closed (State 7)
* **When it occurs**:
  * **Natural Expiration**: The reservation reaches its scheduled end time (e.g., 3:00 PM).
  * **Early Check-Out**: The meeting wraps up 20 minutes early. The host taps **End Early & Release** on the room display panel.
* **System Action**:
  * The space instantly reverts to **Available (Green)**, allowing colleagues to book it for spontaneous discussions.
  * If post-meeting sanitization is configured, a rapid cleaning task is dispatched to the floor porter.

---

### 6. No-Show / Auto-Cancelled (State 8)
* **The "Ghost Booking" Safety Net**:
  * If the host does not check in within the configured window (e.g., 10 or 15 minutes past the start time), the system automatically updates the state to **Cancelled (No-Show)**.
  * The room is immediately freed for general use, and an educational email is sent to the host: *"Your reservation for Room 302 was automatically cancelled because no check-in was recorded within 15 minutes."*

---

## State Transition Matrix

The table below summarizes the technical triggers and notifications across each state:

| From State | To State | Trigger / Cause | Primary Table Updated | Notifications Fired |
| :--- | :--- | :--- | :--- | :--- |
| **Draft** | **Confirmed** | Instant book without approval rules | `sn_wsd_rsv_reservation` | Calendar invite (.ics) sent to host |
| **Draft** | **Awaiting Approval** | Moderated space rule matched | `sysapproval_approver` | Approval request sent to Workplace Host |
| **Awaiting Approval** | **Confirmed** | Coordinator clicks Approve | `sn_wsd_rsv_reservation` | "Reservation Approved" email to host |
| **Awaiting Approval** | **Cancelled** | Coordinator clicks Reject | `sn_wsd_rsv_reservation` | Rejection reason notification sent |
| **Confirmed** | **In Progress** | Host checks in via QR / Panel / App | `sn_wsd_rsv_reservation` | Room display updates to "In Session" |
| **Confirmed** | **Cancelled (No-Show)** | Check-in window expires (15m) | `sn_wsd_rsv_reservation` | "Reservation auto-released" notice |
| **In Progress** | **Completed** | Meeting end time reached or early exit| `sn_wsd_rsv_reservation` | Cleaning task created if required |

---

## Moderation & Approval Gate Architecture

In enterprise offices, certain spaces cannot be open for unmoderated booking:

```
[ User Requests Executive Boardroom ]
                 │
                 ▼
[ WSD Evaluates Reservable Item Rule ]
  Space: 'Executive Boardroom A'
  Rule: requires_approval == true
  Approver Group: 'Workplace Operations - VIP Coordinators'
                 │
                 ▼
    [ Flow Designer: Approval Gate ]
                 │
      ┌──────────┴──────────┐
      ▼                     ▼
[ Approved ]          [ Rejected ]
State: Confirmed     State: Cancelled
Calendar synced      User informed: "Room reserved for Board of Directors"
```

### Scripting Approval Logic in Flow Designer
Instead of hardcoding single approvers, modern implementations use **Decision Tables** based on attendee count and VIP status:
* If the reservation host is a C-Suite executive (`user.vip == true`), **auto-approve** instantly.
* If a general employee books the space for an external customer event, require approval from the **Campus Workplace Manager**.

---

## Best Practices for Lifecycle Management

1. **Keep Auto-Cancel Windows Reasonable**: 
   * For **desks**, a 30 to 45-minute check-in window is ideal (accounting for traffic delays).
   * For **meeting rooms**, a 10 to 15-minute window is standard (if a group hasn't arrived 10 minutes into a 30-minute meeting, they aren't coming).
2. **Enable Gentle Check-In Reminders**: Send an actionable mobile push notification 5 minutes before the meeting starts: *"Tap here to check in to Room 204."* This drastically cuts down on accidental no-shows.
3. **Reward Good Workplace Citizenship**: Use Workplace Central analytics to track no-show rates by department. Managers can see which teams frequently abandon reservations, encouraging better workplace hygiene.

---

## Next Steps

The check-in step is the most critical milestone in preventing ghost bookings. In the next lesson, we will deep dive into **Check-In and Check-Out Mechanics**.
