# Occupancy & Maintenance Analytics

In traditional facilities management, maintenance operated on rigid, calendar-driven schedules: floors were vacuumed every Tuesday night, restrooms were inspected every two hours, and air filters were replaced every 90 days—regardless of whether two hundred people or two people visited the floor.

With **Workplace Service Delivery (WSD)**, ServiceNow brings **Occupancy Analytics** and **Maintenance Analytics** together. By uniting real-time physical space utilization (from badge events, IoT sensors, and reservations) with facilities work orders, organizations shift from wasteful calendar-based schedules to agile, **usage-based maintenance**.

---

## 1. Why Connect Occupancy with Maintenance?

Physical spaces degrade not with the passage of days, but with the volume of human traffic. Correlating occupancy telemetry directly with maintenance tasks yields major operational advantages:

```mermaid
flowchart LR
    subgraph Sensors & Events
        A1["Badge Access Feeds"]
        A2["IoT Thermal Sensors"]
        A3["WSD Reservations"]
    end
    
    subgraph WSD Processing Engine
        B["Usage-Based Rule Trigger\n(e.g., > 100 uses or 12 hrs continuous use)"]
    end
    
    subgraph Facilities Execution
        C1["Dynamic Custodial Task\n(Sanitize Restrooms)"]
        C2["Air Filtration Work Order\n(HVAC Maintenance)"]
        C3["A/V Technician Inspection\n(Boardroom Check)"]
    end

    A1 --> B
    A2 --> B
    A3 --> B
    B --> C1
    B --> C2
    B --> C3
```

- **Operational Cost Savings:** Custodial and vendor contracts shift from fixed headcount to targeted, on-demand dispatch, cutting cleaning supplies and overtime costs.
- **Prolonged Asset Lifespans:** Heavy-wear machinery (HVAC compressors, conference room projectors, automated doors) is serviced according to runtime hours rather than calendar assumptions.
- **Elevated Workplace Hygiene:** High-density zones receive rapid attention immediately after peak traffic waves, drastically reducing employee complaint cases.

---

## 2. Core Occupancy Analytics Metrics

Workplace managers evaluate occupancy through three primary quantitative dimensions:

### 1. Dwell Time
- **Definition:** The continuous duration an employee or group remains within a designated space.
- **Application:** Identifies whether meeting spaces are used for rapid standups (15–20 minutes) or long planning sessions (3–4 hours), indicating ventilation and refreshment requirements.

### 2. Peak Density vs. Rated Capacity
- **Definition:** The highest simultaneous occupant count divided by the architectural safety or code limit for the zone.
- **Alerting Threshold:** When peak density hits **85%**, ventilation systems can automatically modulate air exchanges per hour (ACH) to maintain indoor air quality (CO2 under 800 ppm).

### 3. Spatial Heatmap Footfall
- **Definition:** Intensity mapping across floor plans highlighting heavy thoroughfares, elevator lobbies, cafeterias, and secondary corridors.

---

## 3. Core Maintenance Performance Metrics

To monitor facilities operational excellence, WSD tracks key indicators in the **`sn_wsd_oper_workplace_task`** and **`sn_wsd_oper_workplace_case`** tables:

| Metric | Target Benchmark | How It Is Measured |
| :--- | :--- | :--- |
| **MTTR (Mean Time to Repair)** | < 4 hours (Urgent) / < 24 hours (Routine) | Elapsed time from case creation to task state = `Closed Complete` |
| **Preventive vs. Reactive Ratio** | 75% Preventive / 25% Reactive | Count of scheduled/telemetry-generated maintenance tasks vs. employee-reported incident cases |
| **First-Time Fix Rate (FTFR)** | > 88% | Percentage of workplace tasks resolved without requiring a secondary visit or parts delay |
| **SLA Resolution Compliance** | > 95% | Tasks completed within contractual response and resolution windows |
| **Maintenance Cost per Area** | Budget baseline | Total vendor invoice + labor cost divided by square footage / meters |

---

## 4. Usage-Based Maintenance Automation Architecture

ServiceNow WSD provides the foundation for triggering facilities tasks automatically when cumulative space usage crosses predetermined thresholds.

### Data Flow Overview
1. **IoT / Reservation Aggregator:** Sensor streams post cumulative desk occupancy minutes or door-count tallies to ServiceNow via the REST Table API or Workplace Connectors.
2. **Business Rule / Flow Designer:** Increments counter on the space record (`sn_wsd_core_space.cumulative_usage_count`).
3. **Threshold Check:** If cumulative counter $\ge$ threshold (e.g., 50 meeting uses):
   - Generates a `Workplace Task` (`sn_wsd_oper_workplace_task`) assigned to the custodial group.
   - Pushes task directly to the **Now Mobile / Workplace Mobile Agent** app.
   - Resets the cumulative counter to 0.

### Example: Dynamic Sanitization Dispatch Script
```javascript
var WorkplaceMaintenanceTrigger = Class.create();
WorkplaceMaintenanceTrigger.prototype = {
    initialize: function() {},

    /**
     * Increments usage and triggers cleaning task if threshold reached
     * @param {string} spaceSysId - Sys ID of the space
     * @param {number} threshold - Number of uses triggering task
     */
    evaluateUsageThreshold: function(spaceSysId, threshold) {
        var spaceGR = new GlideRecord('sn_wsd_core_space');
        if (!spaceGR.get(spaceSysId)) return;

        var currentUsage = parseInt(spaceGR.getValue('u_cumulative_uses') || '0', 10) + 1;
        
        if (currentUsage >= threshold) {
            // Create custodial dispatch task
            var taskGR = new GlideRecord('sn_wsd_oper_workplace_task');
            taskGR.initialize();
            taskGR.setValue('short_description', 'On-Demand Sanitization: ' + spaceGR.name);
            taskGR.setValue('description', 'Space reached threshold of ' + threshold + ' uses. Perform high-touch wipe-down.');
            taskGR.setValue('space', spaceSysId);
            taskGR.setValue('location', spaceGR.parent);
            taskGR.setValue('priority', '3'); // Moderate
            taskGR.setValue('assignment_group', this._getCustodialGroup(spaceGR.parent));
            var taskSysId = taskGR.insert();

            // Reset counter
            spaceGR.setValue('u_cumulative_uses', 0);
            spaceGR.update();

            gs.info('[WSD Maintenance] Threshold reached for ' + spaceGR.name + '. Created Task: ' + taskSysId);
        } else {
            spaceGR.setValue('u_cumulative_uses', currentUsage);
            spaceGR.update();
        }
    },

    _getCustodialGroup: function(floorLocationSysId) {
        // Return sys_id of custodial assignment group for location
        return 'a7b8c9d0e1f234567890abcdef123456'; 
    },

    type: 'WorkplaceMaintenanceTrigger'
};
```

---

## 5. Real-World Scenario: Smart Restroom & Desk Servicing

### The Challenge
A corporate tech campus with 4 buildings and 6,000 employees experienced recurring complaints regarding restroom cleanliness and depleted supplies on peak Wednesdays, while cleaners spent hours vacuuming empty wings on quiet Fridays.

### The Implementation
1. **IoT Footfall Sensors:** Installed people-counting radar sensors over restroom entrances and desk clusters.
2. **Threshold-Based Dispatch:** 
   - Restroom cleaning tasks triggered every 150 entries.
   - Desk cluster wipe-down tasks generated after cumulative occupancy exceeded 40 working hours.
3. **Workplace Mobile Agent App:** Cleaners received route optimization on their mobile devices, directing them dynamically to floors with the highest current need.

```mermaid
pie title Facilities Operations Savings Breakdown
    "Labor Overtime Reductions" : 45
    "Cleaning Consumables Conservation" : 25
    "Asset Life Extension (HVAC/Filters)" : 30
```

### The Results
- **Restroom hygiene satisfaction scores jumped from 61% to 94%.**
- Unnecessary cleaning rounds on low-occupancy days dropped by **65%**.
- Annual outsourced custodial contract expenditure was reduced by **22%** ($310,000 annual net savings).

---

## 6. Best Practices for Maintenance Analytics

> [!TIP]
> **Correlate Cases with Assets:** Always require technicians to link workplace tasks to the specific asset record (`alm_asset` or `cmdb_ci`) when repairing equipment. This enables root-cause tracking of recurring hardware defects across buildings.

- **Set Clear SLA Definitions:** Differentiate between aesthetic maintenance (touch-up paint: 5-day SLA) and operational hazards (water spill: 15-minute emergency SLA).
- **Review Heatmaps Bi-Weekly:** Use footfall heatmaps to re-evaluate trash can placement, hand sanitizer locations, and coffee machine servicing frequencies.
- **Track Vendor Compliance:** If external contractors handle facilities, use WSD task completion timestamps to validate vendor invoices against contract SLAs.
