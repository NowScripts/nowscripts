# ServiceNow Workplace Connectors Framework

As organizations integrate dozens of IoT sensor platforms, smart locker systems, digital wayfinding displays, and physical access controllers into ServiceNow, building bespoke, one-off scripts for every hardware vendor becomes an unmaintainable nightmare.

To standardize and accelerate hardware integrations, ServiceNow introduced the **Workplace Connectors Framework**. This modular, extensible architecture provides out-of-the-box adapters for industry-leading workplace providers while enabling enterprise developers to rapidly build robust custom connectors using standardized interfaces.

---

## 1. What is the Workplace Connectors Framework?

The **Workplace Connectors Framework** is a standardized architectural layer inside Workplace Service Delivery (WSD) that separates **vendor-specific communication protocols** from the **core ServiceNow WSD data model**.

```mermaid
graph TD
    subgraph Third-Party Hardware & Systems
        V1["VergeSense / Density (Optical Sensors)"]
        V2["Cisco DNA Spaces (Wi-Fi Location)"]
        V3["Disruptive Tech (PIR Pucks)"]
        V4["Custom Vendor (Smart Lighting / BACnet)"]
    end

    subgraph Workplace Connectors Framework
        AL["Standardized Adapter Layer<br/>• Inbound Ingestion Endpoints<br/>• Rate-Limiting & Throttling<br/>• Schema Normalization Engine<br/>• Connection & Credential Aliases"]
    end

    subgraph Core ServiceNow WSD Model
        WSD1["sn_wsd_core_space (Space Occupancy)"]
        WSD2["sn_wsd_rsv_reservation (Auto Check-In / Release)"]
        WSD3["sn_wsd_core_space_metric (Historical Analytics)"]
    end

    V1 --> AL
    V2 --> AL
    V3 --> AL
    V4 --> AL

    AL --> WSD1
    AL --> WSD2
    AL --> WSD3
```

### Why Use the Connector Framework?
- **Plug-and-Play Extensibility:** Swap out sensor hardware vendors tomorrow without rewriting your reservation workflows, floor plans, or dispatch logic.
- **Normalized Data Contracts:** Whether a vendor calls a room `"room_id"`, `"space_identifier"`, or `"target_location"`, the connector normalizes it into `sn_wsd_core_space.sys_id`.
- **Built-in Resilience:** Automatic handling of API rate limits, exponential backoff retries, heartbeat health monitoring, and dropped payload alerts.

---

## 2. Pre-Built Connectors vs. Custom Connectors

ServiceNow provides ready-to-deploy connectors on the ServiceNow Store, alongside tools to construct custom adapters:

| Connector Category | Supported Providers | Key Capabilities Out-of-the-Box |
| :--- | :--- | :--- |
| **Occupancy & Density** | VergeSense, Density.io, Relogix | Real-time headcount streaming, room occupancy state updates, space heatmaps. |
| **Network Location** | Cisco DNA Spaces, Aruba Meridian | Wi-Fi device density, macro floor traffic analytics, zone clustering. |
| **Environmental Telemetry** | Kaiterra, Awair, Siemens Enlighted | Ambient temperature, humidity, CO2 ppm, noise decibel metrics. |
| **Smart Storage & Lockers** | Vecos, Gantner, Traka | Automated locker assignment linked to desk reservations; PIN/RFID provisioning. |
| **Custom Connectors** | Any proprietary REST/MQTT vendor | Developer-defined adapters built on IntegrationHub and Scripted REST APIs. |

---

## 3. How a Workplace Connector Works Under the Hood

Every workplace connector operates through four synchronized components:

```mermaid
sequenceDiagram
    autonumber
    participant Vendor as Vendor Cloud Gateway
    participant Listener as Connector Ingestion Listener
    participant Adapter as Transformation Adapter (Script Include)
    participant Core as WSD Core Engine
    participant Monitor as Connector Health Monitor

    Vendor->>Listener: POST /api/sn_wsd_conn/v1/telemetry (JSON Batch)
    Listener->>Monitor: Increment Received Payload Counter
    Listener->>Adapter: Invoke parseAndNormalizePayload()
    Adapter->>Adapter: Map Vendor IDs -> ServiceNow Spaces
    Adapter->>Core: Update Live Occupancy & Evaluate Auto-Release Rules
    Core-->>Listener: Return Processing Status
    Listener-->>Vendor: HTTP 200 OK (Processed 45 records)
```

1. **Connection & Credential Alias (`sys_alias`):** Secures API endpoints, tokens, OAuth client IDs, and mTLS certificates.
2. **Inbound Event Listener:** High-throughput Scripted REST endpoint or webhook subscription listener.
3. **Data Transformation Adapter:** A scoped Script Include implementing the `WorkplaceConnectorInterface` that translates vendor JSON into standard WSD objects.
4. **Heartbeat & Health Checker:** Scheduled job that validates that the external vendor API is healthy and receiving telemetry packets.

---

## 4. Code Example: Implementing a Custom Workplace Connector Adapter

The following script demonstrates how to write a custom connector adapter that parses incoming sensor batches from an arbitrary smart lighting vendor and updates ServiceNow WSD spaces:

```javascript
var CustomSmartLightingConnector = Class.create();
CustomSmartLightingConnector.prototype = {
    initialize: function() {
        this.CONNECTOR_SOURCE = "SmartLightingCorp_v2";
    },

    /**
     * Normalizes and processes incoming telemetry batch
     * @param {Array<Object>} telemetryBatch - Array of vendor sensor readings
     * @returns {Object} Summary of processed records
     */
    processTelemetryBatch: function(telemetryBatch) {
        if (!telemetryBatch || !Array.isArray(telemetryBatch)) {
            gs.error('[Connector: ' + this.CONNECTOR_SOURCE + '] Invalid payload structure.');
            return { success: false, processedCount: 0 };
        }

        var processed = 0;
        var skipped = 0;
        var errors = 0;
        var nowGdt = new GlideDateTime();

        for (var i = 0; i < telemetryBatch.length; i++) {
            var item = telemetryBatch[i];
            
            try {
                var externalDeviceId = item.fixture_mac_address;
                var isOccupied = item.pir_motion_detected === true || item.ambient_light_level > 250;
                var currentHeadcount = item.detected_human_count || (isOccupied ? 1 : 0);

                // Locate the WSD space linked to this fixture
                var spaceGr = new GlideRecord('sn_wsd_core_space');
                spaceGr.addQuery('correlation_id', externalDeviceId);
                spaceGr.query();

                if (spaceGr.next()) {
                    // Update current space metrics
                    spaceGr.setValue('current_occupancy', currentHeadcount);
                    spaceGr.setValue('is_occupied', isOccupied);
                    spaceGr.setValue('last_occupancy_update', nowGdt.getValue());
                    spaceGr.update();

                    // Optional: Insert historical metric record for Workplace Central
                    this._logHistoricalMetric(spaceGr.getUniqueValue(), currentHeadcount, isOccupied, nowGdt);

                    processed++;
                } else {
                    skipped++;
                }
            } catch (ex) {
                errors++;
                gs.error('[Connector: ' + this.CONNECTOR_SOURCE + '] Error on record ' + i + ': ' + ex.message);
            }
        }

        gs.info('[Connector: ' + this.CONNECTOR_SOURCE + '] Ingestion complete. Processed: ' + processed + ', Skipped: ' + skipped + ', Errors: ' + errors);

        return {
            success: true,
            processedCount: processed,
            skippedCount: skipped,
            errorCount: errors
        };
    },

    _logHistoricalMetric: function(spaceSysId, count, occupied, timestamp) {
        var metricGr = new GlideRecord('sn_wsd_core_space_metric');
        metricGr.initialize();
        metricGr.setValue('space', spaceSysId);
        metricGr.setValue('headcount', count);
        metricGr.setValue('is_occupied', occupied);
        metricGr.setValue('metric_timestamp', timestamp.getValue());
        metricGr.setValue('source', this.CONNECTOR_SOURCE);
        metricGr.insert();
    },

    type: 'CustomSmartLightingConnector'
};
```

---

## 5. Managing Connector Health in Workplace Central

In the **Xanadu** release, **Workplace Central** includes a dedicated operations dashboard for monitoring all active connectors:

```
[ Workplace Central: Connector Operations Console ]
┌─────────────────────────────────┬───────────┬──────────────┬──────────────┬──────────────┐
│ Connector Name                  │ Status    │ Throughput   │ Error Rate   │ Heartbeat    │
├─────────────────────────────────┼───────────┼──────────────┼──────────────┼──────────────┤
│ VergeSense Optical Spoke        │ Healthy 🟢│ 1,240 msg/min│ 0.01%        │ 24s ago      │
│ Cisco DNA Spaces Wi-Fi          │ Healthy 🟢│ 4,800 msg/min│ 0.00%        │ 12s ago      │
│ LenelS2 PACS Turnstile Adapter  │ Healthy 🟢│   180 msg/min│ 0.00%        │ 45s ago      │
│ Custom Lighting & IAQ Gateway   │ Warning 🟡│    12 msg/min│ 3.24%        │ 4m ago       │
└─────────────────────────────────┴───────────┴──────────────┴──────────────┴──────────────┘
```

### Proactive Diagnostic Alerts:
- **Packet Drop Threshold:** If an IoT gateway error rate exceeds 2%, Flow Designer automatically generates a priority maintenance task to inspect the physical network gateway.
- **Heartbeat Timeout:** If no packets arrive from a floor gateway for 15 minutes, the system flags the floor sensors as "Offline" to prevent incorrect ghost-meeting releases.

---

## 6. Real-World Scenario: Smart Lighting Integration Across 15 Floors

**The Organization:** *Horizon Financial Group*, 15-story corporate tower in Charlotte, North Carolina.

### The Challenge
Horizon installed an advanced commercial LED lighting system containing embedded PIR motion sensors and daylight harvesting light meters in every fixture (over 4,500 sensors). However, the lighting system operated on a proprietary cloud API. Horizon wanted to use these 4,500 existing lighting sensors to drive ServiceNow WSD desk check-ins and auto-releases without spending $250,000 on redundant dedicated desk sensors.

### The Solution:
1. **Custom Workplace Connector:** Horizon developers used the Workplace Connectors Framework to build a REST-based ingestion adapter.
2. **Device-to-Space Correlation:** The unique MAC address of each overhead light fixture was mapped to the corresponding `sn_wsd_core_space.correlation_id`.
3. **Automated Live Sync:** Lighting cloud webhooks pushed motion events to the connector. If an employee sat under a light fixture, their booked desk was checked in within 4 seconds.
4. **The ROI:** Horizon achieved 100% real-time desk tracking accuracy with **zero additional sensor hardware investment**, saving over $250,000 in capital expense.
