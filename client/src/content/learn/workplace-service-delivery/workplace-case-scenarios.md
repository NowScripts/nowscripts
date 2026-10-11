# Real-World Workplace Case Scenarios & Implementations

Theory and table schemas are essential, but true mastery of ServiceNow Workplace Service Delivery comes from seeing how these components orchestrate in live business environments.

In this lesson, we walk through four end-to-end, real-world workplace scenarios. We will trace the exact technical journey of each scenario: the trigger, tables touched, workflows executed, SLA milestones, fulfiller actions, and resolution verifications.

---

## Scenario 1: High-Priority Emergency Spill in the Main Cafeteria

### The Business Context
At 12:15 PM on a busy Wednesday, an employee accidentally drops a large glass jar of olive oil in the primary walkway of the Building C 1st-floor cafeteria. Glass shards and a slick puddle spread across a 10-foot radius. Foot traffic is heavy.

```
[ Incident Occurs: 12:15 PM ]
              │
              ▼
[ Employee Scans Cafeteria QR Code on Pillar ]
              │
              ▼
[ Case WPC0013010 Created: P1 Critical Hazard ]
              │
              ▼
[ AWA Dispatches Instant Push Alert to Janitorial Crew ]
              │
              ▼
[ Tech Accepts at 12:17 PM (Response SLA Met in 2 mins) ]
              │
              ▼
[ Hazard Cones Placed -> Area Cleaned -> Photo Attached ]
              │
              ▼
[ Resolved at 12:35 PM (Total Resolution: 20 mins) ]
```

### Detailed Technical Trace

| Stage | What Happens in the Platform |
| :--- | :--- |
| **1. Ingestion** | The employee uses their smartphone to scan a QR code mounted on the pillar. The URL opens the mobile web form with `building=Bld_C`, `floor=Floor_1`, and `space=Cafeteria_Main` pre-populated. The employee selects *"Hazardous Spill / Glass"* and taps **Submit**. |
| **2. Case Creation** | A new record is inserted into `sn_wsd_case_workplace_case`. Category: `facilities_maintenance`, Subcategory: `spill_hazard`. Urgency: `1 - High`, Impact: `1 - High`. Calculated Priority: `1 - Critical`. |
| **3. SLA Initiation** | Two SLA records are attached: *P1 Emergency Response (15 min)* and *P1 Emergency Resolution (1 hour)*. |
| **4. Advanced Work Assignment** | AWA evaluates the *Workplace Emergency Service Channel*. It identifies Marcus Rivera (Janitorial Shift Lead) who is currently marked **Available** on his ServiceNow mobile app and located in Building C. Marcus's phone vibrates with an emergency card. |
| **5. Acceptance & En Route** | Marcus taps **Accept** at 12:17 PM. The case state transitions to **Work in Progress (2)**, successfully stopping the Response SLA at 2 minutes (well within the 15-minute target). |
| **6. Remediation** | Marcus deploys safety cones, cordons off the aisle, vacuums the glass, and cleans the oil with an degreasing agent. Using the mobile camera, he snaps a photo of the clean, dry tile floor and attaches it to the case. |
| **7. Resolution** | Marcus sets State to **Resolved (6)**, selecting Resolution Code: *Cleaned & Sanitized*. The Resolution SLA clock stops at 20 minutes elapsed. |
| **8. Follow-up** | The reporting employee receives a mobile push notification: *"The cafeteria spill has been cleared and verified safe. Thank you for helping keep our campus safe!"* |

---

## Scenario 2: Ergonomic Workspace Request with Multi-Team Tasks

### The Business Context
Elena, a senior software architect who recently suffered a lumbar strain, submits a request for an electric motorized sit-to-stand desk and an active ergonomic task chair for her assigned workstation in Building A, Floor 4. The combined cost of the furniture is $850.

```mermaid
flowchart TD
    A[Elena Submits Ergonomic Request\nCost: $850] --> B[Flow Designer Triggered]
    B --> C{Cost > $500?}
    C -->|Yes| D[Manager Approval Task Generated\nElena's VP Notified]
    D -->|VP Approves| E[Task 1: Procurement Orders Furniture\nVendor: Steelcase]
    E -->|Furniture Arrives| F[Task 2: Facilities Assembles Desk\nFloor 4 West Wing]
    F -->|Desk Assembled| G[Task 3: IT Deploys Cable Management & Docks]
    G -->|IT Complete| H[Elena Tests & Accepts\nCase Closed]
```

### Detailed Technical Trace

1. **Catalog Submission**: Elena accesses the Employee Center catalog item *"Request Ergonomic Furniture"*. She attaches an ergonomic evaluation summary from an occupational therapist and selects her workstation (Desk 4-W-108).
2. **Case Creation**: Record created in `sn_wsd_case_workplace_case`. State: `Submitted (1)`. Priority: `P3 - Moderate`.
3. **Approval Gate Execution**: Flow Designer detects that the requested item value ($850) exceeds the department auto-approval threshold ($500). Flow calls the **Ask For Approval** action, sending an actionable approval card to Elena’s manager via Microsoft Teams.
4. **Manager Sign-off**: Her manager clicks **Approve** directly inside Teams. The approval record transitions to `Approved`, moving the case state to `Work in Progress (2)`.
5. **Sequential Task Execution**:
   * **Task 1 (`sn_wsd_case_workplace_task`)**: Assigned to *Procurement Operations*. They place the PO with the vendor. Once delivered to the loading dock, Procurement marks Task 1 `Closed Complete`.
   * **Task 2**: Flow Designer triggers Task 2 assigned to *On-Site Facilities Handymen*. They move the chair and desk to Desk 4-W-108 and assemble the motorized frame. Once assembled, they mark Task 2 `Closed Complete`.
   * **Task 3**: Flow Designer triggers Task 3 assigned to *IT Field Support*. Technicians route monitor cables, power bricks, and dual-monitor mounts through the desk's integrated raceway. They mark Task 3 `Closed Complete`.
6. **Resolution & Sign-off**: With all child tasks closed, Flow Designer updates the parent case to `Resolved (6)`. Elena receives an email asking her to test the equipment. She tests the desk height presets, clicks **Confirm Resolution** in the portal, and leaves a 5-star CSAT review.

---

## Scenario 3: Executive Boardroom AV Failure 15 Minutes Before Earnings Call

### The Business Context
At 8:45 AM, the Chief Financial Officer (CFO) and Chief Executive Officer (CEO) walk into the 20th-floor Executive Boardroom to prepare for the 9:00 AM quarterly earnings broadcast with Wall Street analysts. The primary video conferencing wall is black, displaying an error: *"No Input Signal Detected"*.

```
[ 8:45 AM: AV Failure Discovered in Exec Boardroom ]
                        │
                        ▼
[ Executive Admin Logs Ticket via Siri / Virtual Agent Mobile ]
                        │
                        ▼
[ WSD VIP Flow Triggers: Overrides to P1 VIP Urgent ]
                        │
                        ▼
[ High-Priority Alert to Lead AV Engineer via PagerDuty / Teams ]
                        │
                        ▼
[ Lead AV Engineer Arrives at 8:48 AM (3 min response) ]
                        │
                        ▼
[ Matrix Switcher Rebooted -> Video Signal Restored at 8:53 AM ]
```

### Detailed Technical Trace

1. **VIP Intake**: The Executive Assistant speaks to Virtual Agent on their phone: *"Boardroom video wall down, earnings call in 15 minutes!"* Now Assist recognizes the space (`Exec Boardroom 2000`) and the executive caller.
2. **VIP Escalation Flow**:
   * The system detects that the space is flagged as `is_executive = true`.
   * Urgency and Impact are automatically elevated to `1 - Critical`.
   * The case bypasses standard queues and triggers a webhook to the on-call AV engineer's phone via an urgent broadcast.
3. **On-Site Triage**: The lead AV engineer arrives at the boardroom within 3 minutes (8:48 AM). They identify that an HDMI-over-IP matrix switcher in the credenza rack froze after a weekend firmware push.
4. **Resolution**: The technician performs a hard power cycle and re-links the digital audio processor. Signal is restored at 8:53 AM—seven minutes before the broadcast begins.
5. **Post-Incident Action**: After the call, the technician marks the case `Resolved`, logs detailed root cause notes, and creates an automated preventative maintenance task to replace the faulty switcher power supply over the weekend.

---

## Scenario 4: Automated Building HVAC Failure Detected by IoT

### The Business Context
At 2:30 AM on a Sunday, an air handling unit (AHU-04) responsible for cooling the Building B Data Center and Network Core switches trips a breaker. The ambient room temperature begins climbing rapidly from 19°C (66°F) toward the critical hardware threshold of 32°C (90°F).

```mermaid
sequenceDiagram
    autonumber
    participant Sensor as Building IoT Temperature Sensor
    participant BMS as Building Management System
    participant API as ServiceNow Scripted REST API
    participant Flow as Flow Designer (WSD Engine)
    participant Tech as On-Call Facilities Engineer (Home)

    Sensor->>BMS: Ambient Temp: 28.5°C (High Threshold Exceeded)
    BMS->>API: POST /api/sn_wsd_case/iot_alert
    API->>Flow: Inserts Workplace Case WPC0014100
    Flow->>Flow: Flags as Environmental Emergency
    Flow->>Tech: Initiates Automated Emergency Voice Call / SMS
    Tech->>Flow: Acknowledges call via DTMF keypad ("Press 1 to accept")
    Tech->>Tech: Arrives at site, resets breaker, restarts auxiliary chiller
    Tech->>API: Temp drops to 20°C -> BMS sends "Normal" status -> Case Auto-Resolves
```

### Detailed Technical Trace

1. **IoT Detection**: The smart sensor transmits a continuous telemetry feed to the campus Building Management System (BMS). When temperature crosses 28.5°C, the BMS fires an automated webhook to ServiceNow.
2. **Scripted REST API**: The API validates the JSON payload, queries `sn_wsd_core_space` to identify the server room, and creates a Workplace Case with Short Description: *"CRITICAL: Data Center Overheating - AHU-04 Offline"*.
3. **Emergency Escalation**: Flow Designer triggers an urgent on-call notification:
   * It consults the on-call roster in ServiceNow On-Call Scheduling (`cmn_rota`).
   * The on-call HVAC engineer receives an automated telephone call and SMS alert with interactive acknowledgment.
4. **Remediation & Closure**: The technician arrives on site, restarts the auxiliary cooling unit, and inspects the primary blower motor. As the room temperature drops below 21°C, the BMS transmits a resolution ping to the REST API, which automatically resolves the case with full telemetry logs attached.

---

## Key Takeaways from Real-World Scenarios

1. **Context is King**: The fastest resolutions happen when the system already knows who you are, where you are sitting, and what physical assets are nearby.
2. **Segregate Normal from Emergency**: High-severity incidents (spills, VIP failures, data center overheating) must have automated bypass mechanisms to skip multi-layer approval queues.
3. **Audit Trails Protect Teams**: By logging every state change, timestamp, and technician photo, facilities organizations have definitive proof that they adhered to safety regulations and vendor contractual agreements.

---

## Module 3 Wrap-Up & Transition to Module 4

Congratulations! You have completed **Module 3: Workplace Case Management**. You now possess end-to-end expertise in managing physical workplace cases, structuring taxonomies, automating dispatching, handling tasks and approvals, governing SLAs, and executing real-world facilities workflows.

In **Module 4**, we turn our attention to one of the most high-profile and visible applications in the entire WSD portfolio: **Workplace Reservation Management**. Let's jump in!
