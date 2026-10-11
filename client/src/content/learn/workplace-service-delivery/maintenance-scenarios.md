# Real-World Maintenance Scenarios & Case Studies

Theory and table schemas are essential, but the true test of ServiceNow Workplace Service Delivery (WSD) Maintenance is how effectively it performs under pressure in living, breathing corporate environments.

In this concluding chapter of Module 8, we examine three comprehensive, end-to-end case studies that illustrate how world-class organizations integrate reactive triage, preventive rigor, IoT sensors, and mobile execution into daily facilities excellence.

---

## Scenario 1: The High-Stakes Executive Boardroom AV Failure

```mermaid
sequenceDiagram
    autonumber
    actor VIP as Executive Assistant
    participant App as Now Mobile
    participant Engine as Otto AI Priority Engine
    participant Dispatch as Central Dispatch Board
    actor Tech as Senior AV Specialist

    VIP->>App: Scans Boardroom 101 Table QR (Reports audio feedback)
    App->>Engine: Priority Evaluation (Asset: Crestron Matrix, Room: VIP Boardroom)
    Engine->>Engine: Auto-Escalate to P1 (Upcoming CEO meeting in 40 min)
    Engine->>Dispatch: High-Priority Audible Alert Dispatched
    Dispatch->>Tech: Push Alert to Tech Mobile App (within 100m)
    Tech->>Tech: Acknowledges in 90 seconds & Arrives on site
    Tech->>Tech: Replaces faulty XLR pre-amp module & runs sound test
    Tech->>App: Closes Task with digital sound test log
    App-->>VIP: Push Notification: "Audio restored & certified"
```

### The Background
At the global headquarters of **Astra Financial**, the Board of Directors convenes quarterly. At 8:20 AM, 40 minutes before the opening gavel, the Executive Assistant notices high-frequency feedback screeches from the ceiling microphones and a flickering 4K presentation display.

### The Operational Challenge
A public failure during this meeting would cause severe embarrassment, executive frustration, and delay critical corporate voting.

### The ServiceNow Solution:
1. **Intelligent Ingestion:** The assistant scans the table-top QR code with **Now Mobile**. Because the room is tagged with the attribute `VIP_CRITICAL`, Otto AI automatically overrides the default priority, elevating the ticket directly to **P1 - Critical**.
2. **Instant Geo-Dispatch:** The platform evaluates on-site technician location and skill tags, routing the work order directly to the Senior AV Specialist on Floor 2.
3. **Targeted Mobile Triage:** The specialist arrives in 4 minutes equipped with the exact pre-amp module suggested by the asset’s past service history in `sn_wsd_core_workplace_asset`.
4. **Resolution:** The faulty sound card is replaced, audio channels are calibrated, and the work order is closed at 8:42 AM—18 minutes before the board arrives.

---

## Scenario 2: Annual Fire & Life Safety Regulatory Audit

```mermaid
flowchart TD
    A[City Fire Marshal Audit Notice: 6 Campus Buildings] --> B[WSD PM Schedule: Generate 480 Compliance Work Orders]
    B --> C[Technicians Execute Standardized Digital Checklists on Mobile]
    C --> D{Pass Inspection?}
    D -- Yes --> E[Capture Geo-Stamped Photo & Timestamp]
    D -- No --> F[Auto-Spawn Immediate P2 Remediation Work Order]
    E & F --> G[Generate Audit-Ready PDF Compliance Dossier for Fire Marshal]
```

### The Background
**Horizon Biopharma** operates a 6-building research campus in New Jersey. Municipal fire regulations require annual certification of 480 emergency exit signs, 120 fire doors, 32 AED units, and 16 dry-pipe sprinkler riser valves.

### The Operational Challenge
Missing a single inspection record risks heavy civil fines, insurance cancellation, and building closure. Paper inspection binders had previously resulted in missing signatures and untracked failures.

### The ServiceNow Solution:
1. **Automated PM Plan Execution:** 14 days prior to the statutory deadline, WSD's **Preventive Maintenance Scheduler** generated 480 pre-structured work orders linked to specific asset records.
2. **Mandatory Digital Checklists:** Technicians conducted rounds using the ServiceNow Agent mobile app. Each task enforced mandatory steps:
   - Battery backup load test (minimum 90 seconds illumination).
   - Strobe flash rate measurement.
   - Barcode scan verification of physical asset tag.
   - Time-stamped photo capture.
3. **Automated Remediation:** When 3 backup batteries failed testing, the system automatically generated child remediation tasks, pulled replacement batteries from inventory, and scheduled re-tests within 24 hours.
4. **Instant Audit Defense:** When the City Fire Marshal arrived, the Compliance Director exported a complete, immutable digital audit trail with 100% compliance verified in minutes.

---

## Scenario 3: Smart Restroom Cleaning via IoT Footfall Telemetry

```mermaid
graph LR
    Sensors[Overhead Optical Footfall Sensors] -->|REST Webhook| WSD[ServiceNow WSD Engine]
    WSD -->|Evaluate Threshold| Logic{Footfall > 150 Visits?}
    Logic -- Yes --> Dispatch[Dispatch On-Demand Janitorial Task]
    Dispatch --> Cleaner[Cleaner Receives Alert & Restocks Supplies]
    Cleaner -->|Scan NFC Tag| WSD[Reset Counter to 0 & Log Cleaning Event]
```

### The Background
A 20-story corporate technology tower with 3,500 daily occupants struggled with restroom maintenance. Fixed-interval cleaning (e.g., cleaning every 2 hours) resulted in dirty facilities during 11:30 AM lunch peaks, yet cleaners were wasting labor servicing empty restrooms at 7:00 PM.

### The Operational Challenge
Traditional static cleaning schedules do not adapt to fluctuating hybrid office attendance.

### The ServiceNow Solution:
1. **IoT Sensor Ingestion:** Overhead beam-break sensors mounted at restroom entrances stream occupancy counts to ServiceNow via **Integration Hub**.
2. **Dynamic Threshold Trigger:** When total entries for any restroom reach **150 visits**, Flow Designer automatically triggers an on-demand **Sanitization & Restock Task**.
3. **Mobile Routing:** The closest on-duty janitorial crew member receives an alert with instructions on which dispensers require replenishment.
4. **NFC Tap Verification:** Upon completing the cleaning cycle, the custodian taps an NFC wall tag inside the entrance, automatically logging the cleaning timestamp and resetting the visit counter to zero.
5. **Results:**
   - Restroom hygiene complaints plummeted by **78%**.
   - Custodial supply waste was reduced by **22%** through targeted replenishment.
   - Janitorial labor efficiency improved by **35%**, redirecting hours toward deep cleaning projects.

---

## Best Practices Checklist for Workplace Maintenance

To ensure world-class facilities operations, adopt these golden rules:

| Domain | Best Practice Rule |
| :--- | :--- |
| **Data Integrity** | Never create unlinked work orders; always tie work orders to a specific building, floor, and space. |
| **Asset Tagging** | Affix durable, tamper-proof QR/barcode labels to all capital equipment and reservable furniture. |
| **Mobile First** | Ensure all facilities technicians are equipped with mobile devices and trained on offline checklist completion. |
| **SLA Realism** | Differentiate clearly between life-safety hazards (P1) and aesthetic repairs (P4) to prevent technician fatigue. |
| **Predictive Care** | Integrate BMS alarms and run-hour counters to perform preventive care before catastrophic failures strike. |

---

## Module 8 Summary Checklist

Congratulations on mastering **Module 8: Workplace Maintenance & Operations**! You have covered:

| Chapter | Core Competency |
| :--- | :--- |
| **What is Workplace Maintenance?** | The operational hub connecting people, physical spaces, and facility assets. |
| **Requests & Tasks** | Multi-channel intake, work order decomposition, and mobile task execution. |
| **Preventive Maintenance** | Implementing the 1-10-100 rule through calendar, meter, and IoT condition triggers. |
| **Maintenance Schedules** | Balancing recurrence patterns against business blackout windows and WRM lockouts. |
| **Workplace Assets** | Non-IT infrastructure tracking, smart QR tagging, and warranty preservation. |
| **Work Orders & Dispatching** | Proximity routing, skills matching, vendor management, and parts costing. |
| **Maintenance Automation** | Flow Designer orchestration, BMS machine-to-machine integration, and Otto AI deduplication. |
| **Real-World Scenarios** | Proven blueprints for executive emergencies, safety compliance audits, and IoT smart cleaning. |
