# Occupancy Sensors and IoT Smart Building Telemetry

For decades, commercial real estate decisions were driven by guesswork. Facilities executives would walk through office floors with clipboards on a random Tuesday afternoon, count heads, and declare that the building was "about 60% full."

In the era of dynamic hybrid work, this crude methodology is obsolete. Modern corporate buildings are equipped with an array of **Internet of Things (IoT) sensors** that monitor presence, room headcounts, desk utilization, and indoor environmental quality in real time.

When connected to ServiceNow **Workplace Service Delivery (WSD)**, IoT sensor data transforms the office from a static physical space into a responsive, self-orchestrating smart environment.

---

## 1. The Smart Sensor Taxonomy

Commercial smart buildings utilize several distinct sensor technologies, each tailored to specific physical contexts:

```mermaid
graph TD
    Sensors["Smart Building IoT Sensors"]
    
    Sensors --> S1["1. Desk-Level Sensors (PIR / Under-Desk Pucks)"]
    Sensors --> S2["2. Ceiling Optical & Time-of-Flight (ToF)"]
    Sensors --> S3["3. Network-Based Location (Wi-Fi / BLE)"]
    Sensors --> S4["4. Environmental & IAQ Sensors"]

    S1 --> P1["Detects micro-movement at individual desks<br/>Battery lifespan: 4-7 years"]
    S2 --> P2["Anonymous thermal / optical ceiling counters<br/>Provides exact human headcounts in conference rooms"]
    S3 --> P3["Cisco Spaces / Aruba Wi-Fi triangulation<br/>Campus-wide macro density and foot traffic"]
    S4 --> P4["Monitors CO2, VOCs, humidity, and temperature<br/>Triggers fresh air intake when rooms fill up"]
```

### Sensor Technology Comparison

| Sensor Category | Leading Hardware Vendors | Primary Metric Captured | Best Use Case |
| :--- | :--- | :--- | :--- |
| **Under-Desk PIR Pucks** | Disruptive Technologies, Spacewell, Relogix | Binary Presence (Occupied / Vacant) | Measuring individual hot desk utilization. |
| **Optical / Time-of-Flight** | VergeSense, Density.io | Exact Headcount & Spatial Coordinates | Meeting rooms, cafeteria lines, collaborative open lounges. |
| **Enterprise Wi-Fi Telemetry** | Cisco DNA Spaces / Webex, Aruba Central | Device count & approximate coordinates | Macro building zone density without deploying hardware sensors. |
| **Environmental (IAQ)** | Awair, Kaiterra, Honeywell | CO2 (ppm), TVOC, PM2.5, Temperature | Indoor air quality alerts and occupant cognitive health. |

---

## 2. Ingestion Architecture: From Sensor Hardware to ServiceNow

Sensor hardware does not talk to ServiceNow directly over public Wi-Fi. Ingestion follows a robust pipeline:

```mermaid
flowchart LR
    Sensor["IoT Sensors<br/>(LoRaWAN / Zigbee / BLE)"] -->|Wireless Mesh| Gateway["Smart Gateway<br/>(Building Floor Controller)"]
    Gateway -->|MQTT / HTTPS| CloudBroker["IoT Cloud Hub<br/>(Azure IoT Hub / AWS IoT Core / Vendor Cloud)"]
    CloudBroker -->|Webhook / Streaming REST| IH["ServiceNow IntegrationHub / Scripted REST API"]
    IH --> Engine["WSD Occupancy & Telemetry Engine<br/>(sn_wsd_core_space_metric)"]
    Engine --> Actions["Workplace Actions & Analytics"]
```

### The Ingestion Workflow:
1. **Low-Power Mesh Transmission:** Battery-operated sensors transmit low-frequency pings (via LoRaWAN or Bluetooth Low Energy) to a local building floor gateway.
2. **Cloud Broker Aggregation:** The gateway routes telemetry to the vendor's cloud platform (or enterprise Azure/AWS IoT hub) where data is filtered, sanitized, and batched.
3. **ServiceNow Inbound Webhook:** The cloud broker pushes real-time occupancy state changes to ServiceNow using webhook payloads or streaming Kafka topics.

---

## 3. Real-Time Smart Actions Triggered by IoT

Collecting data is worthless without action. In ServiceNow WSD, IoT sensor data triggers three automated workflows:

```mermaid
graph TD
    Trigger["Real-Time Sensor Event"]
    
    Trigger -->|Meeting Room Empty 10 Mins After Start| Action1["1. Ghost Meeting Auto-Release<br/>Cancels reservation & makes room instantly bookable"]
    Trigger -->|Desk Accumulated 5 Uses or 6 Hours| Action2["2. Dynamic On-Demand Cleaning<br/>Dispatches custodial task to sanitize workstation"]
    Trigger -->|CO2 Exceeds 1,000 ppm in Boardroom| Action3["3. Automated BMS Airflow Boost<br/>Commands AHU damper to supply 100% fresh air"]
```

---

## 4. Code Example: Ingestion Endpoint for Ghost Meeting Reclamation

The following Scripted REST Resource receives room headcount updates from ceiling optical sensors and automatically releases abandoned meeting reservations:

```javascript
(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
    var payload = request.body.data;

    // Validate sensor payload
    if (!payload.spaceId || payload.headcount === undefined) {
        response.setStatus(400);
        return { error: "Missing required attributes: spaceId or headcount" };
    }

    var spaceIdentifier = payload.spaceId;
    var currentHeadcount = parseInt(payload.headcount, 10);
    var nowGdt = new GlideDateTime();

    // 1. Find the target workplace space
    var spaceGr = new GlideRecord('sn_wsd_core_space');
    if (!spaceGr.get('correlation_id', spaceIdentifier) && !spaceGr.get('name', spaceIdentifier)) {
        response.setStatus(404);
        return { error: "Space not found for ID: " + spaceIdentifier };
    }

    var spaceSysId = spaceGr.getUniqueValue();

    // 2. Query active reservations occurring right now for this space
    var rsvGr = new GlideRecord('sn_wsd_rsv_reservation');
    rsvGr.addQuery('space', spaceSysId);
    rsvGr.addQuery('start_time', '<=', nowGdt.getValue());
    rsvGr.addQuery('end_time', '>=', nowGdt.getValue());
    rsvGr.addQuery('state', 'in', 'confirmed,checked_in');
    rsvGr.query();

    if (rsvGr.next()) {
        // If sensor detects 0 occupants 10+ minutes after meeting start
        var startGdt = new GlideDateTime(rsvGr.getValue('start_time'));
        var diffSeconds = (nowGdt.getNumericValue() - startGdt.getNumericValue()) / 1000;

        if (currentHeadcount === 0 && diffSeconds > 600) { // 600s = 10 minutes
            // Auto-release the reservation
            rsvGr.setValue('state', 'cancelled');
            rsvGr.work_notes = "[IoT Auto-Reclaim] Optical sensor reported zero occupancy for 10 minutes past start time. Reservation automatically reclaimed.";
            rsvGr.update();

            gs.info('[WSD IoT] Reclaimed abandoned meeting room: ' + spaceGr.getValue('name'));

            response.setStatus(200);
            return {
                status: "reclaimed",
                room: spaceGr.getValue('name'),
                reservationReleased: rsvGr.getValue('number')
            };
        }
    }

    // 3. Update space live occupancy record
    spaceGr.setValue('current_occupancy', currentHeadcount);
    spaceGr.setValue('last_occupancy_update', nowGdt.getValue());
    spaceGr.update();

    response.setStatus(200);
    return {
        status: "occupancy_updated",
        room: spaceGr.getValue('name'),
        currentHeadcount: currentHeadcount
    };
})(request, response);
```

---

## 5. 2026 AI-Driven Space Optimization with Otto AI

In the **Xanadu** release, ServiceNow marries IoT telemetry with **Now Assist and Otto AI**:

- **True Peak Utilization Modeling:** Otto AI analyzes sensor telemetry across 180 days to reveal actual spatial utilization—unmasking that while departmental managers request 200 desks, their team's true 95th-percentile attendance is only 84 people.
- **Dynamic Floor Consolidation:** Otto AI cross-references weather forecasts, holiday calendars, and sensor history to identify under-utilized days (e.g., Fridays or Mondays), recommending facilities managers close upper building floors and save up to **30% in HVAC and lighting expenditures**.

---

## 6. Real-World Scenario: $1.2M Lease Reduction for Tech Campus

**The Organization:** *Global DataWorks*, operating a 5-building corporate campus in Austin, Texas.

### The Challenge
With the executive board demanding real estate cost reductions, the Head of Real Estate needed to decide whether to renew an expiring $1.2M/year lease on Building 4 (65,000 sq. ft.). Departmental vice presidents claimed their teams were in the building 5 days a week and that giving up Building 4 would cause chaos.

### The Sensor-Driven Analysis in ServiceNow WSD:
1. **IoT Sensor Deployment:** 1,200 battery-powered PIR pucks and 60 ceiling optical counters were deployed across all 5 buildings within 48 hours.
2. **Workplace Central Telemetry:** Over 90 days of granular sensor telemetry streamed directly into ServiceNow WSD.
3. **The Ground Truth:** The data revealed that Building 4 never exceeded 22% peak utilization, while Buildings 1, 2, and 3 had sufficient open capacity to absorb all Building 4 occupants with room to spare.
4. **The Outcome:** The executive team confidently terminated the Building 4 lease, reinvested $200,000 into collaborative lounge reconfigurations in Building 1, and delivered **$1,000,000 in net recurring annual operating savings**.
