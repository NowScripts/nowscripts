# IntegrationHub and Flow Designer for Workplace Automation

Modern facilities operations move at a blistering pace. When a VIP client visits headquarters, an executive books a global town hall, or a major water leak threatens a server room, organizations cannot rely on brittle custom JavaScript or manual handoffs between teams.

ServiceNow **Flow Designer** and **IntegrationHub** provide the modern low-code/no-code foundation for building scalable, enterprise-grade workplace workflows. By decoupling workflow logic from complex script includes, workplace administrators can design, visualize, and automate complex cross-system journeys in minutes.

---

## 1. Flow Designer & IntegrationHub: The Modern Orchestration Standard

ServiceNow deprecated the legacy Workflow Editor in favor of Flow Designer. For Workplace Service Delivery (WSD), Flow Designer and IntegrationHub deliver:

```mermaid
graph TD
    Trigger["Triggers<br/>• Record Created/Updated (Workplace Request)<br/>• REST Webhook (IoT / Turnstile)<br/>• Service Catalog Submission<br/>• Scheduled Cron"]
    
    Trigger --> Engine["Flow Designer Execution Engine"]
    
    Engine --> Logic["Flow Logic<br/>• If / Else Branches<br/>• For Each Loops<br/>• Parallel Wait For Approval<br/>• Try / Catch Error Handlers"]
    
    Engine --> Spokes["IntegrationHub Spokes"]
    
    Spokes --> S1["Microsoft Exchange Spoke (Sync Calendar)"]
    Spokes --> S2["Microsoft Teams / Slack Spoke (Chat Notifications)"]
    Spokes --> S3["Twilio Spoke (Emergency SMS Alerts)"]
    Spokes --> S4["PACS / LenelS2 Spoke (Badge Provisioning)"]
```

### Why Flow Designer is Built for WSD:
- **Visual Process Transparency:** Non-technical facilities directors and real estate planners can visually inspect workflows and understand business logic without reading code.
- **Natural Language Actions:** Steps read like plain English: *"Look up Workplace Space"*, *"Send Teams Message to Host"*, *"Create Contractor Visitor Pass"*.
- **Reusable Subflows:** Complex multi-step actions (such as generating visitor passes or provisioning smart lockers) are built once as subflows and invoked across dozens of catalog items.

---

## 2. Essential IntegrationHub Spokes for Workplace Operations

IntegrationHub provides dedicated spokes tailored for workplace ecosystems:

| Spoke Name | Common Workplace Use Case | Key Action Examples |
| :--- | :--- | :--- |
| **Microsoft 365 / Exchange** | Sync meeting room calendars with Outlook. | `Create Event`, `Update Room Calendar`, `Check Free/Busy Availability`. |
| **Microsoft Teams** | Notify employees of visitor arrival and auto-release prompts. | `Send Adaptive Card`, `Post Message to Channel`, `Create Meeting Link`. |
| **Slack** | Deliver interactive desk check-in buttons in company channels. | `Post Message`, `Update Ephemeral Message`, `Send Direct Message`. |
| **Twilio / Telephony** | Dispatch high-urgency SMS alerts for physical safety hazards. | `Send SMS`, `Trigger Voice Notification Call`. |
| **Google Workspace** | Bi-directional room sync for Google Calendar organizations. | `Create Resource Event`, `Delete Calendar Entry`. |
| **Custom REST Spoke** | Communicating with proprietary smart lockers or parking gates. | Custom OpenAPI / REST actions with token authorization. |

---

## 3. Anatomy of a Robust Workplace Flow

A production-grade Flow Designer workflow contains four essential layers:

```mermaid
flowchart TD
    A["1. Trigger: Workplace Case State changes to 'Work in Progress'"] --> B["2. Data Extraction: Get Space, Technician, and SLA Due Date"]
    B --> C{"3. Flow Logic: Is Vendor External?"}
    C -->|Yes| D["Call Subflow: Dispatch to Vendor Portal & Send SMS"]
    C -->|No| E["Assign Task to Internal Facilities Crew"]
    D --> F["4. Error Handling: Try/Catch - If API times out, notify On-Duty Supervisor"]
    E --> F
    F --> G["Wait for Condition: State == Closed Complete"]
    G --> H["Send CSAT Survey to Requester"]
```

---

## 4. Step-by-Step Configuration: The "VIP Guest Visit" Workflow

To illustrate the power of Flow Designer and IntegrationHub, let's configure an automated end-to-end **VIP Guest Arrival Experience**:

### Step 1: Define the Flow Trigger
- **Trigger Type:** `Service Catalog` (Submitted Item).
- **Catalog Item:** *Register Executive VIP Visitor*.

### Step 2: Extract Request Variables
Use the Flow Designer pill-picker to extract:
- `Host Employee` (Reference: `sys_user`)
- `Visitor Full Name`, `Company`, `Email`, and `Arrival Date/Time`
- `Need Executive Parking Space?` (Boolean)
- `Dietary Preferences & Catering` (Choice)

### Step 3: Branching Logic & Parallel Actions
```
┌────────────────────────────────────────────────────────────────────────┐
│ Action 3.1: Create Workplace Visitor Record (sn_wsd_core_visitor)       │
│ Inputs: Visitor Name, Host, Scheduled Time                             │
│ Output: Visitor sys_id, QR Code Token                                  │
└────────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Action 3.2: Check Parking Availability & Auto-Reserve VIP Stall        │
│ Inputs: Campus Location, Visitor Vehicle Plate                         │
│ Output: Reserved Parking Space #VIP-04                                  │
└────────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Action 3.3 (IntegrationHub - MS Exchange): Send Calendar VIP Invite    │
│ Recipient: Visitor Email                                               │
│ Content: Calendar attachment, QR Access Code, Parking directions       │
└────────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Action 3.4 (IntegrationHub - Teams): Notify Host via Adaptive Card     │
│ Recipient: Host Employee                                               │
│ Message: "VIP registration confirmed. Stall VIP-04 locked for guest."   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Performance Best Practices for High-Volume Flows

In enterprise campuses with thousands of daily desk check-ins, poorly designed flows can degrade instance performance:

> [!TIP]
> **Run Flows Asynchronously:** For non-blocking operations (such as sending push notifications or logging historical analytics), set the flow to execute **Asynchronously** to free up the interactive user thread immediately.

> [!WARNING]
> **Beware of Ingestion Loops:** Never configure a Flow Designer trigger on `Table Updated` that updates the exact same record without adding a strict filter condition (e.g., `State CHANGES TO In Progress`). Uncontrolled loops trigger thousands of nested executions within seconds.

> [!IMPORTANT]
> **Use Flow Execution Details for Debugging:** In development, use **Test** mode in Flow Designer to inspect execution details, view runtime variable pills, and inspect outgoing HTTP headers and payloads without needing `gs.log()` statements.

---

## 6. Real-World Scenario: Emergency Facility Freeze & Lockdown

**The Organization:** *Global Pharmaceutical Manufacturing*, Bridgewater, New Jersey.

### The Situation
During severe winter blizzard conditions, an outdoor chilled water riser pipe froze and cracked, threatening to flood the ground-floor server room with thousands of gallons of pressurized water.

### Execution via Flow Designer & IntegrationHub:
1. **Trigger:** BMS water sensor fired a critical leak alert into ServiceNow.
2. **Instant Parallel Flow:**
   - **Step 1:** Called BACnet action to energize motorized shutoff valve V-102, cutting main water supply within 6 seconds.
   - **Step 2:** Dispatched an emergency P1 work order to the on-site emergency mechanical contractor via Now Mobile with high-urgency push alerts.
   - **Step 3 (Twilio Spoke):** Broadcast an automated emergency SMS text to the Facilities Director and IT Operations Manager.
   - **Step 4 (MS Teams Spoke):** Created a live "Incident War Room" channel in Microsoft Teams, automatically adding the lead facilities engineer, network architect, and building security chief.
3. **The Result:** The pipe was isolated in 6 seconds, preventing catastrophic server room flooding and avoiding an estimated **$3.8M in equipment destruction and data center downtime**.
