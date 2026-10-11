# Workplace Asset Maintenance & Tracking

Nothing derails an important executive presentation faster than a conference room video bar that refuses to connect, or an air conditioning unit that rattles loudly overhead. 

In enterprise facilities management, physical equipment requires continuous stewardship. ServiceNow **Workplace Maintenance Management** (`sn_wsd_maint`)—deeply integrated with **Workplace Asset Management** and **Integrated Facilities Management (IFM)**—moves organizations away from chaotic, "firefighting" repairs toward structured, predictive maintenance.

Let's examine how workplace asset maintenance is scheduled, tracked, and optimized.

---

## Reactive vs. Preventive vs. Predictive Maintenance

Modern facilities teams operate across three levels of maintenance maturity:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       The Maintenance Maturity Curve                    │
├───────────────────┬───────────────────────────┬─────────────────────────┤
│ 1. Reactive       │ 2. Preventive (Planned)   │ 3. Predictive (Smart)   │
│    (Corrective)   │    (PPM / Scheduled)      │    (Condition-Based)    │
├───────────────────┼───────────────────────────┼─────────────────────────┤
│ • Employee logs a │ • Scheduled calendar      │ • IoT sensor detects    │
│   complaint via   │   routines                │   abnormal heat or      │
│   Employee Center │ • Monthly filter changes  │   vibration telemetry   │
│ • "Run to failure"│ • Semi-annual AV firmware │ • Otto AI opens task    │
│ • Highest downtime│ • 80% planned ratio target│   BEFORE failure occurs │
└───────────────────┴───────────────────────────┴─────────────────────────┘
```

---

## 1. Reactive (Corrective) Maintenance

When an asset breaks unexpectedly, speed of resolution and clear communication are paramount:

```mermaid
flowchart LR
    A[Employee scans QR on Broken Asset] --> B[Submits Case via Employee Center]
    B --> C[Workplace Case sn_wsd_case Created]
    C --> D[Maintenance Work Order sn_wsd_maint_task]
    D --> E[Technician Dispatched with Spares]
    E --> F[Asset Status Set to Operational]
    F --> G[Employee Receives Resolution Alert]
```

### Self-Service Intake via Asset QR Code:
1. The employee notices the sit-stand desk in Huddle Room 3 will not raise.
2. They scan the QR code affixed to the desk using their smartphone camera.
3. The **Now Mobile** app instantly opens a pre-populated ticket with the exact asset tag, room location, model number, and active warranty status already filled in.
4. The employee simply adds: *"Motor hums but does not lift"* and hits Submit.
5. The system creates a linked **Workplace Maintenance Task** (`sn_wsd_maint_task`) and routes it directly to the on-site ergonomic furniture repair crew.

---

## 2. Planned Preventive Maintenance (PPM)

Preventive maintenance eliminates unplanned downtime by servicing assets on a predictable schedule before wear-and-tear leads to breakdown.

### Maintenance Plans & Schedules
In ServiceNow, administrators define **Maintenance Schedules** that auto-generate work orders based on time or calendar cycles:

| Asset Model / Category | Maintenance Interval | Preventive Checklist |
| :--- | :--- | :--- |
| **Commercial Bean-to-Cup Espresso Machine** | Weekly | Run deep chemical cleaning cycle, check water pump pressure, descale boiler lines. |
| **Conference Room Video Bar (Cisco / Poly)** | Monthly | Reboot unit, verify firmware version, test microphone beamforming array, wipe optical lenses. |
| **Automated External Defibrillator (AED)** | Monthly | Inspect green readiness status LED, verify pad expiration date, log battery voltage. |
| **Motorized Sit-Stand Desks** | Annually | Lubricate lifting columns, check cable chain tension, test anti-collision sensors. |

---

## 3. Predictive Maintenance (2026 Xanadu & IFM IoT)

In 2026, leading organizations connect smart building sensors directly into ServiceNow:

```
[ IoT Telemetry: Video Bar Temperature Sensor ]
                       │
                       ▼ (Alert: Temp exceeds 85°C for 30 mins)
         [ ServiceNow Event Management / IFM ]
                       │
                       ▼ (Otto AI Analysis: Fan Bearing Degradation)
        [ Automated Preventive Task Dispatched ]
    "Replace cooling fan on Boardroom Video Bar #204"
```

- **Early Warning**: Equipment alerts the platform of impending failure before the device shuts down mid-meeting.
- **Root Cause Correlation**: Otto AI compares failure patterns across multiple campus buildings, detecting whether a batch of power supplies from a particular vendor is defective.

---

## Key Maintenance Metrics & Health KPIs

Workplace Asset Management dashboards provide executive visibility into equipment health and operating expenditures:

$$\text{MTBF (Mean Time Between Failures)} = \frac{\text{Total Operational Operating Hours}}{\text{Total Number of Failures}}$$

$$\text{MTTR (Mean Time to Repair)} = \frac{\text{Total Downtime Spent on Repairs}}{\text{Total Number of Repairs}}$$

- **Planned vs. Reactive Ratio**: World-class facilities target **80% planned preventive maintenance** and **less than 20% reactive maintenance**.
- **Repair vs. Replace Threshold**: When cumulative maintenance costs exceed 60% of an asset's replacement value, the system automatically flags the asset for retirement review during the next CapEx cycle.

---

## Technical Implementation: Auto-Generating Preventive Tasks

Here is an example of an automated script that evaluates maintenance schedules and generates preventive work tasks for active assets:

```javascript
// Scheduled Job Script: Auto-Generate Preventive Maintenance Tasks
(function generatePreventiveTasks() {
    var scheduleGr = new GlideRecord('sn_wsd_maint_schedule');
    scheduleGr.addQuery('active', true);
    scheduleGr.query();

    var tasksCreated = 0;

    while (scheduleGr.next()) {
        // Query matching assets requiring maintenance
        var assetGr = new GlideRecord('sn_wsd_core_workplace_asset');
        assetGr.addQuery('model_category', scheduleGr.getValue('model_category'));
        assetGr.addQuery('install_status', '1'); // In Use
        assetGr.query();

        while (assetGr.next()) {
            var taskGr = new GlideRecord('sn_wsd_maint_task');
            taskGr.initialize();
            taskGr.setValue('parent_asset', assetGr.getUniqueValue());
            taskGr.setValue('space', assetGr.getValue('space'));
            taskGr.setValue('assignment_group', scheduleGr.getValue('assignment_group'));
            taskGr.setValue('short_description', scheduleGr.getValue('task_title') + ': ' + assetGr.getValue('asset_tag'));
            taskGr.setValue('description', scheduleGr.getValue('standard_operating_procedure'));
            taskGr.setValue('priority', '3'); // Moderate
            taskGr.setValue('state', '1'); // Open
            taskGr.insert();
            tasksCreated++;
        }
    }

    gs.info('Preventive Maintenance Dispatch: ' + tasksCreated + ' work orders generated.');
})();
```

---

## Real-World Case Study: Eliminating Conference Room AV Chaos

**Organization**: FinTech Global Systems  
**The Crisis**: Across 85 conference rooms, employees logged an average of 42 emergency IT calls every week due to unresponsive microphones, dead HDMI transmitters, and frozen video bars. Meeting delays were costing an estimated $320,000 in lost executive hours annually.

### The ServiceNow Transformation:
1. **Cataloging & Tagging**: Every AV component was cataloged with individual asset tags linked to their room's space record.
2. **Shift to Preventive Schedules**: Facilities instituted a mandatory "Friday Evening Automated PPM Routine":
   - Technicians executed automated firmware health checks.
   - Microphones and remotes were tested, and backup rechargeable batteries were placed in cradles.
3. **QR Code Quick-Reporting**: If an issue occurred during a live meeting, the meeting organizer scanned the podium QR code, triggering an immediate "High Priority AV Dispatch" with a guaranteed 5-minute technician response SLA.
4. **The Results**: Emergency AV incidents plummeted from 42 calls per week down to 3 calls per month—a **93% reduction in conference room disruptions**.

---

## Summary

Asset maintenance is not just about turning wrenches; it is about protecting the flow of business. By combining reactive mobile ticketing, systematic preventive maintenance schedules, and cutting-edge IoT predictive triggers, ServiceNow ensures that workplace assets remain dependable, safe, and ready for work every day.

In our final lesson of Module 10, we will explore **Asset Management Scenarios** to walk through comprehensive case studies of large-scale tech refreshes, physical inventory reconciliations, and emergency asset failures.
