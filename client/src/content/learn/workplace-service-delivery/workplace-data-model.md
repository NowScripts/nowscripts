# The Workplace Service Delivery Data Model

For a ServiceNow technical architect, developer, or platform administrator, mastering Workplace Service Delivery (WSD) requires understanding its underlying database schema. How do spaces connect to floors? Where are reservation services stored? How does the case engine leverage the platform `task` table?

In this lesson, we will dissect the complete WSD data model, examine foreign key relationships across scopes, analyze table inheritance, and review database indexing best practices for high-concurrency environments.

---

## The WSD Entity-Relationship Architecture

The WSD data schema spans several specialized scoped domains connected to platform foundation tables:

```mermaid
erDiagram
    CMN_LOCATION ||--o{ SN_WSD_CORE_BUILDING : "represented by"
    SN_WSD_CORE_BUILDING ||--|{ SN_WSD_CORE_FLOOR : "contains"
    SN_WSD_CORE_FLOOR ||--|{ SN_WSD_CORE_SPACE : "contains"
    SN_WSD_CORE_SPACE_TYPE ||--o{ SN_WSD_CORE_SPACE : "classifies"
    SN_WSD_CORE_NEIGHBORHOOD ||--o{ SN_WSD_CORE_SPACE : "groups"

    SYS_USER ||--|| SN_WSD_CORE_WORKPLACE_PROFILE : "extended by"
    SN_WSD_CORE_NEIGHBORHOOD ||--o{ SN_WSD_CORE_M2M_NEIGHBORHOOD_USER : "assigns"
    SYS_USER ||--o{ SN_WSD_CORE_M2M_NEIGHBORHOOD_USER : "member of"

    SN_WSD_RSV_RESERVATION ||--|{ SN_WSD_RSV_RESERVATION_ITEM : "includes"
    SN_WSD_CORE_SPACE ||--o{ SN_WSD_RSV_RESERVATION_ITEM : "booked as"
    SN_WSD_RSV_RESERVATION ||--o{ SN_WSD_RSV_RESERVATION_SERVICE : "bundles"
    SYS_USER ||--o{ SN_WSD_RSV_RESERVATION : "booked by"

    TASK ||--|{ SN_WSD_CASE_WORKPLACE_CASE : "extends"
    SN_WSD_CASE_WORKPLACE_CASE ||--|{ SN_WSD_CASE_TASK : "spawns"
    SN_WSD_CORE_SPACE ||--o{ SN_WSD_CASE_WORKPLACE_CASE : "associated with"

    SYS_USER ||--o{ SN_WSD_VISITOR_REGISTRATION : "hosts"
    SN_WSD_VISITOR_VISITOR ||--|{ SN_WSD_VISITOR_REGISTRATION : "visits via"
    SN_WSD_CORE_BUILDING ||--o{ SN_WSD_VISITOR_REGISTRATION : "occurs at"
```

---

## Core Schema Breakdown by Functional Domain

### 1. Spatial & Infrastructure Tables (`sn_wsd_core`)

These tables define the physical environment and represent the digital twin of corporate real estate:

* **`sn_wsd_core_building`**:
  * Extends or references: `cmn_location`
  * Key Fields: `name`, `campus`, `street`, `time_zone`, `manager`, `operating_schedule`.
* **`sn_wsd_core_floor`**:
  * References: `building` (`sn_wsd_core_building`)
  * Key Fields: `name`, `floor_number`, `gross_area`, `cad_attachment`, `order`.
* **`sn_wsd_core_space`**:
  * References: `floor` (`sn_wsd_core_floor`), `space_type` (`sn_wsd_core_space_type`), `neighborhood` (`sn_wsd_core_neighborhood`)
  * Key Fields: `name`, `capacity`, `reservable`, `status`, `qr_code_id`, `coordinates_json`, `parent_space`.

### 2. User & Seating Profile Tables

Bridge platform identities to workplace accommodations:

* **`sn_wsd_core_workplace_profile`**:
  * References: `user` (`sys_user`, 1-to-1 unique foreign key)
  * Key Fields: `building`, `floor`, `neighborhood`, `seating_type`, `wheelchair_accessible`, `emergency_marshal`.
* **`sn_wsd_core_neighborhood`**:
  * References: `floor` (`sn_wsd_core_floor`)
  * Key Fields: `name`, `description`, `color_code`, `exclusive`.
* **`sn_wsd_core_m2m_neighborhood_group` / `user`**:
  * Junction tables linking `sys_user_group` and `sys_user` records to `sn_wsd_core_neighborhood`.

### 3. Reservation Engine Tables (`sn_wsd_rsv`)

Engineered for ultra-fast, high-concurrency availability queries and conflict detection:

* **`sn_wsd_rsv_reservation`**:
  * Master booking record.
  * Key Fields: `number`, `user`, `requested_for`, `start_date_time`, `end_date_time`, `state` (*Draft*, *Confirmed`, *Checked In*, *Completed*, *Cancelled*), `cancellation_reason`.
* **`sn_wsd_rsv_reservation_item`**:
  * Many-to-one link from `sn_wsd_rsv_reservation` to `sn_wsd_core_space`.
  * Key Fields: `reservation`, `space`, `item_type` (*Desk*, *Room*, *Locker*, *Parking*), `start_time`, `end_time`.
* **`sn_wsd_rsv_reservation_service`**:
  * Stores bundled ancillary services attached to a reservation.
  * Key Fields: `reservation`, `service` (`sn_wsd_core_workplace_service`), `quantity`, `delivery_time`, `special_instructions`, `cost_center`.

### 4. Workplace Case & Field Task Tables (`sn_wsd_case`)

Manages physical facilities issues, inquiries, and maintenance dispatch:

```
[ task ] (Platform Base Table)
    ^
    | Extends (Inherits Priority, SLA, Assignment Group, Work Notes)
[ sn_wsd_case_workplace_case ]
    ^
    | Extends
[ sn_wsd_case_workplace_request ]
    * Space [sn_wsd_core_space]
    * Floor [sn_wsd_core_floor]
    * Issue Category [facilities, hvac, janitorial, plumbing]
```

* **`sn_wsd_case_task`**:
  * Discrete sub-tasks generated under a Workplace Case and assigned to individual fulfillers or third-party tradesmen.

### 5. Visitor Management Tables (`sn_wsd_visitor`)

Maintains guest security, badging, and legal agreements:

* **`sn_wsd_visitor_visitor`**:
  * Identity record for an external guest (`first_name`, `last_name`, `email`, `company`, `photo`).
* **`sn_wsd_visitor_registration`**:
  * An individual scheduled visit event.
  * Key Fields: `visitor`, `host` (`sys_user`), `building`, `expected_arrival`, `actual_arrival`, `actual_departure`, `state` (*Expected*, *Checked In*, *Checked Out*, *No Show*).
* **`sn_wsd_visitor_policy` & `signature`**:
  * Digital NDAs and compliance documents signed during iPad kiosk check-in, capturing cryptographic timestamps and signature vectors.

---

## Architectural Mechanics: Extension vs. Reference

A key architectural design question in ServiceNow is: **When does a table extend a platform table, and when does it reference it?**

### Why `sn_wsd_case_workplace_case` EXTENDS `task`
* **Workflow Inheritance**: Inherits core task engines: SLA timing (`task_sla`), Activity Stream (`sys_journal_field`), Assignment Groups, Dynamic Priority Matrices, and Metric Definitions.
* **Agent Workspace**: Facilities technicians use standard platform workspaces and mobile agent interfaces with zero custom UI development.

### Why `sn_wsd_core_space` REFERENCES `cmn_location` (Rather Than Extending It)
* If `sn_wsd_core_space` directly extended `cmn_location`, a 20,000-desk enterprise deployment would inject 20,000 granular desk records into the base `cmn_location` table.
* This would degrade performance across the entire instance for every IT incident, user lookup, and CMDB query that uses location reference fields.
* By keeping `sn_wsd_core_space` in its own scoped table, high-volume desk records are cleanly isolated while parent buildings remain mapped to `cmn_location`.

---

## Database Performance & Indexing Best Practices

Because reservation queries execute thousands of times per minute during morning peak booking windows, proper database indexing is vital:

```sql
-- Conceptual composite index utilized by the WSD Reservation Search Engine
CREATE INDEX idx_wsd_rsv_availability 
ON sn_wsd_rsv_reservation_item (space, start_time, end_time, state);
```

### Essential Indexing Recommendations:
1. **`sn_wsd_rsv_reservation_item`**:
   Ensure a composite database index exists on `[space, state, start_time, end_time]`. This accelerates the conflict detection algorithm when hundreds of employees search for desks simultaneously.
2. **`sn_wsd_core_space`**:
   Index `[floor, reservable, status, space_type]`. This ensures indoor map rendering and mobile catalog queries return in sub-second response times.
3. **Data Archiving & Table Rotation**:
   In large enterprises, historical reservation and check-in records accumulate rapidly (millions of rows per year). Implement **Table Cleaner** rules (`sys_auto_flush`) to archive completed reservations older than 180 or 365 days into cold storage tables.

---

## Summary

The ServiceNow WSD data model represents a clean, modular architecture. It leverages the platform `task` engine where workflow depth is needed, isolates high-volume spatial entities into dedicated scoped tables, and optimizes reservation tables for high-concurrency availability searches.

In our final lesson of Module 2, we will explore **Foundational Data & Enterprise Integrations**, examining how to load CAD maps, integrate Microsoft Exchange, and connect IoT building sensors.
