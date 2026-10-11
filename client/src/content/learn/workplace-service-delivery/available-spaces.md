# Real-Time Space Availability and Status Visualization

In a traditional office, desks were assigned to individuals, and names were printed on cubicle nameplates. Today, over 80% of enterprise organizations operate in a **hybrid, unassigned seating model**. 

In an unassigned workplace, a static map that merely shows where desks exist is useless. Employees need to answer one critical question in real time:

> *"Which desks and meeting rooms on Floor 4 are free right now, and which ones have dual monitors?"*

In ServiceNow Workplace Service Delivery (WSD), **Real-Time Space Availability** turns your indoor floor plan into a live, color-coded dashboard of the physical workplace.

---

## Dynamic Space Status Taxonomy

Every space in ServiceNow Workplace Core (`sn_wsd_core_space`) maintains a dynamic operational status. On the interactive map, spaces are rendered with distinct visual colors and patterns:

```
┌────────────────────────────────────────────────────────┐
│             REAL-TIME SPACE STATUS STATES              │
├──────────────┬───────────────┬─────────────────────────┤
│    COLOR     │    STATUS     │       DESCRIPTION       │
├──────────────┼───────────────┼─────────────────────────┤
│ 🟢 GREEN     │ Available     │ Ready for immediate     │
│              │               │ walk-up use or booking  │
├──────────────┼───────────────┼─────────────────────────┤
│ 🟡 AMBER     │ Reserved      │ Booked on calendar;     │
│              │               │ awaiting guest arrival  │
├──────────────┼───────────────┼─────────────────────────┤
│ 🔴 RED       │ Occupied      │ Sensor or check-in      │
│              │               │ detects active presence │
├──────────────┼───────────────┼─────────────────────────┤
│ ⚠️ FLASHING  │ Pending       │ Grace period active;    │
│    AMBER     │ Check-In      │ nearing auto-release    │
├──────────────┼───────────────┼─────────────────────────┤
│ ⚪ GREY      │ Blocked /     │ Offline for sanitation, │
│   (STRIPED)  │ Maintenance   │ repairs, or re-layout   │
└──────────────┴───────────────┴─────────────────────────┘
```

---

## The Sources of Truth: Calendar vs. Physical Sensors

How does ServiceNow know if a desk or room is occupied? The platform synthesizes **two layers of truth**:

```
┌─────────────────────────────────┐     ┌─────────────────────────────────┐
│       SCHEDULED INTENT          │     │        PHYSICAL REALITY         │
│  (Workplace Reservations /      │     │  (PIR IoT Sensors /             │
│   Microsoft Exchange / Google)  │     │   Cisco Spaces Wi-Fi Telemetry) │
└────────────────┬────────────────┘     └────────────────┬────────────────┘
                 │                                       │
                 └───────────────────┬───────────────────┘
                                     │
                                     ▼
                     ┌───────────────────────────────┐
                     │   SERVICENOW SPACE ENGINE     │
                     │  (sn_wsd_core_space Evaluator)│
                     └───────────────┬───────────────┘
                                     │
                                     ▼ Real-Time Push
                     ┌───────────────────────────────┐
                     │  COLOR-CODED INTERACTIVE MAP  │
                     │   (Green / Amber / Red / Grey)│
                     └───────────────────────────────┘
```

### 1. Digital Intent (Calendar & Reservations)
When an employee reserves a desk via **Workplace Reservation Management** or schedules a room meeting in Outlook, ServiceNow immediately flags that space as `Reserved` (Amber) for that time block.

### 2. Physical Reality (IoT Presence Sensors)
What if an employee books a room but never shows up? Or what if a walk-up employee sits at an unreserved desk without opening the app?
- **PIR (Passive Infrared) Sensors**: Mounted under desks or on meeting room ceilings, detecting body heat and physical motion.
- **Smart Optical / Radar Sensors**: Detect exact human counts in conference rooms without recording identifying imagery.
- **Network Telemetry**: Detects device associations via **Cisco Spaces**, **Aruba**, or **Meraki** wireless access points.

---

## Killing the "Ghost Meeting" with Auto-Release

The single largest frustration in corporate real estate is the **"Ghost Meeting"**: an employee books Conference Room 3B for 4 hours, their schedule changes, they take the call from home, and the room sits locked and empty all afternoon while other teams struggle to find space.

ServiceNow pairs real-time availability with **Automated Space Reclamation**:

```
[Meeting Scheduled: 10:00 AM – 11:00 AM]
                  │
                  ▼ Space Status: AMBER (Reserved)
           (10:00 AM: Meeting Starts)
                  │
                  ▼
         [Start 15-Minute Grace Period]
                  │
                  ├──► If Host Checks In via Mobile / QR / IoT Sensor:
                  │    Status transitions to RED (Occupied)
                  │
                  └──► If NO Presence Detected by 10:15 AM:
                       │
                       ├──► [Cancel Reservation Record]
                       ├──► [Notify Host: "Meeting auto-released due to no-show"]
                       └──► [Flip Space Map Status to GREEN (Available)]
```

> [!TIP]
> **Reclaiming Wasted Real Estate**: Organizations implementing IoT-driven auto-release typically recover **25% to 35% of previously lost conference room capacity** within 60 days—without leasing a single additional square foot of office space!

---

## Live Push Updates via WebSockets

Refreshing a browser page to see if a desk is free is tedious and inefficient. 

ServiceNow Workplace Indoor Mapping leverages **modern client subscriptions (WebSockets and GraphQL)**. When a coworker checks out of Desk 402 or an IoT sensor detects that a phone booth is vacated:
- The backend publishes a lightweight status event.
- The map polygon on every active user's screen shifts from **Red to Green in under 500 milliseconds**, with zero page reload required.

---

## Real-World Implementation Scenario

**The Customer:** Apex Global Advisory, a top-tier management consulting firm in London.

**The Challenge:**
- 2,400 consultants sharing 900 hot-desks in a flagship Mayfair office.
- Peak morning arrival (Tuesday–Thursday) created severe friction: consultants wandered floors for 20 minutes looking for an open desk, frequently finding empty desks "reserved" by employees who were working remotely.
- Facilities management was pressured to lease an additional floor at £1.8M annually.

**The Solution:**
1. Fitted all 900 desks and 45 conference rooms with **Vergesense optical IoT sensors**.
2. Integrated sensor telemetry into **ServiceNow Workplace Indoor Mapping** via the **Workplace IoT Spoke**.
3. Configured an aggressive **15-Minute Auto-Release Policy**: If an unreserved desk is sat at, it turns Red immediately; if a reserved desk remains empty 15 minutes past start time, it is instantly cancelled and made Green.
4. Placed live interactive touchscreen status displays at every elevator bank.

**The Results:**
- Recovered **32% of latent desk capacity** through automated no-show cancellations.
- Morning search time for available desks plummeted from **18 minutes to 45 seconds**.
- The firm cancelled plans to lease the additional floor, saving **£1.8M per year** in direct real estate costs.

---

## Key Takeaways

1. Real-time availability visualizes space status across intuitive colors: **Green (Available)**, **Amber (Reserved)**, **Red (Occupied)**, and **Grey (Offline)**.
2. The platform bridges **calendar reservation intent** with **physical IoT sensor reality**.
3. **Automated Space Reclamation** kills the "ghost meeting" epidemic by auto-releasing unattended rooms after a configured grace period.
4. Real-time **WebSocket updates** ensure floor maps remain instantly synchronized across all user devices without manual page refreshing.
