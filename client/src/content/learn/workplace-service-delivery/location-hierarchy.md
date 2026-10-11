# The WSD Location Hierarchy

To enable an employee in Frankfurt to book a desk in San Francisco, or to dispatch an electrician to fix an outlet on the 3rd floor of the Tokyo office, ServiceNow must understand exactly how the physical world is structured.

In ServiceNow Workplace Service Delivery (WSD), this spatial understanding is structured through a normalized, 6-level **Location Hierarchy**:

```
[ Region ] --------> [ Site ] --------> [ Campus ] --------> [ Building ] --------> [ Floor ] --------> [ Space ]
 (e.g. AMER)      (e.g. Austin)     (e.g. Tech Ridge)    (e.g. Tower 1)      (e.g. Floor 4)     (e.g. Desk 402)
```

In this lesson, we will explore each tier of the hierarchy, understand how WSD extends the core platform `cmn_location` table, differentiate between schedulable and non-schedulable spaces, and review best practices for modeling corporate real estate.

---

## The 6 Tiers of the WSD Location Hierarchy

```mermaid
graph TD
    Region["1. Region (Macro-Geographic Territory)"]
    Site["2. Site (Metropolitan Area / City)"]
    Campus["3. Campus (Contiguous Property / Grounds)"]
    Building["4. Building (Freestanding Physical Structure)"]
    Floor["5. Floor (Horizontal Plane / Elevation)"]
    Space["6. Space (Atomic Unit: Desk, Room, Locker, Parking)"]

    Region --> Site
    Site --> Campus
    Campus --> Building
    Building --> Floor
    Floor --> Space
```

Let’s examine each level in detail:

### 1. Region
* **Table**: `sn_wsd_core_region` (or referenced via `cmn_location`)
* **Scope**: Broad continental or geopolitical business operating theater.
* **Examples**: *Americas (AMER)*, *Europe, Middle East & Africa (EMEA)*, *Asia Pacific & Japan (APJ)*.
* **Why it matters**: Used for executive reporting, global workplace policy governance, and regional holiday calendars.

### 2. Site
* **Table**: `sn_wsd_core_site`
* **Scope**: A specific metropolitan area, municipality, or urban center.
* **Examples**: *Greater London*, *Austin Metro*, *Singapore Urban Area*.
* **Why it matters**: Groups all local facilities within commuting distance; essential for cross-office employee mobility.

### 3. Campus
* **Table**: `sn_wsd_core_campus`
* **Scope**: A defined piece of corporate land or contiguous business park housing one or more buildings that share shared physical infrastructure (such as access control perimeters, visitor center, or parking structures).
* **Examples**: *Silicon Valley Innovation Campus*, *Zurich Headquarters Park*.
* **Why it matters**: Enables unified visitor check-in, shared campus shuttle tracking, and centralized security management.

### 4. Building
* **Table**: `sn_wsd_core_building`
* **Scope**: A standalone vertical physical structure with an official postal street address, primary utility connections (power, water, gas), and dedicated entrance.
* **Examples**: *Tower A*, *Innovation Building 3*, *Harbor View Plaza*.
* **Key Attributes**: Street Address, Primary Timezone, Building Manager, Operating Hours Schedule.
* **Why it matters**: Operating schedules, HVAC setbacks, and facilities vendor contracts are almost always tied to the Building record.

### 5. Floor
* **Table**: `sn_wsd_core_floor`
* **Scope**: A horizontal plane, vertical level, or elevation within a building.
* **Examples**: *Floor 1 (Lobby)*, *Floor 4 (Engineering)*, *Mezzanine*, *Sub-level P2 (Parking)*.
* **Key Attributes**: Floor Number/Sequence, Gross Measured Area (sq ft/meters), Architectural CAD / BIM File attachment.
* **Why it matters**: Floors host the interactive vector indoor maps and define the boundaries of collaborative neighborhoods.

### 6. Space
* **Table**: `sn_wsd_core_space`
* **Scope**: The atomic, individual physical unit within a floor where an employee works, meets, stores items, or parks.
* **Examples**: *Desk 412*, *Conference Room 'Jupiter'*, *Focus Booth 3B*, *Day Locker 88*, *EV Parking Spot 14*.
* **Key Attributes**: Space Type, Maximum Capacity, Reservable (True/False), QR Code Identifier, Boundary Coordinates (Polygon), Assigned Neighborhood.
* **Why it matters**: This is the primary entity that employees interact with, reserve, or submit maintenance issues against.

---

## Detailed Hierarchy Reference Matrix

| Level | Table Name | Key Parent Reference | Primary Purpose | Example Record |
| :--- | :--- | :--- | :--- | :--- |
| **Region** | `sn_wsd_core_region` | None | Macro-level reporting & policies | `AMER` |
| **Site** | `sn_wsd_core_site` | `region` | Metropolitan grouping | `Austin Metro` |
| **Campus** | `sn_wsd_core_campus` | `site` | Shared land & security grounds | `Tech Ridge Campus` |
| **Building** | `sn_wsd_core_building` | `campus` | Structural building envelope & address | `Building 4 (Alpha)` |
| **Floor** | `sn_wsd_core_floor` | `building` | Horizontal floor plane & CAD map | `Floor 3` |
| **Space** | `sn_wsd_core_space` | `floor` | Schedulable desk, room, or asset | `Desk 314-SitStand` |

---

## Schedulable vs. Non-Schedulable Spaces

Not every square foot of an office building can—or should—be booked by an employee. Workplace Core cleanly categorizes spaces into two groups:

```
                          Physical Floor Plan
                                   |
         +-------------------------+-------------------------+
         |                                                   |
   Schedulable Spaces                                Non-Schedulable Spaces
(Can be reserved in WSD)                          (Cannot be reserved in WSD)
  * Flex Hot Desks                                  * Restrooms & Showers
  * Conference Rooms                                * Elevators & Stairwells
  * Phone Booths & Focus Pods                       * Electrical / Server Closets
  * Day Lockers                                     * Kitchens & Cafeterias
  * Parking Stalls                                  * Hallways & Egress Corridors
```

### Why Map Non-Schedulable Spaces?
A common beginner question is: *"If an employee cannot book a hallway or a utility closet, why bother creating a space record for it?"*

There are three critical reasons:
1. **Accurate Wayfinding**: The indoor routing algorithm needs to know where hallways, doors, elevators, and stairs exist to calculate turn-by-turn routes.
2. **Workplace Maintenance**: Technicians must be able to log work orders against unbookable spaces (e.g., *"Leaking sink in Floor 3 Restroom West"* or *"Light flickering in East Hallway"*).
3. **Real Estate Square Footage Metrics**: Space planners calculate the ratio of usable square footage (desks/rooms) to circulation square footage (hallways/restrooms) to analyze real estate efficiency.

---

## Traversing the Hierarchy in Code

Because the hierarchy is strictly normalized, traversing from an individual desk up to its top-level building or site is fast and clean using GlideRecord dot-walking:

```javascript
/**
 * Script demonstrating hierarchy traversal from a space to its parent building
 */
var spaceSysId = '9b6d8f1487210110c73565f83cbb35a1'; // Example Space sys_id

var grSpace = new GlideRecord('sn_wsd_core_space');
if (grSpace.get(spaceSysId)) {
    // Dot-walking through parent references
    var spaceName    = grSpace.getValue('name');
    var floorName    = grSpace.floor.name.toString();
    var buildingName = grSpace.floor.building.name.toString();
    var campusName   = grSpace.floor.building.campus.name.toString();
    var siteName     = grSpace.floor.building.campus.site.name.toString();
    var timeZone     = grSpace.floor.building.time_zone.toString();

    gs.info('Space: ' + spaceName);
    gs.info('Hierarchy Path: ' + siteName + ' > ' + campusName + ' > ' + buildingName + ' > ' + floorName);
    gs.info('Operational Timezone: ' + timeZone);
}
```

---

## Best Practices & Anti-Patterns

### Anti-Pattern 1: Skipping Levels
* **The Mistake**: Attempting to attach a `Space` directly to a `Building` without creating a `Floor` record.
* **Why it breaks**: Indoor maps, wayfinding, and CAD imports are linked strictly to the Floor record. Skipping the floor invalidates map geometry and breaks the reservation engine.

### Anti-Pattern 2: Inconsistent Space Naming
* **The Mistake**: Naming spaces arbitrarily (e.g., *"Bob's Desk"*, *"Desk 1"*, *"Front Office"*).
* **The Best Practice**: Adopt a standardized spatial nomenclature that encodes location coordinates:
  * Pattern: `[Building]-[Floor]-[Wing/Zone]-[SpaceType]-[Number]`
  * Example: `B04-F02-EAST-DSK-210` (Building 4, Floor 2, East Wing, Desk 210).
  * This ensures that search, reports, and physical wayfinding are intuitive and unambiguous.

---

## Summary

The 6-level WSD Location Hierarchy transforms abstract physical real estate into structured, relational platform data. By anchoring every desk, room, and locker to a specific Floor, Building, Campus, Site, and Region, ServiceNow delivers high-precision reservations, dynamic indoor wayfinding, and granular facilities maintenance.

In the next lesson, we will explore **Workplace Neighborhoods**—the secret to making hybrid office environments collaborative and vibrant.
