# Workplace Capacity Management

In a hybrid work environment, Tuesday, Wednesday, and Thursday office attendance can reach 90%, while Mondays and Fridays drop to 20%. Without proactive **Capacity Management**, companies experience chaotic "mid-week crushes" where employees arrive at the office only to find zero available desks, long lines at the cafeteria, and fully booked meeting rooms.

In ServiceNow Workplace Service Delivery (WSD), **Capacity Management** gives workplace leaders granular control over how many people can occupy a campus, building, floor, or zone at any given time—protecting safety, optimizing comfort, and preventing overcrowding.

---

## 1. The Three Tiers of Capacity

ServiceNow distinguishes between different definitions of capacity to prevent compliance risks and operational bottlenecks:

```mermaid
graph TD
    A[Design / Code Capacity e.g. 500 people - Fire Code Maximum] --> B[Operational Capacity e.g. 380 active desks/workstations]
    B --> C[Target Comfort Threshold e.g. 80% = 304 people - Ideal Workplace Experience]
```

1. **Design / Code Capacity:** The maximum occupancy permitted by municipal building regulations and fire safety codes. Exceeding this poses severe legal and life-safety hazards.
2. **Operational Capacity:** The total number of fully equipped, functional workspaces available for reservation and walk-ins.
3. **Target Comfort Threshold (Target Density):** Workplace experience studies show that when an open-plan office exceeds **80% to 85% occupancy**, noise levels spike, air quality deteriorates, and collaboration booths become bottlenecked. WSD allows teams to set soft caps to maintain an optimal working atmosphere.

---

## 2. Dynamic Capacity Rules & WRM Synchronization

Capacity Management does not operate in a vacuum—it is directly integrated with **Workplace Reservation Management (WRM)**.

```mermaid
sequenceDiagram
    autonumber
    actor Employee as Employee (Now Mobile)
    participant WRM as Workplace Reservation Management
    participant CapEngine as Capacity Rule Engine
    participant Space as Space Database (Floor 4)

    Employee->>WRM: Request Hot Desk on Floor 4 for Thursday
    WRM->>CapEngine: Check Floor 4 Current Occupancy Threshold
    alt Threshold < 85%
        CapEngine-->>WRM: Capacity Approved (Current: 72%)
        WRM->>Space: Confirm Reservation & Lock Space
        WRM-->>Employee: Booking Confirmed (QR Pass Issued)
    else Threshold >= 85%
        CapEngine-->>WRM: Capacity Reached (Throttled)
        WRM-->>Employee: Floor 4 Full! Suggest Floor 3 or Alternate Day
    end
```

### Key Capacity Controls:
- **Floor-Level Caps:** Enforcing a maximum headcount (e.g., limit Floor 4 to 150 simultaneous reservations, even if there are 200 physical desks).
- **Zone & Neighborhood Caps:** Restricting bookings in specialized zones (e.g., maximum 20 people in the High-Security FinTech Sandbox).
- **Walk-Up Buffers:** Automatically withholding 10%–15% of total spaces from advance booking to accommodate spontaneous visitors, travelling executives, and field personnel.

---

## 3. Xanadu & Otto AI Innovations (2026)

ServiceNow's 2026 releases introduce intelligent, self-balancing capacity algorithms powered by **Otto AI**:

### 1. Predictive Demand Smoothing
When Otto AI detects that Thursday reservations across Headquarters are trending toward 98% capacity while Wednesday is at 52%, it initiates **Demand Smoothing Workflows**:
- Virtual Agent gently prompts employees booking Thursdays: *"Hey Alex! Thursdays are currently near capacity on Floor 4. Wednesday has 40% more collaboration space available. Would you like to switch?"*
- Workplace teams can offer micro-incentives (e.g., cafeteria coffee vouchers) via the Workplace Service Portal for off-peak attendance.

### 2. Real-Time IoT Presence Throttling
Through integrations with Cisco Spaces, Aruba, or under-desk IoT sensors, WSD monitors real-time headcounts. If unreserved walk-ins push floor occupancy beyond 90%, WSD automatically disables new on-demand kiosk check-ins and dispatches notifications to floor ambassadors.

---

## 4. Technical Script: Evaluating Floor Capacity in Real Time

Before approving a group booking or team offsite, workplace managers can run a script to calculate available operational capacity:

```javascript
var FloorCapacityEvaluator = Class.create();
FloorCapacityEvaluator.prototype = {
    initialize: function() {},

    checkFloorAvailability: function(floorSysId, targetDate) {
        if (!floorSysId || !targetDate) return null;

        // 1. Fetch total operational capacity of the floor
        var floorGr = new GlideRecord('sn_wsd_core_floor');
        if (!floorGr.get(floorSysId)) {
            gs.error('Floor not found: ' + floorSysId);
            return null;
        }

        var maxCapacity = parseInt(floorGr.getValue('capacity') || '0', 10);
        var targetThresholdPercent = parseInt(floorGr.getValue('target_occupancy_percentage') || '85', 10);
        var maxAllowedOccupancy = Math.floor(maxCapacity * (targetThresholdPercent / 100));

        // 2. Count active reservations for the target date
        var resGr = new GlideAggregate('sn_wsd_rsv_reservation');
        resGr.addQuery('floor', floorSysId);
        resGr.addQuery('state', 'IN', 'confirmed,checked_in');
        resGr.addQuery('start_time', '<=', targetDate + ' 23:59:59');
        resGr.addQuery('end_time', '>=', targetDate + ' 00:00:00');
        resGr.addAggregate('COUNT');
        resGr.query();

        var activeBookings = 0;
        if (resGr.next()) {
            activeBookings = parseInt(resGr.getAggregate('COUNT'), 10);
        }

        var availableSeats = maxAllowedOccupancy - activeBookings;
        var occupancyRate = maxCapacity > 0 ? ((activeBookings / maxCapacity) * 100).toFixed(1) : 0;

        return {
            floorName: floorGr.getValue('name'),
            maxCapacity: maxCapacity,
            activeBookings: activeBookings,
            availableSeats: availableSeats > 0 ? availableSeats : 0,
            currentOccupancyRate: occupancyRate + '%',
            isOverCapacity: activeBookings >= maxAllowedOccupancy
        };
    },

    type: 'FloorCapacityEvaluator'
};
```

---

## 5. Real-World Scenario: Town-Hall Peak Management

### The Situation
**OmniCorp Global** scheduled an all-hands product launch on a Thursday. Floor 6 has an operational capacity of 220 desks. By Wednesday morning, 215 reservations had already been locked in, and another 80 remote employees were planning to commute to the office.

### The Problem
If all 80 unreserved employees arrived, Floor 6 would violate local fire safety codes (220 max), overload air conditioning chillers, and cause workplace frustration.

### The Resolution with WSD Capacity Management:
1. **Automated Capacity Cap Trigger:** When reservations reached 200 (the 90% threshold), WSD automatically closed Floor 6 reservations for general staff.
2. **Overflow Routing via Otto AI:** Virtual Agent proactively alerted remaining employees attempting to book Floor 6, directing them to the newly opened overflow neighborhood on Floor 4, which featured large-screen video feeds of the town hall.
3. **Safe & Seamless Execution:** All 295 attendees were comfortably accommodated across Floor 6 and the Floor 4 overflow hub without exceeding safety thresholds or compromising network bandwidth.

---

## Summary Checklist

| Concept | Explanation |
| :--- | :--- |
| **Operational Goal** | Balance employee demand against safety limits and ergonomic comfort. |
| **Threshold Range** | 80% – 85% occupancy is considered ideal to avoid noise and congestion. |
| **Integration** | Directly restricts Workplace Reservation Management (WRM) bookings when caps are reached. |
| **2026 AI Feature** | Otto AI predictive demand smoothing redirects bookings away from crowded peak days. |
