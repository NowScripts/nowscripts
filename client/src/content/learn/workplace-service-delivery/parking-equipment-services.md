# Parking Spaces, Equipment & Workplace Extra Services

When an employee plans a visit to the corporate office, their experience begins long before they sit down at a desk. 

Consider an account executive hosting five VIP clients:
* Will they be able to find an **EV charging parking spot** when they arrive at the garage, or will they circle the ramp for twenty minutes?
* When they lead their clients into the boardroom, will the **catered breakfast and hot coffee** be set up on the credenza as requested?
* Will there be a **high-definition portable video projector** and an interactive laser pointer ready for their product demonstration?

In ServiceNow Workplace Reservation Management, a reservation is not limited to four walls and a desk. It encompasses the **entire workplace journey**—including parking stalls, movable hardware equipment, and attached services.

In this lesson, we will explore how to configure and orchestrate Parking Spaces, Reservable Equipment, and Workplace Extra Services.

---

## 1. Parking Space Reservations

In urban corporate centers and sprawling suburban campuses, parking is a premium commodity. Lack of parking certainty is one of the top friction points discouraging employees from visiting the physical office.

```
┌─────────────────────────────────────────────────────────────┐
│                   Workplace Parking Ecosystem               │
+─────────────────────────────────────────────────────────────+
│  STANDARD BAYS           ELECTRIC VEHICLES       SPECIAL ACCESS     │
│  - Covered Parking       - Level 2 Chargers      - ADA Accessible   │
│  - Open Garage Stalls    - DC Fast Chargers      - Visitor / VIP    │
│  - Compact Car Stalls    - Max Charge Limits     - Motorcycle Bays  │
└─────────────────────────────────────────────────────────────┘
```

### Technical Setup of Parking Spaces:
1. **Space Classification in Workplace Core**:
   * Parking garages are created as structures within the location hierarchy: `Campus -> Parking Garage A -> Level 2 -> Stall P-204`.
   * Space Type: Set to `Parking`.
2. **Specialized Attributes**:
   * `is_ev_charging`: Flags spaces with electric charging stations.
   * `charger_type`: *J1772, NACS (Tesla), CCS Combo*.
   * `is_handicapped`: Enforces compliance with disability parking regulations.
3. **Smart Booking Logic**:
   * When an employee reserves a desk for Thursday, ServiceNow can prompt them: *"Do you need a parking stall or EV charger during your visit?"*
   * Booking both in a single click synchronizes their office itinerary.

> [!NOTE]
> **EV Charger Policy**: To prevent employees from parking at EV chargers all day after their battery reaches 100%, organizations configure **EV duration limits** (e.g., maximum 3 hours), after which an automated reminder urges the driver to relocate their vehicle to a standard stall.

---

## 2. Movable Equipment Reservations

Certain specialized tools do not belong to a single room; they move wherever the work happens.

### Common Reservable Equipment Items:
* **Audio/Visual Hardware**: Portable 4K conference webcams, wireless lapel microphones, podcasting kits, high-lumen projectors.
* **Specialized Computing Gear**: Virtual Reality (VR) / Augmented Reality (AR) headsets, test mobile devices (iOS/Android test banks), high-end rendering laptops.
* **Ergonomic Accessories**: Portable sit-stand risers, specialized split keyboards, vertical ergonomic mice.

```mermaid
flowchart LR
    User[Employee] -->|Reserves Room 204 + Portable VR Kit| RSV[sn_wsd_rsv_reservation]
    RSV --> Task[Fulfillment Task:\nIT Equipment Depot]
    Task --> Deliver[Tech drops off VR kit at Room 204 at 8:50 AM]
    Deliver --> Meeting[Meeting Runs: 9:00 AM - 11:00 AM]
    Meeting --> ReturnTask[Tech collects VR kit at 11:05 AM\nInspects & returns to inventory]
```

### Configuring Reservable Equipment:
* Equipment items are stored in `sn_wsd_rsv_reservable_item` with `item_type = equipment`.
* They can be booked as **standalone items** (e.g., checking out a VR headset for three days) or as **add-ons to a room reservation** (e.g., requesting the podcast mic kit inside Studio Room B).
* Integration with **Hardware Asset Management (HAM)** tracks asset tags, serial numbers, warranty dates, and maintenance lifecycles.

---

## 3. Workplace Services (Add-Ons)

When an employee reserves a meeting room, they often need complementary services to ensure their meeting succeeds. ServiceNow represents these via **Workplace Services** (`sn_wsd_rsv_service`):

```
+─────────────────────────────────+        +──────────────────────────────────+
|     Meeting Room Reservation    |        |     Attached Workplace Services  |
|  - Room: Boardroom 101          | 1────* |  1. Catering: Premium Breakfast  |
|  - Date: Friday, 9 AM - 1 PM    |        |  2. Layout: U-Shape with 18 seats|
|  - Host: Director of Sales      |        |  3. Facilities: Pre-meeting wipe |
+─────────────────────────────────+        +──────────────────────────────────+
```

### The Three Standard Service Disciplines:

#### A. Catering & Hospitality
* **Offerings**: Coffee and tea service, boxed deli lunches, hot buffet catering, afternoon refreshments.
* **Dietary Tracking**: Attendees can specify dietary restrictions (Vegan, Gluten-free, Kosher, Nut allergies).
* **Cost Accounting**: The order captures the employee's department billing code or cost center for chargebacks.

#### B. Room Configuration / Furniture Setup
* If an all-hands meeting requires converting a standard open room into a 100-chair theater layout, the organizer attaches the **Room Setup Service**.
* The organizer chooses from predefined room layout diagrams, specifying custom chair arrangements.

#### C. Pre- and Post-Meeting Cleaning
* Essential for executive visits, board meetings, or sensitive lab environments.
* Automatically schedules a janitorial crew 30 minutes before the session to wipe down tables, empty bins, and sanitize whiteboards.

---

## Lead Times and Cut-Off Windows

You cannot order hot sushi catering for forty executives five minutes before a meeting begins! Food preparation and furniture moving require advance notice.

ServiceNow WSD enforces **Service Lead Times** directly in the service definition:

```
+--------------------------------------------------------------------------+
|            Workplace Service Definition: Executive Hot Lunch             |
+--------------------------------------------------------------------------+
|  Service Name:          Executive Hot Buffet Lunch                       |
|  Fulfillment Team:      Catering - Campus Kitchen                        |
|  Lead Time:             24 Hours                                         |
|  Cut-Off Policy:        Orders must be placed or modified 24h prior      |
|  Cancellation Window:   Cancellations permitted up to 12h prior          |
|  Requires Cost Center:  True                                             |
+--------------------------------------------------------------------------+
```

### How Lead Times Protect Operations:
* If an employee books a room for **tomorrow at 10 AM**, the *Hot Lunch Catering* option is automatically greyed out with the explanation: *"Requires 24 hours advance notice."*
* Standard options like *Bottled Water & Coffee* (which only require 2 hours lead time) remain selectable.

---

## Behind the Scenes: Fulfillment Workflows

When a reservation with attached services is submitted, ServiceNow WSD automatically creates child fulfillment records:

```mermaid
sequenceDiagram
    autonumber
    actor Host as Meeting Host
    participant WSD as WSD Reservation Engine
    participant CatTask as Catering Fulfillment Task
    participant FacTask as Facilities Setup Task

    Host->>WSD: Confirms Reservation with Catering & Room Layout
    WSD->>WSD: Validates Lead Times & Space Availability
    WSD->>CatTask: Generates Task for Kitchen: "Prep 12 Boxed Lunches"
    WSD->>FacTask: Generates Task for Handymen: "Arrange U-Shape Layout"
    Note over FacTask: Task scheduled 45 min before meeting
    FacTask-->>WSD: Facilities marks setup complete
    Note over CatTask: Task scheduled 15 min before meeting
    CatTask-->>WSD: Catering marks food delivered
    Note over Host: Meeting occurs seamlessly!
```

### Task Synchronization Rules:
1. **If the Reservation is Rescheduled**: If the meeting moves from 10 AM to 2 PM, all attached service tasks automatically shift their target execution times.
2. **If the Reservation is Cancelled**: If the host cancels the meeting within the allowed cancellation window, all child fulfillment tasks are automatically aborted, and the catering kitchen receives an immediate cancellation alert to halt food preparation.

---

## Best Practices for Services & Equipment

> [!IMPORTANT]
> **Enforce Cost Center Approvals on Catering**: Catering bills add up quickly. Configure Flow Designer to require cost center manager approval for any catering order exceeding an enterprise threshold (e.g., >$150).

1. **Maintain Inventory Counts on Equipment**: Ensure that if your office only owns four portable video projectors, the system prevents a fifth simultaneous reservation.
2. **Define Changeover Buffers for Layout Services**: Never allow back-to-back bookings if a room configuration requires 30 minutes of heavy furniture relocation.
3. **Use Barcode Scanners for Equipment Checkout**: Equip equipment depot technicians with mobile barcode scanners so checking out loaner equipment to an employee updates the asset status instantly.

---

## Next Steps

Now that we understand what spaces, equipment, and services can be reserved, how do we handle scheduling conflicts when multiple people are invited to the same meeting? In the next lesson, we will explore **Availability & Invitee Integration: Real-Time Scheduling**.
