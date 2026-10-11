# What is Workplace Maintenance in ServiceNow WSD?

Imagine walking into your corporate headquarters on a sweltering summer morning. The air conditioning on Floor 4 has completely failed, a coffee machine in the executive pantry is flooding the hardwood floor, and the main presentation display in Boardroom A refuses to power on 30 minutes before an investor briefing.

In poorly managed companies, resolving these issues involves desperate emails, frantic phone calls, and hallway conversations where problems disappear into black holes.

In ServiceNow Workplace Service Delivery (WSD), **Workplace Maintenance** (`sn_wsd_maint`) acts as the operational nervous system for physical facilities—bringing enterprise-grade workflow automation, transparency, and predictive care to everyday building operations.

---

## 1. The Core Purpose of Workplace Maintenance

Workplace Maintenance bridges the gap between **people**, **physical spaces**, and **facility assets**. Its mission is threefold:

```mermaid
flowchart LR
    A[Employee Experience & Productivity] --- B[Workplace Maintenance in WSD]
    B --- C[Asset Longevity & Cost Control]
    B --- D[Safety, Health & Regulatory Compliance]
```

1. **Protect Employee Experience:** Ensure that environments are safe, clean, ergonomic, and fully functional so employees can focus on their work.
2. **Maximize Asset Lifespan:** Shift from costly "run-to-failure" breakdowns to structured preventive and condition-based upkeep.
3. **Ensure Regulatory & Safety Compliance:** Maintain audit-ready inspection trails for fire extinguishers, elevators, emergency lighting, and HVAC air quality.

---

## 2. Four Operational Pillars of Workplace Maintenance

ServiceNow WSD Workplace Maintenance organizes facilities work into four core capabilities:

```mermaid
graph TD
    A[Workplace Maintenance Core] --> B[1. Reactive Maintenance Requests]
    A --> C[2. Preventive & Scheduled Maintenance]
    A --> D[3. Work Order & Task Dispatching]
    A --> E[4. Workplace Asset Management]
```

### 1. Reactive Maintenance (Fix-on-Fail)
When an employee notices a problem (e.g., a wobbly desk, flickering light, or spilled water), they submit a quick request via **Now Mobile**, scanning an asset QR code or chatting with Virtual Agent.

### 2. Preventive Maintenance (PM)
Automated recurrence schedules generate work orders for periodic inspections, filter replacements, generator testing, and deep sanitization before equipment fails.

### 3. Work Order & Dispatch Management
Work orders are assigned based on technician skills, geographic proximity, and vendor contracts. Facilities technicians execute tasks on mobile devices with checklist validation and photo evidence.

### 4. Workplace Asset Management
Maintains a detailed register of non-IT capital assets—chillers, boilers, standing desks, AV conferencing kits, cafeteria equipment, and fire suppression systems—tracking their maintenance history, warranty, and depreciation.

---

## 3. The 2026 Shift: Integrated Facilities Management (IFM) & Otto AI

Historically, corporate facilities used legacy Computerized Maintenance Management Systems (CMMS) that were completely isolated from corporate IT and HR systems.

ServiceNow's 2026 releases (Xanadu and the **Integrated Facilities Management** suite) unify physical building operations with digital workflows:

| Legacy Facilities Tool (CMMS) | ServiceNow Modern IFM (2026) |
| :--- | :--- |
| Disconnected silo; employees must remember a separate portal URL. | Unified Employee Center; one portal for IT, HR, and Facilities. |
| Reactive paper work orders and clipboard checklists. | Digital Now Mobile workflows with offline capability and photo capture. |
| Maintenance scheduled strictly by calendar dates (e.g., every 3 months). | **Condition-based predictive maintenance** triggered by IoT sensor telemetry and Otto AI anomaly detection. |
| Zero visibility for the employee after submitting a request. | Real-time status tracker, SMS notifications, and push updates. |

---

## 4. Key Table Architecture

Under the hood, Workplace Maintenance extends ServiceNow's robust task and asset architecture:

| Table Label | Table Name | Purpose |
| :--- | :--- | :--- |
| **Workplace Work Order** | `sn_wsd_maint_work_order` | Parent record capturing the maintenance request, priority, affected location, and overarching SLA. |
| **Workplace Maintenance Task** | `sn_wsd_maint_task` | Actionable child task assigned to an internal technician or external vendor (e.g., "Inspect fan belt"). |
| **Workplace Asset** | `sn_wsd_core_workplace_asset` | Physical facility asset record tracking serial numbers, locations, and service history. |
| **Maintenance Schedule** | `sn_wsd_maint_schedule` | Defines recurrence rules and blackout windows for recurring work orders. |
| **Maintenance Plan** | `sn_wsd_maint_plan` | Templates containing predefined checklists, estimated hours, and required parts. |

---

## 5. Technical Architecture: Flow from Request to Resolution

```mermaid
sequenceDiagram
    autonumber
    actor User as Employee (Mobile)
    participant Portal as Employee Center / WSD Portal
    participant WO as sn_wsd_maint_work_order
    participant Dispatch as Assignment & Dispatch Engine
    actor Tech as Facilities Technician (Mobile Agent)

    User->>Portal: Reports "Coffee Machine Leaking on Floor 3"
    Portal->>WO: Create Work Order (Priority 2 - Moderate)
    WO->>Dispatch: Evaluate Building, Category & On-Duty Techs
    Dispatch->>Tech: Push Notification to On-Site Facilities Tech
    Tech->>Tech: Accept Task & Walk to Space 3-Pantry
    Tech->>WO: Update State: "Work in Progress"
    Tech->>Tech: Replace Water Valve & Take "After" Photo
    Tech->>WO: Complete Task & Close Work Order
    WO-->>User: Notification: "Your issue has been resolved!"
```

---

## 6. Real-World Scenario: The Boardroom AV Crisis

### The Scenario
At **Apex Global**, the CEO and Chief Strategy Officer are hosting an international acquisition summit in Boardroom 101 at 9:00 AM. At 8:15 AM, the executive assistant discovers that the primary 98-inch telepresence display has a black screen and will not boot.

### Resolution with ServiceNow Workplace Maintenance:
1. **Immediate Ingestion via QR Code:** The assistant scans the QR code affixed to the display using **Now Mobile**. The app automatically identifies the exact asset (`AV-DISP-101`), room, and building.
2. **Otto AI Priority Escalation:** Recognizing the location as an `Executive Boardroom` and the upcoming reservation in 45 minutes, Otto AI automatically escalates the priority to **P1 - Critical**.
3. **Automated Dispatch:** A high-priority alarm sounds on the mobile device of the lead AV technician currently on Floor 2.
4. **Mobile Execution & Recovery:** The technician arrives within 6 minutes, diagnoses a tripped surge protector, cycles the power bank, tests the video feed, and closes the task at 8:32 AM.
5. **Impact:** The executive meeting begins on time without disruption, and an automated log entry is recorded in the asset's service history for future root-cause analysis.

---

## Summary Checklist

| Concept | Explanation |
| :--- | :--- |
| **Purpose** | Streamline physical facility operations, preventive upkeep, and asset longevity. |
| **Key Tables** | `sn_wsd_maint_work_order`, `sn_wsd_maint_task`, `sn_wsd_core_workplace_asset`. |
| **Modern Trend** | Transition to Integrated Facilities Management (IFM) with mobile checklists and IoT condition alerts. |
| **User Experience** | Single pane of glass for employees to report leaks, temperature complaints, and broken amenities. |
