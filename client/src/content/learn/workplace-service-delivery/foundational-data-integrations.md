# Foundational Data & Enterprise Integrations in WSD

Workplace Service Delivery (WSD) is at its most powerful when it acts as the digital nervous system for the physical enterprise. To deliver a seamless experience, WSD cannot exist in an isolated silo. It must connect with corporate Human Resources systems, architectural CAD drawings, corporate calendar servers, IoT occupancy sensors, and physical security turnstiles.

In this lesson, we will explore the foundational data ecosystem, detail the core enterprise integrations, establish the required sequence for loading baseline data, and review scripting patterns for external telemetry ingestion.

---

## The WSD Integration Landscape

```
+------------------------------------------------------------------------------------+
|                         SERVICE-NOW WSD PLATFORM CORE                              |
+------------------------------------------------------------------------------------+
         ^                        ^                     ^                    ^
         | HR & Identity          | Floor Plans         | Calendars          | IoT & PACS
         v                        v                     v                    v
+------------------+    +------------------+   +-----------------+  +----------------+
|  HRIS / IdP      |    |  CAD / BIM Maps  |   |  Collaboration  |  | Smart Building |
|  * Workday       |    |  * AutoCAD (.DXF)|   |  * MS Exchange  |  |  * Cisco Spaces|
|  * Entra ID / AD |    |  * Revit BIM     |   |  * Office 365   |  |  * VergeSense  |
|  * SuccessFactors|    |  * Apple IMDF    |   |  * Google Cal   |  |  * Lenel / HID |
+------------------+    +------------------+   +-----------------+  +----------------+
```

---

## 1. Identity & Organizational Data (HRIS / IdP)

The foundation of any workplace deployment is accurate people data:
* **Source Systems**: Workday, SAP SuccessFactors, Microsoft Entra ID (Azure AD).
* **Target ServiceNow Tables**: `sys_user`, `cmn_department`, `cmn_cost_center`, `cmn_location`.
* **The Lifecycle Loop**:
  * **New Hire**: An employee is provisioned in Workday; ServiceNow creates the `sys_user` record and triggers a Flow that instantiates their `sn_wsd_core_workplace_profile`, defaulting their home building and assigning them to a departmental neighborhood.
  * **Department Transfer**: When an engineer moves into Product Management, their department and manager update automatically; WSD reallocates their neighborhood entitlement.
  * **Termination**: When an employee departs, an offboarding lifecycle event instantly cancels all active and recurring desk/room reservations, freeing up corporate assets.

---

## 2. Architectural Floor Plans & CAD/BIM Ingestion

Manual entry of hundreds of desks, walls, and rooms across multiple floors is error-prone and unsustainable. WSD provides native tools to ingest architectural files:

### Ingestion Formats:
* **AutoCAD (.DXF)**: Industry-standard 2D vector format.
* **Revit / BIM**: 3D Building Information Modeling schemas.
* **Apple IMDF (Indoor Mapping Data Format)**: GeoJSON-based open standard for interior maps.

```
       Architectural CAD File (.DXF)
                     |
        [ WSD Floor Plan Converter ]
                     |
       Layer Mapping & Polygon Parsing
       * Layer "DESKS"   --> sn_wsd_core_space (Type: Desk)
       * Layer "WALLS"   --> Architectural Boundary
       * Layer "ROOMS"   --> sn_wsd_core_space (Type: Conference Room)
                     |
       Interactive Indoor Vector Map (ServiceNow Indoors)
```

### Georeferencing & World Coordinates:
During CAD import, space planners assign real-world **latitude and longitude anchor points** (e.g., building corner coordinates). This georeferences the indoor floor plan, enabling seamless transitions from outdoor GPS navigation into indoor turn-by-turn wayfinding.

---

## 3. Calendar & Collaboration Integrations (Microsoft 365 / Exchange)

For employees, meeting scheduling often begins in Microsoft Outlook or Google Calendar. WSD maintains a **bidirectional synchronization engine**:

```mermaid
sequenceDiagram
    autonumber
    actor User as Employee
    participant Outlook as Microsoft 365 / Outlook
    participant Graph as Microsoft Graph Spoke
    participant WSD as ServiceNow WSD

    User->>Outlook: Schedules Meeting & adds Room Mailbox 'Austin-Boardroom'
    Outlook->>Graph: Generates Exchange Calendar Event
    Graph->>WSD: Webhook pushes event payload
    WSD->>WSD: Evaluates availability & creates [sn_wsd_rsv_reservation]
    WSD-->>Outlook: Confirms room reservation status
```

### Handling Calendar Drift:
* If the organizer changes the meeting time in Outlook from 2:00 PM to 4:00 PM, WSD shifts the room reservation.
* If bundled services (such as catering or AV setup) are attached, WSD automatically recalculates service delivery deadlines or alerts the organizer if catering lead times cannot be met.
* If the meeting is deleted in Outlook, WSD immediately releases the room and cancels facilities preparation tasks.

---

## 4. IoT Telemetry & Physical Access Control (PACS)

Smart buildings merge software workflows with physical hardware:

### Real-Time IoT Occupancy:
* **Integrations**: Cisco Spaces, VergeSense, Enlighted, Disruptive Technologies sensors.
* **Mechanism**: Sensors send lightweight HTTP REST webhooks or MQTT messages upon state transitions.
* **Value**:
  * **Automated Check-In**: A worker sits down; the desk sensor checks them in without needing a manual QR code scan.
  * **Ghost Booking Release**: A conference room remains empty for 15 minutes after the scheduled start; the sensor informs WSD, and the reservation is released.

### Physical Access Control Systems (PACS):
* **Integrations**: Lenel OnGuard, HID Origo, Johnson Controls, Gallagher.
* **Turnstile Check-In**: When an employee swipes their badge at the exterior lobby turnstile, an event triggers an automated check-in for their reserved desk on the 5th floor.
* **Visitor Pass Activation**: When an external guest completes their check-in at the self-service lobby kiosk, WSD calls the PACS API to activate a temporary RFID physical credential.

---

## Foundational Data Loading Sequence

When rolling out WSD across an enterprise, follow this strict loading sequence to ensure data integrity and foreign key resolution:

```
               MANDATORY DATA STAGING SEQUENCE
               
  1. Geographies & Regions        (sn_wsd_core_region)
            |
  2. Sites & Campuses             (sn_wsd_core_site, sn_wsd_core_campus)
            |
  3. Buildings & Operating Hours  (sn_wsd_core_building, cmn_schedule)
            |
  4. Floors & CAD Layouts         (sn_wsd_core_floor)
            |
  5. Space Types & Spaces         (sn_wsd_core_space_type, sn_wsd_core_space)
            |
  6. Departments & Cost Centers   (cmn_department, cmn_cost_center)
            |
  7. Users & Workplace Profiles   (sys_user, sn_wsd_core_workplace_profile)
            |
  8. Neighborhoods & Allocations  (sn_wsd_core_neighborhood, allocations)
            |
  9. Services & Reservation Rules (sn_wsd_core_workplace_service, policies)
```

---

## Code in Action: Ingesting IoT Sensor Telemetry

Below is a Scripted REST API endpoint script designed to ingest occupancy state changes from an external IoT sensor gateway:

```javascript
(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
    var body = request.body.data;
    var sensorId = body.sensor_external_id;
    var isOccupied = body.presence_detected; // Boolean

    // Find the space mapped to this IoT sensor
    var grSpace = new GlideRecord('sn_wsd_core_space');
    grSpace.addQuery('u_sensor_id', sensorId);
    grSpace.setLimit(1);
    grSpace.query();

    if (grSpace.next()) {
        var currentStatus = grSpace.getValue('status');
        
        // Update space operational status based on presence
        if (isOccupied && currentStatus === 'available') {
            grSpace.setValue('status', 'occupied');
            grSpace.setValue('u_last_presence_time', new GlideDateTime().getValue());
            grSpace.update();
            
            gs.info('IoT Sensor Trigger: Space ' + grSpace.getValue('name') + ' marked OCCUPIED.');
        } else if (!isOccupied && currentStatus === 'occupied') {
            grSpace.setValue('status', 'available');
            grSpace.update();
            
            gs.info('IoT Sensor Trigger: Space ' + grSpace.getValue('name') + ' marked AVAILABLE.');
        }

        response.setStatus(200);
        response.setBody({
            success: true,
            space: grSpace.getValue('name'),
            new_status: grSpace.getValue('status')
        });
    } else {
        response.setStatus(404);
        response.setBody({
            success: false,
            message: 'No space mapped to sensor ID: ' + sensorId
        });
    }
})(request, response);
```

---

## Summary of Module 2

Congratulations! You have completed **Module 2: Foundational Workplace Data & Architecture**. 

Here is what you have mastered across these lessons:
1. **Workplace Core**: The foundational engine driving location models, workplace profiles, schedules, and operational parameters.
2. **Location Hierarchy**: The normalized 6-level hierarchy (Region -> Site -> Campus -> Building -> Floor -> Space) and schedulable vs. non-schedulable spaces.
3. **Neighborhoods**: Creating collaborative zones that balance hybrid flexibility with team belonging and cultural cohesion.
4. **Workplace Entities**: Digital twins of desks, combinable conference rooms, lockers, parking stalls, and amenities.
5. **Users, Departments & Cost Centers**: Connecting identity, space quotas, and cross-charging for facilities services.
6. **WSD Data Model**: The complete database schema, ER relationships, task extensions, and performance indexing.
7. **Foundational Data & Integrations**: Ingesting CAD/BIM floor plans, syncing Microsoft Exchange calendars, and connecting IoT sensors.

You now possess the foundational knowledge required to design, implement, and administer enterprise-grade workplace solutions on the ServiceNow platform!
