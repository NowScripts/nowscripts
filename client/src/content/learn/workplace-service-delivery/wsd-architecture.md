# WSD Architecture & Key Applications

To design, implement, and maintain ServiceNow Workplace Service Delivery (WSD), an architect or administrator must understand its underlying technical architecture. WSD is not a monolithic application; it is an interconnected ecosystem of **modular, scoped store applications** running on the enterprise Now Platform.

In this lesson, we will explore the 4-tier architectural framework, examine the key WSD applications and their table structures, and explore how integrations bind the digital and physical worlds together.

---

## The 4-Tier WSD Architectural Framework

The WSD architecture is designed around high performance, scalability, and modularity:

```
+-----------------------------------------------------------------------------------+
|                           1. EXPERIENCE & CHANNELS LAYER                          |
|  ServiceNow Indoors (iOS/Android) | Employee Center Pro | MS Teams / Slack Bots   |
|  Self-Service Lobby Kiosks | Workplace Central Admin Workspace | Outlook Add-in   |
+-----------------------------------------------------------------------------------+
                                          |
+-----------------------------------------------------------------------------------+
|                        2. WORKPLACE APPLICATIONS (SCOPES)                         |
|  sn_wsd_core        | sn_wsd_rsv         | sn_wsd_case        | sn_wsd_visitor    |
|  (Workplace Core)   | (Reservations)     | (Cases & Requests) | (Visitor Mgmt)    |
|  -------------------------------------------------------------------------------  |
|  sn_wsd_space       | sn_wsd_indoor_map  | sn_wsd_wmm         | sn_wsd_central    |
|  (Space Management) | (Wayfinding/CAD)   | (Maintenance)      | (Manager Console) |
+-----------------------------------------------------------------------------------+
                                          |
+-----------------------------------------------------------------------------------+
|                     3. PLATFORM ENGINES & WORKFLOW AUTOMATION                     |
|  Now Assist GenAI | Flow Designer | Process Automation Designer | Task Engine     |
|  Notification Engine | Virtual Agent NLU | SLA Engine | Integration Hub Spokes    |
+-----------------------------------------------------------------------------------+
                                          |
+-----------------------------------------------------------------------------------+
|                       4. FOUNDATIONAL DATA & INFRASTRUCTURE                       |
|  Locations [cmn_location] | Users [sys_user] | Departments [cmn_department]       |
|  Cost Centers [cmn_cost_center] | CMDB & Enterprise Assets [alm_asset]            |
|  Exchange / M365 Calendar | CAD/BIM Floorplans | IoT Telemetry | Badge Systems    |
+-----------------------------------------------------------------------------------+
```

---

## Deep Dive into Key WSD Applications

WSD applications are delivered via the **ServiceNow Store**. This modular architecture allows ServiceNow to release updates, bug fixes, and new features frequently without requiring a full family upgrade of the underlying ServiceNow instance.

### 1. Workplace Core (`sn_wsd_core`)
* **Plugin ID**: `sn_wsd_core`
* **Role**: The foundational backbone of WSD. Every other workplace application depends on Workplace Core.
* **Core Responsibilities**:
  * Establishes the 6-level physical location hierarchy (Region, Site, Campus, Building, Floor, Space).
  * Manages **Workplace Profiles** (`sn_wsd_core_workplace_profile`), which store employee seating preferences, default locations, and special accommodations.
  * Defines operational schedules, business hours, and service activities.

### 2. Workplace Reservation Management (`sn_wsd_rsv`)
* **Plugin ID**: `sn_wsd_rsv`
* **Role**: The high-concurrency booking engine for physical spaces and amenities.
* **Core Tables**:
  * `sn_wsd_rsv_reservation`: The master reservation record capturing start time, end time, user, and status.
  * `sn_wsd_rsv_reservation_item`: Specific physical items booked (desks, rooms, parking stalls).
  * `sn_wsd_rsv_reservation_service`: Ancillary services bundled to the reservation (catering, AV, room layout).
* **Key Features**: Dynamic check-in rules, grace period auto-release, conflict detection, and calendar sync.

### 3. Workplace Case Management (`sn_wsd_case`)
* **Plugin ID**: `sn_wsd_case`
* **Role**: SLA-driven fulfillment engine for employee workplace requests and physical issues.
* **Core Tables**:
  * `sn_wsd_case_workplace_case`: Extends the platform `task` table to manage workplace issues.
  * `sn_wsd_case_workplace_request`: Child table for standard employee requests (cleaning, ergonomic chairs, keys).
  * `sn_wsd_case_task`: Sub-tasks dispatched to individual facilities technicians or trade teams.

### 4. Workplace Visitor Management (`sn_wsd_visitor`)
* **Plugin ID**: `sn_wsd_visitor`
* **Role**: Enterprise visitor lifecycle management from pre-registration to site departure.
* **Core Tables**:
  * `sn_wsd_visitor_visitor`: Records of external guest identities.
  * `sn_wsd_visitor_registration`: Specific scheduled visits linked to an employee host and building.
  * `sn_wsd_visitor_policy`: Legal NDAs, health attestations, and safety agreements signed during kiosk check-in.

### 5. Workplace Space Management & Indoor Mapping (`sn_wsd_space` & `sn_wsd_indoor_map`)
* **Plugin IDs**: `sn_wsd_space`, `sn_wsd_indoor_map`
* **Role**: Converts architectural CAD, BIM, or IMDF (Indoor Mapping Data Format) files into interactive vector floor plans.
* **Core Tables**:
  * `sn_wsd_space_allocation`: Tracks square footage and capacity allocations per department.
  * `sn_wsd_core_space`: Physical polygons representing individual desks, offices, and conference rooms.
  * Visual wayfinding data models that calculate turn-by-turn routes across floors and elevators.

### 6. Workplace Central (`sn_wsd_central`)
* **Plugin ID**: `sn_wsd_central`
* **Role**: The centralized Next Experience workspace for Workplace Managers and Space Planners.
* **Core Responsibilities**:
  * Single-pane view of live occupancy, space allocation, and stack plans.
  * Visual scenario planning: dragging and dropping departments across floor plans to model future real estate moves.

### 7. Workplace Maintenance Management (`sn_wsd_wmm`)
* **Plugin ID**: `sn_wsd_wmm`
* **Role**: Proactive, planned, and recurring maintenance management for building assets and infrastructure.
* **Core Tables**:
  * `sn_wsd_wmm_plan`: Master maintenance schedule (e.g., quarterly HVAC inspection).
  * `sn_wsd_wmm_work_order`: Operational task assigned to facilities technicians or external contractors.

---

## Application Scope Matrix

The following table summarizes the primary WSD store applications:

| Application Name | Scoped Prefix | Extends Platform Table | Primary Target Users |
| :--- | :--- | :--- | :--- |
| **Workplace Core** | `sn_wsd_core` | `cmn_location` (referenced) | System Admins, Workplace Admins |
| **Workplace Reservation** | `sn_wsd_rsv` | Independent scoped model | All Employees, Receptionists, Admins |
| **Workplace Case** | `sn_wsd_case` | `task` table | Employees, Facilities Technicians |
| **Workplace Visitor** | `sn_wsd_visitor` | Independent scoped model | Employees, Security Guards, Visitors |
| **Workplace Space** | `sn_wsd_space` | References Core Space | Space Planners, Real Estate Directors |
| **Workplace Indoor Mapping**| `sn_wsd_indoor_map` | Indoor Map data models | CAD Engineers, Employees (End users) |
| **Workplace Central** | `sn_wsd_central` | Workspace Framework | Real Estate Executives, Workplace Mgrs|
| **Workplace Maintenance** | `sn_wsd_wmm` | `task` table | Facilities Maintenance Managers, Techs |

---

## Scoped Security & Cross-Scope Access

Because WSD is built across scoped applications, ServiceNow enforces strict security boundaries:

```
[sn_wsd_rsv] (Reservation App)
      |
      |-- Queries physical spaces --> [sn_wsd_core] (Workplace Core)
      |-- Updates user profiles   --> [sn_wsd_core_workplace_profile]
      |-- Spawns fulfillment task --> [sn_wsd_case] (Workplace Case)
```

* **Cross-Scope Table Access (CAN / CRUD)**: Out-of-the-box (OOTB), ServiceNow provisions Cross-Scope Access records (`sys_scope_privilege`) allowing the reservation engine to read from `sn_wsd_core_space` and write to `sn_wsd_case`.
* **Scripted Extension Points**: Developers can hook into pre-defined extension points (such as `WorkplaceReservationCustomValidation` or `WorkplaceCheckInLogic`) to add custom business rules without modifying protected out-of-the-box script includes.

---

## The Integration Ecosystem: Connecting the Physical World

WSD acts as the digital orchestrator by integrating with enterprise systems via **ServiceNow Integration Hub**:

```mermaid
flowchart LR
    A[ServiceNow WSD Engine] <-->|Bidirectional Calendar Sync| B[Microsoft Exchange / O365]
    A <-->|Floor Plan Geometry| C[AutoCAD DXF / Esri ArcGIS / BIM]
    A <-->|Occupancy & Presence| D[IoT Sensors / Cisco Spaces]
    A <-->|Physical Badge Access| E[Access Control Systems: Lenel / HID]
```

1. **Microsoft Exchange / Office 365 Spoke**:
   * Synchronizes room mailboxes with ServiceNow reservations.
   * If a user deletes an Outlook meeting, the room reservation in WSD is automatically cancelled, freeing up the space.
2. **AutoCAD & BIM Floor Plan Integrations**:
   * Space planners upload `.DXF` architectural files.
   * WSD's CAD Converter automatically parses layer geometries (polylines) and generates space polygons directly into `sn_wsd_core_space`.
3. **IoT & Sensor Spokes**:
   * Ingests real-time telemetry from passive infrared (PIR) and optical sensors (e.g., VergeSense, Cisco Spaces).
   * Automatically changes space status from *Available* to *Occupied* upon physical arrival.
4. **Physical Access Control Systems (PACS)**:
   * Communicates with turnstiles and security gates (Lenel OnGuard, HID Origo, AMAG).
   * Badge swipes at building entry automatically check in the employee for their booked desk.

---

## Summary

The architectural strength of ServiceNow WSD lies in its **modular scoped design**, built on top of the rock-solid Now Platform. By separating core location models from specialized reservation, case, visitor, and mapping engines, WSD delivers high agility, rapid updates, and limitless enterprise scalability.

In our next lesson, we will examine the **WSD Roles and Personas** that govern system access and daily operations.
