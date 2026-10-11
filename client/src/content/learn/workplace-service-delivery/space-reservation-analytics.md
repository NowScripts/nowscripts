# Space Utilization & Reservation Analytics

In flexible work models, the reservation system is the heartbeat of the physical office. When employees arrive on-site, they expect seamless access to appropriate spaces—quiet focus desks, team collaboration clusters, ergonomic standing desks, or high-tech meeting rooms. However, when reservations do not mirror physical reality, workplace friction escalates rapidly.

**Space Utilization & Reservation Analytics** provides corporate real estate teams and facility administrators with quantitative data to understand booking behaviors, eradicate "ghost bookings," optimize room-to-desk ratios, and forecast spatial requirements accurately.

---

## 1. The Anatomy of Reservation Behavior

To accurately analyze space performance, workplace managers must distinguish between three distinct operational concepts:

```mermaid
flowchart TD
    A["Intent to Use\n(Booking Created)"] --> B{"Check-In Triggered\nWithin Grace Window?"}
    B -- Yes --> C["Actual Occupancy\n(Checked In / Active Work)"]
    B -- No --> D["Ghost Booking / No-Show\n(Auto-Cancelled & Released)"]
    C --> E["Post-Meeting Space Release\n(Manual or Sensor Emptied)"]
```

1. **Booked Capacity:** Space reserved in advance through the Employee Center, Workplace Mobile app, or calendar integrations (Microsoft Outlook / Google Calendar).
2. **Actual Utilization:** Space where an employee physically arrived, verified check-in, or was detected by physical IoT sensors.
3. **Wasted Space (Phantom Capacity):** Time slots that were locked by reservations, preventing others from booking, but remained physically empty.

---

## 2. Key Reservation Analytics Metrics

When evaluating reservation health in ServiceNow WSD, monitor these core performance metrics:

### No-Show & Abandonment Rate
- **Definition:** The percentage of reservations that reached the scheduled start time plus grace period without an affirmative check-in event.
- **Formula:**
$$\text{No-Show Rate} = \left(\frac{\text{Auto-Cancelled / No-Show Count}}{\text{Total Reservations Scheduled}}\right) \times 100$$
- **Benchmark:** Healthy hybrid organizations maintain a no-show rate under **8%**. Rates above **15%** indicate inadequate check-in enforcement or hoarding behavior.

### Booking Lead Time
- **Definition:** The elapsed time between when an employee creates a booking and when the reservation actually begins.
- **Significance:** A lead time under 2 hours indicates high spontaneous, day-of hot desking. A lead time exceeding 7 days often signals protective "calendar blocking," which carries a 3x higher probability of being abandoned.

### Space Type Match Ratio
- **Definition:** The correlation between the booked capacity and actual attendee count (e.g., 2 people occupying a 16-person board room).
- **Significance:** Highlights whether the organization has an overabundance of oversized conference rooms and a shortage of 2-to-4 person focus rooms.

### Day-of-Week Distribution (The "TWaT" Phenomenon)
In almost every post-pandemic workplace, occupancy spikes sharply on **Tuesday, Wednesday, and Thursday**, dropping significantly on Mondays and Fridays. Analytics quantify this variance so facilities can dynamically consolidate floors during low-traffic days.

| Day of Week | Typical Hybrid Utilization | Facilities Action |
| :--- | :--- | :--- |
| **Monday** | 35% – 45% | Consolidate services to core floors; reduce food & beverage prep |
| **Tuesday** | 80% – 92% | Peak staffing; all neighborhoods open; valet parking active |
| **Wednesday** | 85% – 95% | Peak collaboration; overflow collaboration tables enabled |
| **Thursday** | 78% – 88% | Active collaboration; evening events scheduled |
| **Friday** | 15% – 25% | Peripheral wings dark; deep sanitization rounds executed |

---

## 3. Data Model & Lifecycle Tracking

Reservations in WSD are stored in the scoped table **`sn_wsd_rsv_reservation`**. 

```
State Choices [state]:
  ├── 10: Draft
  ├── 20: Pending Check-In
  ├── 30: Checked In
  ├── 40: Completed
  ├── 50: Cancelled
  └── 60: Auto-Cancelled (No-Show)
```

### Check-in Triggers
ServiceNow WSD supports multiple methods for verifying presence:
1. **Interactive QR Code Scan:** Employee scans the dynamic QR code attached to the desk surface using their mobile device.
2. **One-Touch Mobile App:** Using geofencing or location beacons, the Workplace Mobile app prompts the user to check in upon arrival at the campus.
3. **Cisco Webex / Crestron Integration:** Video conference endpoints detect ultrasonic signals or active microphones and update the reservation record via the WSD REST API.
4. **Passive IoT Under-Desk Sensors:** Passive infrared (PIR) or radar sensors detect thermal presence and send payload events.

---

## 4. Technical Script: Automated Space Reclamation & Analytics Tagging

When employees fail to check in within the configured grace period (e.g., 15 minutes past start time), a scheduled job or flow releases the space. Below is an administrative script snippet illustrating how WSD handles automated cancellation and metrics tagging:

```javascript
var SpaceReclaimer = Class.create();
SpaceReclaimer.prototype = {
    initialize: function() {},

    /**
     * Finds overdue pending check-in reservations and marks them as no-show
     * @param {number} graceMinutes - Grace period threshold
     */
    reclaimUnattendedSpaces: function(graceMinutes) {
        var thresholdTime = new GlideDateTime();
        thresholdTime.addSeconds(-1 * (graceMinutes * 60));

        var rsvGR = new GlideRecord('sn_wsd_rsv_reservation');
        rsvGR.addQuery('state', '20'); // Pending Check-in
        rsvGR.addQuery('start_time', '<=', thresholdTime);
        rsvGR.addQuery('start_time', '>=', gs.beginningOfToday());
        rsvGR.query();

        var reclaimedCount = 0;
        while (rsvGR.next()) {
            rsvGR.setValue('state', '60'); // Auto-Cancelled / No-Show
            rsvGR.setValue('cancellation_reason', 'Automated release: No check-in within ' + graceMinutes + ' minutes');
            
            // Record telemetry for analytics breakdown
            rsvGR.setValue('auto_released', true);
            rsvGR.update();

            // Fire event to notify user or release associated calendar invite
            gs.eventQueue('sn_wsd_rsv.reservation.auto_cancelled', rsvGR, rsvGR.reserved_for.toString(), rsvGR.space.name.toString());
            reclaimedCount++;
        }

        gs.info('[WSD SpaceReclaimer] Processed run. Total spaces reclaimed: ' + reclaimedCount);
        return reclaimedCount;
    },

    type: 'SpaceReclaimer'
};
```

---

## 5. Real-World Scenario: Eradicating Meeting Room Hoarding

### Problem Statement
A high-growth biotech enterprise with 3,500 employees across two research campuses suffered from constant complaints: *"There are zero meeting rooms available on campus, yet when I walk down the hall, half of them are empty!"*

### Analytics Investigation
Using WSD Space Reservation Analytics, the facilities team analyzed 60 days of booking telemetry:
- **Meeting room reservation rate:** 96% (appear virtually full on calendars).
- **Average check-in rate:** Only 58% (42% ghost bookings).
- **Recurring meetings culpability:** 73% of no-shows originated from recurring calendar series where the organizer had left the company or was traveling.

```mermaid
pie title Meeting Room Booking Discrepancy (Before WSD Rules)
    "Actual Checked-in Meetings" : 58
    "Recurring Series No-Shows" : 31
    "Single Booking No-Shows" : 11
```

### Solution Architecture
1. **Automated Grace Period:** Implemented a strict 10-minute check-in policy with room screen display indicators (Green = Free, Yellow = Pending Check-in, Red = In Use).
2. **Three-Strikes Policy:** Built a Flow Designer workflow where three consecutive no-shows on a recurring series automatically cancelled future occurrences after warning the organizer.
3. **Cisco Room Bar Pairing:** Used the WSD Cisco Webex integration to auto-complete meetings if the room was empty for more than 15 consecutive minutes mid-session.

### Measurable Outcome
- **Effective capacity increased by 38%** with zero additional construction capital.
- Employee frustration tickets regarding conference space fell by **81%** within 60 days.

---

## 6. Implementation Checklist for Space Reservation Analytics

> [!IMPORTANT]
> To ensure reservation metrics are actionable, follow these architectural best practices:

- [ ] **Configure Standard Time Intervals:** Standardize reservation blocks (e.g., 15-minute or 30-minute increments) to avoid fragmented 5-minute unbookable gaps.
- [ ] **Define Meaningful Space Subtypes:** Don't categorize every space simply as a "Desk." Differentiate between `Focus Pod`, `Hot Desk`, `Executive Desk`, `Lab Bench`, and `Phone Booth`.
- [ ] **Audit Grace Periods Periodically:** High-demand campus hubs benefit from shorter grace periods (10 minutes), while expansive manufacturing sites with transit times may require 15–20 minutes.
- [ ] **Integrate Outlook/Google Add-in:** Ensure the WSD Outlook Add-in is deployed so changes in email calendars synchronize bidirectionally with the ServiceNow reservation engine.
