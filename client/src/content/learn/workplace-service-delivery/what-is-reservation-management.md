# What is Workplace Reservation Management?

Imagine this familiar scenario: An employee commutes 45 minutes into the office on a Tuesday for a day of cross-functional collaboration. When they arrive on their floor, every single desk appears occupied or covered with coats and laptops. They wander from floor to floor, laptop bag in hand, growing more frustrated by the minute.

Meanwhile, on the other side of the building, three 12-person conference rooms sit completely empty with the lights off—even though the digital calendar outside shows them booked solid all day!

This is the dual dilemma of the modern hybrid office: **frustrated employees playing "musical chairs" to find a desk**, while **costly corporate real estate sits empty due to "ghost bookings"**.

To solve this challenge, ServiceNow built **Workplace Reservation Management (WRM)**.

---

## What is Workplace Reservation Management?

**Workplace Reservation Management** is a core scoped application (`sn_wsd_rsv`) within the ServiceNow Workplace Service Delivery suite. It provides a flexible, self-service booking engine that allows employees, contractors, and visitors to reserve any physical workplace asset or service:

```
+--------------------------------------------------------------------------+
|                 The Workplace Reservation Ecosystem                      |
+--------------------------------------------------------------------------+
|  SPACES                    EQUIPMENT                  AMENITIES          |
|  - Hot Desks & Hoteling    - Dual Monitors            - Parking Bays     |
|  - Conference Rooms        - Video Conference Kits    - EV Chargers      |
|  - Collaboration Lounges   - VR / AR Lab Headsets     - Day Lockers      |
|  - Executive Boardrooms    - Portable Whiteboards     - Quiet Focus Pods |
+--------------------------------------------------------------------------+
                                    │
                                    ▼
+--------------------------------------------------------------------------+
|  WORKPLACE SERVICES (ADD-ONS)                                            |
|  - Catering & Coffee Service          - Special Room Layout / Setup      |
|  - Pre-Meeting Deep Cleaning          - IT Audio/Visual On-Site Tech     |
+--------------------------------------------------------------------------+
```

Rather than treating desks, rooms, and equipment as disconnected entities, WRM orchestrates them into a unified, frictionless employee reservation journey.

---

## Why Modern Enterprises Need WRM

In the pre-hybrid era, workplace planning was simple: if a company had 1,000 employees, it built 1,000 desks. 

Today, hybrid work policies mean attendance fluctuates wildly throughout the week:
* **Tuesdays and Thursdays**: 85% office occupancy (peak demand, high competition for collaborative spaces).
* **Mondays and Fridays**: 30% office occupancy (vast expanses of unused desks).

```
   100% ┼
        │           ╭─────╮                 ╭─────╮
    80% ┼           │ Tue │                 │ Thu │
        │           │ 85% │                 │ 82% │
    60% ┼     ╭─────┴─────┴─────╮     ╭─────┴─────┴─────╮
        │     │       Mon       │     │       Wed       │
    40% ┼     │       35%       │     │       62%       │
        │     │                 │     │                 │     ╭─────╮
    20% ┼     │                 │     │                 │     │ Fri │
        │     │                 │     │                 │     │ 25% │
     0% ┴─────┴─────────────────┴─────┴─────────────────┴─────┴─────┴──
```

Without a sophisticated reservation system:
1. **Companies overpay for real estate**: Maintaining empty floor space costs thousands of dollars per seat annually in rent, heating, and janitorial services.
2. **Employees waste time**: Workers spend an average of 15 to 20 minutes searching for available desks and meeting spaces when they arrive at the office.
3. **Collaboration breaks down**: Teams fail to coordinate which days they will work together, resulting in employees coming into an empty office only to sit on Zoom all day.

> [!NOTE]
> **Key Business Outcome**: By implementing ServiceNow WRM, organizations routinely achieve a **15% to 30% reduction in real estate square footage** while simultaneously boosting employee satisfaction by guaranteeing available spaces.

---

## Omni-Channel Booking: Where and How Users Reserve

A successful reservation system must integrate directly into the tools employees already use every day. If workers have to remember an obscure web link, adoption fails.

ServiceNow WRM delivers a truly omnichannel experience:

```mermaid
flowchart TD
    User[Hybrid Employee] --> CH1[1. ServiceNow Indoors Mobile App\nVisual Map Booking & Geolocation]
    User --> CH2[2. Employee Center Pro Portal\nUnified Web Catalog & Dashboard]
    User --> CH3[3. Microsoft Outlook Add-in\nBook Room & Desks while sending calendar invites]
    User --> CH4[4. Microsoft Teams / Slack Bot\nNow Assist GenAI Conversational Booking]
    User --> CH5[5. Room Display Panels & Kiosks\nPhysical Touchscreens outside conference rooms]
    
    CH1 --> Core[sn_wsd_rsv_reservation\nCore Reservation Engine]
    CH2 --> Core
    CH3 --> Core
    CH4 --> Core
    CH5 --> Core
```

1. **ServiceNow Indoors Mobile App**: The ultimate on-the-go tool. Employees can view interactive 2D/3D floor maps, search for their colleagues to see where they are sitting, and tap an available green desk icon to book it in two clicks.
2. **Employee Center Pro Portal**: A desktop web portal where employees can schedule their entire week's office itinerary, book parking stalls, reserve desks next to their team, and order meeting room catering.
3. **Microsoft Outlook & 365 Integration**: Employees create an event in Outlook calendar and use the native ServiceNow Add-in to filter and attach available rooms, synchronizing the invitation in real time.
4. **Virtual Agent & Now Assist**: Employees type conversational prompts into Teams: *"Book a quiet focus pod near the window on Floor 3 for tomorrow from 1 PM to 4 PM."*
5. **Physical Room Displays (Digital Signage)**: Hardware touchscreens outside meeting rooms (Crestron, Logitech, Neat, or iPad displays) showing live green/red availability, current meeting titles, and a one-touch **Reserve Now** button.

---

## Core Technical Architecture & Data Model

Workplace Reservation Management relies on several tightly integrated tables within the `sn_wsd_rsv` and `sn_wsd_core` scopes:

```
+─────────────────────────────────+        +──────────────────────────────────+
|      sn_wsd_core_space          |        |    sn_wsd_rsv_reservable_item    |
|   (Physical Room / Desk / Area) | 1────1 |   (Reservable Configuration)     |
|   - Square Footage, Capacity    |        |   - Advance booking window       |
|   - Neighborhood, Floor, Wing   |        |   - Auto-cancellation rules      |
+─────────────────────────────────+        +──────────────────────────────────+
                                                            │
                                                            │ 1
                                                            │
                                                            │ *
+─────────────────────────────────+        +──────────────────────────────────+
|   sn_wsd_rsv_service_order      |        |     sn_wsd_rsv_reservation       |
|  (Attached Catering / Layout)   | *────1 |   (The Actual Booking Record)    |
|  - Catering Menu, Coffee Setup  |        |   - Start / End Time, State      |
|  - Lead Time, Special Notes     |        |   - Reserved For, Check-in status|
+─────────────────────────────────+        +──────────────────────────────────+
```

### Table Breakdown:

| Table Name | Display Label | Purpose |
| :--- | :--- | :--- |
| `sn_wsd_rsv_reservation` | Workplace Reservation | Stores the core booking: who booked it, what space, start/end timestamps, and lifecycle status. |
| `sn_wsd_rsv_reservable_item` | Reservable Module / Item | Defines the policies governing how a space can be booked (e.g., maximum booking length, approval requirements). |
| `sn_wsd_rsv_service` | Workplace Service | Defines ancillary services (e.g., Catering, Room Layout, Cleaning) that can be added to a reservation. |
| `sn_wsd_rsv_service_order` | Service Order | Stores the specific service request attached to an active reservation. |

---

## Strategic Governance: Reservation Rules

To prevent individuals from hoarding large conference rooms for solo phone calls or booking a desk every day for six months straight, administrators configure **Reservation Rules**:

* **Advance Booking Limit**: Restricts how far into the future reservations can be made (e.g., desks can only be booked up to 14 days in advance; large event rooms can be booked up to 90 days).
* **Maximum Duration Limit**: Caps the length of a single booking (e.g., a maximum of 4 consecutive hours for a collaborative conference room).
* **Buffer Times (Turnaround / Cleaning)**: Automatically blocks out 15 or 30 minutes between consecutive meetings to allow facilities to clean the room or reset the furniture layout.
* **Neighborhood Seating Restrictions**: Restricts specific desk clusters so that only members of the *Engineering Team* can book them on Mondays, while *Marketing* has exclusive access on Tuesdays.

---

## Summary Checklist: Understanding WRM

* [x] **Solves Modern Hybrid Pain Points**: Eliminates desk anxiety for employees while drastically reducing real estate waste and ghost bookings for the enterprise.
* [x] **Holistic Reservation Scope**: Manages not just desks and rooms, but parking, lockers, specialty lab equipment, and attached catering/AV services.
* [x] **Omni-Channel Ubiquity**: Allows employees to reserve across Mobile, Web, Microsoft Outlook, Teams, and physical room touchscreens.
* [x] **Policy Governance**: Protects real estate with automated rules, booking windows, buffer times, and auto-cancellations.

In the next lesson, we will explore the detailed setup and differences between **Desks and Meeting Rooms**.
