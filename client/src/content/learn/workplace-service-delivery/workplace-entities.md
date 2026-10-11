# Workplace Entities & Digital Twins

In traditional facilities spreadsheets, an office was often treated as a flat list of room numbers and square footage measurements. But to an employee or facilities technician, a workplace is filled with rich, interactive, and functional **Workplace Entities**—from motorized sit-stand desks and 4K telepresence suites to smart day lockers and electric vehicle (EV) charging stalls.

In ServiceNow Workplace Service Delivery (WSD), workplace entities represent the digital twins of physical workplace assets. 

In this lesson, we will explore how workplace entities are modeled, examine their attributes and lifecycles, understand parent-child combinable spaces, and see how IoT telemetry turns static floor plans into living digital twins.

---

## The Spectrum of Workplace Entities

In WSD, the primary entity record lives in `sn_wsd_core_space` and is classified by `sn_wsd_core_space_type`. These entities span multiple physical categories:

```
                          Workplace Entities
                                   |
    +--------------+---------------+---------------+--------------+
    |              |               |               |              |
Workstations    Meeting Rooms    Lockers       Commute         Amenities
  * Sit-Stand     * Boardroom     * Day Locker   * Standard Car  * Whiteboards
  * Fixed Desk    * Huddle Pod    * Permanent    * EV Charging   * 4K Webcams
  * Touchdown     * Training Lab  * Parcel Drop  * Bike Rack     * Microphones
```

### 1. Workstations & Desks
* **Flex / Hot Desk**: Standard bookable desk for hybrid staff.
* **Sit-Stand Motorized Desk**: Equipped with an electric height-adjustable motor.
* **Dedicated / Assigned Desk**: Permanently allocated to an individual with specific legal, medical, or security requirements.
* **Touchdown Bench**: Unreserved, high-density counter seating for quick 15-minute email checks between meetings.

### 2. Meeting & Collaboration Spaces
* **Huddle Rooms**: 2 to 4-person rooms optimized for spontaneous team brainstorming.
* **Boardrooms**: High-capacity executive conference rooms equipped with telepresence systems, integrated microphones, and motorized privacy shades.
* **Phone Booths**: Acoustically isolated, single-person pods designed for private video calls.

### 3. Lockers & Commute Assets
* **Smart Lockers**: Electronic day lockers unlocked via mobile RFID or QR code.
* **Parking Spaces**: General parking stalls, reserved executive spots, and EV charging bays with power delivery monitoring.

---

## Critical Entity Attributes & Behaviors

Every record in `sn_wsd_core_space` contains operational metadata that governs how the reservation engine and facilities teams interact with it:

| Attribute | Technical Field | Impact on Business Logic |
| :--- | :--- | :--- |
| **Reservable** | `reservable` (Boolean) | If `true`, the space appears in reservation search results. If `false`, it cannot be scheduled. |
| **Capacity** | `capacity` (Integer) | Sets maximum legal occupancy for conference rooms or zones. Enforces safety and fire code compliance. |
| **Requires Approval** | `requires_approval` (Boolean) | If `true`, bookings are held in *Pending Approval* until approved by a room owner or manager. |
| **Lead Time / Notice** | `min_notice_time` / `max_advance_time` | Governs how far in advance users can book (e.g., maximum 14 days out; minimum 2 hours notice for catering). |
| **Cleaning Buffer** | `buffer_time` (Duration) | Automatically blocks off a window (e.g., 15 minutes) after each reservation for janitorial reset. |
| **Check-in Required** | `check_in_required` (Boolean) | Demands physical verification (QR scan, badge swipe) within a grace period to avoid auto-release. |

---

## Parent-Child Spaces & Combinable Rooms

A classic challenge in facilities management is the **Partitionable Conference Room**. 

Imagine a corporate event center with a motorized movable acoustic wall:
* When the wall is closed, it forms **Room A (Capacity: 30)** and **Room B (Capacity: 30)**.
* When the wall is retracted, it forms the **Grand Ballroom (Capacity: 60)**.

```
       +-------------------------------------------------------------+
       |               PARENT SPACE: Grand Ballroom                  |
       |                      (Capacity: 60)                         |
       |                                                             |
       |   +--------------------------|--------------------------+   |
       |   |      CHILD SPACE A       |      CHILD SPACE B       |   |
       |   |         Room A           |         Room B           |   |
       |   |      (Capacity: 30)      |      (Capacity: 30)      |   |
       |   +--------------------------|--------------------------+   |
       |                              ^                              |
       |                     Acoustic Air-Wall                       |
       +-------------------------------------------------------------+
```

### Conflict Detection Engine
WSD solves this through a parent-child relational model:
1. If an employee reserves **Room A**, WSD automatically locks out the **Grand Ballroom** for that time slot. However, **Room B** remains available.
2. If another employee reserves the **Grand Ballroom**, WSD automatically locks out **both Room A and Room B**.
This prevents embarrassing double-bookings and event disruptions without requiring manual administrative oversight.

---

## The Entity Lifecycle & Status Engine

Workplace entities transition dynamically through operational states:

```mermaid
stateDiagram-v2
    [*] --> Available: Schedulable & Operational
    Available --> Reserved: Scheduled for Future Time Slot
    Reserved --> Occupied: Employee Checked In / Sensor Active
    Occupied --> Available: Meeting Ended & Cleaning Complete
    Available --> UnderMaintenance: Defect Reported / Case Open
    UnderMaintenance --> Available: Maintenance Resolved & Verified
    Available --> Decommissioned: Asset Retired
    Decommissioned --> [*]
```

### Dynamic Maintenance Lockout:
When an employee reports that the ceiling projector in Room 302 is broken, Workplace Case Management can automatically set the space status to **Under Maintenance**. 
* The reservation engine instantly suppresses Room 302 from search results.
* Existing future bookings trigger automated alerts to hosts, offering 1-click reassignment to an adjacent functional room.

---

## The Digital Twin: Bridging Physical & Virtual with IoT

In modern ServiceNow deployments, workplace entities are connected to **Internet of Things (IoT)** sensors:

```
   [ Physical PIR Sensor under Desk 204 ]
                     |
                     | Wireless Telemetry (MQTT / REST)
                     v
       [ Cisco Spaces / VergeSense IoT Hub ]
                     |
                     | Webhook via ServiceNow Integration Hub
                     v
        [ sn_wsd_core_space (Desk 204) ]
   * Status: Occupied
   * Last Sensor Pulse: 10:42:15 AM
   * Temperature: 71.4°F
   * CO2 Level: 450 ppm (Optimal)
```

1. **Passive Auto Check-In**: An employee sits at their booked desk; the under-desk sensor detects presence and checks them in automatically without requiring manual QR scanning.
2. **Ghost Booking Reclamation**: If a user booked a room for 3 hours but leaves after 45 minutes, the ceiling sensor detects an empty room for 15 consecutive minutes, cancels the remainder of the reservation, and sets the room to *Available*.
3. **Air Quality Monitoring**: Real-time CO2 and VOC telemetry triggers ventilation fan speed boosts via building automation integrations when conference rooms become crowded.

---

## Scripting: Checking Entity Availability

You can query space availability programmatically using standard ServiceNow GlideRecord logic:

```javascript
/**
 * Checks if a specific space is schedulable and not out of service
 * @param {string} spaceSysId - sys_id of the space
 * @return {object} Status object indicating operational health
 */
function evaluateSpaceHealth(spaceSysId) {
    var result = {
        canBeReserved: false,
        reason: ''
    };

    var grSpace = new GlideRecord('sn_wsd_core_space');
    if (grSpace.get(spaceSysId)) {
        if (!grSpace.getValue('reservable') || grSpace.getValue('reservable') === '0') {
            result.reason = 'Space is configured as non-reservable.';
            return result;
        }

        var status = grSpace.getValue('status');
        if (status === 'under_maintenance' || status === 'decommissioned') {
            result.reason = 'Space is currently out of service (' + status + ').';
            return result;
        }

        result.canBeReserved = true;
        result.reason = 'Space is operational and schedulable.';
    } else {
        result.reason = 'Space record not found.';
    }

    return result;
}
```

---

## Summary

Workplace entities elevate ServiceNow WSD from a basic calendar scheduler into a rich digital twin of corporate real estate. By configuring capacity rules, parent-child space relationships, maintenance lockouts, and IoT telemetry, organizations create a responsive physical work environment.

In the next lesson, we will explore how **Users, Departments, and Cost Centers** drive workplace entitlements and financial cross-charging.
