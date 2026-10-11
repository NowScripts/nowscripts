# What-If Scenarios & Space Simulation

Moving 400 employees and reconfiguring 3 floors of office space is fraught with operational risk. If your calculations are off by even 10%, you risk overcrowded floors, insufficient conference rooms, disgruntled executives, and costly emergency furniture orders.

In ServiceNow Workplace Service Delivery (WSD), **What-If Scenarios** provide a risk-free digital sandbox. Space planners can model organizational restructures, lease consolidations, and layout changes in an isolated simulation layer—testing assumptions, predicting costs, and optimizing floor layouts before making a single physical move.

---

## 1. Why Sandbox Modeling is Critical in Real Estate

In software engineering, you would never deploy untested code directly into production. Real estate planning requires the exact same discipline:

- **Isolated Simulation:** Changes made within a scenario have **zero impact** on live employee reservations, active floor plans, or current department billing.
- **Side-by-Side Comparison:** Compare multiple scenarios (e.g., *Option A: Consolidate to Building 2* vs. *Option B: Sublease Floor 4 and Expand Floor 3*) against financial, capacity, and adjacency metrics.
- **Seamless Production Execution:** Once leadership approves a scenario, ServiceNow automatically converts the simulation into structured **Move Projects** and **Workplace Tasks**.

---

## 2. The What-If Scenario Lifecycle

```mermaid
flowchart TD
    A[1. Define Scenario Scope & Objectives] --> B[2. Snapshot Live Production Baseline]
    B --> C[3. Interactive Drag-and-Drop Reconfiguration]
    C --> D[4. Otto AI Evaluation & Adjacency Scoring]
    D --> E{Stakeholder Review & Approval}
    E -- Rejected / Needs Revision --> C
    E -- Approved --> F[5. Auto-Generate Move Projects & Work Orders]
    F --> G[6. Commit Changes to Production Spaces]
```

### Step 1: Define Scope & Parameters
Set the goals, target buildings/floors, participating departments, and financial budget.

### Step 2: Clone Baseline
ServiceNow creates a snapshot of the current state (`sn_wsd_spm_scenario_space` and `sn_wsd_spm_scenario_allocation`), copying active polylines, space types, and departmental allocations into sandbox tables.

### Step 3: Interactive Reconfiguration
Planners use an intuitive visual canvas to drag and drop departments across floors, adjust desk-sharing ratios, convert static cubicles into focus pods, or split large zones.

### Step 4: Metric Evaluation
The scenario engine continuously recalculates:
- **Net Capacity Delta:** Gained or lost workspaces.
- **Seat-to-Headcount Ratio:** Resulting sharing ratio per business unit.
- **Capital Expenditure (CapEx) & Operational Savings (OpEx):** Projected costs for furniture re-cabling versus ongoing lease savings.
- **Adjacency Score:** How well collaborative teams remain co-located.

---

## 3. Otto AI: Generative Scenario Copilot (2026)

In ServiceNow's 2026 Xanadu release, scenario planning is accelerated by **Otto AI**:

> 🤖 **Prompting Otto AI:**  
> *"Generate two optimization scenarios for the Denver campus to accommodate a 25% headcount growth in Engineering over the next 18 months, without acquiring new leased square footage. Keep Engineering adjacent to QA and maintain a minimum desk-sharing ratio of 1.5:1."*

Otto AI processes the architectural layout, badge-in history, and team structures, presenting two viable scenarios:
1. **Scenario Alpha (Neighborhood Densification):** Converts 40 oversized executive cubicles on Floor 2 into 80 hot desks and 6 phone booths. CapEx: $85,000. Net capacity gain: +40 seats.
2. **Scenario Beta (Cross-Floor Rebalance):** Migrates Back-Office Operations to Floor 1 and expands Engineering into an agile pod across Floor 2 and 3. CapEx: $35,000. Net capacity gain: +55 seats.

---

## 4. The Data Model: Scenario Architecture

| Table Label | Table Name | Purpose |
| :--- | :--- | :--- |
| **Scenario Plan** | `sn_wsd_spm_scenario` | Master header for the scenario; holds objective, status, baseline date, and financial impact. |
| **Scenario Space** | `sn_wsd_spm_scenario_space` | Sandbox copy of physical spaces being manipulated. |
| **Scenario Allocation** | `sn_wsd_spm_scenario_allocation` | Sandbox departmental allocations assigned to scenario spaces. |
| **Scenario Metric** | `sn_wsd_spm_scenario_metric` | Calculated metrics (utilization forecast, cost savings, adjacency). |

---

## 5. Technical Script: Evaluating Scenario Capacity Deltas

This script runs during scenario review to calculate the net desk difference between the live baseline and the simulated scenario:

```javascript
var ScenarioEvaluator = Class.create();
ScenarioEvaluator.prototype = {
    initialize: function() {},

    evaluateScenarioDelta: function(scenarioSysId) {
        if (!scenarioSysId) return null;

        var scenarioGr = new GlideRecord('sn_wsd_spm_scenario');
        if (!scenarioGr.get(scenarioSysId)) {
            gs.error('Scenario not found: ' + scenarioSysId);
            return null;
        }

        // Count baseline spaces mapped to this scenario
        var baselineCount = 0;
        var scenarioCount = 0;

        var scSpaceGr = new GlideRecord('sn_wsd_spm_scenario_space');
        scSpaceGr.addQuery('scenario', scenarioSysId);
        scSpaceGr.query();

        while (scSpaceGr.next()) {
            scenarioCount++;
            if (!scSpaceGr.original_space.nil()) {
                baselineCount++;
            }
        }

        var netDelta = scenarioCount - baselineCount;
        var percentageChange = baselineCount > 0 ? ((netDelta / baselineCount) * 100).toFixed(1) : 0;

        return {
            scenarioName: scenarioGr.getValue('name'),
            baselineSpaces: baselineCount,
            simulatedSpaces: scenarioCount,
            netDelta: netDelta,
            percentageChange: percentageChange + '%'
        };
    },

    type: 'ScenarioEvaluator'
};
```

---

## 6. Real-World Scenario: The $2.5M Lease Avoidance

### The Context
**MedTech Solutions** had 900 employees in Boston across two leased facilities: Building 1 (Lease expires in 7 months, $2.5M/yr) and Building 2 (Long-term lease, currently at 45% peak utilization). Executive management wanted to know: *Can we terminate the Building 1 lease and absorb all 900 employees into Building 2 without building a new campus?*

### The Scenario Simulation:
1. **Cloning Baseline:** Planners created Scenario *"Project Apex: Boston Consolidation"* in WSD, taking a digital snapshot of Building 2's 4 floors.
2. **Re-Architecting Floors:**
   - Simulated converting 120 dedicated desks on Floor 3 into a **Dynamic Neighborhood** (sharing ratio 1.7:1).
   - Replaced 6 unused formal conference rooms with 18 soundproof focus booths.
   - Restacked Marketing, Finance, and R&D into cohesive zones.
3. **Otto AI Validation:** Otto AI ran historical badge data through the proposed layout, verifying that peak Wednesday occupancy would remain under 82% comfort threshold.
4. **Execution:** Leadership approved Project Apex. WSD automatically generated individual move requests and technician tasks.
5. **Outcome:** MedTech successfully exited the Building 1 lease, saving **$2.5M annually** while preserving a modern, collaborative workplace experience.

---

## Summary Checklist

| Feature | Key Characteristic |
| :--- | :--- |
| **Sandbox Environment** | Never alters live production reservations or floor maps until formally committed. |
| **Comparative Analytics** | Evaluate scenarios on cost, capacity gain/loss, and team adjacency. |
| **Otto AI Copilot** | Natural language spatial modeling and automated trade-off calculations. |
| **Seamless Handoff** | Directly converts approved plans into Move Management tasks and Work Orders. |
