# Facilities Work Orders and Workplace Case Lifecycle

Workplace operations require managing a broad spectrum of requests—from a simple request to replace a burnt-out lightbulb to an intricate office wing reconfiguration requiring electrical rewiring, drywall modification, carpet deep-cleaning, and network recabling.

In ServiceNow **Workplace Service Delivery (WSD)**, work orders are structured through a powerful two-tier hierarchy: **Workplace Requests** (`sn_wsd_case_workplace_request`) and **Workplace Tasks** (`sn_wsd_case_workplace_task`). This architecture ensures seamless coordination between employee-facing communication and backstage engineering execution.

---

## 1. The Two-Tier Architecture: Requests vs. Tasks

To maintain operational clarity, ServiceNow cleanly separates what the customer asks for from the technical tasks required to fulfill it:

```mermaid
graph TD
    PR["Parent Workplace Request (sn_wsd_case_workplace_request)<br/>• Customer Visibility (Employee Center / Now Mobile)<br/>• Overall Target SLA<br/>• Customer Satisfaction (CSAT) Survey"]
    
    PR --> T1["Child Task 1: Electrical & Data (sn_wsd_case_workplace_task)<br/>Assigned: IT Infrastructure Crew"]
    PR --> T2["Child Task 2: Modular Furniture Move (sn_wsd_case_workplace_task)<br/>Assigned: Facilities Moving Vendor"]
    PR --> T3["Child Task 3: HVAC Airflow Rebalance (sn_wsd_case_workplace_task)<br/>Assigned: HVAC Mechanical Engineer"]
    PR --> T4["Child Task 4: Post-Move Deep Sanitization (sn_wsd_case_workplace_task)<br/>Assigned: Custodial Team"]
```

### Why This Separation Matters:
1. **Simplified Employee Experience:** The employee doesn't need to track four separate sub-tickets. They see a single friendly progress bar on their Employee Center portal.
2. **Specialized Field Assignments:** Each child task is routed to technicians possessing the exact skills, security clearances, and tools needed.
3. **Sequential & Parallel Dependencies:** Child tasks can execute sequentially (e.g., paint the wall *before* hanging the television mount) or concurrently (e.g., clean carpets while testing ethernet ports).

---

## 2. The Complete Work Order Lifecycle

Every facilities work order progresses through defined operational states:

```mermaid
stateDiagram-v2
    [*] --> Submitted: Employee submits via EC Pro / Chatbot
    Submitted --> Triage: Otto AI analyzes context & location
    Triage --> AwaitingApproval: Financial approval required? (if cost > limit)
    AwaitingApproval --> ReadyForDispatch: Approved
    Triage --> ReadyForDispatch: No approval needed
    ReadyForDispatch --> InProgress: Technician accepts on mobile
    InProgress --> OnHold: Waiting for parts / Access restriction
    OnHold --> InProgress: Parts arrived
    InProgress --> QualityReview: Work completed by technician
    QualityReview --> ClosedComplete: Inspected & Verified
    ClosedComplete --> [*]: Employee signs off & rates experience
```

### Key Phases:
1. **Intelligent Ingestion:** Cases enter via Employee Center, Now Mobile, Virtual Agent, or IoT triggers.
2. **Autonomous Triage (Xanadu & Otto AI):** Generative AI analyzes text and photos, determines urgency, matches space coordinates, and identifies necessary task templates.
3. **Dispatch & Routing:** Workplace Central dispatchers or automated assignment rules assign child tasks based on technician availability, geographic vicinity, and skill taxonomy.
4. **Mobile Execution:** Technicians view indoor navigation maps, complete mandatory digital safety checklists, log replacement parts, and take completion photos.
5. **Quality Review & Closeout:** Automated customer satisfaction (CSAT) prompts are sent to the requester upon resolution.

---

## 3. Code Example: Generating Dependent Child Work Orders

The following Script Include method demonstrates how an enterprise generates coordinated child tasks with dependencies when an office space modification request is approved:

```javascript
var WorkplaceWorkOrderOrchestrator = Class.create();
WorkplaceWorkOrderOrchestrator.prototype = {
    initialize: function() {},

    /**
     * Spawns sequential child tasks for an approved office reconfiguration
     * @param {GlideRecord} requestGr - The parent sn_wsd_case_workplace_request record
     * @returns {boolean} Success status
     */
    generateReconfigurationTasks: function(requestGr) {
        if (!requestGr || !requestGr.isValidRecord()) {
            gs.error('[WSD Orchestrator] Invalid parent Workplace Request provided.');
            return false;
        }

        var parentSysId = requestGr.getUniqueValue();
        var targetSpace = requestGr.getValue('space');

        // Task 1: Electrical & Network Disconnect
        var task1 = new GlideRecord('sn_wsd_case_workplace_task');
        task1.initialize();
        task1.setValue('workplace_request', parentSysId);
        task1.setValue('short_description', 'De-energize floor boxes and disconnect network switches');
        task1.setValue('assignment_group', this._getGroupId('Facilities Electrical Crew'));
        task1.setValue('sequence', 1);
        task1.setValue('state', '1'); // Ready / Open
        var task1Id = task1.insert();

        // Task 2: Furniture Reconfiguration (Dependent on Task 1)
        var task2 = new GlideRecord('sn_wsd_case_workplace_task');
        task2.initialize();
        task2.setValue('workplace_request', parentSysId);
        task2.setValue('short_description', 'Disassemble modular workstations and reassemble in layout B');
        task2.setValue('assignment_group', this._getGroupId('Workplace Furniture Vendor'));
        task2.setValue('sequence', 2);
        task2.setValue('state', '10'); // Pending Pre-requisite
        task2.setValue('parent_task', task1Id);
        var task2Id = task2.insert();

        // Task 3: Post-Assembly Deep Clean & Inspection
        var task3 = new GlideRecord('sn_wsd_case_workplace_task');
        task3.initialize();
        task3.setValue('workplace_request', parentSysId);
        task3.setValue('short_description', 'Execute custodial deep clean and ergonomic desk alignment');
        task3.setValue('assignment_group', this._getGroupId('Workplace Janitorial'));
        task3.setValue('sequence', 3);
        task3.setValue('state', '10'); // Pending Pre-requisite
        task3.setValue('parent_task', task2Id);
        task3.insert();

        requestGr.work_notes = "[Automated Task Generation]: 3 dependent child tasks generated for office reconfiguration workflow.";
        requestGr.update();
        
        return true;
    },

    _getGroupId: function(groupName) {
        var grp = new GlideRecord('sys_user_group');
        if (grp.get('name', groupName)) {
            return grp.getUniqueValue();
        }
        return '';
    },

    type: 'WorkplaceWorkOrderOrchestrator'
};
```

---

## 4. Mobile Execution with Now Mobile & Workplace Central

For field technicians and facilities engineers, efficiency depends on eliminating paperwork and desktop logins:

```
[ Push Notification ] ──► [ Tap to Accept ] ──► [ Indoor Vector Map ] ──► [ Digital Checklist ] ──► [ Photo Sign-Off ]
```

### Field Capabilities:
- **Indoor Turn-by-Turn Wayfinding:** Technicians unfamiliar with a massive campus get walking directions right to the specific room or equipment location.
- **Barcode & QR Scanning:** Scanning a barcode on an asset (e.g., an air handler or projector) displays its service history, open tickets, and technical manuals.
- **Offline Mode:** If technicians enter a basement mechanical vault without cellular or Wi-Fi connectivity, Now Mobile caches the work order details and syncs updates automatically upon reconnecting.

---

## 5. Real-World Scenario: Executive Conference Room Rapid Turnaround

**The Organization:** *Global Ventures Capital*, Manhattan headquarters.

### The Situation
At 1:00 PM, an all-hands investor meeting ends in the 40-person Penthouse Boardroom. At 2:30 PM, an external board of directors meeting is scheduled in the same room. The room requires complete turnaround: catering breakdown, trash removal, re-configuring tables from presentation style to hollow-square conference style, testing 85-inch video teleconference displays, and restocking fresh beverages.

### Execution via ServiceNow WSD:
1. **Scheduled Trigger:** The room reservation lifecycle automatically fires a "Room Reset Request" 5 minutes before the first meeting ends.
2. **Parallel Task Dispatch:**
   - *Task A (Catering):* Clear trays and wipe down serving counters (Assigned: Hospitality Team).
   - *Task B (Moving Crew):* Reconfigure table geometry (Assigned: Facilities Setup).
   - *Task C (AV Tech):* Perform mic check and zoom room dial-in test (Assigned: Workplace Tech Support).
3. **Real-Time Boardroom Status:** As each technician checks off their mobile checklist, the parent request advances. At 2:18 PM, the final task is completed.
4. **Outcome:** Penthouse Boardroom is certified ready 12 minutes ahead of the executive board arrival, with zero manual supervisor micromanagement.
