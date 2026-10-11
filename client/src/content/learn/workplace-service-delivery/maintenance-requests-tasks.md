# Maintenance Requests & Operational Tasks

Every day, hundreds of small operational anomalies happen in a corporate workplace: a light fixture flickers in a stairwell, a motorized sit-stand desk jams at full height, a coffee station water line drips, or a conference room presentation display loses audio.

In ServiceNow Workplace Service Delivery (WSD), **Maintenance Requests & Tasks** provide the structured workflow engine that captures these issues instantly, decomposes them into actionable technical tasks, and ensures they are resolved against rigorous Service Level Agreements (SLAs).

---

## 1. Multi-Channel Request Intake

ServiceNow makes it effortless for any employee or sensor to report a maintenance issue without filing cumbersome forms:

```mermaid
graph TD
    A[Employee Center / Workplace Portal] --> WO[Workplace Work Order sn_wsd_maint_work_order]
    B[Now Mobile App: Scan QR / Photo Snap] --> WO
    C[Virtual Agent / Otto AI Conversation] --> WO
    D[Floor Kiosk / Service Desk] --> WO
    E[BMS / IoT Telemetry Trigger] --> WO
```

### Modern Intake Capabilities:
1. **QR Code Quick Report:** Employees scan a sticker affixed to a desk, printer, or conference table. The system auto-populates the exact building, floor, room number, and asset ID.
2. **Visual Photo Attachment:** Employees snap a smartphone photo of the damage. Otto AI analyzes the image (e.g., detecting a stained ceiling tile or broken chair wheel) to categorize the request.
3. **Interactive Map Pin-Drop:** If an employee spots a spill in an open hallway without a desk number, they tap the exact coordinate on the **Workplace Indoor Map**.

---

## 2. Work Orders vs. Maintenance Tasks

To manage complex facility operations, ServiceNow separates the **Work Order** from the **Maintenance Task**:

```mermaid
graph TD
    WO[Work Order #WO001042: Kitchenette Water Pipe Rupture]
    WO --> T1[Task 1: Facilities Plumbing - Isolate & Repair Valve]
    WO --> T2[Task 2: Electrician - Inspect Under-Sink Outlet Safety]
    WO --> T3[Task 3: Janitorial - Extract Standing Water & Sanitize Floor]
```

| Entity | Table Name | Purpose | Primary Stakeholder |
| :--- | :--- | :--- | :--- |
| **Work Order** | `sn_wsd_maint_work_order` | Represents the overall business problem, requester communication, location, and global SLA. | Requester & Facility Manager |
| **Maintenance Task** | `sn_wsd_maint_task` | Discrete, actionable sub-jobs assigned to specific trade skills (plumber, electrician, painter). | Field Technician / Trade Specialist |

---

## 3. Task Lifecycle States

Each maintenance task progresses through a structured lifecycle:

```mermaid
stateDiagram-v2
    [*] --> Draft: Task Generated
    Draft --> Pending_Dispatch: Triaged & Priority Set
    Pending_Dispatch --> Assigned: Routed to Tech / Vendor
    Assigned --> In_Progress: Tech Starts On-Site Work
    In_Progress --> On_Hold: Awaiting Parts / Vendor
    On_Hold --> In_Progress: Parts Received
    In_Progress --> Closed_Complete: Checklist Verified & Photo Attached
    Closed_Complete --> [*]
```

### State Breakdown:
- **Pending Dispatch:** Waiting for skills matching and technician route assignment.
- **Assigned:** The technician receives a push alert on the **ServiceNow Agent** mobile app.
- **In Progress:** Technician clicks "Start Travel" or "Start Work," initiating time-tracking.
- **On Hold:** Used when special replacement parts or third-party manufacturer warranty technicians are required.
- **Closed Complete:** All work instructions, safety checklists, and mandatory completion photos are submitted.

---

## 4. Urgency Tiers & SLA Benchmarks

Facilities teams establish clear Service Level Agreements to prioritize life safety and business continuity:

| Priority Level | Example Scenario | Response SLA | Target Resolution SLA |
| :--- | :--- | :--- | :--- |
| **P1 - Critical** | Gas odor, active pipe rupture threatening server room, main power failure. | **15 minutes** | **2 hours** |
| **P2 - High** | Executive boardroom display offline, heating failure during freezing weather. | **30 minutes** | **4 hours** |
| **P3 - Moderate** | Single hot desk monitor arm loose, pantry dishwasher error code. | **2 hours** | **24 hours** |
| **P4 - Low** | Scuffed paint in corridor, request for extra whiteboard markers. | **8 hours** | **3 business days** |

---

## 5. Technical Script: Programmatically Generating Child Tasks

When high-severity facilities incidents occur, business rules or Flow Designer actions can automatically decompose the parent work order into specialized child tasks:

```javascript
(function createSafetyChildTasks(workOrderGr) {
    if (!workOrderGr || !workOrderGr.isValidRecord()) return;

    // Check if parent work order involves water intrusion
    var shortDesc = workOrderGr.getValue('short_description') || '';
    if (shortDesc.toLowerCase().indexOf('flood') === -1 && shortDesc.toLowerCase().indexOf('pipe leak') === -1) {
        return;
    }

    // Task 1: Electrical Safety Isolation
    var elecTask = new GlideRecord('sn_wsd_maint_task');
    elecTask.initialize();
    elecTask.setValue('work_order', workOrderGr.getUniqueValue());
    elecTask.setValue('short_description', 'Isolate electrical circuits in affected flood zone');
    elecTask.setValue('assignment_group', '6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'); // Electrical Facilities Group
    elecTask.setValue('priority', '1');
    elecTask.setValue('state', 'pending_dispatch');
    elecTask.insert();

    // Task 2: Janitorial Remediation
    var cleanTask = new GlideRecord('sn_wsd_maint_task');
    cleanTask.initialize();
    cleanTask.setValue('work_order', workOrderGr.getUniqueValue());
    cleanTask.setValue('short_description', 'Deploy wet-vacuums and commercial dehumidifiers');
    cleanTask.setValue('assignment_group', '1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e'); // Janitorial Services Group
    cleanTask.setValue('priority', '2');
    cleanTask.setValue('state', 'pending_dispatch');
    cleanTask.insert();

    gs.info('WSD Maintenance: Spawned 2 safety child tasks for Work Order ' + workOrderGr.getValue('number'));
})(current);
```

---

## 6. Real-World Scenario: The 4th Floor Breakroom Remediation

### The Incident
At 10:15 AM on a Wednesday, an employee walks into the 4th-floor breakroom and discovers water gushing from an espresso machine supply line onto the hardwood flooring.

### The Resolution Workflow:
1. **Intake:** The employee opens **Now Mobile**, snaps a photo of the leaking valve, selects *Breakroom 4-Pantry*, and hits Submit.
2. **Auto-Categorization:** Otto AI recognizes the keyword "gushing water" and sets the priority to **P1 - Critical**.
3. **Task Orchestration:** The system creates Work Order `WO008821` and spawns two tasks:
   - *Task 1:* Facilities Tech on duty receives an audible push notification to shut off the isolation valve.
   - *Task 2:* On-site Janitorial contractor is dispatched with extraction equipment.
4. **Mobile Execution:** The technician arrives at 10:22 AM (7-minute response), shuts off the water valve, and updates the task to *Closed Complete*. Janitorial finishes moisture extraction by 10:50 AM.
5. **Closure & Audit:** The employee receives a notification with a photo showing the clean, dry pantry, and the maintenance SLA reflects a 100% compliance score.

---

## Summary Checklist

| Concept | Key Principle |
| :--- | :--- |
| **Intake Flexibility** | Employees submit via portal, mobile photo, QR code scan, or Virtual Agent. |
| **Work Order vs Task** | Work orders hold business intent; Child tasks coordinate trade-specific physical labor. |
| **Technician Enablement** | Mobile Agent app provides offline checklists, digital signatures, and photo uploads. |
| **SLA Tracking** | Strict response and resolution timers ensure life-safety hazards are handled within minutes. |
