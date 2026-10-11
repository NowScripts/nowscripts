# Case Automation: Flow Designer, Virtual Agent & AI

In a high-performing workplace, manual administrative tasks should never stand between an employee's problem and its physical resolution. If a facilities dispatcher must manually open every ticket, read the text, manually find the building's maintenance group, and manually email a vendor, the system quickly grinds to a halt during peak operational hours.

Modern ServiceNow Workplace Service Delivery leverages the power of **Flow Designer**, **Virtual Agent**, **Now Assist GenAI**, and **IoT integrations** to achieve zero-touch case routing, automated triage, and proactive building self-healing.

In this lesson, we will explore the automation toolset for Workplace Case Management, construct automated conversational workflows, and examine how smart building sensors create cases without human intervention.

---

## The Automation Ecosystem in WSD

Workplace automation operates across four distinct technical layers:

```
+--------------------------------------------------------------------------+
|  1. Conversational AI Layer (Virtual Agent & Now Assist)                 |
|     - Understands conversational requests in Slack, Teams, or Web        |
|     - GenAI intent extraction and dynamic conversational case logging    |
+--------------------------------------------------------------------------+
                                    │
                                    ▼
+--------------------------------------------------------------------------+
|  2. Process Orchestration Layer (Flow Designer & Decision Tables)        |
|     - Triggers multi-step business logic upon case creation/update       |
|     - Evaluates business rules, approvals, and child task spawning       |
+--------------------------------------------------------------------------+
                                    │
                                    ▼
+--------------------------------------------------------------------------+
|  3. IoT & Smart Building Integration Layer (BMS & Rest APIs)             |
|     - Ingests environmental telemetry (temperature, water, power)        |
|     - Automatically creates and auto-populates cases before users notice |
+--------------------------------------------------------------------------+
                                    │
                                    ▼
+--------------------------------------------------------------------------+
|  4. Omnichannel Notification Engine                                      |
|     - Dispatches actionable push alerts, SMS, and adaptive Teams cards   |
|     - Sends real-time progress updates and CSAT surveys                  |
+--------------------------------------------------------------------------+
```

---

## Conversational AI: Virtual Agent & Now Assist

Employees love conversational interfaces because they don't have to fill out traditional forms. In ServiceNow 2026 releases (Xanadu and Washington DC), **Now Assist for WSD** replaces rigid keyword-based chatbots with large language model (LLM) intelligence.

```mermaid
sequenceDiagram
    autonumber
    actor User as Employee (in MS Teams)
    participant VA as Virtual Agent / Now Assist
    participant WSD as Workplace Case Engine
    actor Tech as On-Duty Technician

    User->>VA: "Hey, the fridge in the 3rd floor kitchenette is making a loud buzzing noise and leaking milk."
    VA->>VA: LLM extracts: Space (Floor 3 Kitchenette), Category (Appliances), Issue (Leaking/Noise)
    VA->>User: "I can help with that. Is this Building 4 - West Wing Kitchenette?"
    User->>VA: "Yes, exactly."
    VA->>WSD: Calls Scripted Flow / API -> Creates Case WPC0012401
    VA->>User: "Case WPC0012401 created. Technician has been dispatched. Track here: [Link]"
    WSD->>Tech: Pushes AWA work item to mobile
```

### Conversational Case Status Inquiries
Employees can also check the status of existing cases through the bot:
* *User*: *"What is the status of my desk repair?"*
* *Now Assist*: *"Case WPC0011920 (Height-adjustable desk malfunction) is currently **In Progress**. Facilities technician Alex Morgan has replaced the motor and is currently running calibration tests. Estimated completion is today by 3:00 PM."*

---

## Flow Designer for WSD: Orchestrating the Lifecycle

Flow Designer is the primary automation engine in Workplace Service Delivery. It eliminates the need for legacy business rules, workflow editors, and complex background scripts.

### Common Out-of-the-Box Flow Patterns:

1. **New Case Triage & Routing Flow**:
   * **Trigger**: Created on `sn_wsd_case_workplace_case`.
   * **Action**: Lookup corresponding `sn_wsd_core_building`.
   * **Action**: Evaluate Decision Table: `Workplace Routing Matrix`.
   * **Action**: Set Assignment Group and fire dispatch notification.

2. **VIP Escalation Flow**:
   * **Trigger**: Workplace Case created where `opened_for.vip == true` OR `space.is_executive == true`.
   * **Action**: Override urgency to **1 - High**.
   * **Action**: Post urgent alert to the Facilities Executive Response channel in Microsoft Teams.
   * **Action**: Automatically generate a preliminary acknowledgment task for the Lead Workplace Host.

3. **Stale Case Reminder Subflow**:
   * **Trigger**: Scheduled daily.
   * **Condition**: Case in state `Awaiting Info` for more than 48 hours.
   * **Action**: Send a friendly reminder notification to the employee: *"We're waiting for your response to finish repairing your chair. Let us know if you still need assistance!"*

---

## Proactive Facilities: IoT & Smart Building Sensor Integration

The future of facility management is **proactive self-healing**. Rather than waiting for an employee to slip on a puddle or complain about a freezing room, the building itself alerts ServiceNow.

```
[ IoT Moisture Sensor ] ───(MQTT / Webhook)───► [ ServiceNow Scripted REST API ]
Under 4th Floor Water Cooler                               │
                                                           ▼
                                                [ Flow Designer Trigger ]
                                                           │
                                   ┌───────────────────────┴───────────────────────┐
                                   ▼                                               ▼
                         [ Workplace Case Created ]                    [ Auto-Close Room ]
                         - Priority: 1 (Critical)                      - Mark adjacent space
                         - Category: Plumbing Leak                     - Unavailable in WSD
                         - Assigned: Emergency Plumber                   Reservation System
```

### Scripted REST API Endpoint for IoT Ingestion
Below is a production-ready example of a ServiceNow **Scripted REST API** resource that listens for alerts from a Building Management System (BMS) or IoT gateway:

```javascript
(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
    var requestBody = request.body.data;
    var sensorId = requestBody.sensor_id;
    var alertType = requestBody.alert_type; // e.g., 'water_leak', 'high_temp'
    var readingValue = requestBody.value;
    var buildingCode = requestBody.building_code;
    var spaceCode = requestBody.space_code;

    // Validate incoming payload
    if (!sensorId || !alertType || !buildingCode) {
        response.setStatus(400);
        return { status: "error", message: "Missing required telemetry fields." };
    }

    // Resolve Spatial References from Workplace Core
    var buildingSysId = '';
    var spaceSysId = '';

    var grBld = new GlideRecord('sn_wsd_core_building');
    if (grBld.get('code', buildingCode)) {
        buildingSysId = grBld.getUniqueValue();
    }

    var grSpace = new GlideRecord('sn_wsd_core_space');
    if (grSpace.get('code', spaceCode)) {
        spaceSysId = grSpace.getUniqueValue();
    }

    // Generate the automated Workplace Case
    var grCase = new GlideRecord('sn_wsd_case_workplace_case');
    grCase.initialize();
    grCase.setValue('short_description', 'IoT Alert: ' + alertType.toUpperCase() + ' detected at ' + spaceCode);
    grCase.setValue('description', 'Automated sensor alert received from sensor: ' + sensorId + 
                                  '\nTelemetry Reading: ' + readingValue + 
                                  '\nThreshold Exceeded at: ' + new GlideDateTime());
    
    grCase.setValue('building', buildingSysId);
    grCase.setValue('space', spaceSysId);
    grCase.setValue('category', 'facilities_maintenance');
    
    // Urgent response for leaks or fire hazards
    if (alertType === 'water_leak' || alertType === 'gas_detected') {
        grCase.setValue('urgency', '1');
        grCase.setValue('impact', '1');
        grCase.setValue('subcategory', 'plumbing_leak');
    } else {
        grCase.setValue('urgency', '2');
        grCase.setValue('subcategory', 'environmental_control');
    }

    grCase.setValue('state', '1'); // Submitted
    var caseId = grCase.insert();

    // Return confirmation to IoT gateway
    response.setStatus(201);
    return {
        status: "success",
        case_sys_id: caseId,
        case_number: grCase.getValue('number'),
        message: "Workplace Case generated and dispatched."
    };
})(request, response);
```

---

## Case Templates: Standardizing Repetitive Services

When an event organizer requests a *"Quarterly Town Hall Setup"*, the facilities team must consistently perform twelve specific steps (check soundboard, place podium, set up 200 chairs, inspect fire exits).

Instead of agents manually typing tasks every quarter, WSD utilizes **Case Templates**:
* A template predefines the Short Description, Category, Subcategory, Assignment Group, and default child tasks.
* When selected, Flow Designer instantly populates the case and generates all associated tasks with their preset sequence numbers and dependencies.

---

## Best Practices for Workplace Automation

1. **Avoid Notification Floods**: When an automated event occurs (like an IoT threshold trip), send notifications only to the on-call emergency engineer. Do not blast the entire facilities distribution group.
2. **Implement Rate Limiting / Debouncing on IoT Inputs**: If a faulty temperature sensor sends an alert every 3 seconds, your instance could generate 1,200 cases in an hour! Implement a script check that queries whether an active case already exists for that `sensor_id` or `space` within the last 2 hours before inserting a duplicate.
3. **Log Automation Audit Trails**: Always write to the Case Work Notes whenever an automated action (e.g., auto-assignment, auto-escalation, auto-close) takes place, attributing the change to *System Automation*.

---

## Next Steps

Now that you have mastered the tools, tables, lifecycles, and automation of Workplace Case Management, how do these components function together during an actual business day? In the next lesson, we will examine **Real-World Workplace Case Scenarios**.
