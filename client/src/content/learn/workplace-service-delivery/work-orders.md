# Workplace Work Orders & Dispatching

Creating a facilities maintenance request is only half the battle. The true operational test lies in **dispatching and execution**: getting the right technician with the right tools, replacement parts, and certifications to the right physical location before Service Level Agreements (SLAs) expire.

In ServiceNow Workplace Service Delivery (WSD), **Work Order Management & Dispatching** functions as the central command tower—orchestrating both internal facilities teams and external service contractors with algorithmic efficiency.

---

## 1. Anatomy of a Workplace Work Order

A ServiceNow Workplace Work Order is structured to handle everything from a single bulb change to multi-day, multi-trade renovations:

```mermaid
graph TD
    WO[Work Order sn_wsd_maint_work_order: Executive Wing Lighting Malfunction]
    
    WO --> Details[Header Metadata: Location, Asset, Priority P2, Requester, SLA]
    
    WO --> T1[Task 1: Electrician - Isolate Power & Test Relay]
    WO --> T2[Task 2: Inventory - Pull 4x LED Driver Units from Stockroom]
    WO --> T3[Task 3: Painter - Patch & Paint Ceiling Access Panel]
    
    WO --> Cost[Financial Rollup: Labor Hours + Consumed Parts Cost]
```

### Key Elements of the Work Order Header:
- **Location Context:** Deep linking down to Campus, Building, Floor, and atomic Space.
- **Asset Association:** References the exact `sn_wsd_core_workplace_asset` involved.
- **Categorization:** HVAC, Electrical, Plumbing, Carpentry, Audiovisual, Janitorial, or Grounds.
- **SLA Engine:** Active response and resolution countdown timers tied to contract priority.

---

## 2. Dispatching & Field Assignment Strategies

WSD eliminates manual telephone dispatching through three modern routing paradigms:

```mermaid
flowchart LR
    A[Unassigned Work Order] --> B{Dispatch Engine}
    B -->|Criteria 1: Proximity| C[Locate Tech in Building B]
    B -->|Criteria 2: Skills Match| D[Verify Master Electrician License]
    B -->|Criteria 3: Availability| E[Check Current Shift & Queue Load]
    C & D & E --> F[Auto-Assign to Technician Mobile App]
```

### 1. Skills & Certification Matching
Certain facility jobs cannot be assigned to general handymen. High-voltage electrical work, refrigerants handling (EPA license), and elevator shaft maintenance require documented certifications. WSD automatically matches required task skills with certified personnel profiles.

### 2. Proximity & Geo-Location Routing
If a facility campus covers 50 acres and 12 buildings, having a technician walk 20 minutes across campus for a 5-minute task wastes tremendous productive time. WSD routes tasks to technicians currently logged into the same building or floor zone.

### 3. The Central Dispatcher Console
Facilities supervisors utilize an interactive visual Dispatch Board:
- **Gantt Timeline View:** Visualizing each technician's daily workload, travel time, and scheduled maintenance windows.
- **Drag-and-Drop Reassignment:** Instantly dragging an urgent P1 task into an on-duty technician’s schedule when emergencies strike.

---

## 3. Third-Party Vendor Management

Many enterprises outsource specialized trade maintenance (elevators, fire systems, HVAC chillers) to external vendors (e.g., Otis, Johnson Controls, Carrier).

### How WSD Handles External Vendors:
- **Vendor Work Order Assignment:** Tasks can be assigned directly to an external Vendor Group (`core_company`).
- **Vendor Service Portal:** External contractors log into a secure, role-restricted vendor workspace to review assigned jobs, download floor diagrams, and accept tasks.
- **Vendor SLA Tracking:** Track contractor compliance against contracted response times and hourly labor rates.

---

## 4. Parts Consumption & Cost Rollup

When a technician replaces a component, tracking the material cost is essential for accurate facilities accounting:

```mermaid
flowchart LR
    Task[Task: Replace Chiller Water Pump Seal] --> Parts[Work Order Part: 1x Mechanical Seal #MS-402]
    Parts --> Stock[Decrement Campus Stockroom Inventory]
    Parts --> Ledger[Rollup Part Cost: $340.00 into Work Order Total Cost]
```

When technicians resolve tasks on their mobile devices, they simply scan the barcode of consumed spare parts. WSD automatically decrements stockroom counts and adds parts costs to labor hours to calculate the **Total Work Order Cost**.

---

## 5. Technical Script: Automated Skill-Based Dispatcher

This server-side script matches a pending maintenance task to the most qualified, least-burdened technician on duty:

```javascript
var SkillBasedDispatcher = Class.create();
SkillBasedDispatcher.prototype = {
    initialize: function() {},

    dispatchTask: function(taskSysId) {
        if (!taskSysId) return false;

        var taskGr = new GlideRecord('sn_wsd_maint_task');
        if (!taskGr.get(taskSysId)) return false;

        var requiredSkill = taskGr.getValue('required_skill');
        var building = taskGr.work_order.location.building;

        // Find available technicians in the same building possessing the skill
        var techGr = new GlideRecord('sys_user_has_skill');
        techGr.addQuery('skill', requiredSkill);
        techGr.addQuery('user.location.building', building);
        techGr.addQuery('user.active', true);
        techGr.query();

        var selectedTechSysId = null;
        var lowestActiveTaskCount = 999;

        while (techGr.next()) {
            var userId = techGr.getValue('user');
            
            // Check active workload
            var openTasksGa = new GlideAggregate('sn_wsd_maint_task');
            openTasksGa.addQuery('assigned_to', userId);
            openTasksGa.addQuery('state', 'IN', 'assigned,in_progress');
            openTasksGa.addAggregate('COUNT');
            openTasksGa.query();

            var currentLoad = 0;
            if (openTasksGa.next()) {
                currentLoad = parseInt(openTasksGa.getAggregate('COUNT'), 10);
            }

            if (currentLoad < lowestActiveTaskCount) {
                lowestActiveTaskCount = currentLoad;
                selectedTechSysId = userId;
            }
        }

        if (selectedTechSysId) {
            taskGr.setValue('assigned_to', selectedTechSysId);
            taskGr.setValue('state', 'assigned');
            taskGr.update();
            gs.info('WSD Dispatcher: Dispatched Task ' + taskGr.getValue('number') + ' to User ' + selectedTechSysId);
            return true;
        }

        gs.warn('WSD Dispatcher: No qualified technician found for task ' + taskGr.getValue('number'));
        return false;
    },

    type: 'SkillBasedDispatcher'
};
```

---

## 6. Real-World Scenario: Complex Multi-Trade Emergency

### The Incident
During a sub-zero winter freeze in Minneapolis, a rooftop heating pipe ruptured above Floor 5 of the **Apex Financial Tower**, flooding the ceiling plenum and dripping water onto electrical distribution panels.

### The Orchestrated Response in WSD:
1. **Parent Work Order Creation:** The Building Engineer creates Work Order `WO009941` (*Floor 5 Overhead Freeze-Rupture*).
2. **Multi-Task Decomposition:** WSD automatically generates four concurrent tasks:
   - *Task 1 (Plumbing):* Internal master plumber dispatched to shut isolation valve V-12 and solder pipe breach.
   - *Task 2 (Electrical):* Certified journeyman electrician dispatched to lock-out/tag-out distribution panel 5-B.
   - *Task 3 (External Vendor):* Dispatched emergency disaster restoration vendor (Belfor) under pre-negotiated SLA.
   - *Task 4 (Parts):* Requisitioned 2x industrial dehumidifiers and copper pipe fittings from campus central stores.
3. **Dispatcher Oversight:** The Facilities Director monitors real-time completion on the Dispatcher Console as tasks turn from orange (in progress) to green (completed).
4. **Resolution:** Within 3 hours, water was contained, circuits were tested safe, and dry-out blowers were operational—preventing over $250,000 in tenant business disruption.

---

## Summary Checklist

| Component | Function |
| :--- | :--- |
| **Work Order Header** | Captures overall incident context, SLAs, requester feedback, and financial rollups. |
| **Maintenance Tasks** | Coordinates trade-specific actions assigned to internal techs or external vendors. |
| **Smart Dispatching** | Matches technician assignment based on proximity, active shift, and certified skills. |
| **Parts Tracking** | Seamlessly decrements inventory and rolls material expenses into total job cost. |
