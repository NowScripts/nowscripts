# Bi-Directional Integration with CAFM and IWMS Providers

Enterprise real estate organizations often possess decades of institutional data stored in specialized **Computer-Aided Facility Management (CAFM)** or **Integrated Workplace Management Systems (IWMS)** such as IBM TRIRIGA, Planon, Archibus, and FM:Systems. These legacy platforms excel at deep architectural CAD/BIM drawings, structural space classifications, and complex lease accounting.

However, CAFM/IWMS tools generally suffer from clunky, outdated user interfaces that frustrate employees trying to book a desk, register a guest, or report a broken chair. 

The industry best-practice architecture connects ServiceNow **Workplace Service Delivery (WSD)** bi-directionally with the enterprise CAFM/IWMS: **ServiceNow acts as the modern System of Engagement and Employee Experience**, while the **CAFM platform operates as the architectural System of Record for space geometry and lease administration**.

---

## 1. Why Bi-Directional Synchronization is Essential

A one-way integration causes data drift. If a facilities architect redraws a floorplan in AutoCAD and imports it into TRIRIGA, that new room layout must flow into ServiceNow so employees can reserve the new spaces. Conversely, when an employee reports an electrical hazard in ServiceNow, the ticket must flow into the CAFM platform if a specialized facilities contractor operates solely inside the CAFM ecosystem.

```mermaid
flowchart LR
    subgraph Enterprise Architecture
        CAFM["CAFM / IWMS (Archibus / Planon / TRIRIGA)<br/>• Architectural CAD/BIM Polygons<br/>• Gross Square Footage (GSF)<br/>• Real Estate Lease Accounting"]
    end

    subgraph Bi-Directional Integration Layer
        IH["IntegrationHub / REST APIs / Webhooks"]
    end

    subgraph ServiceNow Platform
        WSD["ServiceNow WSD & Employee Center<br/>• Dynamic Desk & Room Reservations<br/>• Mobile Wayfinding & QR Codes<br/>• Omnichannel Work Orders & Otto AI"]
    end

    CAFM -- "1. Inbound: Floorplans, Rooms, Capacity & Polygons" --> IH
    IH --> WSD

    WSD -- "2. Outbound: Work Orders & Service Requests" --> IH
    IH --> CAFM

    CAFM -- "3. Status Sync: Work Order Updates & Technician Notes" --> IH
    IH --> WSD
```

### Architectural Division of Responsibility

| Capability / Function | Authoritative Master System | Secondary Synced System | Rationale |
| :--- | :--- | :--- | :--- |
| **Architectural CAD / Polygons** | CAFM / IWMS | ServiceNow WSD | Architects maintain precision AutoCAD/Revit models inside CAFM. Polygons sync to WSD for visual floor maps. |
| **Employee Self-Service** | ServiceNow (Employee Center) | None (or read-only CAFM) | Unified omnichannel portal for IT, HR, and Facilities requests. |
| **Desk & Room Reservations** | ServiceNow WSD | CAFM (Aggregated) | ServiceNow handles high-frequency, sub-second reservation concurrency and mobile check-ins. |
| **Workplace Request Triage** | ServiceNow (Now Assist) | CAFM (Dispatched) | Otto AI classifies, prioritizes, and routes cases. If an external vendor works in CAFM, the ticket syncs outward. |
| **Lease & Capital Project Accounting** | CAFM / IWMS | ERP (SAP / Oracle) | Complex depreciation and commercial lease accounting standards (ASC 842 / IFRS 16). |

---

## 2. Inbound Synchronization: Spaces, Floors, and Geometry

Inbound synchronization pulls location hierarchies, floor geometry, space classifications, and capacity limits from the CAFM platform into ServiceNow WSD tables.

```
CAFM Building  ──► sn_wsd_core_building
CAFM Floor     ──► sn_wsd_core_floor
CAFM Room/Zone ──► sn_wsd_core_space
CAFM CAD Layer ──► sn_wsd_core_floor_map (GeoJSON / SVG coordinates)
```

### Key Considerations for Inbound Sync:
1. **Delta Syncing vs Full Extraction:** Due to the size of enterprise floor plans, schedule nightly delta syncs based on an `updated_at` timestamp rather than reloading thousands of spaces hourly.
2. **Space Types & Reservability:** A room marked as "Mechanical Closet" in CAFM must have `is_reservable = false` in `sn_wsd_core_space`, while an "Open Workstation" has `is_reservable = true`.
3. **GeoJSON / SVG Coordinates:** Modern ServiceNow WSD Indoor Mapping converts CAD export polygons into interactive GeoJSON layers rendered on vector-based floor plans.

---

## 3. Outbound Synchronization: Work Orders & Ticket Statuses

When an employee logs a facilities request in ServiceNow (e.g., "Conference Room A projector ceiling mount is loose"), a Workplace Case (`sn_wsd_case_workplace_request`) is generated.

If the remediation must be executed by a contractor managed inside Archibus or TRIRIGA:
1. An outbound Flow Designer action calls the CAFM REST API.
2. The CAFM system returns its internal Work Order ID (e.g., `WO-98402`), which is stored in a correlation field on the ServiceNow record (`correlation_id`).
3. As the technician works the job in CAFM, status webhooks or polling updates the ServiceNow case in real time, keeping the employee informed via Now Mobile.

---

## 4. Code Example: Inbound Webhook Listener for CAFM Status Updates

Here is an example of a **Scripted REST Resource** in ServiceNow that accepts incoming status updates from an external CAFM system and updates the corresponding Workplace Task:

```javascript
(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
    var requestBody = request.body.data;
    var responseBody = {};

    // Validate incoming payload
    if (!requestBody || !requestBody.cafmWorkOrderId || !requestBody.status) {
        response.setStatus(400);
        return {
            status: "error",
            message: "Missing mandatory fields: cafmWorkOrderId or status"
        };
    }

    var cafmId = requestBody.cafmWorkOrderId;
    var newStatus = requestBody.status.toUpperCase();
    var technicianNotes = requestBody.technicianNotes || "";

    // Find matching ServiceNow Workplace Task using Correlation ID
    var taskGr = new GlideRecord('sn_wsd_case_workplace_task');
    taskGr.addQuery('correlation_id', cafmId);
    taskGr.query();

    if (taskGr.next()) {
        // Map CAFM status to ServiceNow task states
        switch (newStatus) {
            case 'ASSIGNED':
            case 'DISPATCHED':
                taskGr.setValue('state', '1'); // In Progress
                break;
            case 'ON_HOLD':
                taskGr.setValue('state', '2'); // On Hold
                break;
            case 'COMPLETED':
                taskGr.setValue('state', '3'); // Closed Complete
                taskGr.setValue('close_notes', technicianNotes);
                break;
            case 'CANCELLED':
                taskGr.setValue('state', '4'); // Closed Incomplete / Cancelled
                break;
            default:
                gs.warn('[CAFM Integration] Unknown CAFM status received: ' + newStatus);
        }

        if (technicianNotes) {
            taskGr.work_notes = "[CAFM Sync - " + cafmId + "]: " + technicianNotes;
        }

        taskGr.update();

        response.setStatus(200);
        responseBody = {
            status: "success",
            matchedTaskNumber: taskGr.getValue('number'),
            currentState: taskGr.state.getDisplayValue()
        };
    } else {
        response.setStatus(404);
        responseBody = {
            status: "not_found",
            message: "No Workplace Task found with correlation_id: " + cafmId
        };
    }

    return responseBody;
})(request, response);
```

---

## 5. Real-World Scenario: Global Aerospace Manufacturer

**The Organization:** *AeroDynamics Corp*, operating a 3.2 million sq. ft. engineering and manufacturing plant with 14,000 personnel.

### The Challenge
AeroDynamics had used IBM TRIRIGA for 15 years to manage CAD layouts, environmental certifications, and machine shop footprints. However:
- Factory workers and aerospace engineers found the TRIRIGA self-service portal cumbersome, taking over 8 minutes to submit a simple work order.
- As a result, engineers bypassed the system completely, walking over to facilities managers or taping handwritten notes to broken air lines.
- Duplicate tickets abounded, while floorplan modifications made by facility engineers took up to 6 months to be reflected in self-service.

### The Solution
1. **ServiceNow WSD Deployed as Front-End:** Employees gained a streamlined mobile and desktop experience via Employee Center. QR codes placed on workbenches allowed technicians to report issues in under 15 seconds.
2. **Automated Bi-Directional Bridge:** 
   - Nightly IntegrationHub ETL flows extracted space, room, and zone metadata from TRIRIGA into `sn_wsd_core_space`.
   - Work requests logged in ServiceNow were automatically passed to TRIRIGA's Work Management module for deep shop-floor dispatch.
   - Updates made by TRIRIGA maintenance crews posted real-time work notes back to the employee's ServiceNow case.
3. **The Result:** Ticket submission time plummeted by 85%, space geometry discrepancies dropped to zero, and employee CSAT scores for facilities rose from 42% to 94%.

---

## 6. Implementation Best Practices

> [!TIP]
> **Use Correlation IDs:** Always store the external CAFM unique identifier in the `correlation_id` field on both spaces (`sn_wsd_core_space`) and tasks (`sn_wsd_case_workplace_task`). Never rely on room names or case numbers, which can change.

> [!WARNING]
> **Avoid Circular Loops:** When syncing status updates bidirectionally, ensure your Business Rules check the update source (e.g., using `workflow_context` or a sync flag) before re-triggering an outbound REST call to the CAFM system.

> [!IMPORTANT]
> **Manage Floorplan Revisions:** When updating CAD floorplans from CAFM, archive old polygon coordinates in ServiceNow so active desk reservations are not stranded on deleted space records.
