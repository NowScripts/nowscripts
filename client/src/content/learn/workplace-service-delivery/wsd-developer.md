# Workplace Service Delivery: Developer Scenarios & Scripting Guide

While Workplace Service Delivery (WSD) offers extensive no-code configuration, enterprise projects inevitably require programmatic customization: integrating custom IoT touchpanels, building proprietary mobile booking flows, orchestrating complex approval logic, or synchronizing with external building management systems.

This guide provides technical developers with production-tested scripting patterns, API usages, and architectural best practices within the WSD application scopes.

---

## 1. Core WSD Script Includes & API Reference

When scripting in WSD, **never bypass business logic by writing raw SQL or unvalidated `GlideRecord.insert()` calls** against reservation tables. Always utilize the scoped Script Includes provided by ServiceNow:

```mermaid
flowchart TD
    A["Custom Script / Integration / Flow"] --> B{"Scoped WSD API"}
    B -->|Reservations| C["sn_wsd_rsv.ReservationAPI\n(Handles concurrency, locking, rules)"]
    B -->|Spaces & Maps| D["sn_wsd_core.WorkplaceSpaceUtil\n(Hierarchy, amenities, availability)"]
    B -->|Visitors| E["sn_wsd_visitor.VisitorAPI\n(Policies, check-in, badges)"]
    C --> F["Database Tables\n(sn_wsd_*)"]
    D --> F
    E --> F
```

### Script Example: Programmatically Reserving a Space via API
```javascript
// Server-side script running in the sn_wsd_rsv application scope
(function createProgrammaticReservation() {
    try {
        var reservationAPI = new sn_wsd_rsv.ReservationAPI();

        var reservationPayload = {
            space_id: '8a9c1d2e3f4a5b6c7d8e9f0123456789', // Sys ID of sn_wsd_core_space
            start_time: '2026-10-20 14:00:00',
            end_time: '2026-10-20 15:30:00',
            reserved_for: gs.getUserID(),
            subject: 'Quarterly Architecture Sync',
            source: 'scripted_api',
            require_checkin: true
        };

        // API validates reservation rules, blackouts, and concurrent locks
        var result = reservationAPI.createReservation(reservationPayload);

        if (result && result.success) {
            gs.info('[WSD Dev] Successfully booked reservation: ' + result.reservation_number + ' SysID: ' + result.sys_id);
            return result.sys_id;
        } else {
            gs.error('[WSD Dev] Reservation failed: ' + result.error_message);
            return null;
        }
    } catch (ex) {
        gs.error('[WSD Dev] Exception during reservation creation: ' + ex.getMessage());
    }
})();
```

---

## 2. Building a Custom Scripted REST API for Room Panels

Third-party interactive room display panels (Crestron, Joan, Logitech, Qbic) mounted outside conference rooms frequently require custom lightweight REST endpoints to display live status and support walk-up "instant booking."

```mermaid
sequenceDiagram
    participant Panel as Wall Tablet (Touchscreen)
    participant REST as Scripted REST API (/api/wsd/v1/room_status)
    participant WSD as sn_wsd_rsv.ReservationAPI

    Panel->>REST: GET /room_status?space_id=XYZ
    REST->>WSD: Query current & upcoming bookings
    WSD-->>REST: Returns active reservation details
    REST-->>Panel: JSON { status: "Occupied", remaining_minutes: 24, next_free: "15:00" }
    Panel->>REST: POST /instant_book (Duration: 30m)
    REST->>WSD: Invokes createReservation()
    WSD-->>REST: Success (Reservation Res-00412)
    REST-->>Panel: Returns Green Confirmation & Updates LED to Red
```

### Scripted REST Resource Implementation
- **API Name:** `Workplace Room Display Service`
- **Endpoint:** `/api/custom_wsd/v1/panels/room_status`
- **HTTP Method:** `GET`

```javascript
(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
    var spaceId = request.queryParams.space_id;
    if (!spaceId) {
        return new sn_wsd_core.APIResponseUtil().badRequest('Missing space_id parameter');
    }

    var now = new GlideDateTime();
    var nowString = now.getValue();

    // Query active reservation right now
    var activeRsv = new GlideRecord('sn_wsd_rsv_reservation');
    activeRsv.addQuery('space', spaceId);
    activeRsv.addQuery('state', 'IN', '20,30'); // Pending Check-in or Checked-in
    activeRsv.addQuery('start_time', '<=', nowString);
    activeRsv.addQuery('end_time', '>=', nowString);
    activeRsv.setLimit(1);
    activeRsv.query();

    var responseData = {
        space_id: spaceId,
        timestamp: nowString,
        is_occupied: false,
        active_meeting: null
    };

    if (activeRsv.next()) {
        responseData.is_occupied = true;
        responseData.active_meeting = {
            reservation_id: activeRsv.getUniqueValue(),
            subject: activeRsv.getValue('subject'),
            organizer: activeRsv.reserved_for.getDisplayValue(),
            end_time: activeRsv.getValue('end_time'),
            checked_in: (activeRsv.getValue('state') == '30')
        };
    }

    response.setStatus(200);
    response.setBody(responseData);
})(request, response);
```

---

## 3. Custom Flow Designer Action: Auto-Release Expired Desks

While scheduled jobs can perform auto-release, using Flow Designer provides visual traceability, error handling, and subflow triggers.

### Custom Flow Action: `Validate and Cancel Inactive Reservations`
- **Inputs:** `grace_minutes` (Integer, default: 15)
- **Outputs:** `reclaimed_count` (Integer)

```javascript
(function execute(inputs, outputs) {
    var graceMins = inputs.grace_minutes || 15;
    var threshold = new GlideDateTime();
    threshold.addSeconds(-1 * (graceMins * 60));

    var rsv = new GlideRecord('sn_wsd_rsv_reservation');
    rsv.addQuery('state', '20'); // Pending Check-In
    rsv.addQuery('start_time', '<=', threshold.getValue());
    rsv.addQuery('start_time', '>=', gs.beginningOfToday());
    rsv.query();

    var count = 0;
    while (rsv.next()) {
        rsv.setValue('state', '60'); // Auto-Cancelled / No-Show
        rsv.setValue('cancellation_reason', 'Grace period exceeded (' + graceMins + ' min)');
        rsv.update();

        // Fire outbound platform event for push notifications
        gs.eventQueue('sn_wsd_rsv.no_show_released', rsv, rsv.reserved_for.toString(), rsv.space.name.toString());
        count++;
    }

    outputs.reclaimed_count = count;
})(inputs, outputs);
```

---

## 4. Concurrency Management & Preventing Deadlocks

High-volume reservation environments where thousands of employees book desks simultaneously at 09:00 AM can cause database row locking conflicts. Follow these developer best practices:

```mermaid
flowchart TD
    A["Incoming Concurrent Bookings for Space X"] --> B["Acquire Scoped Mutex Lock\n(GlideMutex / Concurrency Token)"]
    B --> C["Re-check Availability in Table"]
    C -->|Space Available| D["Insert Reservation & Release Mutex"]
    C -->|Space Taken| E["Release Mutex & Return Conflict 409"]
```

> [!IMPORTANT]
> **Avoid Querying Inside While Loops:** When processing batch reservations, never invoke nested `GlideRecord` queries inside loops. Use `GlideAggregate` or pre-load space dictionaries into memory maps to avoid $O(N^2)$ execution times.

- **Set Query Limits:** Always include `.setLimit(100)` on open search queries to prevent out-of-memory errors on large instances.
- **Index Custom Foreign Keys:** If you extend `sn_wsd_core_space` with custom foreign keys (e.g., `u_cost_center_id`), request database indexes from ServiceNow support or the Table Indexer tool.
