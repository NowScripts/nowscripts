# Project 1: Office Desk Reservation System

In a flexible workplace, an enterprise cannot simply tell employees to "show up and find an open chair." Without an organized, transparent reservation system, employees face desk anxiety, teams cannot sit together, and corporate real estate leaders have no visibility into how space is used.

In this hands-on project, you will build an end-to-end **Office Desk Reservation System** in ServiceNow **Workplace Service Delivery (WSD)** for a corporate headquarters transitioning to hybrid work.

---

## 1. Project Overview & Business Scenario

### The Client Scenario
**Apex Global Financial** is transitioning 1,200 employees across 4 floors in their London corporate center to a 3-day hybrid schedule. 

### Key Business Requirements
1. **Hybrid Hot-Desking:** Configure 700 flexible desks supporting 1,200 employees (approx. 1.7:1 sharing ratio).
2. **Departmental Neighborhoods:** Restrict Floor 2 to Engineering & IT, Floor 3 to Sales & Marketing, and Floor 4 to Executive & Legal.
3. **Interactive Visual Booking:** Enable employees to book spaces visually via **Workplace Indoor Mapping** on desktop and mobile.
4. **Desk Amenities:** Filter desks by attributes (Dual Monitors, Sit-to-Stand Desk, Focus Pod).
5. **No-Show Enforcement:** Require check-in within a 15-minute grace period via QR code or mobile app; auto-release the desk if the employee fails to arrive.

---

## 2. Technical Architecture & Data Model

```mermaid
erDiagram
    cmn_location ||--o{ sn_wsd_core_workplace_location : "maps to"
    sn_wsd_core_workplace_location ||--o{ sn_wsd_core_space : "contains"
    sn_wsd_core_space ||--o{ sn_wsd_rsv_reservation : "booked in"
    sn_wsd_core_space }|--|| sn_wsd_core_space_type : "typed as"
    sn_wsd_core_space }|--o{ sn_wsd_core_space_amenity : "has"
    sn_wsd_rsv_reservation }|--|| sys_user : "reserved for"
```

### Key Scoped Tables
- **`sn_wsd_core_workplace_location`**: Extends location hierarchy into Campus, Building, and Floor records.
- **`sn_wsd_core_space`**: Workstation records with `bookable = true`, status, and neighborhood assignments.
- **`sn_wsd_core_space_type`**: Classifies spaces (`Desk`, `Focus Booth`, `Executive Desk`).
- **`sn_wsd_rsv_reservation_rule`**: Defines booking lead times, maximum duration, and cancellation parameters.
- **`sn_wsd_rsv_reservation`**: Captures transactional bookings and check-in states.

---

## 3. Step-by-Step Implementation Guide

```mermaid
flowchart TD
    S1["Step 1: Build Location Hierarchy\n(Campus -> Building -> Floor)"] --> S2["Step 2: Configure Space Types & Amenities"]
    S2 --> S3["Step 3: Define Desks & Neighborhoods"]
    S3 --> S4["Step 4: Establish Reservation Rules"]
    S4 --> S5["Step 5: Generate Check-in QR Codes"]
    S5 --> S6["Step 6: Build Auto-Cancellation Flow"]
    S6 --> S7["Step 7: Portal & Mobile Verification"]
```

### Step 1: Establish Workplace Location Hierarchy
1. Navigate to **Workplace Safety Management > Workplace Administration > Workplace Locations**.
2. Create or verify the hierarchy:
   - **Campus:** `London One Central` (Type: Campus)
   - **Building:** `Tower A` (Type: Building, Parent: London One Central)
   - **Floor:** `Floor 02 - Technology` (Type: Floor, Parent: Tower A)

### Step 2: Configure Space Types and Amenities
1. Go to **Workplace Service Delivery > Administration > Space Types**.
   - Create: `Flexible Hot Desk` (Category: Desk, Reservable: Yes).
2. Go to **Workplace Administration > Space Amenities**. Create:
   - `Dual 4K Monitors`
   - `Electric Standing Desk`
   - `Ergonomic Task Chair`

### Step 3: Populate Desks and Assign Neighborhoods
1. Go to **Workplace Reservation Management > Spaces**.
2. Create sample desk records (e.g., `LON-T1-F02-D001` through `LON-T1-F02-D050`):
   - **Name:** `LON-T1-F02-D001`
   - **Parent Location:** `Floor 02 - Technology`
   - **Space Type:** `Flexible Hot Desk`
   - **Bookable:** `true`
   - **Neighborhood:** `Engineering Bullpen` (Assigned to User Group: `Software Engineering`)
   - **Amenities:** Attach `Dual 4K Monitors` and `Electric Standing Desk`.

### Step 4: Configure the Reservation Rule
1. Navigate to **Workplace Reservation Management > Administration > Reservation Rules**.
2. Click **New** and configure:
   - **Name:** `Apex Standard Desk Booking Policy`
   - **Space Type:** `Flexible Hot Desk`
   - **Location:** `Tower A` (Include Child Locations: `true`)
   - **Maximum Advance Booking Days:** `14 Days`
   - **Maximum Reservation Duration:** `1 Day`
   - **Check-in Required:** `true`
   - **Check-in Window Starts:** `30 minutes before start`
   - **Grace Period (Auto-Release):** `15 minutes after start`

```mermaid
gantt
    title Desk Check-in Window Timeline
    dateFormat HH:mm
    axisFormat %H:%M
    section Booking
    Check-in Window Opens : 08:30, 09:00
    Scheduled Start Time  : 09:00, 09:01
    Grace Window (Active) : 09:00, 09:15
    Auto-Release Trigger  : 09:15, 09:16
```

### Step 5: Implement Dynamic QR Code Check-in
1. Under **Workplace Safety Management > Spaces**, open a space record.
2. Under Related Links, select **Generate Workplace QR Code**.
3. The system generates a cryptographically signed URL:
   `https://<instance>.service-now.com/mesp?id=wsd_checkin&space_id=<sys_id>&token=<hash>`
4. When scanned by an employee's smartphone camera, the system authenticates the user and transitions the reservation state from `Pending Check-in (20)` to `Checked In (30)`.

### Step 6: Configure the Auto-Release Flow in Flow Designer
Create a scheduled flow to handle unverified check-ins:
- **Trigger:** Scheduled every 5 minutes.
- **Action 1 (Look Up Records):**
  - Table: `sn_wsd_rsv_reservation`
  - Conditions: `State = 20 (Pending Check-in)` AND `Start Time <= 15 minutes ago` AND `Start Time >= Beginning of Today`.
- **Action 2 (For Each Item):**
  - Update Record: Set `State = 60 (Auto-cancelled / No-show)`.
  - Send Push Notification: *"Your desk reservation at {{Space.Name}} has been cancelled due to no check-in."*

```javascript
// Flow Designer Script Action / Server-side check
var rsv = new GlideRecord('sn_wsd_rsv_reservation');
if (rsv.get(fd_data.trigger.current.sys_id)) {
    rsv.setValue('state', '60');
    rsv.setValue('cancellation_reason', 'Automated release: No check-in within 15 minutes');
    rsv.update();
}
```

---

## 4. Testing & Verification Scenarios

| Test Case | Steps to Execute | Expected Result | Pass/Fail |
| :--- | :--- | :--- | :--- |
| **TC-01: Standard Desk Booking** | Log in as standard user; open Employee Center > Workplace Services > Reserve Desk; choose Floor 2, select Dual Monitors. | System displays available desks; confirmation issued; calendar invite sent. | [ ] |
| **TC-02: Neighborhood Restriction** | Log in as Sales rep; attempt to reserve desk in `Engineering Bullpen`. | Desk is grayed out or displays restriction message; booking disallowed. | [ ] |
| **TC-03: Grace Period Auto-Release** | Create booking starting 20 minutes ago; do NOT check in; run auto-release job. | State shifts to `60 (Auto-cancelled)`; desk becomes immediately available for other users. | [ ] |
| **TC-04: QR Code Check-in** | Open mobile camera, scan desk QR code while in `Pending Check-in` state. | State immediately updates to `30 (Checked In)`; confirmation banner appears. | [ ] |

---

## 5. Production Considerations

> [!TIP]
> **Avoid Reservation Clutter:** Run a cleanup job on old draft reservations (`State = 10`) that were started in the portal but never submitted; purge drafts older than 4 hours.

- **Floor Plan Accuracy:** Verify that desk coordinates in **Workplace Indoor Mapping** match CAD architectural drawings to prevent confusing wayfinding.
- **Weekend / Holiday Exclusions:** Ensure reservation rules reference the appropriate corporate holiday schedule so recurring bookings do not lock desks on official company holidays.
