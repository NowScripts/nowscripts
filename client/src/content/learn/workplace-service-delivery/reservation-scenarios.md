# Real-World Reservation Scenarios & Solutions

To truly understand how ServiceNow Workplace Reservation Management operates at enterprise scale, let's look beyond individual configuration forms and examine four realistic, end-to-end operational scenarios.

In this lesson, we will follow the complete digital and physical journeys of real workplace interactions: from team planning and executive catering to automated ghost booking recovery and emergency facility shutdowns.

---

## Scenario 1: The Hybrid Team Collaboration Day

### The Business Context
Priya, an engineering manager leading a team of 8 software developers, wants to organize an in-person "Sprint Architecture & Brainstorming Day" on Thursday at the Chicago downtown campus. 

She needs:
1. Eight adjacent desks in the **Engineering Neighborhood** so her developers can code together in the morning.
2. A 10-person collaboration room with a digital whiteboard from 1:00 PM to 4:00 PM for the afternoon brainstorming session.
3. Afternoon coffee and boxed sandwiches delivered to the room at 1:30 PM.

```
[ Priya Plans Team Day in ServiceNow Indoors ]
                     │
       ┌─────────────┴─────────────┐
       ▼                           ▼
[ Books 8 Desks in Cluster ]    [ Books Conf Room 304 + Sandwiches ]
- Desks 310 - 317               - Capacity: 10 people
- Neighborhood: Engineering     - Service: Catering (Boxed Lunches)
- Team notified in MS Teams     - Cost Center: Eng-10492
```

### Technical Workflow Walkthrough

| Step | Technical Platform Action | Table / Integration |
| :--- | :--- | :--- |
| **1. Cluster Desk Booking** | Priya opens the ServiceNow Indoors interactive floor map, navigates to Floor 3, and selects the *Engineering Neighborhood*. Using the **Multi-Desk Booking** feature, she selects Desks 310 through 317 for Thursday (8:00 AM – 5:00 PM) and assigns each desk to a team member's user profile. | `sn_wsd_rsv_reservation` (8 records inserted with `reserved_for` set to each team member). |
| **2. Room & Service Selection** | She searches for meeting rooms available from 1:00 PM – 4:00 PM with attributes: `digital_whiteboard == true` and `min_capacity >= 10`. Room 304 matches. In the checkout drawer, she selects the **Hospitality Service**: *Boxed Sandwiches & Coffee Service (8 qty)*, specifying dietary requests (2 vegetarian). | Inserts room booking into `sn_wsd_rsv_reservation`; inserts catering order into `sn_wsd_rsv_service_order`. |
| **3. Lead Time & Cost Center** | The system verifies that the catering order meets the 24-hour lead time requirement. The total cost ($160) is charged to Priya's department cost center (`Eng-10492`). | Auto-approved as cost is below the $250 manager approval threshold. |
| **4. Fulfillment Task Generation** | Flow Designer triggers a fulfillment task for the campus catering contractor: *"Prepare and deliver 8 boxed lunches to Room 304 by 1:15 PM on Thursday."* | Record created in `sn_wsd_rsv_service_task` assigned to *Campus Food Services*. |
| **5. The Day of the Event** | On Thursday morning, Priya and her 7 engineers arrive at the office. As each engineer taps their security badge at the lobby turnstile, their individual desk reservation is automatically marked **Checked In**. | State transitions from `2 (Confirmed)` to `3 (In Progress)`. |
| **6. The Afternoon Meeting** | At 1:00 PM, Priya taps **Start Meeting** on the digital touchscreen outside Room 304. At 1:15 PM, the catering team delivers fresh sandwiches. The session completes on time with zero friction. | State transitions to `4 (Completed)`. |

---

## Scenario 2: Executive Boardroom Setup with Financial Approval

### The Business Context
Marcus, an Executive Assistant, needs to book the 24-person Executive Boardroom on the 10th floor for an all-day Board of Directors meeting next month. He requests a custom **U-Shape Boardroom Layout**, dedicated **on-site A/V technician support**, and **premium hot executive catering ($1,200)**.

```mermaid
sequenceDiagram
    autonumber
    actor EA as Executive Assistant
    participant WSD as WSD Reservation Engine
    actor Dir as Facilities Director
    participant Cat as Premium Catering Vendor
    participant AV as AV Field Tech

    EA->>WSD: Requests Exec Boardroom ($1,200 Catering)
    WSD->>WSD: Flags: Moderated Space + Cost > $500
    WSD->>Dir: Sends Approval Request via Teams / Email
    Dir->>WSD: Clicks "Approve"
    WSD->>EA: Confirms Boardroom Reservation & Syncs Outlook
    WSD->>Cat: Creates Catering Work Order ($1,200 PO)
    WSD->>AV: Creates AV Support Task: "Pre-flight test board audio/video"
    Note over AV: Tech tests dual screens at 7:30 AM
    Note over Cat: Kitchen delivers breakfast at 8:00 AM
    Note over EA: Board meeting executes flawlessly
```

### Technical Workflow Walkthrough

1. **Moderated Space Gate**: Because the Executive Boardroom is flagged as `requires_approval = true`, the reservation enters state `1 (Awaiting Approval)`.
2. **Multi-Condition Approval Flow**:
   * Flow Designer inspects the booking: Space is executive level AND catering cost is $1,200.
   * Approval task routes to the **Workplace Operations Director**.
3. **Approval & Task Scheduling**:
   * Upon director approval, the reservation state transitions to `2 (Confirmed)`.
   * The system syncs with the Microsoft 365 room mailbox via Graph API, marking the room busy in Outlook.
   * Flow Designer generates two sequential setup tasks:
     * **Task A (Facilities)**: Reconfigure boardroom chairs into the executive U-shape 1 hour before meeting start.
     * **Task B (AV Support)**: Run soundboard and video conference diagnostic tests 30 minutes before meeting start.
4. **Execution**: Both fulfillers complete their preparation checklists on their mobile devices, ensuring the executive room is pristine when the CEO walks in.

---

## Scenario 3: The Ghost Booking Recovery (Auto-Release in Action)

### The Business Context
David, a project manager, booked the 6-person Focus Room 204 from 10:00 AM to 11:30 AM for a meeting with his vendor. At 9:30 AM, the vendor contacts David asking to meet over Microsoft Teams instead. David joins the Teams call from home and completely forgets to cancel his physical room reservation.

Meanwhile, at 10:05 AM, Elena is walking down the 2nd-floor hallway with two colleagues looking for an available room to resolve an urgent production incident.

```
[ 10:00 AM: David's Meeting Starts - Room Empty ]
                      │
                      ▼
[ 10:00 AM: WSD Sends Push Check-In Notification to David ]
                      │
                      ▼
[ 10:10 AM: 5-Minute Warning Sent - Still No Check-In ]
                      │
                      ▼
[ 10:15 AM: 15-Minute Grace Period Expires! ]
                      │
                      ▼
[ WSD Auto-Cancels David's Reservation -> Room Turns GREEN ]
                      │
                      ▼
[ 10:16 AM: Elena Sees Green Display -> Taps "Reserve Now" ]
```

### Technical Platform Mechanics

1. **Start Timestamp**: At 10:00 AM, the reservation enters the scheduled window. State remains `2 (Confirmed)`.
2. **Automated Notification**: ServiceNow Indoors sends David an actionable notification: *"Your reservation for Room 204 has started. Tap here to check in."*
3. **Scheduled Job Execution**: At 10:15 AM, the scheduled job `Workplace Auto Release Engine` runs:
   * It detects that Room 204 has `auto_cancellation_enabled == true` with a 15-minute grace window.
   * `sn_wsd_rsv_reservation` has `state == 2` and `start_time <= 10:00 AM`.
4. **The Bump / Cancellation**:
   * The scheduled job sets `state = 8 (Cancelled)` with cancellation reason: *"Auto-released: No check-in recorded within 15 minutes."*
   * An outbound call updates the external Crestron room display panel from **Red ("Reserved - David")** to **Green ("Available")**.
   * An email is sent to David informing him that his unutilized space was returned to the enterprise pool.
5. **Walk-In Claim**: At 10:16 AM, Elena spots the green room panel, taps **Reserve Now** on the touchscreen for 45 minutes, and walks into the room with her team!
6. **Business Result**: A wasted meeting room was saved and repurposed within 60 seconds, eliminating real estate waste.

---

## Scenario 4: Urgent Facility Maintenance Room Pre-emption

### The Business Context
At 1:15 PM on a Tuesday, an overhead fire sprinkler pipe develops a pinhole leak on the 4th floor, spraying mist over Conference Rooms 401, 402, and 403. Facilities engineers shut off the local isolation valve, but the carpet is soaked and industrial drying fans must be deployed for the next 48 hours.

Twelve different employee meetings are scheduled across those three rooms over the next two days.

```mermaid
flowchart TD
    Leak[Water Leak Detected in Rooms 401, 402, 403] --> Maint[Facilities Sets Space Status:\n'Out of Service' for 48 Hours]
    Maint --> OutageFlow[WSD Emergency Relocation Subflow]
    
    OutageFlow --> Query[Queries 12 Conflicting Reservations]
    Query --> Loop{For Each Reservation:}
    
    Loop --> CheckAlt{Comparable Room Free\non Floor 3 or 5?}
    CheckAlt -->|Yes: Room Found| AutoMove[Move Reservation to New Room\nSend Update to Host & Calendar Sync]
    CheckAlt -->|No Space Free| AutoCancel[Cancel Reservation\nSend Apology & MS Teams Bridge Link]
```

### Technical Platform Mechanics

1. **Setting Space Out of Service**: The Workplace Coordinator opens **Workplace Central**, navigates to the floor map, selects Rooms 401, 402, and 403, and updates operational status to `Out of Service` with an effective window of 48 hours.
2. **Emergency Subflow Execution**: Flow Designer detects the change in space operational status and triggers `WSD - Space Outage Relocation Subflow`.
3. **Querying Impacted Reservations**:
   ```javascript
   var grRsv = new GlideRecord('sn_wsd_rsv_reservation');
   grRsv.addQuery('space', 'IN', 'room401_id,room402_id,room403_id');
   grRsv.addQuery('state', 'IN', '1,2');
   grRsv.addQuery('start_time', '<=', outageEndGDT);
   grRsv.addQuery('end_time', '>=', outageStartGDT);
   grRsv.query();
   ```
4. **Automated Intelligent Relocation**:
   * For 9 of the 12 meetings, the system discovers comparable rooms with equal or greater capacity on Floor 3 and Floor 5.
   * The subflow updates `space` to the new room, updates the Microsoft Graph calendar event, and notifies the host: *"Notice: Due to emergency maintenance, your 2:00 PM meeting has been automatically relocated from Room 401 to Room 305."*
5. **Handling Hard Conflicts**:
   * For the remaining 3 meetings where no physical space of adequate size is free on campus, the subflow cancels the reservation and automatically provisions a Microsoft Teams conference bridge link, sending an apologetic advisory notice to the organizers.

---

## Key Lessons from Live WSD Implementations

1. **Automation Protects Real Estate ROI**: Features like auto-release, grace periods, and early check-out consistently recover **20% to 30% of otherwise lost capacity**.
2. **Bi-Directional Calendar Sync is Non-Negotiable**: If changes made in Outlook do not immediately reflect on room panels, employees will stop trusting the system and revert to verbal arguments in the hallway.
3. **Graceful Handling of Edge Cases**: When leaks, maintenance, or executive pre-emptions occur, automated relocation flows ensure business continuity without burdening workplace staff with dozens of manual phone calls.

---

## Module 4 Summary & What You Have Achieved

Congratulations on completing **Module 4: Workplace Reservation Management**!

Across these nine lessons, you have mastered:
* The core architecture and data model of Workplace Reservation Management (`sn_wsd_rsv`).
* Configuring desks, neighborhoods, and multi-layout meeting rooms.
* Managing parking spaces, reservable equipment, and catering/layout services.
* Real-time availability engines, invitee handling, and "Find My Team" features.
* The complete reservation lifecycle and approval governance.
* Eliminating ghost bookings via QR codes, room display panels, and auto-cancellations.
* Advanced recurring reservation schedules and conflict resolution.
* Enterprise bi-directional integration with Microsoft Outlook, Exchange, and Microsoft Places.
* Real-world architectural problem solving for hybrid enterprise workforces.

You are now fully equipped to design, implement, and administer enterprise-grade Workplace Service Delivery solutions on the ServiceNow platform!
