# Incident Resolution and Closure

## 1. Executive Summary & Core Definitions

In the ServiceNow Incident Management lifecycle, restoring operational service does not immediately terminate an incident record. High-maturity ITIL organizations enforce a distinct, two-stage transition: **Resolution** followed by **Closure**.

```mermaid
flowchart LR
    A["In Progress\n(Active Troubleshooting)"] --> B["Resolved\n(Workaround / Fix Deployed)"]
    B -->|"Caller Confirms or\nAuto-Close Timer Expires"| C["Closed\n(Permanent Financial & Audit Archive)"]
    B -->|"Caller Rejects / Issue Persists"| D["In Progress / Reopened\n(State Reverted, Reopen Count++)"]
```

### Why Distinguish "Resolved" from "Closed"?

| Dimension | State: Resolved (`6`) | State: Closed (`7`) |
| :--- | :--- | :--- |
| **Operational Meaning** | Technical team has verified that the service is operational. The fix is live. | Caller or business process has confirmed satisfactory restoration. Record is permanently archived. |
| **SLA Impact** | **Resolution SLA stops ticking.** Target is achieved. | SLA remains stopped. |
| **Record Editability** | Technicians can still update work notes, adjust categorization, or reopen. | **Read-Only / Immutable**. Out-of-the-box ACLs block all further edits. |
| **User Experience** | End user receives notification with options to **Accept Solution** or **Reject Solution**. | Survey dispatch triggers (CSAT / NPS). Record is archived for reporting. |
| **Reopen Behavior** | Can be reopened back to `In Progress` if the symptom recurs immediately. | **Cannot be reopened**. If a recurring symptom appears, a new incident must be created referencing the closed ticket. |

---

## 2. Mandatory Resolution Attributes: Resolution Codes & Notes

When an incident transitions to the **Resolved** state (`incident_state = 6`), ServiceNow enforces mandatory fields via UI Policies and Data Policies to ensure high-quality data governance.

```mermaid
classDiagram
    class IncidentResolutionFields {
        +close_code: Choice (Mandatory)
        +close_notes: String (Mandatory)
        +resolved_by: Reference sys_user (System-filled)
        +resolved_at: DateTime (System-filled)
        +first_call_resolution: Boolean (Metric / Calculated)
    }
```

### Standard Resolution Codes (`close_code`)

The `close_code` choice field provides structured taxonomy essential for trend analysis, Problem Management candidate detection, and automation mining:

| Resolution Code Value | Operational Meaning | Problem Management Linkage |
| :--- | :--- | :--- |
| **`Solved (Permanently)`** | Defect or configuration error has been definitively repaired; will not reoccur. | Close any related Problem tasks or mark Known Error as resolved. |
| **`Solved (Work Around)`** | Service restored via temporary mitigation (e.g., service reboot, IP reroute). Core defect remains. | **Mandatory candidate** for Problem Management root cause investigation. |
| **`Not Solved (Not Reproducible)`** | Interruption subsided on its own; diagnostic logs show normal state. | Monitor CI for recurring anomalies. |
| **`Not Solved (Too Costly)`** | Business or infrastructure team declined remediation due to disproportionate cost/impact. | Risk acceptance logged with Service Owner. |
| **`Closed/Resolved by Caller`** | Caller rectified the problem independently (e.g., discovered unplugged cable). | Useful for identifying user training needs. |

### Resolution Notes (`close_notes`) Quality Standards

The `close_notes` field captures human-readable details of the resolution steps. High-performing engineering organizations enforce structured resolution notes:

```text
[RESOLUTION SUMMARY]: Re-indexed corrupted search catalog on Node-04.
[ROOT CAUSE SYMPTOM]: Index lock prevented Elasticsearch from updating catalog pointers.
[WORKAROUND / PERMANENT FIX]: Cleared lock file, restarted daemon, and validated query response under 50ms.
[POST-RESTORATION VERIFICATION]: Tested search query with caller; verified results rendered within 1.2s.
```

> [!TIP]
> Use **UI Policies** to make `close_code` and `close_notes` mandatory **only** when `state = Resolved`. Making them mandatory at ticket creation forces agents to type meaningless placeholder characters like `"asdf"` just to save a draft.

---

## 3. First Call Resolution (FCR)

**First Call Resolution (FCR)** is one of the premier operational efficiency metrics for IT Service Desks. It measures the percentage of incoming incidents resolved satisfactorily during the customer's initial contact without requiring escalation or subsequent callbacks.

```mermaid
flowchart TD
    A["Incident Logged at Service Desk"] --> B{"Resolved during initial contact?"}
    B -- Yes --> C{"Was ticket reassigned?"}
    C -- No --> D["FCR = True\nHigh Service Desk Quality Score"]
    C -- Yes --> E["FCR = False\nReassignment disqualifies FCR"]
    B -- No --> E
```

### How ServiceNow Calculates FCR

ServiceNow provides out-of-the-box Metric Definitions (`metric_definition`) and Database Views (`incident_metric`) to calculate FCR objectively:

1. **Reassignment Count Criteria**: `current.reassignment_count == 0`
2. **State Progression Criteria**: Transition from `New` directly to `Resolved` within the same agent session.
3. **Escalation Criteria**: `current.escalation == 0`
4. **Time Window**: Resolved within a defined duration of creation (typically `< 30 minutes` or during the live call).

#### Business Rule Implementation Pattern

```javascript
(function executeRule(current, previous /*null when async*/) {
    // Check if incident is transitioning to Resolved on its first assignment
    if (current.incident_state.changesTo(IncidentState.RESOLVED)) {
        if (current.reassignment_count == 0 && current.sys_mod_count <= 2) {
            current.u_first_call_resolution = true;
        } else {
            current.u_first_call_resolution = false;
        }
    }
})(current, previous);
```

---

## 4. Caller Closure vs. Automated Scheduled Closure

Once an incident is in the **Resolved** state, how does it reach the terminal **Closed** state?

```mermaid
flowchart TD
    A["State = Resolved"] --> B{"Caller Interacts via Portal / Email?"}
    B -- "Accept Solution" --> C["Immediate Closure\nstate = Closed (7)\nSurvey Dispatched"]
    B -- "Reject Solution" --> D["Reopen Incident\nstate = In Progress (2)\nreopen_count++"]
    B -- No Response --> E["Incident Autoclose Scheduled Job\nRuns Daily"]
    E --> F{"Has Resolved duration exceeded\nglide.ui.autoclose.time threshold?"}
    F -- Yes --> G["Automated Closure\nstate = Closed (7)\nSystem comment appended"]
    F -- No --> H["Remains Resolved\nCountdown continues"]
```

### Method 1: Explicit Caller Closure
* End-users view the resolved incident in the **Service Portal** or **Employee Center**.
* Two standard action widgets appear:
  1. **Accept Solution**: Sets `state = Closed` and immediately routes the customer to the CSAT satisfaction survey.
  2. **Reject Solution**: Prompts for a mandatory reason, appends the reason to `comments`, sets `state = In Progress`, and increments `reopen_count`.

### Method 2: Automated Scheduled Closure (`Incident Autoclose`)
Enterprise users frequently ignore resolution notifications once their issue is resolved. To prevent tickets from lingering indefinitely in `Resolved`:

* **System Property**: `glide.ui.autoclose.time` (Value in calendar days, default: `5` days / 120 hours).
* **Scheduled Job**: **`Incident Autoclose`** runs automatically every night:

```javascript
// Underlying logic of the 'Incident Autoclose' scheduled script
var days = parseInt(gs.getProperty('glide.ui.autoclose.time', '5'), 10);
if (days > 0) {
    var closeDate = gs.daysAgoStart(days);
    var gr = new GlideRecord('incident');
    gr.addQuery('incident_state', IncidentState.RESOLVED);
    gr.addQuery('sys_updated_on', '<=', closeDate);
    gr.query();
    while (gr.next()) {
        gr.incident_state = IncidentState.CLOSED;
        gr.state = IncidentState.CLOSED;
        gr.comments = 'Incident auto-closed after ' + days + ' days in Resolved state without caller response.';
        gr.active = false;
        gr.closed_by = gr.resolved_by;
        gr.closed_at = gs.nowDateTime();
        gr.update();
    }
}
```

---

## 5. Reusable Knowledge Creation (KCS Integration)

One of the most powerful ITSM maturity accelerators is converting resolved incident fixes into **Knowledge Base Articles (`kb_knowledge`)** via **Knowledge-Centered Service (KCS)** principles.

```mermaid
flowchart LR
    A["Incident Resolved\n(Novel workaround identified)"] --> B["Agent checks 'Knowledge' checkbox"]
    B --> C["Incident Closed\nBusiness Rule triggers"]
    C --> D["Draft KB Article Created (kb_knowledge)\nShort Desc -> Article Title\nClose Notes -> Article Body"]
    D --> E["Knowledge Approval Workflow\nReview & Publish to Enterprise Portal"]
```

### Out-of-the-Box KCS Features

1. **The "Knowledge" Checkbox (`knowledge`)**:
   * Located directly on the Incident Resolution tab.
   * When checked by the technician during resolution, an OOTB business rule (`Incident Create Knowledge`) creates a new Draft article in `kb_knowledge` upon closure.
2. **Contextual Search & Knowledge Assist**:
   * While troubleshooting subsequent incidents, Agent Workspace displays relevant KB articles directly in the Contextual Search side panel.
   * Resolvers can attach the KB article with one click, copying verified workarounds into the customer's comment stream.

---

## 6. Incident Reopen Logic & Governance

When a customer rejects a resolution, the incident reopens:

```mermaid
stateDiagram-v2
    Resolved --> InProgress: Caller Rejects Solution
    InProgress --> Resolved: New Fix Applied
    Resolved --> Closed: Verified / Auto-closed
```

### Architectural Rules for Reopening
1. **Never Reopen Closed Incidents**: Closed records are auditable historical records. If a problem recurs 30 days after closure, create a new incident and link it via `related_incidents`.
2. **Increment `reopen_count`**:
   * ServiceNow automatically tracks `reopen_count` on the `incident` record.
   * If `reopen_count > 1`, trigger an automated escalation notification to the Service Desk Manager.
3. **SLA Implications**:
   * If an incident reopens, the original Resolution SLA is re-evaluated based on the SLA definition's reset conditions. Typically, a reopened incident reactivates the SLA clock or flags an immediate breach.

---

## 7. Real-World Enterprise Scenario: The Silent VPN Drop

### Scenario
* **Monday 14:00**: Field engineer logs ticket `INC0082319` because corporate VPN drops every 10 minutes.
* **Monday 15:30**: Tier 2 network engineer notices an outdated MTU packet size configuration on the client.
* **Resolution**:
  1. Engineer connects remotely, adjusts MTU size to `1400`, and runs a persistent ping test.
  2. Sets `state = Resolved`.
  3. Sets `close_code = Solved (Permanently)`.
  4. Sets `close_notes = Reduced client MTU packet threshold to 1400 bytes on TAP adapter. Validated 200 packets without drops.`
  5. Checks the **`Knowledge`** checkbox.
* **Notification**: Customer receives resolution notification: *"Your issue has been resolved. Click here to confirm or reopen within 5 days."*
* **Outcome**:
  * Caller is busy traveling and does not click the portal button.
  * 5 days later, the scheduled job `Incident Autoclose` evaluates `glide.ui.autoclose.time`.
  * Ticket moves to `Closed`.
  * Draft Knowledge Article `KB0049102` is automatically generated for the Service Desk team, detailing the MTU packet size fix for remote travelers.

---

## 8. Best Practices & Anti-Patterns

### Best Practices
* **Standardize Resolution Codes**: Keep the `close_code` list clean and mutually exclusive. Avoid creating dozens of hyper-specific codes that confuse agents.
* **Enforce Meaningful Resolution Notes**: Configure field length validations or Data Policies preventing one-word notes like `"fixed"` or `"done"`.
* **Automate Auto-Closure**: Rely strictly on `glide.ui.autoclose.time` rather than allowing resolvers to manually set tickets to Closed. Resolvers should only set tickets to *Resolved*.

### Anti-Patterns to Avoid
* ❌ **Resolving Tickets to Stop the SLA Clock**: Technicians setting tickets to `Resolved` without actually contacting the caller, only to buy time against an SLA deadline, is an ethical and governance violation known as "SLA Gaming".
* ❌ **Allowing Reopens After Final Closure**: Unlocking closed tickets compromises historical metrics, monthly KPI reports, and SLA compliance data.
* ❌ **Ignoring Reopen Counts**: Failing to monitor `reopen_count` hides chronic service instability and customer dissatisfaction.

---

## 9. Frequently Asked Interview Questions

### Q1: What is the operational and technical difference between "Resolved" and "Closed" in ServiceNow?
**Answer**: Technically, **Resolved (`6`)** indicates that IT has deployed a fix or workaround, which stops the Resolution SLA timer while keeping the record editable by fulfillers. **Closed (`7`)** is the final, immutable terminal state where ACLs lock the record from further modification. Operationally, Resolved gives the customer a verification window (typically 3–5 days) to validate the fix, while Closed archives the ticket for permanent compliance, CSAT surveys, and reporting.

### Q2: How does the out-of-the-box incident auto-closure mechanism work?
**Answer**: Auto-closure is governed by the system property `glide.ui.autoclose.time` (measured in days) and executed by the daily scheduled job **`Incident Autoclose`**. The job queries the `incident` table for records where `incident_state = 6` (Resolved) and `sys_updated_on` is older than the configured threshold. It updates each matching record to `incident_state = 7` (Closed), marks `active = false`, populates `closed_at` and `closed_by`, and appends an automated audit entry to the comments.

### Q3: What is First Call Resolution (FCR), and how is it tracked in ServiceNow?
**Answer**: First Call Resolution (FCR) is the percentage of incidents resolved during the initial customer interaction without escalation or subsequent touchpoints. In ServiceNow, it is tracked using Metric Definitions (`metric_definition`) and database views. Standard FCR qualification checks that the incident had `reassignment_count == 0`, moved directly from `New` to `Resolved` within a single agent session, and experienced no hierarchical escalations.
