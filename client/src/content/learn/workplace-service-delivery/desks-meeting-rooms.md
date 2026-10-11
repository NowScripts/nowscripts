# Desks and Meeting Rooms: Reservation Architecture & Configuration

In any physical office, desks and meeting rooms represent the primary real estate assets employees interact with daily. However, managing a shared work environment is not as simple as flipping a switch to make every desk reservable.

A software engineer needs a dual-monitor workstation with high-speed wired Ethernet in a quiet focus zone. An executive team needs an acoustically isolated boardroom with Microsoft Teams Rooms video conferencing. A sales team needs high-energy collaborative pods near natural light.

In this lesson, we will explore the core configuration models for **Desks and Meeting Rooms** in ServiceNow Workplace Reservation Management, examine the differences between hot desking, hoteling, and dedicated seating, configure room layouts, and define space attributes.

---

## Seating Models: Hot Desking vs. Hoteling vs. Dedicated Seating

Organizations use three primary models to allocate desk space to their workforce:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Hot Desking (Ad-Hoc / First-Come, First-Served)          │
│    - Employee arrives at the office, scans QR code on desk  │
│    - Space claimed on demand without advance planning       │
└─────────────────────────────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 2. Hoteling (Advance Reservation Model)                     │
│    - Employee reserves desk days or weeks in advance        │
│    - Guarantees seating before making the morning commute   │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 3. Dedicated / Assigned Seating (Fixed Workstations)        │
│    - Permanently assigned to a specific individual          │
│    - Excluded from the public reservable pool               │
└─────────────────────────────────────────────────────────────┘
```

### Detailed Comparison:

| Feature | Hot Desking | Hoteling | Dedicated / Assigned |
| :--- | :--- | :--- | :--- |
| **Booking Window** | Immediate (0–1 hour ahead) | Up to 14–30 days in advance | None (Permanently allocated) |
| **Typical User** | Field sales, mobile consultants | Hybrid employees coming 1–3 days/wk | Executive assistants, hardware lab staff |
| **Desk-to-Employee Ratio** | 1 : 4 or higher | 1 : 2.5 to 1 : 1.5 | 1 : 1 |
| **ServiceNow WSD Setup** | Reservable Item enabled; instant mobile QR check-in | Reservable Item enabled with advance booking window | `assigned_to` populated on Space record; excluded from Reservable pool |

> [!TIP]
> **Hybrid Success Strategy**: Most forward-looking companies employ a **blended ratio**: 10% dedicated (executives, secure finance/legal, specialized lab engineers), 70% hoteling (reserved in advance by hybrid staff), and 20% hot desking (unreserved walk-in desks for travelers and last-minute visitors).

---

## Desks: Neighborhoods and Clusters

To prevent employees from feeling alienated in a vast sea of anonymous desks, ServiceNow WSD utilizes **Workplace Neighborhoods** (`sn_wsd_core_neighborhood`).

```
                    [ 4th Floor - Floor Plan ]
  ┌─────────────────────────────────┬─────────────────────────────────┐
  │   Neighborhood: "Engineering"   │      Neighborhood: "Marketing"  │
  │   - Restricted to IT & Dev      │      - Restricted to Sales & Mkt│
  │   - Quiet zone rules            │      - Collaborative lounge     │
  │   - Desks 401 - 440             │      - Desks 441 - 480          │
  └─────────────────────────────────┴─────────────────────────────────┘
```

### Why Neighborhoods Matter:
1. **Preserving Team Culture**: Software engineers can sit near their product managers, while customer support representatives with noisy headsets sit in acoustically insulated zones.
2. **Dynamic Policy Restrictions**: In ServiceNow, an administrator can restrict a neighborhood so only users belonging to the `sn_wsd_core_neighborhood_member` group can book desks within that zone.
3. **Flexible Overflow**: If the Marketing neighborhood is 100% full, the system can automatically unlock overflow seating in adjacent neighborhoods.

---

## Meeting Rooms: Configurations, Capacities, and Changeovers

Meeting rooms are much more complex than desks. A 50-person conference room might be arranged as a **Boardroom** on Monday morning, a **Classroom** on Tuesday afternoon, and a **Theater** on Friday for an all-hands meeting.

```
                    [ Large Multi-Purpose Room 101 ]
                                  │
         ┌────────────────────────┼────────────────────────┐
         ▼                        ▼                        ▼
  [ Configuration A ]      [ Configuration B ]      [ Configuration C ]
      Boardroom                 Classroom                 Theater
     Max: 20 people            Max: 35 people            Max: 60 people
  U-shape table + chairs    Rows of tables + chairs     Rows of chairs only
```

### Key Technical Parameters for Rooms:

1. **Capacity & Overflow Rules**:
   * Minimum and maximum attendee thresholds. If a user tries to book a 24-person executive boardroom for a 1-on-1 meeting, the system can display a polite warning or reject the booking to preserve high-capacity spaces for larger groups.
2. **Room Layout Configurations (`sn_wsd_rsv_room_configuration`)**:
   * Defines the valid layouts for a given room.
   * When an employee selects "Classroom Layout", ServiceNow can automatically trigger a setup task for the facilities crew before the meeting begins!
3. **Changeover / Turnaround Buffer Time**:
   * If re-arranging furniture from Theater to Boardroom takes 45 minutes, WSD automatically inserts a 45-minute blocked buffer window before and after the reservation. No other user can book the room during this changeover window.

---

## Space Attributes & Equipment Filtering

When employees search for a desk or room in the ServiceNow Indoors app or Employee Center, they frequently search based on **Space Attributes** rather than just a room number.

```mermaid
flowchart LR
    Search[User Filters Search:\n- Sit-Stand Desk\n- Dual 4K Monitors\n- Wheelchair Accessible] --> Engine[WSD Search Engine]
    Engine --> Space1[Desk 201: Single Monitor (Rejected)]
    Engine --> Space2[Desk 202: Dual Monitor + Fixed Height (Rejected)]
    Engine --> Space3[Desk 203: Sit-Stand + Dual 4K + Accessible (MATCH!)]
```

### Common Reservable Attributes in WSD:

| Category | Attributes / Amenities | ServiceNow Table / Field |
| :--- | :--- | :--- |
| **Desk Hardware** | Dual Monitors, Single Ultrawide, USB-C Docking Station, Ring Light, Sit-Stand Motorized Base. | `sn_wsd_core_space_feature` |
| **Room AV & Tech** | Microsoft Teams Rooms, Zoom Rooms, Poly Studio Bar, Digital Whiteboard, Ceiling Microphones. | `sn_wsd_core_space_feature` |
| **Physical Comfort** | Natural Window Light, Quiet Focus Area, Phone Booth Acoustic Pod, Ergo Ergonomic Mesh Chair. | Space Attributes / Tags |
| **Accessibility (ADA)** | Wheelchair accessible desk, step-free access, braille signage, assistive listening loop. | Accessibility flags |

---

## Defining Reservation Rules for Spaces

To enforce enterprise governance, administrators create **Reservable Module Rules** (`sn_wsd_rsv_reservable_item`):

```
+--------------------------------------------------------------------------+
|            Reservable Configuration: Standard Hybrid Hot Desks           |
+--------------------------------------------------------------------------+
|  Space Type:              Desk                                           |
|  Advance Booking Window:  14 Days (Users cannot book past 2 weeks)       |
|  Max Reservation Length:  1 Day (8 Hours)                                |
|  Requires Approval:       False                                          |
|  Auto-Cancellation Time:  15 Minutes (Released if user does not check in)|
|  Allow Recurring:         True (Max 4 occurrences)                       |
+--------------------------------------------------------------------------+
```

```
+--------------------------------------------------------------------------+
|            Reservable Configuration: Executive Boardroom 10A             |
+--------------------------------------------------------------------------+
|  Space Type:              Meeting Room                                   |
|  Advance Booking Window:  90 Days                                        |
|  Min Attendee Threshold:  8 People                                       |
|  Requires Approval:       True (Approver: Workplace Coordinator)         |
|  Buffer Time Before:      30 Minutes (AV Technician check)               |
|  Buffer Time After:       30 Minutes (Sanitization & reset)              |
+--------------------------------------------------------------------------+
```

---

## Best Practices for Space Configuration

1. **Audit Floor Map CAD Sync**: When importing spaces from AutoCAD or Revit into Workplace Core, verify that room capacities in CAD match actual physical furniture counts.
2. **Standardize Naming Conventions**: Use intuitive naming patterns: `[Building]-[Floor]-[Room Type]-[Number]`. For example: `BLD1-FL03-CONF-04 (Blue Ridge Boardroom)`.
3. **Guard High-Demand Spaces**: Keep executive boardrooms and town hall auditoriums on **Moderated / Approval Required** status to prevent accidental conflicts.
4. **Use Photos on Reservable Items**: Upload high-resolution photos of each meeting room and typical desk pod into ServiceNow. Visual confirmation increases employee confidence and reduces booking errors.

---

## Next Steps

Workplaces require more than just desks and conference rooms. Employees commute by car, require specialized loaner equipment, and order lunch for executive presentations. In the next lesson, we will explore **Parking Spaces, Equipment & Services**.
