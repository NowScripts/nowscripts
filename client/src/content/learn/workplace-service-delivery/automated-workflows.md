# End-to-End Automated Workplace Workflows and Scenarios

The true power of ServiceNow **Workplace Service Delivery (WSD)** is realized when disparate systems—enterprise calendars, IoT presence sensors, physical access control turnstiles, Building Management Systems (BMS), mobile apps, and generative AI—are orchestrated into frictionless, end-to-end automated journeys.

In an automated workplace, software works quietly in the background: anticipating employee needs, healing physical infrastructure failures before occupants notice, optimizing energy consumption, and protecting human life during emergencies.

---

## 1. Architectural Blueprint: The Unified Automation Ecosystem

Modern workplace automation connects human intent with physical spaces and backend facilities operations:

```mermaid
graph TD
    subgraph Triggers & Ingestion
        T1["Employee Intent (M365 / Places / Mobile)"]
        T2["Physical Access (Turnstile Badge Swipes)"]
        T3["IoT Telemetry (Optical / PIR Sensors)"]
        T4["Smart Building Systems (BMS / HVAC)"]
    end

    subgraph ServiceNow WSD Orchestration (Otto AI)
        Engine["WSD Core Automation Engine<br/>• Flow Designer & IntegrationHub<br/>• Dynamic Space Allocator<br/>• Workplace Central Operations"]
    end

    subgraph Autonomous Outcomes
        O1["Ghost Reservation Auto-Reclaim"]
        O2["Dynamic Smart Sanitization"]
        O3["HVAC Energy Setback Automation"]
        O4["Emergency Roll Call & Life Safety"]
        O5["Predictive Mechanical Dispatch"]
    end

    T1 --> Engine
    T2 --> Engine
    T3 --> Engine
    T4 --> Engine

    Engine --> O1
    Engine --> O2
    Engine --> O3
    Engine --> O4
    Engine --> O5
```

---

## 2. Five Comprehensive End-to-End Workplace Workflows

### Workflow 1: The Zero-Touch Hybrid Office Day
*Eliminating administrative friction from the employee's workday.*

```mermaid
sequenceDiagram
    autonumber
    actor Employee as Employee (Jordan)
    participant M365 as MS Places / Teams
    participant WSD as ServiceNow WSD Engine
    participant PACS as Turnstile (LenelS2)
    participant Locker as Smart Locker (Vecos)
    participant Custodial as Custodial Dispatch

    Employee->>M365: Flags Intent: "Working from Boston HQ Tomorrow"
    M365->>WSD: Places Spoke Syncs Intent
    WSD->>WSD: Auto-allocates Desk 512 in "Engineering Neighborhood"
    Note over Employee, PACS: Jordan arrives at 8:45 AM
    Employee->>PACS: Swipes Badge at Ground-Floor Turnstile
    PACS->>WSD: Webhook Ingests Entry Event
    WSD->>WSD: Marks Reservation as "Checked In"
    WSD->>Locker: Provisions Locker #42 on Floor 5 & Pushes PIN to Now Mobile
    Note over Employee, Custodial: Jordan checks out at 5:00 PM
    Employee->>PACS: Swipes Out at Lobby Exit Turnstile
    PACS->>WSD: Webhook Ingests Exit Event
    WSD->>Locker: Releases Locker #42
    WSD->>Custodial: Queues Desk 512 for Evening Sanitization
```

---

### Workflow 2: Automated Ghost Meeting Reclaim & Space Optimization
*Reclaiming abandoned meeting rooms to maximize collaboration capacity.*

1. **Scheduled Meeting:** An employee books Boardroom 3B for 8 attendees from 2:00 PM to 4:00 PM via Microsoft Outlook.
2. **Monitoring Window:** At 2:10 PM (10 minutes past scheduled start time), ceiling-mounted optical sensors report **Headcount = 0**.
3. **Interactive Nudge:** ServiceNow fires an automated Microsoft Teams Adaptive Card to the meeting organizer:
   > *"Hi Sarah, we noticed Boardroom 3B is still empty. Are you still using this room? Tapping 'Release' makes it available for colleagues."*
4. **Auto-Reclamation:** If no response or physical presence is detected by 2:15 PM:
   - The reservation is automatically marked **Cancelled (No-Show)**.
   - The room display screen outside the door switches from red (Busy) to green (Available).
   - An Outlook calendar cancellation is synchronized via Microsoft Graph API.
   - The space is instantly bookable by roaming employees on the Now Mobile map.

---

### Workflow 3: Smart Incident & Facilities Self-Healing
*Fixing building faults before employees experience discomfort.*

```mermaid
flowchart TD
    A["BMS Sensor: Zone 4 Temp Exceeds 78°F (Target: 72°F)"] --> B["ServiceNow REST Ingestion Endpoint"]
    B --> C["Otto AI Correlates Telemetry with VAV-402 Failure"]
    C --> D["Auto-Generates Priority 2 Facilities Work Order"]
    D --> E["Dispatches Certified Mechanical Contractor via Mobile"]
    C --> F["Queries 6 Reserved Desks Under Failing VAV Zone"]
    F --> G["Sends Teams Message to Booked Employees with 1-Click Relocation to Zone 2"]
    E --> H["Technician Replaces Damper Actuator"]
    H --> I["BMS Temp Normalizes to 71.8°F -> Ticket Auto-Resolves"]
```

---

### Workflow 4: Emergency Workplace Evacuation & Automated Muster Roll Call
*Protecting human lives during fire, weather, or security emergencies.*

1. **Alarm Trigger:** Building fire alarm panel trips or security officer activates Emergency Evacuation Protocol in ServiceNow.
2. **Instant Broadcast:**
   - Now Mobile sends emergency push notifications with loud audible alerts to all occupants.
   - Dynamic floor maps display active egress paths and assembly areas.
3. **Automated Muster Compilation:**
   - ServiceNow immediately evaluates badge-in logs from turnstiles (`sn_wsd_core_attendance_log`).
   - Identifies that **412 employees and 18 registered visitors** are currently inside the building.
4. **Assembly Check-In:**
   - Safety Wardens at muster points hold mobile tablets running the ServiceNow Emergency Muster Console.
   - As personnel arrive at the assembly lawn, wardens tap their names or scan badges.
   - Personnel who safely left the campus can tap "I Am Safe" directly on their Now Mobile app.
5. **First Responder Coordination:** Unaccounted-for personnel are displayed in a real-time red dashboard showing their last known badge or sensor location, handed directly to arriving firefighters.

---

### Workflow 5: Dynamic On-Demand Sanitation & Cleaning
*Shifting janitorial operations from static schedules to empirical usage.*

```mermaid
graph LR
    Desk["Workstation Used by Employee"] -->|Session Closes / Badges Out| Counter["ServiceNow Usage Counter Increments (+1)"]
    Counter --> Check{"Has Space Reached Usage Threshold?<br/>(e.g., 4 uses or 8 cumulative hours)"}
    Check -->|No| Standby["Remain in Ready State"]
    Check -->|Yes| Task["Generate Micro-Sanitization Task"]
    Task --> Route["Push to Custodial Mobile App with Optimized Route"]
    Route --> Cleaned["Cleaner Scans QR Code on Desk -> Counter Resets to 0"]
```

---

## 3. Key Performance Indicators (KPIs) in Workplace Central

To measure the ROI of end-to-end workplace automation, facilities leaders monitor core executive metrics in **Workplace Central**:

| Executive Metric | Legacy Unautomated Benchmark | Automated WSD Benchmark | Business Value Delivered |
| :--- | :--- | :--- | :--- |
| **Ghost Meeting Rate** | 30% – 45% of reserved rooms empty | < 4% abandoned rooms | Recovers thousands of hours of collaboration capacity without renting more space. |
| **Desk Utilization Accuracy** | ~40% (guesswork / badge-only) | > 96% empirical sensor accuracy | Prevents multi-million-dollar real estate over-leasing mistakes. |
| **Facilities MTTR** | 18 – 36 hours (email / manual triage) | 2.4 hours (automated AI dispatch) | Drastic reduction in employee downtime and comfort complaints. |
| **Cleaning Labor Efficiency** | 100% fixed-route cleaning (cleaning empty desks) | 42% reduction in unnecessary cleanings | Janitorial crews focus on heavily used high-touch areas, improving hygiene. |
| **HVAC & Energy Savings** | Full HVAC run on empty floors | 20% – 35% utility bill reduction | Dynamic consolidation on low-occupancy days directly hits enterprise ESG targets. |

---

## 4. Architectural Summary: The Intelligent Workplace of 2026

The convergence of **ServiceNow WSD, Now Assist / Otto AI, IntegrationHub, and smart IoT telemetry** turns physical real estate into a responsive, living platform. 

By eliminating the silos between IT, HR, Facilities, and Corporate Security, modern enterprises deliver workplace journeys that attract top talent back to the office, protect employee well-being, and drive immense operational and environmental efficiency.
