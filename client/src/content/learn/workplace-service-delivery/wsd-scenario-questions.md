# Workplace Service Delivery: Scenario-Based Questions & Solutions

Scenario-based questions evaluate how an architect or senior developer applies ServiceNow WSD features under real-world constraints, edge cases, and high-pressure operational challenges. 

Below are five comprehensive enterprise scenarios with detailed architectural solutions.

---

## Scenario 1: The Executive VIP Room Preemption

### The Challenge
A Fortune 500 company's CEO needs to host an emergency Board of Directors meeting in the main executive boardroom (Capacity: 24, high-end telepresence). However, the boardroom is currently reserved by a regional marketing team for an internal creative review. The facilities team cannot afford manual telephone chaos or accidental double-booking.

```mermaid
sequenceDiagram
    participant Exec as Executive Admin (CEO)
    participant Engine as WSD Reservation Engine
    participant Team as Displaced Marketing Team
    participant Cal as Exchange / Teams

    Exec->>Engine: Requests Executive Preemption on Boardroom
    Engine->>Engine: Validates VIP Role (sn_wsd_rsv.vip_organizer)
    Engine->>Engine: Searches equivalent room (Innovation Room on Fl 4)
    Engine->>Team: Reassigns reservation to Fl 4 & issues apologies
    Engine->>Cal: Updates meeting invitations & Teams links
    Engine->>Exec: Confirms Executive Boardroom booking
```

### Architectural Solution
1. **VIP Privilege Role:** Define a specialized role: `sn_wsd_rsv.vip_organizer`.
2. **Preemption Flow Designer Trigger:**
   - When a VIP user attempts to book an occupied executive space, the system presents an **"Executive Preemption"** option instead of a hard block.
3. **Automated Alternate Space Finder:**
   - The flow executes a script include method querying `sn_wsd_core_space` for equivalent available spaces on the same campus with identical technology amenities (AV, telepresence).
4. **Graceful Relocation & Rescheduling:**
   - Reassigns the marketing reservation to the alternate space.
   - Pushes updated Microsoft Exchange calendar invitations to all original attendees.
   - Dispatches a polite conversational notification explaining the executive preemption and offering campus catering vouchers for the inconvenience.

```javascript
// Server-side check for VIP Preemption eligibility
function canPreemptSpace(userSysId, spaceSysId) {
    var isVIP = gs.hasRole('sn_wsd_rsv.vip_organizer');
    var spaceGR = new GlideRecord('sn_wsd_core_space');
    if (spaceGR.get(spaceSysId)) {
        var allowPreemption = spaceGR.getValue('u_allow_vip_preemption') == '1';
        return isVIP && allowPreemption;
    }
    return false;
}
```

---

## Scenario 2: Badging Network Outage & Mass No-Show Prevention

### The Challenge
An enterprise relies on physical security turnstile badge events to automatically verify desk check-ins. At 08:45 AM on a Wednesday, the on-premise Lenel/CCURE access control server loses WAN connectivity to ServiceNow. Over 1,800 employees have badged into the building, but ServiceNow has received zero check-in events. The automated 15-minute grace cancellation job is scheduled to run at 09:15 AM, which would falsely cancel hundreds of reservations and release desks to others.

```mermaid
flowchart TD
    A["Integration Heartbeat Monitor\n(Pings Badging Server every 60s)"] --> B{"Heartbeat Lost > 3 mins?"}
    B -- Yes --> C["Activate Circuit Breaker System Property\n(wsd.badging.emergency_bypass = true)"]
    C --> D["Auto-Release Scheduled Job Pauses Cancellation"]
    C --> E["Alert Workplace Operations Dashboard"]
    B -- No --> F["Normal Operation: Enforce 15-min Grace Release"]
```

### Architectural Solution
1. **Integration Circuit Breaker:** Create a system property: `sn_wsd_rsv.badging_integration_active`.
2. **Heartbeat Health Job:** A scheduled script pings the badging middleware health endpoint every 60 seconds. If two consecutive pings fail, it automatically toggles `sn_wsd_rsv.badging_integration_active` to `false`.
3. **Grace Period Modification:**
   - The auto-cancellation script inspects the circuit breaker property:
   ```javascript
   var isBadgingHealthy = gs.getProperty('sn_wsd_rsv.badging_integration_active', 'true') === 'true';
   if (!isBadgingHealthy) {
       gs.warn('[WSD Circuit Breaker] Badging feed offline. Auto-cancellations suspended.');
       return; // Abort mass cancellations
   }
   ```
4. **Push Notification Fallback:** The system sends a broadcast push notification to employees: *"Badge synchronization is temporarily delayed. Please use your Workplace Mobile app or desk QR code to confirm your check-in manually."*

---

## Scenario 3: Multi-Subsidiary Tenant Partitioning on a Shared Campus

### The Challenge
A global holding company shares a single corporate campus across three subsidiaries: **FinCo**, **HealthCo**, and **TechCo**. FinCo employees must never view or book HealthCo's secure R&D desks. However, all three subsidiaries share common campus amenities (e.g., Cafeteria meeting rooms, Main Auditorium, Parking garage).

### Architectural Solution
1. **Neighborhood & Domain Separation:**
   - Utilize **WSD Neighborhoods** tied to specific department/company groups rather than complex instance-level Domain Separation where possible.
   - For strict data visibility, apply **Before Query Business Rules** on `sn_wsd_core_space`:

```javascript
// Before Query Business Rule on sn_wsd_core_space
(function executeRule(current, previous /*null when async*/) {
    if (gs.hasRole('admin') || gs.hasRole('sn_wsd_core.admin')) return;

    var userCompany = gs.getUser().getCompanyID();
    // Allow spaces assigned to user's company OR spaces marked as 'Shared Campus Amenity'
    current.addQuery('u_company', userCompany)
           .addOrCondition('u_is_shared_amenity', true);
})(current, previous);
```

2. **Reservation Rule Segregation:** Create distinct `sn_wsd_rsv_reservation_rule` records for each subsidiary with specific advance booking horizons.
3. **Common Amenities Routing:** For shared auditorium spaces, configure an approval activity routing directly to the central Campus Facilities group rather than subsidiary managers.

---

## Scenario 4: Emergency Floor Closure & Dynamic Evacuation

### The Challenge
At 11:15 AM, a hazardous solvent container ruptures on Floor 3 of an R&D facility. The floor must be closed immediately for decontamination. There are currently 45 checked-in occupants and 32 upcoming reservations scheduled for the afternoon.

```mermaid
flowchart TD
    A["Hazmat Alert Triggered"] --> B["Admin Sets Floor Status = 'Decommissioned / Hazardous'"]
    B --> C1["Cancel All Future Reservations Today"]
    B --> C2["Auto-Reroute Checked-In Occupants to Floor 4"]
    B --> C3["Push Emergency Notification via Now Mobile"]
    B --> C4["Generate High-Priority Hazmat Remediation Tasks"]
```

### Architectural Solution
1. **Location Emergency Toggle:** An administrator opens `sn_wsd_core_workplace_location` for Floor 3 and changes `operational_status` to `Closed / Emergency`.
2. **Automated Event Queue (`sn_wsd_core.floor_evacuated`):**
   - Fires a business rule that updates all spaces on Floor 3 to `bookable = false`.
3. **Flow Designer Action (Emergency Reroute):**
   - Queries `sn_wsd_rsv_reservation` for `space.parent = Floor 3` and `start_time <= End of Today`.
   - Transitions active and pending reservations to `Cancelled (Emergency)`.
   - Locates available capacity on Floor 4, reserves replacement desks, and dispatches SMS/Push alerts containing directions and safety instructions.
4. **Maintenance Task Spoke:** Automatically generates an urgent workplace task assigned to the certified Hazmat decontamination vendor.

---

## Scenario 5: Cross-Timezone Booking & Daylight Saving Shift

### The Challenge
A project manager in San Francisco (PST, UTC-8) books a series of recurring hybrid sprint reviews in a Tokyo conference room (JST, UTC+9) spanning the US Daylight Saving Time (DST) transition. The Tokyo room reflects booking overlaps, and attendees in Japan complain that meetings appear shifted by an hour on their room display screens.

### Architectural Solution
1. **Time Storage Standard:** All timestamps in `sn_wsd_rsv_reservation` are stored in UTC (`start_time`, `end_time`).
2. **Location-Centric Evaluation:** When reserving a physical space, the reservation engine must validate availability against the **target space's location timezone**, not the client browser's local timezone.
3. **Room Display Calendar Integration:** Ensure room panel tablets (e.g., Crestron/Logitech) sync directly with the Microsoft Exchange resource mailbox configured to the physical room's timezone (`Asia/Tokyo`).
4. **Recurring Schedule Rule:** When defining recurring reservations across DST boundaries, use the **`sn_wsd_rsv.recurrence`** engine configured to anchor to local room wall-clock time rather than UTC offset offsets.
