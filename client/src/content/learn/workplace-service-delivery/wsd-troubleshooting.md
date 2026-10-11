# Troubleshooting ServiceNow Workplace Service Delivery (WSD)

Operating an enterprise workplace environment requires diagnosing complex technical issues across mobile apps, room displays, building sensors, Microsoft 365 integrations, and database transaction engines. 

This guide delivers diagnostic workflows, log inspection techniques, and proven resolutions for the most frequent issues encountered in ServiceNow Workplace Service Delivery.

---

## 1. Diagnostic Framework & Log Inspection

Before diving into specific issues, senior developers should know where WSD writes operational logs and diagnostic telemetry.

```mermaid
flowchart TD
    A["Issue Occurs\n(Reservation, Sync, or Map)"] --> B{"Identify Component"}
    B -->|Reservation Engine| C["Inspect 'sn_wsd_rsv' in System Logs\n& Check Record Locks"]
    B -->|Indoor Mapping| D["Inspect Map Studio Validation Console\n& GeoJSON Polygons"]
    B -->|M365 / Exchange Sync| E["Check Outbound HTTP Logs\n& Webhook Delta Queue"]
    B -->|Mobile / QR Scan| F["Check WSD Security Tokens\n& Portal URL Script"]
```

### Essential Log Filters
Navigate to **System Log > System Log > All** and filter by:
- `Source STARTSWITH sn_wsd`
- `Message CONTAINS Reservation`
- `Message CONTAINS IndoorMapping`

> [!TIP]
> **Enable Verbose Debug Logging:** Navigate to **System Properties** and set `sn_wsd_core.debug` or `sn_wsd_rsv.log.level` to `debug` during troubleshooting in sub-production instances. Always revert to `info` or `warn` in production.

---

## 2. Issue 1: False Double-Bookings & Reservation Race Conditions

### Symptom
Two employees simultaneously attempt to book the same meeting room or desk for overlapping times. Both receive confirmation banners, resulting in physical on-site conflict.

### Root Cause
1. **Disabled Pessimistic Locking:** Database-level concurrency lock is bypassed if custom scripts query and insert reservations without checking mutual exclusion locks.
2. **Calendar Sync Latency:** A meeting was scheduled directly in Outlook, but the inbound Graph API webhook took 90 seconds to process, during which an employee booked the room via the Employee Center.

### Diagnostic & Resolution
Verify mutual exclusion in the reservation Script Include or Business Rule:
```javascript
// Diagnostic query to identify active overlapping reservations
(function findOverlappingReservations(spaceSysId, startTime, endTime) {
    var rsv = new GlideRecord('sn_wsd_rsv_reservation');
    rsv.addQuery('space', spaceSysId);
    rsv.addQuery('state', 'NOT IN', '50,60'); // Exclude Cancelled / Auto-cancelled
    // Overlap condition: (StartA < EndB) AND (EndA > StartB)
    rsv.addQuery('start_time', '<', endTime);
    rsv.addQuery('end_time', '>', startTime);
    rsv.query();

    while (rsv.next()) {
        gs.warn('[WSD Conflict Found] Overlapping reservation: ' + rsv.number + 
                ' | User: ' + rsv.reserved_for.getDisplayValue() + 
                ' | Span: ' + rsv.start_time + ' to ' + rsv.end_time);
    }
})('space_sys_id_here', '2026-10-15 09:00:00', '2026-10-15 10:00:00');
```
**Fix:** Ensure that custom booking scripts call the out-of-the-box API `sn_wsd_rsv.ReservationAPI().createReservation()` rather than performing raw `GlideRecord.insert()`. The API enforces internal mutex locking.

---

## 3. Issue 2: Workplace Indoor Mapping (WIM) Displays Blank or Distorted

### Symptom
When users open the map view on the portal or Now Mobile, the canvas displays a blank grey screen, or desks appear floating outside building walls.

```mermaid
flowchart LR
    A["CAD File (.dwg)"] --> B{"Export Coordinate System\nValid WGS84?"}
    B -- No --> C["Distorted Geometry / Blank Map\n(Unit mismatch: mm vs meters)"]
    B -- Yes --> D["Indoor Mapping Studio Ingestion"]
    D --> E{"Polygons Linked to\nsn_wsd_core_space?"}
    E -- No --> F["Desks Visible but Unclickable"]
    E -- Yes --> G["Functional Interactive Wayfinding"]
```

### Root Cause & Checklist
1. **Unit Scaling Mismatch:** Architectural CAD drawings are often drawn in millimeters, while geo-referencing coordinates expect meters or feet. A 1,000x scaling error places the floorplan thousands of miles away from the map center point.
2. **Missing CRS (Coordinate Reference System):** Floor plan was exported without World Geodetic System (WGS84 / EPSG:4326) reference anchors.
3. **Unlinked Space Elements:** Desk polygons have CAD handles that do not match the `map_element_id` column on `sn_wsd_core_space`.

**Fix:** Open **Workplace Indoor Mapping Studio > Floor Plan Validation**. Verify the two geo-anchor reference points (Lat/Long of building corners). Re-run the **Space Association Wizard** to link unmatched polygons to existing space records.

---

## 4. Issue 3: Microsoft 365 Exchange Sync Failures

### Symptom
Rooms booked via Outlook do not appear in ServiceNow, or meetings cancelled in ServiceNow remain visible on Outlook calendars.

### Diagnostic Steps
1. Navigate to **System Web Services > Outbound > REST Message Logs** and filter by endpoint `graph.microsoft.com`.
2. Inspect HTTP status codes:
   - **`HTTP 401 Unauthorized`**: Azure AD OAuth token has expired or client secret was rotated without updating ServiceNow Application Registries.
   - **`HTTP 429 Too Many Requests`**: Microsoft Graph API rate limits exceeded due to polling loops. Verify that WSD is using **Delta Webhooks** rather than high-frequency polling.
   - **`HTTP 404 Not Found`**: The resource mailbox email address on `sn_wsd_core_space.email` does not match the Exchange resource UPN.

```javascript
// Test Microsoft Graph Connectivity from Background Scripts
var client = new sn_wsd_rsv.MSGraphClient();
var testResponse = client.testConnection();
gs.info('[M365 Diagnostic] Connection Status: ' + JSON.stringify(testResponse));
```

---

## 5. Issue 4: Dynamic QR Code Check-In "Invalid Token" Error

### Symptom
Employees scanning desk QR codes receive an *"Invalid or expired check-in token"* error on their mobile browser.

### Root Cause & Resolution
1. **System Time Drift:** The token generator uses HMAC-SHA256 with timestamp validity (typically valid for $\pm 5$ minutes). If the server or client device clock drifts, token validation fails.
2. **Token Secret Mismatch:** The cryptographic salt property (`sn_wsd_core.qr_secret_key`) was regenerated after QR codes were physically printed on plastic stickers.
3. **Grace Period Exceeded:** The employee scanned the QR code 16 minutes after start time when the auto-cancellation grace period was set to 15 minutes; the reservation had already been cancelled.

**Fix:** If QR codes were physically printed using static URLs, ensure the reservation rule uses a persistent space token rather than time-rolling tokens, or ensure the portal URL redirects gracefully to an active reservation lookup.

---

## 6. Quick Troubleshooting Cheat Sheet

| Symptom | Probable Cause | Immediate Diagnostic Action |
| :--- | :--- | :--- |
| **Desks not bookable on portal** | `bookable` flag = false, or Space Type set to non-reservable | Check `sn_wsd_core_space.bookable` and associated `sn_wsd_core_space_type` |
| **User cannot see floor in list** | Neighborhood restriction or user location profile mismatch | Check `sn_wsd_core_neighborhood` group membership |
| **Kiosk tablet shows white screen** | Network firewall blocking WebSocket or Service Portal URL | Test kiosk URL in incognito browser on tablet; inspect network proxy |
| **Technician cannot see Mobile tasks** | Missing role `sn_wsd_oper.workplace_agent` or incorrect assignment group | Validate user roles and group membership on `sys_user_grmember` |
| **Auto-release script not running** | Scheduled Job `[WSD] Auto Release Unattended Reservations` is inactive | Navigate to `sys_trigger` and verify job execution schedule and next run time |
