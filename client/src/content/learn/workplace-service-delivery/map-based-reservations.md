# Map-Based Reservations

Selecting a workspace from an alphanumeric dropdown list—such as *"Desk 03-N-142"* or *"Conference Room Delta"*—is like booking a hotel room without seeing photos or a map of where the property is located. 

Does that desk face a window with natural daylight, or is it trapped in a dark interior corridor? Is it right next to a noisy elevator bank, or in a designated quiet focus zone? Are your project teammates sitting on the same side of the floor, or three hallways away?

In ServiceNow Workplace Service Delivery (WSD), **Map-Based Reservations** transform the booking process from a blind administrative task into a rich, intuitive, visual experience.

---

## The Power of Spatial Context

Booking directly on an interactive map gives employees the spatial context they need to do their best work:

```
┌────────────────────────────────────────────────────────┐
│             MAP-BASED RESERVATION FILTERS              │
├────────────────────────────────────────────────────────┤
│  📅 Date: Today, Oct 24   ⏰ Time: 9:00 AM – 5:00 PM   │
│  🏷️ Type: Hot Desk        🪟 Preference: Near Window   │
│  🖥️ Amenities: [x] Dual 4K Monitors  [x] Sit-Stand Desk│
│  👥 Proximity: "Near Team Alpha (Engineering)"        │
└────────────────────────────────────────────────────────┘
                           │
                           ▼ Filter Applied
┌────────────────────────────────────────────────────────┐
│               INTERACTIVE FLOOR PLAN VIEW              │
├────────────────────────────────────────────────────────┤
│                                                        │
│   [WINDOW WALL]                                        │
│   ┌──────┐  ┌──────┐  ┌──────┐                         │
│   │ 🟢   │  │ 🟢   │  │ 🔴   │  ◄── Green: Matches all │
│   │ D-101│  │ D-102│  │ D-103│        filters & is free│
│   └──────┘  └──────┘  └──────┘                         │
│                                                        │
│   ┌──────────────────────────┐                         │
│   │ 👥 Team Alpha Cluster    │                         │
│   │ (Sarah, Alex, Ken here)  │                         │
│   └──────────────────────────┘                         │
│                                                        │
│   [RESTROOMS & KITCHEN] (Faded / Non-matching greyed)  │
└────────────────────────────────────────────────────────┘
```

### Key Spatial Context Advantages:
1. **Neighborhood & Team Proximity**: Employees can see where their immediate project team or manager is seated and reserve an adjacent desk with a single click.
2. **Environmental Selection**: Employees can choose spaces based on personal sensory preferences—quiet library zones, collaborative buzz areas, natural window light, or proximity to coffee stations.
3. **Equipment Verification**: Clicking any desk displays an exact asset checklist (e.g., *USB-C Hub, Dual 27" Monitors, Ergonomic Herman Miller Chair*).

---

## The End-to-End Booking Workflow

The map-based booking journey is streamlined for minimum friction across desktop and mobile:

### Step 1: Filter & Refine
The employee opens the **Reservation Portal** in Employee Center or Now Mobile and enters their scheduling parameters (date, time duration, space type, and equipment requirements).

### Step 2: Visual Map Highlighting
The Indoor Mapping engine dynamically shades the map:
- **Glowing Green**: Spaces that meet 100% of the filter criteria and are available.
- **Faded Grey / Amber**: Spaces that are booked or lack the requested amenities.

### Step 3: Spatial Selection & Inspection
The user clicks directly on an open desk or conference room polygon. A bottom drawer slides out displaying:
- High-resolution photos of the space.
- Maximum seating capacity.
- Available technology (video conference bar, digital whiteboard).
- Current cleaning status (*"Sanitized at 7:30 AM"*).

### Step 4: One-Tap Confirmation
The user taps **"Reserve Desk"**. ServiceNow immediately generates the reservation record in `sn_wsd_rsv_reservation`, flips the desk to `Reserved` (Amber), syncs the booking to the user's Microsoft Outlook / Google Calendar, and delivers a check-in reminder with navigation wayfinding.

---

## Concurrency & Race Condition Handling

What happens when two employees in a crowded lobby open the map at the exact same moment and click the same green desk at 8:59:59 AM?

Without strict transactional locking, both users would receive confirmation, leading to embarrassing physical confrontations at the desk.

ServiceNow handles map-based booking concurrency through **Optimistic Concurrency Control & Database Locking**:

```
[User A Clicks Desk 102]                 [User B Clicks Desk 102]
         │                                        │
         ▼                                        ▼
[Check sn_wsd_rsv Table]                 [Check sn_wsd_rsv Table]
Status: Available                        Status: Available
         │                                        │
         ▼ Transaction Lock                       ▼ Transaction Lock
[Write Reservation: User A]             [Attempt Write: User B]
State: RESERVED                                  │
         │                                        ▼
         ▼ Success                                [Collision Detected!]
[Notify User A: "Desk Confirmed"]                 │
                                                  ▼
                                         [Notify User B: "Desk just
                                          taken! Here are 2 nearby desks."]
```

### The Reservation Engine:
1. When a user clicks **"Reserve"**, a transactional lock is placed on the space record.
2. The system re-verifies availability in milliseconds.
3. If another transaction claimed the seat a fraction of a second earlier, the second transaction safely rolls back, and the UI immediately notifies the user with alternative suggestions.

---

## Backend Mechanics: Creating a Map Reservation

Behind the user interface, the client component communicates with ServiceNow's scoped Reservation Script Includes and REST endpoints:

```javascript
// Server-side Script / Script Include snippet
var WorkplaceMapReservationService = Class.create();
WorkplaceMapReservationService.prototype = {
    initialize: function() {},

    /**
     * Reserves a space selected directly from the indoor map
     * @param {string} spaceSysId - sys_id of sn_wsd_core_space
     * @param {string} userSysId - sys_id of the reserving employee
     * @param {string} startDateTime - e.g., '2026-10-24 09:00:00'
     * @param {string} endDateTime - e.g., '2026-10-24 17:00:00'
     * @return {object} Reservation confirmation payload
     */
    reserveSpaceFromMap: function(spaceSysId, userSysId, startDateTime, endDateTime) {
        var grSpace = new GlideRecord('sn_wsd_core_space');
        if (!grSpace.get(spaceSysId)) {
            return { success: false, message: 'Invalid space selected.' };
        }

        // Check for conflicting reservations
        var grConflict = new GlideRecord('sn_wsd_rsv_reservation');
        grConflict.addQuery('space', spaceSysId);
        grConflict.addQuery('state', 'NOT IN', 'cancelled,rejected');
        grConflict.addQuery('start_time', '<', endDateTime);
        grConflict.addQuery('end_time', '>', startDateTime);
        grConflict.query();

        if (grConflict.hasNext()) {
            return { success: false, message: 'This space was just reserved by another user.' };
        }

        // Create new reservation record
        var grRes = new GlideRecord('sn_wsd_rsv_reservation');
        grRes.initialize();
        grRes.space = spaceSysId;
        grRes.employee = userSysId;
        grRes.start_time = startDateTime;
        grRes.end_time = endDateTime;
        grRes.state = 'confirmed';
        grRes.source = 'indoor_map';
        var newResId = grRes.insert();

        return {
            success: true,
            reservation_id: newResId,
            space_name: grSpace.name.getDisplayValue(),
            building: grSpace.floor.building.name.getDisplayValue()
        };
    },

    type: 'WorkplaceMapReservationService'
};
```

---

## Real-World Implementation Scenario

**The Customer:** Apex Global Fintech, an agile software engineering center in Austin, Texas.

**The Challenge:**
- Over 1,200 developers working in a two-week sprint cadence, with teams needing to sit together on in-office collaboration days (Tuesdays and Thursdays).
- Under the old dropdown reservation system, teammates booked desks all over the 4th floor, resulting in developers sitting isolated from their product managers and scrum masters.
- Productivity dropped due to constant Slack messages asking, *"Where are you sitting today?"*

**The Solution:**
1. Configured **ServiceNow Map-Based Reservations** with **Team Neighborhood Overlays**.
2. Deployed the **"Find My Teammate" Feature**: Engineers type their teammate's name or team tag (`#Payments-Squad`), and the map immediately zooms to the cluster where that squad is seated.
3. Enabled **Multi-Desk Booking for Leads**: Scrum masters can lasso-select a pod of 6 adjacent desks on the map and reserve them for their team in a single action.

**The Results:**
- Team co-location on collaboration days rose from **38% to 94%**.
- Dropdown booking complaints dropped to **zero**.
- Sprint planning efficiency increased by **15%** because teams sat together seamlessly.

---

## Key Takeaways

1. **Map-based reservations** replace blind dropdown lists with rich spatial context (lighting, team proximity, noise levels, equipment).
2. Users can filter by exact workspace attributes (sit-stand desks, dual 4K monitors) and see matching desks light up in green.
3. Robust **concurrency controls** prevent race conditions when multiple users attempt to reserve the same space simultaneously.
4. Seamless integration with **Microsoft Outlook & Google Calendar** guarantees scheduled appointments stay synchronized in real time.
