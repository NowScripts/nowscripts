# Maintenance Automation & Workflow Orchestration

If a facilities team relies on humans to manually read every incoming email, assign each ticket to a technician by hand, and transcribe thermostat alarms from a separate building dashboard, operational response times will be slow and costly.

In ServiceNow Workplace Service Delivery (WSD), **Maintenance Automation & Workflow Orchestration** connects smart building sensors, mobile apps, enterprise systems, and facilities teams into an autonomous, self-healing operational loop.

---

## 1. The Automation Architecture

ServiceNow coordinates facilities maintenance through multiple platform automation layers:

```mermaid
graph TD
    subgraph Triggers[Event Triggers & Telemetry]
        T1[BMS / BACnet / IoT Temperature Alert]
        T2[Employee Now Mobile QR Scan]
        T3[Scheduled Nightly PM Engine]
        T4[HR Onboarding / Desk Prep Event]
    end

    subgraph Platform_Orchestration[ServiceNow Automation Engines]
        O1[Flow Designer for WSD]
        O2[Integration Hub Spokes: BMS, MQTT, Webhooks]
        O3[Otto AI & Now Assist Intelligence]
        O4[Assignment & Routing Rules]
    end

    subgraph Actions[Autonomous Actions & Dispatch]
        A1[Auto-Generate Work Order & P1 Task]
        A2[Push Dispatch to On-Duty Mobile Tech]
        A3[Send Teams/Slack Alert to Floor Warden]
        A4[Auto-Lock Reservable Space in WRM]
    end

    Triggers --> Platform_Orchestration
    Platform_Orchestration --> Actions
```

---

## 2. Machine-to-Machine Integration: Building Management Systems (BMS)

Modern commercial office buildings are equipped with thousands of smart controllers:
- **HVAC Chillers & Air Handlers:** Modbus / BACnet/IP protocols.
- **Power & Backup UPS Generators:** SNMP / Modbus.
- **Smart Environmental Sensors:** Zigbee / LoRaWAN / MQTT brokers.

Through **Integration Hub**, ServiceNow ingests machine telemetry directly into the WSD Maintenance engine. When a server room thermostat crosses a critical threshold (e.g., > 28°C), the BMS sends an automated webhook to ServiceNow, creating a P1 emergency work order before any human even enters the room.

---

## 3. Automated Cross-Departmental Workflows

ServiceNow breaks down corporate silos by bridging Facilities with IT, HR, and Security:

### 1. IT Helpdesk to Facilities Handoff
An employee files an IT Incident: *"Monitors at desk 402 are dead."* The IT technician investigates and discovers the under-desk power strip has short-circuited. With one click, the IT technician converts the ticket into a **WSD Facilities Work Order**. All location context, user notes, and attachments transfer instantly.

### 2. HR Onboarding Desk Provisioning
When HR creates an onboarding case for a new executive starting next Monday, Flow Designer automatically triggers a **Workplace Maintenance Task**:
- Clean and sanitize Executive Office 302.
- Configure motorized standing desk ergonomics.
- Verify AV docking station and digital nameplate.

---

## 4. Technical Implementation: Scripted REST API for IoT BMS Alarms

Below is a production-ready Scripted REST API endpoint that receives machine alarms from a Honeywell or Siemens BMS system and spawns a Workplace Work Order automatically:

```javascript
(function processBMSAlarm(request, response) {
    var requestBody = request.body.data;
    
    // Validate payload
    if (!requestBody.sensor_id || !requestBody.alarm_type || !requestBody.reading) {
        response.setStatus(400);
        return { status: "error", message: "Missing required telemetry attributes." };
    }

    // 1. Locate the physical workplace asset via sensor mapping
    var assetGr = new GlideRecord('sn_wsd_core_workplace_asset');
    assetGr.addQuery('asset_tag', requestBody.sensor_id);
    assetGr.query();

    var assetSysId = '';
    var locationSysId = '';

    if (assetGr.next()) {
        assetSysId = assetGr.getUniqueValue();
        locationSysId = assetGr.getValue('space');
    }

    // 2. Generate the automated Work Order
    var woGr = new GlideRecord('sn_wsd_maint_work_order');
    woGr.initialize();
    woGr.setValue('short_description', 'BMS AUTO-ALARM: ' + requestBody.alarm_type + ' (' + requestBody.reading + ')');
    woGr.setValue('description', 'Automated machine trigger from BMS Gateway.\nSensor: ' + requestBody.sensor_id + 
                                 '\nReading: ' + requestBody.reading + 
                                 '\nSeverity: ' + requestBody.severity);
    woGr.setValue('workplace_asset', assetSysId);
    woGr.setValue('location', locationSysId);
    woGr.setValue('priority', requestBody.severity === 'CRITICAL' ? '1' : '2');
    woGr.setValue('state', 'pending_dispatch');
    var woSysId = woGr.insert();

    // Return confirmation to BMS gateway
    response.setStatus(201);
    return {
        status: "success",
        work_order_number: woGr.getValue('number'),
        work_order_id: woSysId
    };
})(request, response);
```

---

## 5. Otto AI & Generative Summarization (2026 Xanadu)

With **Now Assist for WSD** and **Otto AI**, maintenance automation reaches cognitive levels:

- **Intelligent Triage & Deduplication:** If five employees all submit requests within 10 minutes reporting *"Water on Floor 3 bathroom"*, Otto AI recognizes they refer to the same incident. It merges them under a single parent Work Order, preventing multiple technicians from being dispatched to the exact same leak.
- **Automated Work Order Summaries:** When a technician completes a complex 4-hour repair involving electrical testing, Otto AI reviews the technician’s raw checklist notes and generates an executive summary for the tenant and building manager:
  > *"Work Order Resolved: Short-circuited 20A relay replaced on Floor 3. Circuit tested clear; lighting and power restored. Zero secondary damage reported."*

---

## 6. Real-World Scenario: The Autonomous Climate Rescue

### The Incident
On a 98°F humid afternoon, the variable air volume (VAV) cooling damper for **Training Room C** jammed shut. The room was scheduled to host 40 new hire trainees at 1:30 PM.

### The Automated Workflow:
1. **IoT Anomaly Detection (12:45 PM):** The room temperature sensor detected a rapid climb from 70°F to 77°F despite full cooling demand.
2. **Automated Alarm Dispatch (12:46 PM):** The BMS fired a REST event to ServiceNow WSD. Flow Designer created a P2 Work Order and instantly alerted the on-site HVAC lead via push notification.
3. **Smart Lockout (12:47 PM):** WSD temporarily locked the room’s digital door display with a polite notification: *"Room undergoing climate adjustment."*
4. **Targeted Rapid Repair (1:05 PM):** The technician bypassed the jammed actuator, reset the VAV controller, and verified cold airflow.
5. **Auto-Reopen (1:20 PM):** Room temperature returned to 69°F, the Work Order closed automatically, and trainees entered a comfortable classroom at 1:30 PM completely unaware of the averted crisis.

---

## Summary Checklist

| Capability | Impact |
| :--- | :--- |
| **Flow Designer** | Codeless orchestration of approvals, auto-assignment, and SMS notifications. |
| **BMS / IoT Integration** | Autonomous machine-to-machine alarm ingestion eliminates human reporting lag. |
| **Cross-Functional Handoffs** | Seamless transitions between IT incidents, HR onboarding, and facilities work orders. |
| **Otto AI Deduplication** | Clustered incident grouping stops duplicate dispatches and generates instant summaries. |
