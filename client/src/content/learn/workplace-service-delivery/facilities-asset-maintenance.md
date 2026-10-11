# Facilities, Asset, & Maintenance Visibility

Workplace environments are powered by thousands of interconnected physical assets. Some are "soft" workplace assets that directly touch employee productivity—such as ergonomic task chairs, sit-stand motorized desks, video conference bars, and espresso machines. Others are "hard" building infrastructure components that keep facilities running safely—such as centrifugal chillers, backup diesel generators, primary air handling units (AHUs), and fire alarm control panels.

Inside **Workplace Central**, the **Facilities, Asset, & Maintenance Visibility** module unifies hard building systems and soft workplace equipment into a single, cohesive management view. Facilities directors, chief building engineers, and asset managers can monitor asset health, track preventive maintenance (PM) schedules, manage contractor work orders, and seamlessly integrate with enterprise CAFM/CMMS systems.

---

## Bridging Hard Facilities and Soft Workplace Assets

Historically, organizations maintained two disconnected silos for asset management:
- **Corporate Real Estate / IT:** Tracked office furniture, AV screens, and desktop accessories in ServiceNow or asset spreadsheets.
- **Building Engineering / Operations:** Tracked chillers, pumps, electrical substations, and roof HVAC units in legacy Computerized Maintenance Management Systems (CMMS) or Computer-Aided Facility Management (CAFM) platforms like IBM Maximo, Planon, or Archibus.

Workplace Central eliminates this divide through the **Integrated Facilities Management (IFM)** architecture:

```mermaid
flowchart TD
    Central[Workplace Central: Unified Asset & Maintenance View]
    
    subgraph Soft Workplace Assets
        Central --> Desk[Ergonomic Desks & Seating]
        Central --> AV[Conference Room Displays & Microphones]
        Central --> Kitchen[Breakroom Appliances & Vending]
    end
    
    subgraph Hard Facilities Infrastructure
        Central --> HVAC[Chillers, AHUs & VAV Boxes]
        Central --> Power[Switchgear, UPS & Generators]
        Central --> LifeSafety[Fire Sprinklers & Alarms]
    end
    
    HVAC & Power & LifeSafety <-->|Bidirectional IFM Integration| CAFM[External CAFM / CMMS: Maximo, Planon, Archibus]
```

### Benefits of the Unified Model:
1. **Contextual Asset Lineage:** Clicking any room or floor in Workplace Central reveals both the employee-facing equipment and the building infrastructure supporting that exact zone.
2. **Warranty & Vendor Accountability:** Technicians can instantly view active manufacturer warranties, service contracts, and installed component histories before initiating costly repairs.
3. **Preventive Space Protection:** If an air handling unit serving Floor 4 goes down for scheduled major maintenance, Workplace Central automatically flags the desks on Floor 4 as unavailable for booking during the service window.

---

## Preventive Maintenance (PM) vs. Corrective Maintenance

Workplace Central balances two fundamental maintenance operational models:

| Maintenance Strategy | Operational Trigger | ServiceNow Implementation |
| :--- | :--- | :--- |
| **Preventive Maintenance (PM)** | Calendar schedule (e.g., quarterly, semi-annually) or runtime metrics (e.g., operating hours, badging cycles). | Automated generation of recurring work orders (`sn_wsd_maint_plan`), assigned to certified maintenance specialists. |
| **Corrective Maintenance** | An unexpected failure or defect reported by an employee, sensor, or building inspection. | Immediate triage of incident cases (`sn_wsd_core_case`) into prioritized corrective maintenance work orders (`sn_wsd_maint_task`). |

```mermaid
stateDiagram-v2
    [*] --> Draft : Work Order Generated
    Draft --> Dispatched : Assigned to Internal Tech or Contractor
    Dispatched --> OnSite : Technician checks in via Now Mobile
    OnSite --> WorkInProgress : Diagnosis & parts replacement
    WorkInProgress --> AwaitingParts : Supply chain hold (if needed)
    AwaitingParts --> WorkInProgress : Parts received
    WorkInProgress --> Resolved : Work complete & functional test passed
    Resolved --> ClosedVerified : Facility Manager sign-off
    ClosedVerified --> [*]
```

---

## Maintenance Health Metrics & Asset Downtime

Workplace Central equips leadership with standard engineering reliability metrics:

### 1. Mean Time to Repair (MTTR)
The average elapsed time required to diagnose, repair, and restore a failed asset to operational service:
$$\text{MTTR} = \frac{\text{Total Corrective Maintenance Downtime Hours}}{\text{Total Number of Breakdown Incidents}}$$

### 2. Mean Time Between Failures (MTBF)
The average operating hours elapsed between inherent failures during normal operation:
$$\text{MTBF} = \frac{\text{Total Operational Runtime Hours}}{\text{Total Number of Failures}}$$

### 3. Repair vs. Replace Financial Threshold (50% Rule)
When cumulative maintenance expenditures exceed 50% of an asset's original capital replacement cost, Workplace Central automatically flags the asset for end-of-life capital replacement planning.

---

## 2026 Innovation: Xanadu Integrated Facilities Management (IFM)

In the **Xanadu and Otto AI releases**, ServiceNow introduced out-of-the-box bidirectional **IFM Connectors**. 

Enterprises no longer need to rip and replace deeply entrenched building engineering systems (like IBM Maximo or Planon) to modernize their employee experience:
- **Employee-to-CAFM Routing:** An employee reports *"Water pooling near the elevator"* in the ServiceNow Employee Center. ServiceNow creates a case, determines it is a hard facility failure, and syncs it via IntegrationHub into IBM Maximo as a high-priority work order.
- **Live Status Synchronization:** When the union building engineer in Maximo accepts the work order, checks out replacement valves, and marks the task complete, ServiceNow updates in real time, notifying the employee and updating the Workplace Central maintenance dashboard.

---

## Real-World Scenario: Critical Data Center Cooling Failure

### Background
A financial services firm hosts an on-premise high-performance computing (HPC) data center inside its suburban New Jersey corporate campus. The facility relies on three redundant Computer Room Air Conditioning (CRAC) units.

### The Crisis
On a Saturday afternoon, CRAC Unit #2 experiences a compressor seizure. Ambient server room temperatures rise from 68°F toward the critical 80°F thermal throttling threshold.

### Automated Resolution in Workplace Central:
1. **IoT Sensor Trigger:** An environmental sensor registers a rapid temperature spike and triggers an inbound REST event into ServiceNow.
2. **Asset Correlation:** Workplace Central correlates the event to Asset `AST0089201 (Liebert CRAC Unit #2)`.
3. **Contract & Warranty Cross-Check:** The system checks the asset record:
   - **Status:** Under Active Comprehensive Vendor Maintenance with Trane Technologies.
   - **Contract SLA:** 2-hour on-site emergency response for thermal alarms.
4. **Automated Dispatch:** ServiceNow generates a P1 Critical Maintenance Task, dispatches an automated SMS alert to the on-call facility engineer, and initiates an API dispatch to Trane's emergency call center.
5. **Containment:** The technician arrives in 45 minutes, switches cooling loads to the backup secondary loop, replaces the failed solenoid valve, and marks the task resolved. 
6. **Executive Dashboard Update:** The incident is automatically logged on the Executive Maintenance Dashboard, showing zero server downtime and 100% vendor SLA compliance.

---

## Developer Code: Asset Maintenance Cost vs. Replacement Analyzer

The following server-side script audits active workplace assets, comparing cumulative maintenance repair costs against original replacement values to identify candidate assets for decommissioning:

```javascript
// Scoped Background Script: Asset Repair vs Replacement Financial Auditor
(function auditAssetMaintenanceThresholds() {
    var replacementThresholdPercent = 50.0; // Flag assets where repair exceeds 50% of replacement cost
    var flaggedAssetCount = 0;

    var assetGr = new GlideRecord('sn_wsd_core_workplace_asset');
    assetGr.addQuery('status', 'in_service');
    assetGr.addNotNullQuery('cost'); // Replacement / Original Cost
    assetGr.query();

    while (assetGr.next()) {
        var assetId = assetGr.getUniqueValue();
        var assetTag = assetGr.getValue('asset_tag');
        var assetName = assetGr.getValue('display_name');
        var originalCost = parseFloat(assetGr.getValue('cost') || 0);

        if (originalCost <= 0) continue;

        // Sum the cost of all completed maintenance tasks for this asset
        var taskGr = new GlideAggregate('sn_wsd_maint_task');
        taskGr.addQuery('workplace_asset', assetId);
        taskGr.addQuery('state', 'closed_complete');
        taskGr.addAggregate('SUM', 'actual_cost');
        taskGr.query();

        var totalRepairCost = 0;
        if (taskGr.next()) {
            totalRepairCost = parseFloat(taskGr.getAggregate('SUM', 'actual_cost') || 0);
        }

        var repairRatio = ((totalRepairCost / originalCost) * 100).toFixed(1);

        if (repairRatio >= replacementThresholdPercent) {
            flaggedAssetCount++;
            gs.warn('[Asset End-of-Life Candidate] Asset {0} ({1}): Total Repairs ${2} represents {3}% of Original Value (${4}). Recommend replacement.',
                assetTag, assetName, totalRepairCost.toLocaleString(), repairRatio, originalCost.toLocaleString()
            );

            // Flag asset record for Space & Capital Planning review
            assetGr.setValue('u_capital_replacement_candidate', true);
            assetGr.setValue('u_repair_to_cost_ratio', repairRatio);
            assetGr.update();
        }
    }

    gs.info('[Asset Audit Completed] Flagged {0} assets exceeding repair-to-cost threshold.', flaggedAssetCount);
})();
```

---

## Summary and Next Steps

By unifying hard facility infrastructure and soft workplace equipment inside Workplace Central, organizations achieve end-to-end operational visibility. Facilities leaders can protect critical building operations, optimize vendor service levels, and make informed capital replacement investments.

In the next lesson, we will explore **Occupancy Insights & Badging Integration**, discovering how physical badge access systems and IoT sensors uncover the true usage patterns of modern hybrid workplaces.
