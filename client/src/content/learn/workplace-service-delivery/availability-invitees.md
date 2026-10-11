# Availability & Invitee Integration: Real-Time Scheduling

Have you ever tried scheduling a quarterly business review with six department heads across three time zones, while simultaneously trying to secure an executive conference room equipped with dual video displays?

You open five different calendar tabs, send multiple *"Does 2 PM work for you?"* messages, finally find an hour where everyone is free—only to discover that every conference room in the building is already booked. You start the entire tedious process all over again.

In ServiceNow Workplace Reservation Management, **Availability and Invitee Integration** transforms scheduling from a painful multi-calendar puzzle into a single-pane, real-time coordination engine.

In this lesson, we will explore how WSD queries space schedules, prevents race-condition double-bookings, manages internal vs. external invitees, triggers visitor registration, and leverages "Find My Colleague" features.

---

## The Real-Time Availability Engine

At the core of WRM is a high-performance scheduling calculation engine. When an employee searches for a space, the engine evaluates four concurrent layers of availability in milliseconds:

```
┌─────────────────────────────────────────────────────────────┐
│ Layer 1: Physical Space Schedule                            │
│ Is the room/desk free of existing confirmed reservations?   │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 2: Operating Hours & Maintenance Windows              │
│ Is the building open? Is the space undergoing cleaning?     │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 3: Security & Neighborhood Permissions                │
│ Does the requester have rights to book in this zone?        │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 4: Turnaround / Buffer Times                          │
│ Is there adequate buffer for cleaning and AV check?         │
└─────────────────────────────────────────────────────────────┘
```

### Preventing Double-Booking (Concurrency & Locking)
In a company with tens of thousands of employees, two users might click "Confirm Booking" on the same conference room at the exact same fraction of a second.

How does ServiceNow prevent double-booking?
1. **Optimistic Locking with Database Transaction Isolation**: When a booking request is initiated, ServiceNow places an ephemeral temporary reservation lock on the space record.
2. **Pre-Insert Validation**: A before-insert business rule queries `sn_wsd_rsv_reservation` to verify that no existing active record overlaps with the requested `start_time` and `end_time` interval:
   $$\text{Requested Start} < \text{Existing End} \quad \text{AND} \quad \text{Requested End} > \text{Existing Start}$$
3. If an overlap is detected, the transaction aborts with a user-friendly error: *"Sorry, this room was just confirmed by another user. Here are three nearby alternatives."*

---

## Coordinating Multi-Attendee Meetings

When organizing a group session, booking a room is only half the battle; ensuring all required participants are available is equally critical.

```mermaid
flowchart TD
    Host[Meeting Host] --> Search[Selects Date + Adds 6 Colleagues]
    Search --> FreeBusy[WSD Free/Busy Engine\nQueries Microsoft 365 Exchange]
    Search --> SpaceEngine[WSD Space Engine\nQueries Reservable Rooms]
    
    FreeBusy --> CommonTime[Identifies Common Free Slots:\n- 10:00 AM - 11:00 AM\n- 2:00 PM - 3:00 PM]
    SpaceEngine --> CommonTime
    
    CommonTime --> Recommendation[Recommends Room 302\nFits all 6 + Available at 2:00 PM]
    Recommendation --> OneClick[Host Clicks 'Book & Send Invites'\nServiceNow reserves room & dispatches Outlook invites]
```

### Unified Scheduling Matrix
In the Employee Center and ServiceNow Indoors app, the scheduling interface provides a consolidated timeline view:
* **Green Bars**: Times when all attendees and the selected room are free.
* **Yellow Bars**: Partial availability (e.g., 5 of 6 attendees free).
* **Red Bars**: Hard conflicts (room occupied or key executive busy).

---

## Internal Invitees vs. External Guests

A meeting often involves people outside your corporate organization. WSD handles internal and external invitees with distinct, purpose-built workflows:

```
[ Meeting Reservation Created ]
              │
       ┌──────┴──────────────────────────┐
       ▼                                 ▼
[ Internal Colleagues ]          [ External Guests ]
- Direct calendar invite         - Calendar invite with campus map
- Microsoft Teams RSVP           - Automatic bridge to WSD Visitor Mgmt
- "Sit Near Team" sync           - Pre-registration QR pass sent
```

### The Bridge to Workplace Visitor Management (`sn_wsd_visitor`)
When an external guest’s email domain (e.g., `@acme-partner.com`) is detected in the reservation invitee list:
1. ServiceNow automatically creates an expected **Visitor Invitation** record in `sn_wsd_visitor_invitation`.
2. The guest receives an automated branded email containing:
   * Meeting time and building address.
   * Parking instructions and directions.
   * A personal QR code to bypass the check-in queue at the reception kiosk.
3. The front-desk security guard's dashboard shows the expected arrival time linked directly to the conference room reservation.

---

## "Find My Team" & "Sit Near Colleagues"

One of the greatest motivators for employees visiting the physical office is the opportunity to connect with peers. Nothing is more demotivating than commuting to an office only to realize your entire team worked from home or sat on another floor.

ServiceNow Indoors incorporates social workplace intelligence:

```
+--------------------------------------------------------------------------+
|                 ServiceNow Indoors: Find My Colleagues                   |
+--------------------------------------------------------------------------+
|  Followed Colleagues Sitting In Office Today:                            |
|                                                                          |
|  ● Sarah Jenkins (Product Design)                                        |
|    Desk: Floor 3 - Desk 312 (Design Neighborhood)                        |
|    Status: Checked In (9:00 AM - 5:00 PM)                                |
|    [ Book Adjacent Desk (Desk 311) ]                                     |
|                                                                          |
|  ● David Chen (Engineering Lead)                                         |
|    Desk: Floor 3 - Desk 315                                              |
|    Status: Reserved                                                      |
+--------------------------------------------------------------------------+
```

### How "Sit Near Team" Works:
1. Employees mark teammates as **Favorites** or declare their primary working group.
2. When booking a desk, the interactive 2D floor map highlights where teammates have active reservations with distinct avatar pins.
3. The employee can tap any neighboring green desk to immediately book adjacent seating.

> [!NOTE]
> **Privacy First**: Employees maintain granular control over their visibility. In their user profile, an employee can toggle **Privacy Mode** (*Show my location to everyone, Show only to my team, or Hide my location*) to protect personal preferences.

---

## Neighborhood-Based Availability Rules

To prevent cross-department contention, organizations configure **Neighborhood Access Restrictions**:

```javascript
// Example Script Include condition evaluating user neighborhood access
var NeighborhoodAccessValidator = Class.create();
NeighborhoodAccessValidator.prototype = {
    initialize: function() {},

    canUserBookSpace: function(userSysId, spaceSysId) {
        var grSpace = new GlideRecord('sn_wsd_core_space');
        if (!grSpace.get(spaceSysId)) return false;

        var neighborhoodId = grSpace.getValue('neighborhood');
        if (!neighborhoodId) return true; // Open unassigned space

        // Check if user is a member of the space's assigned neighborhood
        var grMember = new GlideRecord('sn_wsd_core_neighborhood_member');
        grMember.addQuery('neighborhood', neighborhoodId);
        grMember.addQuery('user', userSysId);
        grMember.setLimit(1);
        grMember.query();

        return grMember.hasNext();
    },

    type: 'NeighborhoodAccessValidator'
};
```

If an unauthorized user attempts to book a workstation in a restricted neighborhood, the availability engine automatically hides the space or flags it as unavailable.

---

## Best Practices for Availability & Scheduling

1. **Synchronize with Microsoft 365 / Google Workspace**: Always ensure your WSD instance is integrated with your enterprise calendar provider to keep free/busy data synchronized in real time.
2. **Limit Max Capacity Warnings**: Configure soft-warnings when a meeting organizer books an oversized room (e.g., booking a 20-person room for 2 people) to encourage considerate space usage.
3. **Allow Flexible Invitee Changes**: Make sure organizers can add or remove invitees from an existing reservation without having to cancel and recreate the entire booking.

---

## Next Steps

Now that we know how reservations are scheduled and how invitees are coordinated, what happens to the reservation record throughout its operational life? In the next lesson, we will explore **The Reservation Lifecycle: From Request to Completion**.
