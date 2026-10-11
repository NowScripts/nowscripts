# AI Agents for Workplace

While generative AI initially gained popularity through conversational chatbots, enterprise operations require far more than text generation: they demand **action, autonomy, and decision-making**. In ServiceNow, **Autonomous AI Agents** represent specialized software entities that perceive their operational environment, reason through multi-step problems, make decisions against established guardrails, and execute actions across platform systems without requiring constant human micromanagement.

Within **Workplace Service Delivery (WSD)**, AI agents take over complex, repetitive operational workflows—such as space rebalancing, vendor dispatching, and facilities conflict management—empowering human workplace teams to focus on strategy and hospitality.

---

## 1. Chatbots vs. Autonomous AI Agents

Understanding the technological leap from rule-based bots to autonomous agents is critical for modern ServiceNow architects:

```mermaid
flowchart TD
    subgraph Traditional Chatbot
        A1["User Enters Input"] --> A2["Static Decision Tree / Intent"]
        A2 --> A3["Returns Predefined Form or FAQ Link"]
    end
    
    subgraph Autonomous AI Agent
        B1["Goal Triggered (Event, Sensor, or User)"] --> B2["Observation & Context Gathering"]
        B2 --> B3["Multi-Step Reasoning & Planning"]
        B3 --> B4["Tool Calling & Action Execution\n(Query Tables, Invoke APIs, Trigger Flows)"]
        B4 --> B5["Verification of Result & Reflection"]
    end
```

| Dimension | Traditional Chatbot | Autonomous Workplace AI Agent |
| :--- | :--- | :--- |
| **Logic Model** | Rigid if/then scripts, keyword matching | Goal-oriented reasoning (ReAct / Chain-of-Thought) |
| **Execution** | Presents links or opens tickets for humans | Uses tools to directly inspect tables, book spaces, and dispatch vendors |
| **Adaptability** | Fails if user requests deviate from script | Adjusts plan dynamically if unexpected conditions occur |
| **Initiative** | Strictly reactive (responds to queries) | Proactive (monitors telemetry, alerts, and schedules) |

---

## 2. Workplace Agent Archetypes

ServiceNow WSD utilizes specialized AI agents designed for distinct physical workplace domains:

```mermaid
flowchart LR
    subgraph AI Agent Studio Ecosystem
        A1["Space Allocation Agent\n(Dynamic Sizing & Zoning)"]
        A2["Workplace Concierge Agent\n(VIP Guests & High-Touch Events)"]
        A3["Facilities Dispatch Agent\n(Work Orders & Vendor CAFM)"]
    end
    
    A1 --> O["Workplace Central Hub"]
    A2 --> O
    A3 --> O
```

### Archetype 1: The Space Allocation Agent
- **Primary Goal:** Continuously align desk neighborhoods and room zoning with real-world hybrid attendance trends.
- **Tools Used:** `sn_wsd_core_space` query tool, Space Planning Scenario Generator, Badge Access API connector.
- **Autonomous Actions:** Identifies persistent Tuesday-Thursday desk shortfalls in Marketing; proposes shifting 15 underutilized Engineering desks to Marketing; prepares the scenario plan in Workplace Central for space planner review.

### Archetype 2: The Workplace Concierge Agent
- **Primary Goal:** Orchestrate complex executive and client visitations end-to-end.
- **Tools Used:** Visitor Pre-registration Spoke, NDA verification tool, Catering catalog flow, Room Reservation engine.
- **Autonomous Actions:** Reads executive calendar invite; identifies visiting C-level board members; validates badge compliance; pre-books executive boardroom; provisions guest Wi-Fi passes; alerts host via SMS upon guest curb arrival.

### Archetype 3: The Facilities Dispatch & Vendor Agent
- **Primary Goal:** Accelerate physical incident resolution while managing contractor budgets.
- **Tools Used:** CAFM/IWMS IntegrationHub spoke, Parts Inventory catalog, SLA tracker.
- **Autonomous Actions:** Ingests elevator stoppage alert; checks warranty status in CMDB; verifies building maintenance contract; generates work order; automatically dispatches certified Otis/Schindler technician within contractual 2-hour SLA window.

---

## 3. Configuring an Agent in ServiceNow AI Agent Studio

Administrators build and govern AI agents using ServiceNow's **AI Agent Studio**. An agent is defined by its **Persona**, **Goal**, **Tools**, and **Guardrails**.

```json
{
  "agent_name": "Workplace Facilities Dispatcher",
  "version": "2.4",
  "goal": "Triage facility maintenance incidents, verify location and severity, and dispatch correct internal teams or external vendors within SLA targets.",
  "guardrails": [
    "Never authorize vendor repairs exceeding $2,500 without manager approval.",
    "Do not close a safety-critical ticket without a verified technician signature.",
    "Ensure electrical incidents immediately isolate circuit before assigning general technician."
  ],
  "tools": [
    {
      "name": "lookup_space_details",
      "action": "sn_wsd_core.lookupSpaceByCoordinates"
    },
    {
      "name": "check_asset_warranty",
      "action": "sn_wsd_oper.verifyAssetContract"
    },
    {
      "name": "dispatch_work_order",
      "action": "sn_wsd_oper.createFacilitiesWorkOrder"
    }
  ]
}
```

---

## 4. Real-World Scenario: Autonomous Remediation of HVAC Chiller Failure

### The Situation
On a humid Thursday afternoon with 1,200 employees on-site, a rooftop air-handling chiller unit serving the 5th floor failed unexpectedly, causing ambient temperatures to climb toward 82°F (28°C).

```mermaid
sequenceDiagram
    participant BMS as Building Sensor / IoT
    participant Agent as Facilities AI Agent
    participant WSD as Workplace Reservations
    participant Staff as Floor 5 Employees
    participant Vendor as HVAC Contractor

    BMS->>Agent: Telemetry: Zone 5 temp > 80°F, Airflow 0 CFM
    Agent->>Agent: Reason: Chiller trip. Floor 5 unlivable within 30 min.
    Agent->>WSD: Query open desks on Floors 3 & 4
    WSD-->>Agent: 84 desks available on Floor 4
    Agent->>Staff: Push Notification: "AC malfunction on Floor 5. Desks held for you on Floor 4."
    Agent->>Vendor: Dispatch Emergency Work Order via IntegrationHub Spoke
    Vendor-->>Agent: Technician En Route (ETA: 40 min)
    Agent->>Agent: Mark Floor 5 bookable status = FALSE
```

### The Autonomous Agent Chain-of-Thought
1. **Perception:** Agent ingests BACnet/Modbus telemetry alarm indicating `Chiller-05 Fault: Compressor Lockout`.
2. **Impact Assessment:** Evaluates active reservations on Floor 5; identifies 68 employees currently checked in.
3. **Mitigation Execution:** 
   - Temporarily marks Floor 5 desks and rooms as `Out of Service` in WSD.
   - Identifies 84 vacant workstations across Floor 4; creates temporary placeholder bookings for the 68 displaced workers.
   - Sends instant push notifications via Now Mobile directing occupants to Floor 4.
4. **Vendor Dispatch:** Pulls HVAC service agreement; confirms 2-hour emergency response SLA; transmits dispatch payload with diagnostic error code to mechanical contractor.
5. **Resolution Handoff:** Once the contractor verifies cooling restoration, the agent automatically restores Floor 5 availability and archives the incident.

---

## 5. Governance & Human-in-the-Loop Controls

> [!IMPORTANT]
> Autonomous agents must always operate within bounded authority. Implement these safety controls:

- **Monetary Thresholds:** Restrict autonomous purchasing or vendor dispatches to defined financial limits (e.g., auto-approve work orders up to $1,000; require human sign-off above that).
- **Life Safety Circuit Breakers:** Any sensor or report indicating fire, hazardous leaks, or structural danger must bypass autonomous agent queues and trigger direct emergency facilities protocols.
- **Audit Logging:** Every reasoning step and tool invocation must be written to `sys_agent_audit_log` for compliance and performance tuning.
