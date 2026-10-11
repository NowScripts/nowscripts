# Building Operations Context: HVAC, Electrical, and MEP Systems

To deliver modern workplace experiences, facilities teams cannot treat office spaces as isolated drywall boxes. Behind every comfortable conference room, glowing light fixture, and fresh draft of ventilation lies an intricate engineering web known as **MEP (Mechanical, Electrical, and Plumbing)** systems, orchestrated by **Building Management Systems (BMS)** or **Building Automation Systems (BAS)**.

When ServiceNow Workplace Service Delivery (WSD) is integrated with building operations context, facilities operations transform from passive, complaint-driven firefighting into an active, intelligent, and self-healing smart environment.

---

## 1. The Anatomy of Modern Building Operations

A commercial building is an interconnected organism. When an employee sits at a hot desk or steps into an executive boardroom, their comfort is governed by three primary engineering layers:

```mermaid
graph TD
    BMS["Building Management System (BMS / BAS)<br/>Protocols: BACnet / IP, Modbus, LonWorks, MQTT"]
    
    BMS --> Mech["Mechanical Systems (HVAC)"]
    BMS --> Elec["Electrical Infrastructure"]
    BMS --> Plumb["Plumbing & Life Safety"]

    Mech --> M1["Central Chillers & Cooling Towers"]
    Mech --> M2["Air Handling Units (AHUs)"]
    Mech --> M3["Variable Air Volume (VAV) Boxes"]
    Mech --> M4["Thermostatic Zone Sensors"]

    Elec --> E1["Primary Transformers & Switchgear"]
    Elec --> E2["Uninterruptible Power Supply (UPS)"]
    Elec --> E3["Emergency Diesel Generators"]
    Elec --> E4["Smart Lighting & Daylight Harvesting"]

    Plumb --> P1["Domestic Water Boosters & Boilers"]
    Plumb --> P2["Sewage Ejection & Greywater"]
    Plumb --> P3["Wet/Dry Fire Sprinkler Systems"]
```

### The Communication Protocols
Modern building automation systems communicate using specialized industrial protocols:
- **BACnet (Building Automation and Control networks):** The global standard (ASHRAE/ISO) for HVAC and environmental control.
- **Modbus:** Often used in industrial power meters, generators, and UPS equipment.
- **MQTT / Webhooks:** Lightweight IoT protocols used by modern smart building gateways to push telemetry directly to cloud platforms like ServiceNow.

---

## 2. Why Building Context Matters in ServiceNow WSD

Consider a typical workplace scenario without building context:
1. An employee in Boardroom 301 submits a ticket: *"It's freezing in here, please turn up the heat."*
2. A junior facilities agent reads the ticket 45 minutes later and dispatches a general maintenance handyman.
3. The handyman walks to the room with a handheld thermometer, realizes the VAV damper actuator is jammed open, and calls an external HVAC technician.
4. Total elapsed time: **3.5 hours**. The board meeting was cancelled due to unbearable cold.

### The WSD-Integrated Context Approach
Now, consider the same scenario with building operations context connected to ServiceNow WSD:

```mermaid
sequenceDiagram
    autonumber
    participant Sensor as BMS / VAV Actuator
    participant WSD as ServiceNow WSD (Otto AI)
    participant CMDB as CMDB & Asset Graph
    participant Tech as Mechanical HVAC Contractor
    participant Room as Room Display & Calendar

    Sensor->>WSD: Ingest Telemetry (Zone Temp: 61°F, Target: 72°F, Actuator Error)
    WSD->>CMDB: Traverse Topology (Room 301 -> VAV-301-B -> AHU-3 -> Chiller-1)
    WSD->>WSD: Otto AI Correlates with 2 Pending Temperature Complaints
    WSD->>Tech: Auto-generate Priority 1 Work Order with Part Specs
    WSD->>Room: Auto-update Reservation Status ("Temporarily Relocating Meetings")
    Tech->>WSD: Replace Damper Motor & Confirm Calibration
    Sensor->>WSD: Temp Stabilizes at 71.5°F -> Auto-resolve Case
```

Because ServiceNow understands the relationship between the **Space** (`sn_wsd_core_space`) and the **Mechanical Configuration Item** (`cmdb_ci_facility_subsystem` or `cmdb_ci_hvac`), the incident is resolved with full mechanical intelligence.

---

## 3. Modeling MEP Systems in the ServiceNow CMDB

ServiceNow provides specialized CMDB classes to model physical facility systems alongside IT infrastructure:

| CMDB Class | Typical Physical Equipment | Relationship to WSD Space |
| :--- | :--- | :--- |
| `cmdb_ci_facility_subsystem` | Central chillers, cooling towers, primary boilers, main electrical switchboards. | Feeds entire floors or buildings (`sn_wsd_core_building`). |
| `cmdb_ci_hvac` | Air Handling Units (AHUs), Variable Air Volume (VAV) controllers, duct heaters. | Serves specific workplace zones or spaces (`sn_wsd_core_space`). |
| `cmdb_ci_ups` | Battery backups for server closets and critical office floors. | Protects electrical circuits within designated building zones. |
| `sn_wsd_core_workplace_item` | Smart thermostats, occupancy sensors, power metering plugs, emergency eyewash stations. | Located directly inside a specific space or room. |

---

## 4. Ingesting BMS Telemetry: REST Endpoint Example

Modern smart building gateways (e.g., Schneider Electric EcoStruxure, Siemens Desigo, Johnson Controls Metasys) can send telemetry alerts directly to a ServiceNow **Scripted REST API**:

```javascript
(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
    var payload = request.body.data;

    // Validate BMS event data
    if (!payload.deviceId || !payload.alarmCode || !payload.telemetryValue) {
        response.setStatus(400);
        return { error: "Missing required BMS telemetry attributes" };
    }

    gs.info("[BMS Telemetry Ingestion] Device: " + payload.deviceId + " Alarm: " + payload.alarmCode);

    // Locate the matching HVAC CI in CMDB
    var ciGr = new GlideRecord('cmdb_ci_hvac');
    ciGr.addQuery('correlation_id', payload.deviceId);
    ciGr.query();

    if (ciGr.next()) {
        // Query if an open case already exists to prevent alert storms
        var existingCaseGr = new GlideRecord('sn_wsd_case_workplace_request');
        existingCaseGr.addQuery('configuration_item', ciGr.getUniqueValue());
        existingCaseGr.addQuery('active', true);
        existingCaseGr.query();

        if (existingCaseGr.hasNext()) {
            response.setStatus(200);
            return { status: "ignored", message: "Active case already exists for this CI" };
        }

        // Create a new Workplace Request with high priority
        var newCase = new GlideRecord('sn_wsd_case_workplace_request');
        newCase.initialize();
        newCase.setValue('short_description', 'BMS Alert: ' + payload.alarmDescription + ' on ' + ciGr.getDisplayValue());
        newCase.setValue('description', 'Automated BMS threshold breach.\nTelemetry Value: ' + payload.telemetryValue + 
                                       '\nThreshold Limit: ' + payload.thresholdLimit + 
                                       '\nAlarm Code: ' + payload.alarmCode);
        newCase.setValue('configuration_item', ciGr.getUniqueValue());
        newCase.setValue('space', ciGr.getValue('space')); // Link directly to the affected room
        newCase.setValue('priority', payload.severity === 'CRITICAL' ? '1' : '2');
        newCase.setValue('workplace_service', 'bms_mechanical_dispatch');
        var caseId = newCase.insert();

        response.setStatus(201);
        return {
            status: "case_created",
            caseSysId: caseId,
            caseNumber: newCase.getValue('number')
        };
    } else {
        response.setStatus(404);
        return { error: "No matching HVAC configuration item found for device ID: " + payload.deviceId };
    }
})(request, response);
```

---

## 5. Xanadu & Otto AI: Predictive Operations & Energy Optimization

In the 2026 ServiceNow **Xanadu** release, **Now Assist and Otto AI** add predictive anomaly detection to building operations:

### 1. Energy & Carbon Footprint Optimization
Otto AI monitors daily desk reservation densities from WSD alongside real-time electrical draw. If Friday reservations in Building B show only 14% occupancy concentrated across 6 floors:
- Otto AI recommends consolidating all booked occupants to Floor 2.
- Automatically sends notifications to affected employees offering prime window desks on Floor 2.
- Pushes setback commands to the BMS to place Floors 3 through 6 into low-energy eco-mode (raising cooling setpoints, shutting off lighting banks).
- **Result:** Up to 34% reduction in facility utility costs on low-utilization days.

### 2. Failure Prediction Before Human Discomfort
By analyzing compressor cycle times and vibration telemetry, Otto AI spots mechanical degradation 7 to 10 days before an HVAC failure occurs, auto-generating a preventive maintenance work order for filter or bearing replacement during off-hours.

---

## 6. Real-World Scenario: Heatwave at Financial Headquarters

**The Organization:** *Titan International Bank*, Canary Wharf, London.

### The Emergency
During a record-breaking summer heatwave with outside temperatures reaching 39°C (102°F), the primary water chiller supplying chilled water to the 8th and 9th floor trading desks suffered a high-pressure refrigerant lock.

### The Automated Response in ServiceNow WSD:
1. **Instant BMS Trigger:** The building automation system fired a BACnet critical alarm to ServiceNow via IntegrationHub.
2. **Contextual Space Mapping:** The platform immediately identified the affected spaces: 180 trader workstations and 4 meeting rooms.
3. **Automated Trader Communications:** Before traders noticed the ambient temperature rising past 24°C, Now Mobile sent a gentle push notification advising them of the mechanical issue and indicating that chilled air was being redirected from the auxiliary loop.
4. **Autonomous Vendor Dispatch:** A critical priority Workplace Task was dispatched to the certified chiller contractor with specific error codes and refrigerant model numbers attached.
5. **Outcome:** Technicians resolved the lock within 50 minutes, preventing an emergency floor evacuation and avoiding millions in trading downtime.
