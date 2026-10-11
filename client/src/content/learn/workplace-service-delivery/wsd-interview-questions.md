# Top ServiceNow Workplace Service Delivery (WSD) Interview Questions

ServiceNow Workplace Service Delivery (WSD) is one of the fastest-growing enterprise product suites on the Now Platform. Technical interviews for Senior WSD Developers, Technical Consultants, and Solution Architects focus heavily on architectural data modeling, reservation logic, CAD/BIM mapping integrations, and the 2026 generative AI capabilities (Now Assist & Otto).

Below is a curated collection of senior-level interview questions and architectural answers.

---

## Section 1: Architecture & Data Model

### Q1: How does ServiceNow WSD model physical locations, and how does it relate to the platform's core `cmn_location` table?
**Model Answer:**  
ServiceNow WSD extends the platform's foundation location data without modifying core platform schemas. The core table `cmn_location` stores geographical addresses and physical sites across all ServiceNow applications (ITSM, CSM, HRSD). 

WSD introduces the scoped table **`sn_wsd_core_workplace_location`**, which references or extends `cmn_location` to introduce structured workplace hierarchy: **Region $\rightarrow$ Campus $\rightarrow$ Building $\rightarrow$ Floor $\rightarrow$ Area/Zone**. 

Below the Floor level, WSD introduces **`sn_wsd_core_space`**, which represents granular physical entities (desks, conference rooms, focus booths, parking bays, lockers). Each space record contains attributes such as `bookable`, `capacity`, `space_type`, and `parent_location`. This separation preserves core platform integrity while providing WSD with spatial coordinates and reservation properties.

> [!NOTE]
> **Key Architecture Terminology:** `cmn_location`, `sn_wsd_core_workplace_location`, `sn_wsd_core_space`, Scoped Application Isolation.

---

### Q2: What are the main scoped applications comprising the Workplace Service Delivery suite?
**Model Answer:**  
WSD is not a monolithic application; it is a suite of modular scoped applications:
1. **Workplace Core (`sn_wsd_core`):** Fundamental location hierarchies, spaces, space types, and profiles.
2. **Workplace Reservation Management (`sn_wsd_rsv`):** Reservation engine, booking rules, recurring schedules, and calendar sync.
3. **Workplace Safety Management (`sn_wsd_safe`):** Health checklists, sanitization tracking, and distance guidelines.
4. **Workplace Visitor Management (`sn_wsd_visitor`):** Visitor registrations, lobby kiosk workflows, and NDAs.
5. **Workplace Case & Task Management (`sn_wsd_oper`):** Facilities requests, maintenance work orders, and custodial tasks.
6. **Workplace Move Management (`sn_wsd_move`):** Individual and bulk employee seat relocations.
7. **Workplace Indoor Mapping (`sn_wsd_indoor_map`):** Interactive floor plans, route navigation, and CAD/GeoJSON ingestion.
8. **Workplace Central (`sn_wsd_central`):** Unified workspace for space planners, real estate executives, and facility managers.

---

## Section 2: Reservation Management & Engine

### Q3: How do Reservation Rules work in WSD, and how are conflicts resolved?
**Model Answer:**  
Reservation Rules (`sn_wsd_rsv_reservation_rule`) govern how, when, and by whom spaces can be booked. Rules are configured per space type and location hierarchy. Key parameters include:
- **Advance Booking Window:** Maximum days in advance a user can book (e.g., 14 days).
- **Minimum/Maximum Duration:** Enforces booking limits (e.g., minimum 15 mins, maximum 8 hours).
- **Check-in Windows & Grace Periods:** Timeframe before start time when check-in opens, and auto-cancellation grace minutes (e.g., release if no check-in 10 minutes past start).
- **Approval Requirements:** Certain high-value executive spaces can require manual manager or facility sign-off before confirmation.

**Conflict Resolution:** The reservation engine evaluates records in `sn_wsd_rsv_reservation` using database-level locking and time-boundary queries (`start_time < requested_end AND end_time > requested_start`). If an overlap exists for a non-sharable space, the transaction is rejected with an exception.

---

### Q4: Explain the bidirectional synchronization between WSD and Microsoft Exchange / Google Calendar.
**Model Answer:**  
WSD utilizes the **Workplace Calendar Synchronization** engine via Microsoft Graph API or Google Workspace APIs. 
- When an employee books a room in WSD, ServiceNow makes an outbound REST call to create an event on the room resource mailbox in Exchange.
- Conversely, when an organizer creates a meeting in Outlook and invites the room's resource email, a webhook / delta notification triggers an inbound integration endpoint in ServiceNow. The WSD engine parses the payload, validates availability, and creates or updates the corresponding `sn_wsd_rsv_reservation` record.
- **Handling Deletions:** If the meeting is deleted in Outlook, the webhook invokes a Flow Designer action that cancels the reservation in WSD, freeing the physical space instantly.

---

## Section 3: Workplace Indoor Mapping (WIM)

### Q5: How are architectural floor plans imported and updated in Workplace Indoor Mapping?
**Model Answer:**  
Workplace Indoor Mapping ingests standard architectural formats—primarily **AutoCAD (.dwg)** or **GeoJSON** files. 
1. **Layer Mapping:** The administrator maps CAD layers (e.g., walls, doors, structural columns, desk furniture) to ServiceNow spatial features.
2. **Geo-referencing:** The CAD plan is calibrated with real-world geographical coordinates (latitude and longitude) to establish scale and orientation.
3. **Space Association:** Polygons representing rooms and workstations are bound to `sn_wsd_core_space` records via unique identifiers (e.g., Room Number or CAD Handle).
4. **Wayfinding Network:** The Indoor Mapping Studio generates routing graphs (walkways, elevators, stairwells, ADA-compliant accessible paths) allowing employees to compute turn-by-turn routes on desktop and mobile.

---

## Section 4: Visitor & Facility Management

### Q6: Walk through the end-to-end lifecycle of a visitor record in Workplace Visitor Management.
**Model Answer:**  
1. **Pre-Registration:** Host submits visitor request via Employee Center. Record created in `sn_wsd_visitor_visit` in state `Expected`.
2. **Pre-Arrival Induction:** Flow Designer dispatches email to visitor with visit instructions, directions, and a dynamic QR code.
3. **Lobby Check-in:** Guest scans QR code on tablet kiosk. Tablet prompts guest to take photo, sign digital NDA, and acknowledge safety rules.
4. **State Transition:** Record updates to `Checked In (30)`.
5. **Host Alerting:** Outbound event alerts host via MS Teams/SMS and triggers thermal badge printer at security.
6. **Checkout:** Guest scans badge upon departure or receptionist checks them out; state transitions to `Completed (40)`.

```mermaid
stateDiagram-v2
    [*] --> Expected: Host Pre-registers
    Expected --> CheckedIn: Guest Scans QR at Kiosk
    CheckedIn --> CheckedOut: Departure Scan
    CheckedOut --> [*]
    Expected --> Cancelled: Host Cancels
```

---

## Section 5: Modern Platform & AI Features (2026 Era)

### Q7: How does Now Assist and Otto enhance Workplace Service Delivery?
**Model Answer:**  
In the 2026 platform architecture, AI has shifted from simple conversational scripts to domain-specific GenAI (Now Assist) and autonomous cross-enterprise agents (Otto):
- **Conversational Space Booking:** Natural language reservation ("Find an 8-person conference room on Floor 3 with a whiteboard for tomorrow at 2 PM").
- **Case Summarization:** Auto-generating a 3-bullet summary of complex, multi-turn facility maintenance tickets for technicians.
- **Autonomous Conflict Resolution (Otto):** If an executive briefing preempts a room, Otto autonomously identifies equivalent open spaces, relocates the existing booking, updates calendar links, and notifies users without human intervention.
- **Predictive Maintenance:** Correlating IoT telemetry (vibration, temperature delta) with equipment degradation models to generate work orders before equipment breaks.

---

## Section 6: Quick-Fire Technical Reference

| Concept | Key Table / Property / Script | Purpose |
| :--- | :--- | :--- |
| **Desk Master** | `sn_wsd_core_space` | Stores all reservable spatial assets |
| **Active Reservations** | `sn_wsd_rsv_reservation` | Stores transactional bookings and check-in states |
| **Check-in Script** | `sn_wsd_rsv.ReservationCheckinUtil` | Core API handling check-in validation |
| **Visitor Visits** | `sn_wsd_visitor_visit` | Tracks guest lobby interactions |
| **Maintenance Work Orders** | `sn_wsd_oper_workplace_task` | Dispatches facilities maintenance tasks |
| **Move Requests** | `sn_wsd_move_request` | Orchestrates employee seat transfers |
| **WSD Admin Role** | `sn_wsd_core.admin` | Master administrator role for WSD suite |
