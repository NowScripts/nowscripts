# Predictive Maintenance in Workplace Service Delivery

In large corporate facilities, an unexpected asset failure is rarely a minor inconvenience. An elevator breakdown during morning arrival can bottleneck thousands of workers; an HVAC chiller failure in summer can force the closure of an entire corporate tower; a failed UPS unit can compromise mission-critical laboratory equipment.

Historically, organizations relied on **Reactive Maintenance** (waiting until equipment breaks) or **Preventive Maintenance** (servicing equipment on rigid calendar intervals). ServiceNow **Workplace Service Delivery (WSD)**, combined with IoT telemetry and AI-driven **Predictive Maintenance**, shifts building operations into a proactive paradigm: predicting and preventing failures before they cause workplace disruption.

---

## 1. The Three Eras of Facilities Maintenance

```mermaid
flowchart LR
    A["1. Reactive (Break-Fix)\n'Fix it when it breaks'"] --> B["2. Preventive (Scheduled)\n'Service it every 90 days'"]
    B --> C["3. Predictive (Condition-Based)\n'Service it when telemetry indicates wear'"]
```

| Strategy | Trigger Mechanism | Drawbacks / Advantages | Relative Cost |
| :--- | :--- | :--- | :--- |
| **Reactive Maintenance** | User complaint, catastrophic failure | Severe downtime, emergency vendor rates, asset replacement costs | High ($$$$) |
| **Preventive Maintenance** | Calendar timer (monthly, quarterly) | Services equipment prematurely or fails to catch sudden mechanical breakdown | Moderate ($$$) |
| **Predictive Maintenance** | Sensor telemetry, vibration, thermal anomalies | Replaces parts just before failure; eliminates downtime; optimizes labor | Low ($$) |

---

## 2. Technical Architecture: From Telemetry to Workplace Task

Predictive maintenance unites physical sensors, IoT ingestion spokes, and ServiceNow's predictive engine to trigger automated maintenance workflows:

```mermaid
sequenceDiagram
    participant Sensor as Building IoT Sensor (Vibration / Temp)
    participant Gateway as IoT Gateway / BMS (BACnet / MQTT)
    participant Spoke as ServiceNow IoT Spoke
    participant Engine as WSD Maintenance Engine & ML
    participant Tech as Field Tech (Workplace Mobile)

    Sensor->>Gateway: High-frequency telemetry (100 Hz vibration)
    Gateway->>Spoke: Ingests aggregated metric (RMS velocity spike)
    Spoke->>Engine: Evaluates anomaly against baseline model
    Engine->>Engine: Confidence 94% bearing wear detected
    Engine->>Tech: Auto-generates Workplace Task + orders replacement bearing
    Tech-->>Engine: Tech completes bearing swap before motor seizure
```

### Core Ingestion and Data Components
1. **`cmdb_ci_facility_hardware` / `alm_asset`**: Physical assets (air handlers, chillers, elevators, pumps, automatic doors) tracked with serial numbers, warranty terms, and maintenance history.
2. **`sn_wsd_oper_workplace_task`**: The operational work order created automatically with diagnostic failure codes, required replacement parts, and SLA targets.
3. **Telemetry Indicators**: Real-time operational data points:
   - **Vibration Amplitude & Frequency:** Bearing wear, motor misalignment.
   - **Thermal Delta ($\Delta T$):** Heat exchanger fouling, electrical busbar loose connections.
   - **Differential Pressure ($\Delta P$):** Air filter clogging, fluid line restrictions.
   - **Current Draw (Amperes):** Pump impeller binding, electrical over-saturation.

---

## 3. Ingestion Script: Anomaly Detection to Work Order

When building management systems stream telemetry payloads via ServiceNow REST APIs or Kafka connectors, a scripted rule evaluates anomaly thresholds:

```javascript
var PredictiveMaintenanceEngine = Class.create();
PredictiveMaintenanceEngine.prototype = {
    initialize: function() {},

    /**
     * Evaluates incoming telemetry payload and generates task if critical anomaly detected
     * @param {Object} telemetryPayload - JSON containing asset_id, metric, value, baseline
     */
    evaluateTelemetryAnomaly: function(telemetryPayload) {
        var assetSysId = telemetryPayload.assetSysId;
        var metricName = telemetryPayload.metricName; // e.g., 'vibration_rms'
        var reading = parseFloat(telemetryPayload.reading);
        var threshold = parseFloat(telemetryPayload.threshold);

        // Check if reading exceeds predictive safety threshold (e.g. > 15% above normal)
        if (reading > threshold) {
            // Check for open existing tasks on this asset to prevent duplicate flooding
            var existingTask = new GlideRecord('sn_wsd_oper_workplace_task');
            existingTask.addQuery('cmdb_ci', assetSysId);
            existingTask.addQuery('state', 'IN', '1,2'); // Open / In Progress
            existingTask.query();

            if (existingTask.hasNext()) {
                gs.info('[WSD Predictive] Open task already exists for asset ' + assetSysId + '. Skipping duplicate creation.');
                return;
            }

            // Create Predictive Workplace Task
            var newTask = new GlideRecord('sn_wsd_oper_workplace_task');
            newTask.initialize();
            newTask.setValue('short_description', 'Predictive Alert: ' + metricName + ' anomaly on ' + telemetryPayload.assetName);
            newTask.setValue('description', 'Sensor detected anomalous value: ' + reading + ' (Normal baseline: < ' + threshold + '). Bearing failure predicted within 72 hours.');
            newTask.setValue('priority', '2'); // High
            newTask.setValue('task_type', 'predictive_maintenance');
            newTask.setValue('cmdb_ci', assetSysId);
            newTask.setValue('location', telemetryPayload.locationSysId);
            newTask.setValue('assignment_group', telemetryPayload.assignmentGroupSysId);
            
            var createdSysId = newTask.insert();
            gs.warn('[WSD Predictive] Generated predictive maintenance task: ' + createdSysId + ' for asset: ' + assetSysId);
            return createdSysId;
        }
    },

    type: 'PredictiveMaintenanceEngine'
};
```

---

## 4. Real-World Scenario: Preventing Corporate Data Center Thermal Trip

### The Context
A major regional headquarters houses a 4,000 sq ft on-premise compute center supporting global financial transaction processing. The cooling system consists of four redundant Computer Room Air Handlers (CRAH).

### The Incident Averted
1. **Telemetry Stream:** CRAH Unit #2 was logging normal external supply air temperature (68°F), but its differential pressure sensor showed a steady 12% rise in refrigerant line drop over four days.
2. **Predictive Analytics Flag:** ServiceNow's Predictive Maintenance engine identified a signature slow refrigerant micro-leak pattern, calculating a **96% likelihood of compressor lockout within 72 hours**.
3. **Automated Action:** 
   - A high-priority Workplace Task was auto-dispatched to the mechanical engineering team.
   - The system checked stock in the on-site parts crib for replacement expansion valves and designated R-410A cylinders.
4. **Resolution:** Technicians patched the micro-fissure during regular business hours on Thursday afternoon. The unit never failed, avoiding a potential thermal shutdown of servers that would have cost an estimated **$180,000 per minute in transaction downtime**.

```mermaid
pie title Asset Downtime Reduction After Predictive Maintenance
    "Prevented Critical Outages" : 78
    "Unplanned Breakdowns Remaining" : 22
```

---

## 5. Key Metrics to Quantify Predictive Maintenance ROI

To demonstrate business value to executive stakeholders, track these key performance indicators:

- **MTBF (Mean Time Between Failures):** Measures the average operational uptime between failures. Predictive maintenance typically increases MTBF by **25%–40%**.
- **Unplanned Downtime Reduction:** Percentage drop in unexpected equipment outages.
- **Maintenance Cost Avoidance:** Comparison of emergency after-hours technician rates ($250+/hr) vs. scheduled daytime maintenance ($85/hr).
- **Asset Useful Life Extension:** Extending the capital replacement cycle of heavy plant machinery from 10 to 14 years through optimal operating conditions.
