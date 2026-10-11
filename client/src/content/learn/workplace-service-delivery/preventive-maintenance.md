# Preventive & Predictive Maintenance

Waiting for a central building air chiller or electrical transformer to catch fire before repairing it is an expensive and dangerous way to manage real estate. The well-known facilities management **1-10-100 Rule** demonstrates this clearly: spending **$1** on preventive maintenance saves **$10** on emergency repairs, and averts **$100+** in business downtime and liability damages.

In ServiceNow Workplace Service Delivery (WSD), **Preventive & Predictive Maintenance** moves facilities teams away from frantic firefighting into structured, automated, and condition-based asset protection.

---

## 1. The Three Maintenance Paradigms

```mermaid
graph LR
    subgraph Reactive[1. Reactive: Fix-on-Fail]
        R1[Wait for Breakdown] --> R2[High Emergency Cost]
        R2 --> R3[Unplanned Downtime]
    end

    subgraph Preventive[2. Preventive: Scheduled]
        P1[Calendar / Meter Cadence] --> P2[Periodic Inspections]
        P2 --> P3[Controlled Costs]
    end

    subgraph Predictive[3. Predictive: AI & IoT Telemetry]
        C1[Continuous IoT Telemetry] --> C2[Otto AI Anomaly Detection]
        C2 --> C3[Just-in-Time Service]
    end
```

### Comparative Breakdown

| Attribute | Reactive Maintenance | Preventive Maintenance (PM) | Predictive Maintenance (PdM) |
| :--- | :--- | :--- | :--- |
| **Trigger** | Equipment breakdown or user complaint. | Fixed calendar intervals or run-hour meters. | Anomaly detection in IoT sensor data. |
| **Asset Lifespan** | Significantly reduced. | Extended according to manufacturer specs. | Maximized; components replaced just before end-of-life. |
| **Labor Scheduling** | Chaotic, overtime premiums. | Predictable, scheduled during low-impact hours. | Dynamic, automated prior to failure. |
| **Platform Engine** | Employee requests & Portal. | **WSD Maintenance Schedules & Plans**. | **Otto AI & Integration Hub IoT Stream**. |

---

## 2. Core Building Blocks of WSD Preventive Maintenance

A comprehensive PM strategy in ServiceNow relies on three core components:

```mermaid
graph TD
    A[Workplace Asset sn_wsd_core_workplace_asset] --> B[Maintenance Plan sn_wsd_maint_plan]
    B --> C[Maintenance Schedule sn_wsd_maint_schedule]
    C --> D[Generated Work Order sn_wsd_maint_work_order]
```

### 1. The Maintenance Plan (`sn_wsd_maint_plan`)
The master blueprint for the service operation:
- **Scope & Asset Classification:** Defines whether the plan applies to all *Air Handling Units (AHUs)*, *Emergency Generators*, or *Elevator Hydraulic Systems*.
- **Standard Operating Procedures (SOPs):** Detailed digital checklists that technicians must complete on mobile.
- **Estimated Effort & Skill Sets:** Projected hours (e.g., 2.5 hours) and required certifications (e.g., *EPA Section 608 Universal HVAC License*).
- **Required Spare Parts & Consumables:** Filters, lubricants, belts, and gaskets.

### 2. The Maintenance Schedule (`sn_wsd_maint_schedule`)
Defines execution timing:
- **Recurrence Engine:** Monthly, quarterly, bi-annual, or annual recurrence.
- **Lead Time Offset:** Automatically generates the Work Order **7 days in advance** so technicians can schedule floor visits and stage replacement parts.
- **Blackout Windows:** Ensures loud or disruptive maintenance cannot run during executive meetings or quarter-end financial close.

---

## 3. Maintenance Triggers: Calendar, Meter, and Condition

ServiceNow WSD supports three distinct trigger engines for generating preventive work orders:

### 1. Calendar Time-Based
- **Example:** Inspect all campus fire extinguishers on the 1st of every month.
- Best suited for compliance-driven, statutory safety regulations.

### 2. Meter & Run-Hour Based
- **Example:** Service backup diesel generator every 250 operational run-hours.
- Automatically captures meter readings submitted by technicians during routine rounds or ingested via Modbus/BACnet.

### 3. Condition-Based (Predictive Telemetry via Otto AI)
- **Example:** Continuously monitor chiller pump vibration and bearing temperatures.
- If vibration exceeds **4.5 mm/s RMS** or temperature rises above **75°C**, Otto AI generates an emergency condition-based work order before mechanical seizure occurs.

---

## 4. Technical Script: Automated PM Work Order Generator

In enterprise deployments, a nightly scheduled script inspects active Maintenance Schedules and generates work orders for upcoming due dates:

```javascript
var MaintenancePlanScheduler = Class.create();
MaintenancePlanScheduler.prototype = {
    initialize: function() {},

    generateUpcomingWorkOrders: function(daysAhead) {
        var targetDate = new GlideDateTime();
        targetDate.addDaysUTC(daysAhead || 7);

        var schedGr = new GlideRecord('sn_wsd_maint_schedule');
        schedGr.addQuery('active', true);
        schedGr.addQuery('next_due_date', '<=', targetDate);
        schedGr.query();

        var ordersCreated = 0;
        while (schedGr.next()) {
            var planGr = schedGr.maintenance_plan.getRefRecord();
            if (!planGr.isValidRecord()) continue;

            // Generate parent Work Order
            var woGr = new GlideRecord('sn_wsd_maint_work_order');
            woGr.initialize();
            woGr.setValue('short_description', 'Preventive: ' + planGr.getValue('name'));
            woGr.setValue('workplace_asset', schedGr.getValue('workplace_asset'));
            woGr.setValue('location', schedGr.workplace_asset.location);
            woGr.setValue('priority', planGr.getValue('default_priority') || '3');
            woGr.setValue('state', 'pending_dispatch');
            woGr.setValue('description', planGr.getValue('checklist_instructions'));
            var woSysId = woGr.insert();

            // Advance the next due date based on recurrence interval
            this._advanceNextDueDate(schedGr);
            ordersCreated++;
        }

        gs.info('WSD PM Engine: Created ' + ordersCreated + ' preventive work orders.');
    },

    _advanceNextDueDate: function(schedGr) {
        var intervalDays = parseInt(schedGr.getValue('interval_days') || '30', 10);
        var currentDue = new GlideDateTime(schedGr.getValue('next_due_date'));
        currentDue.addDaysUTC(intervalDays);
        schedGr.setValue('next_due_date', currentDue);
        schedGr.update();
    },

    type: 'MaintenancePlanScheduler'
};
```

---

## 5. Real-World Scenario: Averting Data Center HVAC Meltdown

### The Situation
**Hyperion Cloud Technologies** operates a private server facility and research lab in Phoenix, Arizona. Outside summer temperatures regularly exceed 115°F (46°C). The facility relies on four high-capacity industrial chillers.

### The Problem
Historically, technicians serviced chillers on a rigid 6-month calendar cycle. An unnoticed bearing wear issue in Chiller #2 caused excessive heat buildup, threatening a catastrophic compressor seizure.

### The Resolution with WSD Predictive Maintenance:
1. **IoT Telemetry Ingestion:** Vibration sensors streamed telemetry into ServiceNow via Integration Hub MQTT connectors.
2. **Otto AI Anomaly Detection:** The machine learning model flagged an anomalous **18% spike in high-frequency vibration** on Chiller #2, despite normal cooling output.
3. **Automated Preventive Dispatch:** WSD immediately generated an emergency inspection task: *"High-Frequency Harmonic Vibration Detected on Chiller #2 Bearings"*.
4. **JIT Component Replacement:** Technicians replaced the worn $150 bearing during a scheduled evening maintenance window.
5. **Impact:** Avoided a catastrophic $45,000 compressor failure and prevented a thermal shutdown of the high-performance computing lab.

---

## Summary Checklist

| Dimension | Key Takeaway |
| :--- | :--- |
| **Value Proposition** | The 1-10-100 rule: preventive care is 10x cheaper than reactive emergency repair. |
| **Core Entities** | Maintenance Plans (`sn_wsd_maint_plan`) hold SOPs; Schedules (`sn_wsd_maint_schedule`) govern timing. |
| **Triggers** | Calendar-based, run-hour meter-based, or IoT telemetry condition-based. |
| **2026 AI Feature** | Otto AI detects harmonic vibration and temperature anomalies to trigger JIT work orders. |
