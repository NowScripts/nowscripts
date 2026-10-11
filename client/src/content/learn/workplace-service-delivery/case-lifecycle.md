# The Workplace Case Lifecycle

Every service request or facility incident in an organization undergoes a structured journey. From the moment an employee notices water leaking under an espresso machine until the pipe is replaced, the floor sanitized, and the ticket closed, the record transitions through discrete states.

Understanding the **Workplace Case Lifecycle** is essential for administrators, developers, and workplace managers. It governs:
* When notifications fire to employees and fulfillers.
* When Service Level Agreement (SLA) clocks tick, pause, or breach.
* When child tasks can be generated and executed.
* When satisfaction surveys (CSAT) are triggered.

In this lesson, we will break down the state model of `sn_wsd_case_workplace_case`, examine state transitions, and explore how communication keeps both employees and technicians aligned.

---

## The Workplace Case State Machine

Workplace Service Delivery uses a standardized state model extending the platform's task architecture:

```mermaid
stateDiagram-v2
    [*] --> Draft: User prepares request
    Draft --> Submitted: User clicks Submit
    [*] --> Submitted: Record Producer / API / Sensor
    
    Submitted --> InProgress: Agent accepts / work begins
    Submitted --> Cancelled: User or Admin cancels
    
    InProgress --> AwaitingInfo: Need more info / parts / access
    AwaitingInfo --> InProgress: Info provided / parts arrived
    
    InProgress --> Resolved: Work completed by technician
    
    Resolved --> InProgress: Employee rejects resolution
    Resolved --> Closed: Employee confirms or Auto-closure timer expires
    
    Cancelled --> [*]
    Closed --> [*]
```

### State Definitions & Operational Purpose

| State Value | State Label | System Meaning | SLA Behavior | User Experience in Portal |
| :--- | :--- | :--- | :--- | :--- |
| **0** | **Draft** | Case initialized but not yet officially submitted (e.g., in a guided wizard). | SLA Not Started | "Draft" |
| **1** | **Submitted** | Case created and logged in the system; awaiting triage, assignment, or technician acceptance. | Response SLA Ticking; Resolution SLA Ticking | "Submitted - Under Review" |
| **2** | **Work in Progress** | A technician or team has taken ownership and is actively working on the case. | Response SLA Met; Resolution SLA Ticking | "In Progress - Technician Assigned" |
| **3** | **Awaiting Info / On Hold** | Progress is halted waiting for input from the requester, access clearance, or backordered parts. | Resolution SLA **Paused** (Condition Met) | "Awaiting Your Input" or "Parts on Order" |
| **6** | **Resolved** | The physical work is complete. The technician has documented the fix. | Resolution SLA **Stopped / Met** | "Resolved - Please Verify" |
| **7** | **Closed** | The case is permanently finalized. No further edits permitted. | Inactive | "Closed - Completed" |
| **8** | **Cancelled** | The case was withdrawn by the user or identified as an invalid duplicate. | SLA Cancelled | "Cancelled" |

---

## Deep Dive into Key State Transitions

### Transition 1: Submitted → Work in Progress (Taking Ownership)
* **What happens**: The assigned technician opens the record on their mobile app or desktop workspace and taps **Start Work**, or accepts a work item via Advanced Work Assignment (AWA).
* **Automations Triggered**:
  * The **Response SLA** reaches its stop condition.
  * The assigned technician's name is stamped on the record (`assigned_to`).
  * An automated push notification or Microsoft Teams alert is sent to the employee: *"Good news! Alex from Facilities has been assigned to your case and has started working on it."*

### Transition 2: Work in Progress ↔ Awaiting Info / On Hold (The Pause State)
* **Why it happens**:
  * **Awaiting Requester**: The technician arrived at the desk, but the employee was away and the desk was locked with an unfamiliar keycode. The technician needs clarification.
  * **Awaiting Parts / Vendor**: A specialized replacement fan motor must be ordered from an external manufacturer and will take 4 business days to arrive.
  * **Awaiting Access**: The maintenance requires shutting down power to the server room, which can only happen during Sunday's maintenance window.
* **Why this matters for SLAs**:
  * If the SLA clock continued ticking while waiting for an external vendor part for two weeks, your facilities team would suffer an artificial SLA breach. Setting the state to **Awaiting Info** pauses the clock.

> [!WARNING]
> **Anti-Pattern Alert**: Technicians should never use "Awaiting Info" to artificially stop SLA clocks when they are simply too busy to do the work. System logs track state changes, and ServiceNow reporting can easily expose cases that spend excessive time on hold.

---

### Transition 3: Work in Progress → Resolved (Remediation Complete)
When the technician completes the repair:
1. **Mandatory Resolution Fields**:
   * **Resolution Code**: *Solved (Permanently)*, *Solved (Workaround)*, *Not an Issue*, *Duplicate*.
   * **Resolution Notes**: A clear description of the fix: *"Replaced blown 15A fuse in sub-panel 4B; tested all desk power outlets in Pod 3; all circuits functioning normally."*
2. **Photo Proof / Attachments**:
   * Technicians using the ServiceNow mobile app can snap a photo of the completed repair directly into the case attachment list.
3. **Triggering Requester Verification**:
   * The state changes to **Resolved**.
   * An email and mobile push notification are sent to the `opened_for` employee: *"Your case WPC0010482 has been resolved. Please review and confirm."*

---

## Resolution Verification and Auto-Closure

What happens after a case is marked **Resolved**? WSD employs a two-pronged confirmation workflow:

```mermaid
flowchart TD
    Res[Technician Marks Case 'Resolved'] --> Notify[Employee Notified via Portal & Email]
    Notify --> Decision{Employee Action?}
    
    Decision -->|Rejects Resolution:\n'Still Broken!'| Reopen[State reverts to 'Work in Progress'\nTechnician Notified]
    Decision -->|Accepts Resolution:\n'Looks great!'| CloseNow[State set to 'Closed'\nCSAT Survey Triggered]
    Decision -->|No Action for 5 Days| AutoClose[Scheduled Auto-Closure Job Runs\nState set to 'Closed'\nCSAT Survey Triggered]
```

### The Auto-Closure Scheduled Job
Employees often forget to log into the portal to click "Confirm Closure" once their chair is replaced or the room light is fixed. If the system waited forever for human confirmation, thousands of cases would remain stuck in "Resolved".

ServiceNow runs an out-of-the-box scheduled job (`Workplace Case Auto Close`):
* Evaluates cases in `state == 6 (Resolved)`.
* Checks the system property: `sn_wsd_case.autoclose_time` (typically set to **5 days** or **72 hours**).
* If no user activity or rejection occurs within that timeframe, the job automatically sets the state to **Closed (7)** and adds a system journal entry: *"Case automatically closed after 5 days of inactivity in Resolved state."*

---

## Measuring Success: The Post-Resolution CSAT Survey

Once a case is Closed (either manually or via auto-close), ServiceNow's **Assessment & Survey Management** engine generates a Workplace Satisfaction Survey:

```
+--------------------------------------------------------------------------+
|                  Workplace Service Experience Feedback                   |
+--------------------------------------------------------------------------+
|  Case: WPC0010482 - Broken Monitor Arm in Conf Room 204                  |
|  Technician: Alex Morgan (Facilities Operations)                         |
+--------------------------------------------------------------------------+
|  1. How satisfied are you with the speed of resolution?                  |
|     [ 1 - Very Dissatisfied ] ... [ 5 - Highly Satisfied ]               |
|                                                                          |
|  2. Was the technician professional and communicative?                   |
|     [ Yes ]  [ No ]                                                      |
|                                                                          |
|  3. Additional comments on your office experience:                       |
|     [ "Alex was super quick and even helped tidy up the cabling! Thanks" ]|
+--------------------------------------------------------------------------+
```

### Survey Metrics in Workplace Central:
* **Customer Satisfaction Score (CSAT)**: Percentage of positive scores (4 or 5 out of 5).
* **Net Promoter Score (NPS)** for the physical workplace.
* **Low CSAT Triggers**: If an employee rates a case 1 out of 5, a Flow Designer trigger can automatically generate an escalation task for the Workplace Operations Manager to follow up personally with the dissatisfied employee.

---

## Best Practices for Managing the Case Lifecycle

1. **Keep Requesters Informed via Omni-Channel**: Modern employees do not read long automated system emails. Configure **Microsoft Teams / Slack actionable cards** or **Mobile Push** for instant state updates.
2. **Automate Child Task Synchronization**: If a case has multiple child tasks (e.g., electrical + janitorial), configure business logic so the parent case cannot be marked **Resolved** until all child tasks are closed.
3. **Limit Re-opens**: If a user rejects resolution within 5 days, keep the case open. If they complain 30 days later, require a *new* case to be logged to avoid distorting historical MTTR analytics.

---

## Next Steps

Complex workplace cases often cannot be completed by a single person in a single step. An office relocation, for example, requires IT, furniture movers, janitors, and security. In the next lesson, we will explore **Tasks and Approvals**.
