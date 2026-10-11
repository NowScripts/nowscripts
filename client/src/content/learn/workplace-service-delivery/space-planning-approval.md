# Space Planning & Scenario Approval

Workplaces are living environments that constantly evolve. Mergers, business unit restructurings, rapid team expansions, and hybrid work policies require corporate real estate teams to reshape office layouts continuously. Yet historically, reallocating spaces was a painful, high-risk process: planners doodled on static CAD printouts, manually calculated headcount in spreadsheets, and held endless committee meetings—only to find that on move day, desks were missing network ports or department teams were split across separate floors.

Inside **Workplace Central**, the **Space Planning & Scenario Approval** engine provides an interactive, visual sandbox. Space planners can design, simulate, compare, and approve "what-if" architectural configurations without disturbing active, day-to-day employee reservations. Once approved, the system automatically translates the approved scenario into operational move requests and live floor plan updates.

---

## The Scenario Planning Architecture

The foundational strength of ServiceNow Space Planning lies in the **isolation of live production data from proposed future states**:

```mermaid
flowchart TD
    Baseline[Live Production Floor Plans<br/>sn_wsd_core_space] -->|Branch Sandbox Copy| Scenario[What-If Scenario<br/>sn_wsd_sp_scenario]
    
    subgraph Sandbox Environment
        Scenario --> Block1[Option A: Consolidate Sales to Floor 2]
        Scenario --> Block2[Option B: Shift Engineering to Agile Neighborhoods]
        Scenario --> Block3[Option C: Surrender Floor 4]
    end
    
    Block2 --> Approval[Multi-Tier Governance Workflow]
    Approval -->|Approved by VP CRE & Department Leads| Commit[Commit to Production]
    Commit -->|Update Live Spaces| Baseline
    Commit -->|Generate Bulk Moves| Moves[Bulk Move Requests<br/>sn_wsd_move_request]
```

### Key Tables in the Space Planning Engine:
- `sn_wsd_sp_scenario`: Represents the scenario container (e.g., *"FY27 Tech Center Restack"*), holding metadata such as target campus, timeline, status, and financial estimates.
- `sn_wsd_sp_scenario_space`: A temporary shadow record representing a room, desk, or zone within the scenario. Modifying this record does not impact the active floor plan until committed.
- `sn_wsd_sp_scenario_stack`: Models vertical building stacking, tracking department square footage allocations floor by floor.
- `sn_wsd_sp_approval`: Manages the multi-tier governance and sign-off lifecycle.

---

## Interactive Visual Stack & Block Planning

Workplace Central provides two complementary visualization tools for space planners:

### 1. Vertical Stack Plans
When evaluating an entire multi-story building or campus tower, planners use the **Stack Plan** view. The stack plan represents the building sliced vertically, showing each floor as a horizontal bar divided into color-coded blocks representing business departments (e.g., Blue for Engineering, Orange for Product, Green for Sales).

Planners can:
- Drag and drop an entire department block from Floor 6 down to Floor 3.
- Instantly observe whether Floor 3 has enough capacity to absorb the team.
- Identify fragmented teams (e.g., Marketing split between Floors 2 and 5) and visually unify them onto a contiguous floor.

### 2. Polygonal Floor Plan Zoning & Neighborhoods
When drilling down into an individual floor, planners use the **Interactive Floor Plan Canvas**:
- **Zoning Desks into Neighborhoods:** Grouping 40 workstations into an "Agile Scrum Zone" designated exclusively for software engineering squads.
- **Adjusting Allocation Policies:** Switching space allocation from **Assigned (1:1 Dedicated Seating)** to **Flexible (Hot-desking / Hoteling)** to achieve higher capacity ratios.
- **Reclassifying Space Types:** Repurposing an underutilized executive conference room into four focus phone booths and a collaborative lounge.

---

## Modeling Hybrid Seating Ratios and Capacity

In traditional offices, every employee had an assigned desk (a 1:0 ratio). In modern hybrid environments, space planners model **Sharing Ratios** to fit larger workforces into smaller, higher-quality spaces without overcrowding.

$$\text{Required Flexible Desks} = \frac{\text{Total Department Headcount} \times \text{Expected In-Office Attendance Rate}}{\text{Target Peak Utilization Threshold}}$$

### Example Calculation:
- **Engineering Headcount:** 300 engineers.
- **Hybrid Attendance Model:** Employees attend 2 days per week (average daily attendance = 40%).
- **Peak Day Buffer:** Friday attendance is 20%, but Wednesday peaks at 60% (180 engineers on site).
- **Target Seating Ratio:** Planning for a peak utilization of 85% capacity:
  $$\text{Desks Needed} = \frac{180}{0.85} \approx 212 \text{ desks}$$
- **Result:** Instead of leasing 300 desks, the planner models a neighborhood of 212 desks—achieving an optimal sharing ratio of **1.41 : 1** and saving nearly 30% in capital expenditure.

---

## Multi-Stage Scenario Approval Governance

Once a planner finalizes a what-if scenario, it must pass through a structured governance matrix before anything changes in the physical building:

```mermaid
sequenceDiagram
    autonumber
    participant Planner as Space Planner
    participant DeptHead as Department Heads (SVP Eng & Sales)
    participant CRE as VP Corporate Real Estate
    participant Facilities as Facilities Operations & IT
    participant System as Production System

    Planner->>DeptHead: Submit Scenario for Review & Headcount Verification
    DeptHead->>Planner: Approve Neighborhood Seating Ratios
    Planner->>CRE: Submit for Capital Budget & Lease Impact Review
    CRE->>Facilities: Final Operational Sign-Off
    Facilities->>System: Trigger "Commit Scenario to Production"
    System->>System: Update sn_wsd_core_space Records
    System->>System: Dispatch Automated sn_wsd_move_request Tasks
```

### Review Criteria at Each Approval Tier:
1. **Department Leaders:** Validate that their teams have adequate seating, team adjacencies are respected (e.g., Customer Support is located near Product Managers), and specialty lab requirements are met.
2. **Real Estate Executives:** Ensure the scenario complies with corporate real estate reduction targets, lease expiration horizons, and budget constraints.
3. **Facilities & IT Operations:** Confirm that electrical load, HVAC zone capacity, network switch port density, and cleaning contractor capacity can support the projected density.

---

## What Happens Upon Scenario Commitment?

When the final approver clicks **Commit to Production** inside Workplace Central, ServiceNow executes an automated deployment workflow:

1. **Space Record Synchronization:** Live space records (`sn_wsd_core_space`) update to reflect new department ownership, neighborhood associations, and capacity limits.
2. **Floor Plan Cache Refresh:** Digital CAD/BIM floor plans update instantly across the Employee Center portal, Now Mobile app, and interactive wayfinding kiosks.
3. **Automated Bulk Move Creation:** The system compares the prior state to the approved state:
   - For every employee whose assigned desk or neighborhood changed, ServiceNow generates an entry in `sn_wsd_move_request`.
   - IT desktop teams receive tasks to relocate monitors and docking stations.
   - Physical security systems update badge permissions to grant access to the new floor or wing.
4. **Employee Welcome Notifications:** Affected employees automatically receive a personalized notification via Microsoft Teams, Slack, or Now Mobile:
   > *"Welcome to your new team neighborhood! Beginning Monday, your team is located on Building B, Floor 3 (Zone Blue). Click here to view your neighborhood amenities and book a desk."*

---

## Real-World Scenario: Absorbing 120 Engineers in 48 Hours

### The Business Challenge
A fintech firm in New York acquires a high-frequency trading startup, adding 120 engineers to the local headquarters in 6 weeks. The Manhattan office has no vacant floors, and commercial sublease options in the area start at $110/RSF.

### The Space Planning Workflow in Workplace Central:
1. **Scenario Creation:** The Space Planner opens Workplace Central and branches a new scenario: `NY-HQ-2026-Eng-Absorption`.
2. **Analysis of Underutilized Zones:** In the **Utilization Heatmap**, the planner discovers that the 5th floor (currently assigned to Sales and Marketing) has an average attendance of 32% due to frequent client travel.
3. **Drafting the Reconfiguration:**
   - The planner transitions the 5th floor from 1:1 dedicated seating to an agile neighborhood with a **1.7 : 1 sharing ratio**.
   - This frees up 130 desks without kicking any existing employees out.
   - The planner zones the eastern wing of Floor 5 as the new Trading Engineering Neighborhood, outfitting desks with dual-monitor asset specifications.
4. **Approval & Deployment:** 
   - Both the SVP of Sales and VP of Engineering review the interactive 3D floor plan in Workplace Central.
   - They see that neither team loses seating access.
   - Approvals are signed digitally within 48 hours.
5. **Business Value Delivered:** The company avoids signing an external emergency lease, saving **$1,320,000 annually** while keeping the entire engineering organization in a single collaborative building.

---

## Developer / Administrator Script: Scenario Space Audit Validator

Before a space scenario can be submitted for executive approval, administrators often enforce custom validation rules. The following Script Include method verifies that no scenario exceeds floor safety occupancy limits:

```javascript
var WSDScenarioValidator = Class.create();
WSDScenarioValidator.prototype = {
    initialize: function() {},

    /**
     * Validates whether a proposed scenario violates maximum architectural egress limits
     * @param {string} scenarioSysId - sys_id of the sn_wsd_sp_scenario
     * @returns {object} validation result containing pass/fail and violation details
     */
    validateScenarioEgressCompliance: function(scenarioSysId) {
        var result = {
            isValid: true,
            violations: []
        };

        if (!scenarioSysId) {
            result.isValid = false;
            result.violations.push('Scenario ID parameter is missing.');
            return result;
        }

        // Aggregate proposed space capacities by floor within this scenario
        var floorCapacityMap = {};
        var scenarioSpaceGr = new GlideRecord('sn_wsd_sp_scenario_space');
        scenarioSpaceGr.addQuery('scenario', scenarioSysId);
        scenarioSpaceGr.query();

        while (scenarioSpaceGr.next()) {
            var floorId = scenarioSpaceGr.getValue('floor');
            var proposedCapacity = parseInt(scenarioSpaceGr.getValue('capacity') || 1);

            if (!floorCapacityMap[floorId]) {
                floorCapacityMap[floorId] = 0;
            }
            floorCapacityMap[floorId] += proposedCapacity;
        }

        // Check against architectural maximum egress limit on core floor record
        for (var floorSysId in floorCapacityMap) {
            var totalProposed = floorCapacityMap[floorSysId];
            var floorGr = new GlideRecord('sn_wsd_core_floor');
            if (floorGr.get(floorSysId)) {
                var maxSafetyLimit = parseInt(floorGr.getValue('max_occupancy_limit') || 0);

                if (maxSafetyLimit > 0 && totalProposed > maxSafetyLimit) {
                    result.isValid = false;
                    result.violations.push(
                        'Floor ' + floorGr.getDisplayValue() + ' exceeds legal fire code limit! ' +
                        'Proposed: ' + totalProposed + ' | Max Code Limit: ' + maxSafetyLimit
                    );
                }
            }
        }

        return result;
    },

    type: 'WSDScenarioValidator'
};
```

---

## Summary and Next Steps

Space Planning & Scenario Approval in Workplace Central turns an error-prone, political real estate process into an objective, visual, and automated discipline. By simulating what-if scenarios in isolated sandboxes and seamlessly orchestrating moves upon approval, organizations stay agile while keeping physical workplaces aligned with business strategy.

In the next lesson, we will focus on **Workplace Operations**, examining how facility leads manage live daily reservations, visitor flows, sanitation schedules, and workplace cases.
