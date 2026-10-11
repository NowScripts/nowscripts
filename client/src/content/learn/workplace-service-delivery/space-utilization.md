# Space Utilization & Analytics

"Our employees claim there are never enough meeting rooms, yet every time I walk through the office, half the conference rooms are completely empty!"

This common corporate frustration highlights the gap between **perceived occupancy** and **actual physical utilization**. In ServiceNow Workplace Service Delivery (WSD), **Space Utilization & Analytics** brings scientific precision to real estate planning by capturing, analyzing, and acting on real-world spatial behavior.

---

## 1. The Utilization Data Triad

To understand workplace efficiency, ServiceNow analyzes three distinct layers of data:

```mermaid
graph TD
    A[Allocated Capacity: 500 Desks Leased & Assigned] -->|Employee Intent| B[Reserved Capacity: 420 Desks Booked on App]
    B -->|Physical Reality| C[Actual Utilized: 260 Desks Physically Occupied]
    
    B -.->|Gap = 160 Desks| D[Ghost Bookings / No-Shows]
    A -.->|Gap = 240 Desks| E[True Surplus Real Estate]
```

1. **Allocated Capacity:** The total space leased, conditioned, and designated for departments.
2. **Reserved Capacity:** The number of workspaces booked by employees in advance via Workplace Reservation Management (WRM) or Microsoft Outlook.
3. **Actual Utilized Capacity:** The number of employees who physically enter the facility and occupy a desk or meeting space.

---

## 2. Ingesting Real-World Telemetry

ServiceNow WSD does not rely on guesswork or clipboards. It connects to building telemetry via **ServiceNow Integration Hub**:

| Telemetry Source | How It Works | Granularity | Key Integration Systems |
| :--- | :--- | :--- | :--- |
| **Physical Access Control (PACS)** | Ingests employee badge-swipe card events when entering turnstiles or secure doors. | Building & Floor entry events. | Lenel OnGuard, Software House CCURE 9000, HID Origo, AMAG. |
| **IoT Presence Sensors** | Passive infrared (PIR) or radar sensors mounted under desks or on ceilings. | Desk-level and room-level real-time occupancy. | VergeSense, Density.io, Relogix, Enlighted. |
| **Enterprise Wi-Fi Analytics** | Measures device associations with ceiling wireless access points (APs) and calculates triangulation coordinates. | Floor-level and zone-level density and dwell time. | Cisco Spaces, Aruba Central, Juniper Mist. |
| **WRM Check-ins & Kiosks** | User scans a dynamic QR code on the desk or taps their badge on an interactive kiosk display. | Exact reservation check-in and release timestamps. | ServiceNow Workplace Service Portal, Now Mobile app. |

---

## 3. Essential Utilization Metrics & KPIs

Facilities leaders monitor four core metrics in the **Workplace Executive Dashboard**:

### 1. Peak Utilization %
$$\text{Peak Utilization} = \left(\frac{\text{Highest Headcount in an Hour}}{\text{Operational Capacity}}\right) \times 100$$
Identifies whether the office runs out of capacity during mid-week rush hours.

### 2. Average Utilization %
Measures overall efficiency across weekly and monthly cycles. If average utilization is below 45%, the organization is carrying significant real estate waste.

### 3. Ghost Booking (No-Show) Rate
$$\text{Ghost Rate} = \left(\frac{\text{Reserved Desks with No Physical Presence}}{\text{Total Reservations}}\right) \times 100$$
In unmanaged hybrid offices, ghost booking rates frequently exceed **35%**, denying desks to colleagues who genuinely need them.

### 4. Turnaway Rate
The percentage of employees who tried to reserve a space but were rejected by the system because the floor appeared "fully booked," even though physical desks remained empty.

---

## 4. 2026 AI Innovations: Otto AI & Automated Reclaim

In ServiceNow Xanadu and 2026 releases, utilization analytics is paired with autonomous actions:

- **Smart Auto-Release Workflows:** If an employee reserves Conference Room 4B for 2:00 PM but IoT sensors detect no presence by 2:10 PM, Otto AI automatically cancels the booking, sends a polite reminder to the host, and marks the room available for immediate walk-up booking.
- **Predictive Energy Setbacks:** When Otto AI predicts less than 15% occupancy on Floor 7 for an upcoming Monday, it prompts the facility manager to consolidate reservations to Floor 6, automatically signaling the Building Management System (BMS) to set HVAC and lighting to eco-mode.

---

## 5. Technical Script: Auditing Ghost Bookings

Here is a GlideAggregate script designed to measure the ghost-booking rate across conference rooms over the past 30 days:

```javascript
(function calculateGhostBookingRate(buildingSysId, daysBack) {
    var gdt = new GlideDateTime();
    gdt.addDaysUTC(-daysBack);

    // 1. Total Confirmed Reservations
    var totalResGa = new GlideAggregate('sn_wsd_rsv_reservation');
    totalResGa.addQuery('space.floor.building', buildingSysId);
    totalResGa.addQuery('sys_created_on', '>=', gdt);
    totalResGa.addAggregate('COUNT');
    totalResGa.query();

    var totalBookings = 0;
    if (totalResGa.next()) {
        totalBookings = parseInt(totalResGa.getAggregate('COUNT'), 10);
    }

    // 2. Unattended / Auto-Cancelled Reservations (No-Shows)
    var ghostGa = new GlideAggregate('sn_wsd_rsv_reservation');
    ghostGa.addQuery('space.floor.building', buildingSysId);
    ghostGa.addQuery('sys_created_on', '>=', gdt);
    ghostGa.addQuery('state', 'IN', 'cancelled_no_show,auto_released');
    ghostGa.addAggregate('COUNT');
    ghostGa.query();

    var ghostBookings = 0;
    if (ghostGa.next()) {
        ghostBookings = parseInt(ghostGa.getAggregate('COUNT'), 10);
    }

    var ghostRate = totalBookings > 0 ? ((ghostBookings / totalBookings) * 100).toFixed(2) : 0;

    gs.info('=== UTILIZATION AUDIT REPORT ===');
    gs.info('Building ID: ' + buildingSysId);
    gs.info('Time Window: Past ' + daysBack + ' days');
    gs.info('Total Bookings: ' + totalBookings);
    gs.info('Ghost Bookings (No-Shows): ' + ghostBookings);
    gs.info('Ghost Booking Rate: ' + ghostRate + '%');
})('e8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3', 30);
```

---

## 6. Real-World Scenario: Reclaiming 40% Wasted Meeting Capacity

### The Challenge
At **FinTech Global HQ** in London, teams complained daily that all 65 meeting rooms were permanently booked out weeks in advance. Despite high demand, facility managers observed empty conference rooms with lights on throughout the day.

### Implementation in ServiceNow WSD:
1. **IoT Sensor & Auto-Release Deployment:** Installed under-table PIR sensors linked via Integration Hub to `sn_wsd_spm_utilization`.
2. **10-Minute Grace Period Rule:** Configured WSD Auto-Release: if no attendee checks in within 10 minutes of scheduled start, the reservation is released.
3. **Now Assist Executive Reporting:** Otto AI generated weekly ghost-booking reports highlighting teams with high no-show rates.

### The Results:
- Ghost booking rate dropped from **44% to 6%** within four weeks.
- Reclaimed over **120 hours of conference room availability** per day.
- Completely eliminated the need to spend $250,000 constructing additional meeting rooms.

---

## Summary Checklist

| Concept | Key Detail |
| :--- | :--- |
| **Purpose** | Measure real physical workspace usage vs theoretical bookings. |
| **Data Sources** | PACS badge swipes, under-desk IoT sensors, Wi-Fi telemetry, WRM check-ins. |
| **Critical Metrics** | Peak Utilization %, Average Utilization %, Ghost Booking Rate %, Turnaway Rate %. |
| **Automation** | Smart auto-release reclaims abandoned desks and rooms in real time. |
